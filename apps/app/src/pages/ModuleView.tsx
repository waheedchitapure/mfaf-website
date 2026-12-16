import { Link, Navigate, useNavigate, useParams } from "react-router";
import { Briefcase, MessageCircle, Pencil, Phone, Plus, Trash2, UserPlus } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import { moduleByPath } from "~/lib/modules";
import { canDelete, canWrite, MANAGER_CASE_STATUS } from "~/lib/policy";
import type { Expense, Member, Row } from "~/lib/types";
import { categoryLabel, niceDate, rupees } from "~/lib/rules";
import { ErrorNote, PageTitle, StatusPill } from "~/components/ui";
import { TonePill, showValue } from "~/components/fields";
import { Notes } from "~/components/Notes";
import { Attachments } from "~/components/Attachments";

export default function ModuleView() {
  const { module: path = "", id = "" } = useParams();
  const def = moduleByPath(path);
  const { backend, session, changed, toast } = useApp();
  const nav = useNavigate();
  const { data, loading } = useData(async (b) => {
    if (!def) return null;
    const [rows, members, cases] = await Promise.all([b.list(def.table), b.listMembers(), b.list("cases")]);
    const row = rows.find((r) => r.id === id) ?? null;
    const expenses = def.table === "cases" ? (await b.listExpenses()).filter((e) => e.case_id === id) : [];
    const tasks = def.table === "cases" ? (await b.list("tasks")).filter((t) => t.case_id === id) : [];
    return { row, members, cases, expenses, tasks };
  }, null as null | { row: Row | null; members: Member[]; cases: Row[]; expenses: Expense[]; tasks: Row[] });

  if (!def) return <Navigate to="/" replace />;
  if (loading && !data) return <p className="text-muted">Loading…</p>;
  const row = data?.row;
  if (!row) return <><PageTitle title={def.singular} back={`/m/${def.path}`} /><ErrorNote>Not found.</ErrorNote></>;

  const role = session!.member.role;
  const writable = canWrite(def.table, role);
  const statusKey = def.status?.key;
  const current = statusKey ? String(row[statusKey]) : "";

  const setStatus = async (s: string) => {
    try {
      await backend.update(def.table, row.id, { [statusKey!]: s });
      changed();
      toast(`Marked ${def.status!.values[s].label}`);
    } catch (e) {
      toast((e as Error).message);
    }
  };
  const del = async () => {
    if (!confirm(`Delete this ${def.singular.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await backend.remove(def.table, row.id);
      changed();
      nav(`/m/${def.path}`, { replace: true });
    } catch (e) {
      toast((e as Error).message);
    }
  };

  const phone = String(row.phone ?? row.beneficiary_phone ?? "").replace(/\D/g, "");
  const waNumber = phone.length === 10 ? `91${phone}` : phone;
  const nextStatuses = def.status
    ? Object.entries(def.status.values).filter(([k]) => k !== current && (role !== "member" || def.table !== "cases" || !MANAGER_CASE_STATUS.includes(k)))
    : [];

  return (
    <>
      <PageTitle
        title={def.singular}
        back={`/m/${def.path}`}
        action={writable && <Link to={`/m/${def.path}/${row.id}/edit`} className="btn-ghost px-4"><Pencil className="h-4 w-4" /> Edit</Link>}
      />
      <div className="space-y-4">
        <section className="card p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xl font-bold text-navy-800">{def.titleOf(row)}</h2>
            {def.status && <TonePill tone={def.status.values[current]} />}
          </div>
          {row.priority === "urgent" && <p className="mt-1 text-[13px] font-semibold text-red-700">Urgent</p>}
          {phone && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={`tel:${phone}`} className="btn-ghost"><Phone className="h-4 w-4" /> Call</a>
              <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="btn-ghost"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
            </div>
          )}
          <dl className="mt-4 divide-y divide-navy-800/5 text-[14.5px]">
            {def.fields.map((f) => {
              const v = showValue(f, row[f.key], data!.members, data!.cases);
              if (v == null || (f.type === "checkbox" && f.key === "consent") || v === def.titleOf(row)) return null;
              return (
                <div key={f.key} className={f.type === "textarea" ? "py-3" : "flex justify-between gap-4 py-2.5"}>
                  <dt className="text-muted">{f.label}</dt>
                  <dd className={f.type === "textarea" ? "mt-1 whitespace-pre-wrap text-navy-800" : "text-end font-medium text-navy-800"}>{v}</dd>
                </div>
              );
            })}
            <div className="flex justify-between gap-4 py-2.5 text-[13px]">
              <dt className="text-muted">Added</dt>
              <dd className="text-muted">{niceDate(String(row.created_at))}</dd>
            </div>
          </dl>
        </section>

        {writable && nextStatuses.length > 0 && (
          <section className="card p-5">
            <h2 className="font-semibold text-navy-800">Move to</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {nextStatuses.map(([k, t]) => (
                <button key={k} type="button" onClick={() => setStatus(k)} className="btn-ghost px-4 py-2 text-[14px]">{t.label}</button>
              ))}
            </div>
          </section>
        )}

        {def.table === "enquiries" && writable && current !== "converted" && (
          <section className="card flex flex-wrap gap-2 p-5">
            <Link to={`/m/cases/new?${new URLSearchParams({ beneficiary_name: String(row.name ?? ""), beneficiary_phone: String(row.phone ?? ""), description: String(row.message ?? ""), title: `Help for ${row.name}`, from_enquiry: row.id })}`} className="btn-ghost flex-1"><Briefcase className="h-4 w-4" /> Make a case</Link>
            <Link to={`/m/volunteers/new?${new URLSearchParams({ full_name: String(row.name ?? ""), phone: String(row.phone ?? ""), email: String(row.email ?? ""), message: String(row.message ?? ""), from_enquiry: row.id })}`} className="btn-ghost flex-1"><UserPlus className="h-4 w-4" /> Make a volunteer</Link>
          </section>
        )}

        {def.table === "cases" && <CaseMoney row={row} expenses={data!.expenses} tasks={data!.tasks} />}
        {def.attachments && <Attachments entity={def.table} id={row.id} />}
        {def.notes && <Notes entity={def.table} id={row.id} />}

        {canDelete(def.table, role) && (
          <button type="button" onClick={del} className="w-full py-2 text-[14px] text-red-700 underline"><Trash2 className="me-1 inline h-4 w-4" /> Delete</button>
        )}
      </div>
    </>
  );
}

function CaseMoney({ row, expenses, tasks }: { row: Row; expenses: Expense[]; tasks: Row[] }) {
  const needed = Number(row.amount_needed ?? 0);
  const spent = expenses.filter((e) => e.status === "approved").reduce((a, e) => a + Number(e.amount), 0);
  const pct = needed ? Math.min(100, (spent / needed) * 100) : 0;
  return (
    <>
      <section className="card p-5">
        <h2 className="font-semibold text-navy-800">Money for this case</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 text-[14px]">
          <div className="rounded-xl bg-ivory p-3"><p className="text-muted">Needed</p><p className="text-lg font-bold text-navy-800">{rupees(needed)}</p></div>
          <div className="rounded-xl bg-ivory p-3"><p className="text-muted">Paid so far</p><p className="text-lg font-bold text-emerald-700">{rupees(spent)}</p></div>
        </div>
        {needed > 0 && <div className="mt-3 h-2 rounded-full bg-navy-800/5"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${pct}%` }} /></div>}
        <ul className="mt-3 divide-y divide-navy-800/5">
          {expenses.map((e) => (
            <li key={e.id}>
              <Link to={`/expenses/${e.id}`} className="flex items-center justify-between gap-3 py-2.5 text-[14px]">
                <span className="min-w-0 truncate">{e.paid_to} <span className="text-muted">· {categoryLabel[e.category]}</span></span>
                <span className="flex items-center gap-2"><b>{rupees(Number(e.amount))}</b><StatusPill status={e.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to={`/expenses/new?case_id=${row.id}`} className="btn-ghost mt-3 w-full"><Plus className="h-4 w-4" /> Record a payment for this case</Link>
      </section>
      <section className="card p-5">
        <h2 className="font-semibold text-navy-800">Tasks</h2>
        <ul className="mt-2 divide-y divide-navy-800/5">
          {tasks.length === 0 && <li className="py-2 text-[14px] text-muted">No tasks yet.</li>}
          {tasks.map((t) => (
            <li key={t.id}><Link to={`/m/tasks/${t.id}`} className={`block py-2.5 text-[14.5px] ${t.status === "done" ? "text-muted line-through" : "text-navy-800"}`}>{String(t.title)}</Link></li>
          ))}
        </ul>
        <Link to={`/m/tasks/new?case_id=${row.id}`} className="btn-ghost mt-3 w-full"><Plus className="h-4 w-4" /> Add task</Link>
      </section>
    </>
  );
}
