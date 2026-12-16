import { useState, type FormEvent } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { useApp, useData } from "~/lib/app";
import { moduleByPath } from "~/lib/modules";
import { canWrite, MANAGER_CASE_STATUS } from "~/lib/policy";
import type { Member, Row } from "~/lib/types";
import { ErrorNote, PageTitle } from "~/components/ui";
import { FieldInput, readForm } from "~/components/fields";

export default function ModuleForm() {
  const { module: path = "", id } = useParams();
  const [params] = useSearchParams();
  const def = moduleByPath(path);
  const { backend, session, changed, toast } = useApp();
  const nav = useNavigate();
  const { data, loading } = useData(async (b) => ({
    row: def && id ? (await b.list(def.table)).find((r) => r.id === id) ?? null : null,
    members: await b.listMembers(),
    cases: (await b.list("cases")).filter((c) => !["closed", "rejected"].includes(String(c.status))),
  }), { row: null as Row | null, members: [] as Member[], cases: [] as Row[] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!def || !canWrite(def.table, session!.member.role)) return <Navigate to="/" replace />;
  if (id && loading) return <p className="text-muted">Loading…</p>;
  const editing = !!id;
  // Values from the record being edited, or defaults plus anything passed in the link (?beneficiary_name=...).
  const initial: Record<string, unknown> = editing ? data.row ?? {} : { ...def.defaults?.(), ...Object.fromEntries(params) };
  const manager = session!.member.role !== "member";
  const statusOptions = def.status
    ? Object.entries(def.status.values).filter(([k]) => manager || def.table !== "cases" || !MANAGER_CASE_STATUS.includes(k) || initial[def.status!.key] === k)
    : [];

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = readForm(e.currentTarget, def!.fields);
    if (def!.status) values[def!.status.key] = new FormData(e.currentTarget).get("__status") || initial[def!.status.key];
    setBusy(true);
    setError(null);
    try {
      let rowId = id!;
      if (editing) await backend.update(def!.table, id!, values);
      else rowId = (await backend.insert(def!.table, values)).id;
      const from = params.get("from_enquiry");
      if (from && !editing) await backend.update("enquiries", from, { status: "converted" });
      changed();
      toast(editing ? "Saved" : `${def!.singular} added`);
      nav(`/m/${def!.path}/${rowId}`, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title={editing ? `Edit ${def.singular.toLowerCase()}` : `New ${def.singular.toLowerCase()}`} back={editing ? `/m/${def.path}/${id}` : `/m/${def.path}`} />
      <form onSubmit={onSubmit} className="card p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {def.status && (
            <label className="label sm:col-span-2">
              Status
              <select name="__status" defaultValue={String(initial[def.status.key] ?? "")} className="field">
                {statusOptions.map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
              </select>
            </label>
          )}
          {def.fields.map((f) => (
            <FieldInput key={f.key} f={f} value={initial[f.key]} members={data.members} cases={data.cases} />
          ))}
        </div>
        {error && <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>}
        <button className="btn-gold mt-5 w-full" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
      </form>
    </>
  );
}
