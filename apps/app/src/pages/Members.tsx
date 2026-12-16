import { useState, type FormEvent } from "react";
import { Navigate } from "react-router";
import { Pencil, UserPlus } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Member, Role } from "~/lib/types";
import { roleLabel } from "~/lib/rules";
import { ErrorNote, PageTitle } from "~/components/ui";

export default function Members() {
  const { backend, session, changed, toast } = useApp();
  const { data } = useData((b) => b.listMembers(), [] as Member[]);
  const [editing, setEditing] = useState<Member | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (session!.member.role !== "admin") return <Navigate to="/more" replace />;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const id = editing && editing !== "new" ? editing.id : undefined;
    if (id === session!.member.id && (s("role") !== "admin" || f.get("active") !== "on")) {
      return setError("You cannot remove your own admin access.");
    }
    try {
      await backend.saveMember({ email: s("email"), full_name: s("full_name"), phone: s("phone") || null, role: s("role") as Role, active: f.get("active") === "on" }, id);
      changed();
      setEditing(null);
      setError(null);
      toast(id ? "Member updated" : "Member added. They can now log in with this email.");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const current = editing && editing !== "new" ? editing : null;
  return (
    <>
      <PageTitle title="Members" back="/more" action={!editing && <button type="button" className="btn-gold" onClick={() => setEditing("new")}><UserPlus className="h-5 w-5" /> Add</button>} />
      {editing && (
        <form key={current?.id ?? "new"} onSubmit={onSubmit} className="card mb-5 space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">Full name *<input name="full_name" required defaultValue={current?.full_name} className="field" /></label>
            <label className="label">Email (used to log in) *<input name="email" type="email" required defaultValue={current?.email} className="field" /></label>
            <label className="label">Phone<input name="phone" type="tel" defaultValue={current?.phone ?? ""} className="field" /></label>
            <label className="label">Role
              <select name="role" defaultValue={current?.role ?? "member"} className="field">
                {(Object.keys(roleLabel) as Role[]).map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
              </select>
            </label>
          </div>
          <label className="flex items-center gap-3 text-[14.5px]"><input name="active" type="checkbox" defaultChecked={current?.active ?? true} className="h-5 w-5 accent-navy-800" /> Active (can log in)</label>
          {error && <ErrorNote>{error}</ErrorNote>}
          <div className="flex gap-2">
            <button type="button" className="btn-ghost flex-1" onClick={() => { setEditing(null); setError(null); }}>Cancel</button>
            <button className="btn-gold flex-1">Save</button>
          </div>
        </form>
      )}
      <div className="card divide-y divide-navy-800/5">
        {data.map((m) => (
          <div key={m.id} className="flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-800 font-bold text-gold-200">{m.full_name.slice(0, 1)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-navy-800">{m.full_name}{!m.active && <span className="ms-2 text-[12px] font-normal text-red-700">inactive</span>}</span>
              <span className="block truncate text-[12.5px] text-muted">{m.email}</span>
            </span>
            <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[12px] font-semibold text-gold-700">{roleLabel[m.role]}</span>
            <button type="button" aria-label={`Edit ${m.full_name}`} className="grid h-9 w-9 place-items-center rounded-full hover:bg-navy-800/5" onClick={() => { setEditing(m); setError(null); }}>
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
