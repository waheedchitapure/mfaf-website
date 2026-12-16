import Dexie, { type Table } from "dexie";
import type {
  AuditEntry, Backend, Donation, DonationInput, Expense, ExpenseInput, Member, MemberInput, Row, Session, TableName,
} from "./types";
import { TABLES } from "./types";
import { sampleData } from "./sample";
import { canDelete, canWrite, MANAGER_CASE_STATUS } from "./policy";
import { fyOf, validateDonation } from "./rules";

/**
 * Demo backend: everything is stored in this browser (IndexedDB).
 * It follows the same rules as the real database so screens behave identically.
 */
class DemoDb extends Dexie {
  members!: Table<Member, string>;
  donations!: Table<Donation, string>;
  expenses!: Table<Expense, string>;
  audit!: Table<AuditEntry, number>;
  bills!: Table<{ path: string; blob: Blob }, string>;
  meta!: Table<{ key: string; value: unknown }, string>;
  files!: Table<{ path: string; blob: Blob }, string>;
  constructor() {
    super("mfaf-demo");
    this.version(1).stores({
      members: "id, email, user_id",
      donations: "id, receipt_no, donated_on, status",
      expenses: "id, spent_on, status",
      audit: "++id, at",
      bills: "path",
      meta: "key",
    });
    this.version(2).stores({
      files: "path",
      ...Object.fromEntries(TABLES.map((t) => [t, "id, created_at"])),
    });
  }
  t(name: TableName) {
    return this.table<Row, string>(name);
  }
}

const db = new DemoDb();
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const demoMembers: Member[] = [
  { id: "m-admin", email: "admin@demo.local", full_name: "Admin (demo)", phone: null, role: "admin", active: true, user_id: "u-admin" },
  { id: "m-approver", email: "approver@demo.local", full_name: "Approver (demo)", phone: null, role: "approver", active: true, user_id: "u-approver" },
  { id: "m-member", email: "member@demo.local", full_name: "Member (demo)", phone: null, role: "member", active: true, user_id: "u-member" },
];

let seeding: Promise<void> | null = null;
function ensureSeed() {
  seeding ??= seed().catch((e) => {
    seeding = null;
    throw e;
  });
  return seeding;
}

async function seed() {
  if ((await db.members.count()) === 0) await db.members.bulkPut(demoMembers);
  if (await db.meta.get("sample-v1")) return;
  const used: Record<string, number> = {};
  const data = sampleData((date) => {
    const fy = fyOf(date);
    used[fy] = (used[fy] ?? 0) + 1;
    return `MFA/${fy}/${String(used[fy]).padStart(4, "0")}`;
  });
  for (const [name, rows] of Object.entries(data)) await db.table(name).bulkPut(rows as never[]);
  // New receipts continue after the sample ones.
  for (const [fy, last] of Object.entries(used)) {
    const key = `receipt-${fy}`;
    const current = ((await db.meta.get(key))?.value as number) ?? 0;
    await db.meta.put({ key, value: Math.max(current, last) });
  }
  await db.meta.put({ key: "sample-v1", value: true });
}

async function current(): Promise<Session> {
  const s = await getSession();
  if (!s) throw new Error("Please log in again.");
  return s;
}

async function getSession(): Promise<Session | null> {
  await ensureSeed();
  const row = await db.meta.get("session");
  if (!row) return null;
  const member = await db.members.where("user_id").equals(row.value as string).first();
  if (!member || !member.active) return null;
  return { userId: member.user_id!, member };
}

const isManager = (s: Session) => s.member.role !== "member";

async function audit(s: Session, table: string, rowId: string, action: string) {
  await db.audit.add({ at: now(), user_id: s.userId, table_name: table, row_id: rowId, action } as AuditEntry);
}

async function nextReceipt(date: string) {
  const fy = fyOf(date);
  const key = `receipt-${fy}`;
  const last = ((await db.meta.get(key))?.value as number) ?? 0;
  await db.meta.put({ key, value: last + 1 });
  return `MFA/${fy}/${String(last + 1).padStart(4, "0")}`;
}

/** Members only see donor-safe fields of other people's donations. */
function redact(d: Donation, s: Session): Donation {
  if (isManager(s) || d.created_by === s.userId) return d;
  const { donor_pan, donor_phone, donor_address, reference, notes, ...rest } = d;
  void donor_pan; void donor_phone; void donor_address; void reference; void notes;
  return rest as Donation;
}

