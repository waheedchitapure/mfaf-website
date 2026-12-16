import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Backend, Donation, Expense, Member, Row, Session } from "./types";
import { validateDonation } from "./rules";

function fail(error: { message: string } | null): asserts error is null {
  if (error) throw new Error(error.message);
}

export function makeSupabaseBackend(url: string, key: string): Backend {
  const sb: SupabaseClient = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });

  async function getSession(): Promise<Session | null> {
    const { data } = await sb.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    const { data: member } = await sb.from("members").select("*").eq("user_id", user.id).eq("active", true).maybeSingle();
    return member ? { userId: user.id, member: member as Member } : null;
  }

  return {
    mode: "supabase",
    getSession,
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange(() => cb());
      return () => data.subscription.unsubscribe();
    },
    async sendCode(email) {
      const { error } = await sb.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true } });
      fail(error);
    },
    async verifyCode(email, code) {
      const { error } = await sb.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
      fail(error);
    },
    async signOut() {
      await sb.auth.signOut();
    },

    async listDonations() {
      const s = await getSession();
      const manager = s && s.member.role !== "member";
      if (manager) {
        const { data, error } = await sb.from("donations").select("*").order("donated_on", { ascending: false });
        fail(error);
        return data as Donation[];
      }
      // Members: donor-safe view of approved donations, plus full detail of their own.
      const [pub, own] = await Promise.all([
        sb.from("donations_public").select("*").eq("status", "approved").order("donated_on", { ascending: false }),
        sb.from("donations").select("*").order("donated_on", { ascending: false }),
      ]);
      fail(pub.error);
      fail(own.error);
      const mine = new Map((own.data as Donation[]).map((d) => [d.id, d]));
      const merged = (pub.data as Donation[]).map((d) => mine.get(d.id) ?? d);
      for (const d of mine.values()) if (!merged.some((m) => m.id === d.id)) merged.push(d);
      return merged.sort((a, b) => b.donated_on.localeCompare(a.donated_on));
    },
    async addDonation(input) {
      validateDonation(input);
      const { data, error } = await sb.from("donations").insert(input).select().single();
      fail(error);
      return data as Donation;
    },
    async reviewDonation(id, status, note) {
      const { error } = await sb.from("donations").update({ status, review_note: note ?? null }).eq("id", id);
      fail(error);
    },

    async listExpenses() {
      const { data, error } = await sb.from("expenses").select("*").order("spent_on", { ascending: false });
      fail(error);
      return data as Expense[];
    },
    async addExpense(input, bill) {
      let bill_path: string | null = null;
      if (bill) {
        bill_path = `${crypto.randomUUID()}/${bill.name.replace(/[^\w.-]/g, "_")}`;
        const up = await sb.storage.from("bills").upload(bill_path, bill, { contentType: bill.type });
        fail(up.error);
      }
      const { data, error } = await sb.from("expenses").insert({ ...input, bill_path }).select().single();
      fail(error);
      return data as Expense;
    },
    async reviewExpense(id, status, note) {
      const { error } = await sb.from("expenses").update({ status, review_note: note ?? null }).eq("id", id);
      fail(error);
    },
    async billUrl(path) {
      const { data, error } = await sb.storage.from("bills").createSignedUrl(path, 300);
      fail(error);
      return data.signedUrl;
    },

    async listMembers() {
      const { data, error } = await sb.from("members").select("*").order("full_name");
      fail(error);
      return data as Member[];
    },
    async saveMember(input, id) {
      const row = { ...input, email: input.email.trim().toLowerCase() };
      const { error } = id ? await sb.from("members").update(row).eq("id", id) : await sb.from("members").insert(row);
      fail(error);
    },
    async listAudit() {
      const { data, error } = await sb.from("audit_log").select("id, at, user_id, table_name, row_id, action").order("at", { ascending: false }).limit(200);
      fail(error);
      return data ?? [];
    },

    async list(table) {
      const { data, error } = await sb.from(table).select("*").order("created_at", { ascending: false }).limit(2000);
      fail(error);
      return data as Row[];
    },
    async insert(table, row) {
      const { data, error } = await sb.from(table).insert(row).select().single();
      fail(error);
      return data as Row;
    },
    async update(table, id, patch) {
      const { error } = await sb.from(table).update(patch).eq("id", id);
      fail(error);
    },
    async remove(table, id) {
      const { error } = await sb.from(table).delete().eq("id", id);
      fail(error);
    },
    async upload(file) {
      const path = `${crypto.randomUUID()}/${file.name.replace(/[^\w.-]/g, "_")}`;
      const { error } = await sb.storage.from("files").upload(path, file, { contentType: file.type });
      fail(error);
      return path;
    },
    async fileUrl(path) {
      const bucket = path.startsWith("bills/") ? "bills" : "files";
      const { data, error } = await sb.storage.from(bucket).createSignedUrl(path.replace(/^bills\//, ""), 300);
      fail(error);
      return data.signedUrl;
    },
  };
}