type Generic = "list" | "insert" | "update" | "remove" | "upload" | "fileUrl";
const base = {
  mode: "demo",
  getSession,
  onAuthChange(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  async sendCode() {
    throw new Error("Demo mode: choose a demo user below.");
  },
  async verifyCode() {
    throw new Error("Demo mode: choose a demo user below.");
  },
  async demoSignIn(memberId) {
    await ensureSeed();
    const m = await db.members.get(memberId);
    if (!m?.user_id) throw new Error("Unknown demo user");
    await db.meta.put({ key: "session", value: m.user_id });
    emit();
  },
  async signOut() {
    await db.meta.delete("session");
    emit();
  },

  async listDonations() {
    const s = await current();
    const rows = await db.donations.orderBy("donated_on").reverse().toArray();
    return rows.filter((d) => isManager(s) || d.status === "approved" || d.created_by === s.userId).map((d) => redact(d, s));
  },
  async addDonation(input: DonationInput) {
    const s = await current();
    validateDonation(input);
    const manager = isManager(s);
    const row: Donation = {
      ...input,
      id: uid(),
      status: manager ? "approved" : "pending",
      receipt_no: manager ? await nextReceipt(input.donated_on) : null,
      created_by: s.userId,
      created_at: now(),
    };
    await db.donations.add(row);
    await audit(s, "donations", row.id, "insert");
    return row;
  },
  async reviewDonation(id, status, note) {
    const s = await current();
    if (!isManager(s)) throw new Error("Only an admin or approver can do this.");
    const d = await db.donations.get(id);
    if (!d) throw new Error("Not found");
    const okMove = d.status === "pending" || (d.status === "approved" && status === "cancelled");
    if (!okMove) throw new Error(`A ${d.status} donation cannot become ${status}.`);
    const receipt_no = status === "approved" && !d.receipt_no ? await nextReceipt(d.donated_on) : d.receipt_no;
    await db.donations.update(id, { status, review_note: note ?? null, receipt_no });
    await audit(s, "donations", id, status);
  },

  async listExpenses() {
    await current();
    return db.expenses.orderBy("spent_on").reverse().toArray();
  },
  async addExpense(input: ExpenseInput, bill) {
    const s = await current();
    if (!(input.amount > 0)) throw new Error("Amount must be more than 0.");
    const id = uid();
    let bill_path: string | null = null;
    if (bill) {
      bill_path = `${id}/${bill.name}`;
      await db.bills.put({ path: bill_path, blob: bill });
    }
    const manager = isManager(s);
    const row: Expense = {
      ...input,
      id,
      bill_path,
      status: manager ? "approved" : "pending",
      review_note: null,
      created_by: s.userId,
      created_at: now(),
    };
    await db.expenses.add(row);
    await audit(s, "expenses", id, "insert");
    return row;
  },
  async reviewExpense(id, status, note) {
    const s = await current();
    if (!isManager(s)) throw new Error("Only an admin or approver can do this.");
    const e = await db.expenses.get(id);
    if (!e || e.status !== "pending") throw new Error("Only pending entries can be reviewed.");
    await db.expenses.update(id, { status, review_note: note ?? null });
    await audit(s, "expenses", id, status);
  },
  async billUrl(path) {
    const row = await db.bills.get(path);
    if (!row) throw new Error("Bill not found");
    return URL.createObjectURL(row.blob);
  },

  async listMembers() {
    await current();
    return db.members.toArray();
  },
  async saveMember(input: MemberInput, id) {
    const s = await current();
    if (s.member.role !== "admin") throw new Error("Only the admin can manage members.");
    const email = input.email.trim().toLowerCase();
    const clash = (await db.members.toArray()).find((m) => m.email === email && m.id !== id);
    if (clash) throw new Error("This email is already a member.");
    if (id) await db.members.update(id, { ...input, email });
    else await db.members.add({ ...input, email, id: uid(), user_id: `u-${uid()}` });
    await audit(s, "members", id ?? email, id ? "update" : "insert");
  },
  async listAudit() {
    const s = await current();
    if (s.member.role !== "admin") return [];
    return db.audit.orderBy("at").reverse().limit(200).toArray();
  },
} satisfies Omit<Backend, Generic>;

const generic = {
  async list(table: TableName) {
    await current();
    return (await db.t(table).toArray()).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  },
  async insert(table: TableName, row: Partial<Row>) {
    const s = await current();
    if (!canWrite(table, s.member.role)) throw new Error("Only an admin or approver can add this.");
    if (table === "cases" && MANAGER_CASE_STATUS.includes(String(row.status)) && !isManager(s)) row.status = "new";
    const full = { ...row, id: uid(), created_by: s.userId, created_at: now(), updated_at: now() } as Row;
    await db.t(table).add(full);
    if (table !== "notes" && table !== "attachments") await audit(s, table, full.id, "insert");
    return full;
  },
  async update(table: TableName, id: string, patch: Partial<Row>) {
    const s = await current();
    if (!canWrite(table, s.member.role)) throw new Error("Only an admin or approver can change this.");
    const old = await db.t(table).get(id);
    if (!old) throw new Error("Not found");
    if (table === "cases" && patch.status && patch.status !== old.status && MANAGER_CASE_STATUS.includes(String(patch.status)) && !isManager(s))
      throw new Error("Only an admin or approver can approve, reject or close a case.");
    await db.t(table).update(id, { ...patch, updated_at: now() });
    await audit(s, table, id, patch.status && patch.status !== old.status ? `set ${patch.status}` : "update");
  },
  async remove(table: TableName, id: string) {
    const s = await current();
    if (!canDelete(table, s.member.role)) throw new Error("Only the admin can delete.");
    await db.t(table).delete(id);
    await audit(s, table, id, "delete");
  },
  async upload(file: File) {
    await current();
    const path = `${uid()}/${file.name}`;
    await db.files.put({ path, blob: file });
    return path;
  },
  async fileUrl(path: string) {
    const row = (await db.files.get(path)) ?? (await db.bills.get(path));
    if (!row) throw new Error("File not found");
    return URL.createObjectURL(row.blob);
  },
} satisfies Pick<Backend, Generic>;

export const demoBackend: Backend = { ...base, ...generic };

export async function resetDemo() {
  await db.delete();
  location.reload();
}
