import { Link } from "react-router";
import {
  AlertTriangle, ArrowDownLeft, ArrowUpRight, Briefcase, CalendarClock, CheckCheck, ChevronRight, ClipboardList, FileBadge,
  HandCoins, Inbox, Megaphone, PackageOpen, Plus, Receipt, UsersRound, Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import { moduleByTable } from "~/lib/modules";
import type { Donation, Expense, Row } from "~/lib/types";
import { monthKey, niceDate, rupees, today } from "~/lib/rules";
import { ErrorNote } from "~/components/ui";
import { IconTile } from "~/components/IconTile";
import { LOOKS } from "~/lib/looks";

interface Data {
  donations: Donation[];
  expenses: Expense[];
  cases: Row[];
  enquiries: Row[];
  volunteers: Row[];
  tasks: Row[];
  events: Row[];
  documents: Row[];
  notices: Row[];
  beneficiaries: Row[];
  ration: Row[];
}
const empty: Data = { donations: [], expenses: [], cases: [], enquiries: [], volunteers: [], tasks: [], events: [], documents: [], notices: [], beneficiaries: [], ration: [] };

const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA");
};

export default function Dashboard() {
  const { session } = useApp();
  const me = session!.member;
  const manager = me.role !== "member";
  const { data, error } = useData<Data>(async (b) => {
    const [donations, expenses, cases, enquiries, volunteers, tasks, events, documents, notices, beneficiaries, ration] = await Promise.all([
      b.listDonations(), b.listExpenses(), b.list("cases"), b.list("enquiries"), b.list("volunteers"), b.list("tasks"),
      b.list("events"), b.list("documents"), b.list("notices"), b.list("beneficiaries"), b.list("ration"),
    ]);
    return { donations, expenses, cases, enquiries, volunteers, tasks, events, documents, notices, beneficiaries, ration };
  }, empty);

  const t = today();
  const sum = (xs: { amount: number }[]) => xs.reduce((a, x) => a + Number(x.amount), 0);
  const inD = data.donations.filter((d) => d.status === "approved");
  const outE = data.expenses.filter((e) => e.status === "approved");
  const month = monthKey(t);
  const balance = sum(inD) - sum(outE);

  const openCase = (c: Row) => !["closed", "rejected"].includes(String(c.status));
  const pendingMoney = data.donations.filter((d) => d.status === "pending").length + data.expenses.filter((e) => e.status === "pending").length;
  const myTasks = data.tasks.filter((x) => x.assigned_to === me.id && x.status !== "done");
  const overdueTasks = myTasks.filter((x) => x.due_on && String(x.due_on) < t);
  const myCases = data.cases.filter((c) => c.assigned_to === me.id && openCase(c));
  const urgent = data.cases.filter((c) => c.priority === "urgent" && openCase(c));
  const newEnq = data.enquiries.filter((e) => e.status === "new");
  const newVol = data.volunteers.filter((v) => v.status === "new");
  const followUps = [
    ...data.cases.filter((c) => openCase(c) && c.next_follow_up && String(c.next_follow_up) <= t),
    ...data.enquiries.filter((e) => !["converted", "closed"].includes(String(e.status)) && e.follow_up_on && String(e.follow_up_on) <= t),
  ];
  const deadlines = [
    ...data.events.filter((e) => !e.done && String(e.on_date) <= addDays(30)).map((e) => ({ id: e.id, to: `/m/calendar/${e.id}`, title: String(e.title), date: String(e.on_date), icon: CalendarClock })),
    ...data.documents.filter((d) => d.valid_until && String(d.valid_until) <= addDays(60)).map((d) => ({ id: d.id, to: `/m/documents/${d.id}`, title: `${d.title} expires`, date: String(d.valid_until), icon: FileBadge })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const notices = data.notices.filter((n) => n.pinned && (!n.until || String(n.until) >= t));
  const monthly = data.beneficiaries.filter((b) => b.active && b.monthly);
  const rationDone = monthly.filter((b) => data.ration.some((r) => r.beneficiary_id === b.id && r.month === month)).length;

  const attention: { to: string; icon: LucideIcon; text: string; tone: string }[] = [
    ...(manager && pendingMoney ? [{ to: "/approvals", icon: CheckCheck, text: `${pendingMoney} money ${pendingMoney === 1 ? "entry" : "entries"} to approve`, tone: "amber" }] : []),
    ...(overdueTasks.length ? [{ to: "/m/tasks", icon: AlertTriangle, text: overdueTasks.length === 1 ? "1 of your tasks is overdue" : `${overdueTasks.length} of your tasks are overdue`, tone: "red" }] : []),
    ...(urgent.length ? [{ to: "/m/cases", icon: AlertTriangle, text: `${urgent.length} urgent ${urgent.length === 1 ? "case" : "cases"} open`, tone: "red" }] : []),
    ...(followUps.length ? [{ to: "/m/cases", icon: CalendarClock, text: followUps.length === 1 ? "1 follow-up due today" : `${followUps.length} follow-ups due today`, tone: "amber" }] : []),
    ...(newEnq.length ? [{ to: "/m/enquiries", icon: Inbox, text: `${newEnq.length} new ${newEnq.length === 1 ? "enquiry" : "enquiries"}`, tone: "blue" }] : []),
    ...(newVol.length ? [{ to: "/m/volunteers", icon: UsersRound, text: `${newVol.length} new volunteer ${newVol.length === 1 ? "application" : "applications"}`, tone: "blue" }] : []),
  ];
  const toneCls: Record<string, string> = {
    red: "bg-red-50 text-red-800 border-red-100",
    amber: "bg-amber-50 text-amber-900 border-amber-100",
    blue: "bg-sky-50 text-sky-900 border-sky-100",
  };

  const caseDef = moduleByTable("cases")!;
  const pipeline = Object.entries(caseDef.status!.values).map(([k, v]) => ({ k, label: v.label, n: data.cases.filter((c) => c.status === k).length }));

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[14px] text-muted">Assalamualaikum,</p>
        <h1 className="text-[22px] font-bold text-navy-800">{me.full_name}</h1>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}

      {notices.map((n) => (
        <Link key={n.id} to={`/m/notices/${n.id}`} className="card flex gap-3 border-gold-300 bg-gold-100/50 p-4">
          <Megaphone className="h-5 w-5 shrink-0 text-gold-700" />
          <span className="min-w-0"><b className="block text-navy-800">{String(n.title)}</b><span className="line-clamp-2 text-[14px] text-ink/80">{String(n.body)}</span></span>
        </Link>
      ))}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <div className="min-w-0 space-y-5">
      <div className="grid grid-cols-5 gap-2">
        {[
          { to: "/m/cases/new", look: LOOKS.cases, label: "Case" },
          { to: "/donations/new", look: LOOKS.donations, label: "Donation" },
          { to: "/expenses/new", look: LOOKS.expenses, label: "Expense" },
          { to: "/m/enquiries/new", look: LOOKS.enquiries, label: "Enquiry" },
          { to: "/m/tasks/new", look: LOOKS.tasks, label: "Task" },
        ].map((q) => (
          <Link key={q.to} to={q.to} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white py-2.5 text-center shadow-sm ring-1 ring-navy-800/5 transition active:scale-[.96]">
            <span className="relative">
              <IconTile look={q.look} />
              <Plus className="absolute -right-1.5 -bottom-1.5 h-5 w-5 rounded-full bg-white p-0.5 text-navy-900 shadow" strokeWidth={3} />
            </span>
            <span className="text-[11.5px] font-semibold text-navy-800">{q.label}</span>
          </Link>
        ))}
      </div>

      {attention.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-[13px] font-bold tracking-wider text-muted uppercase">Needs attention</h2>
          {attention.map((a) => (
            <Link key={a.text} to={a.to} className={`flex items-center gap-3 rounded-2xl border p-3.5 ${toneCls[a.tone]}`}>
              <a.icon className="h-5 w-5 shrink-0" />
              <span className="flex-1 text-[15px] font-medium">{a.text}</span>
              <ChevronRight className="h-5 w-5 opacity-60" />
            </Link>
          ))}
        </section>
      )}

      <Link to="/money" className="relative block overflow-hidden rounded-3xl bg-gradient-to-br from-navy-800 to-navy-900 p-5 text-gold-100">
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gold-400/20 blur-3xl" />
        <p className="flex items-center gap-2 text-[13px] text-gold-100/70"><Wallet className="h-4 w-4" /> Balance (approved entries)</p>
        <p className="mt-1 text-[30px] font-bold text-gold-200">{rupees(balance)}</p>
        <div className="mt-3 flex gap-5 text-[14px]">
          <span className="flex items-center gap-1.5"><ArrowDownLeft className="h-4 w-4 text-emerald-300" /> {rupees(sum(inD.filter((d) => monthKey(d.donated_on) === month)))} this month</span>
          <span className="flex items-center gap-1.5"><ArrowUpRight className="h-4 w-4 text-rose-300" /> {rupees(sum(outE.filter((e) => monthKey(e.spent_on) === month)))}</span>
        </div>
      </Link>

      <section className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-navy-800">Cases</h2>
          <Link to="/m/cases" className="text-[14px] font-semibold text-gold-700">See all</Link>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {pipeline.map((p) => (
            <Link key={p.k} to="/m/cases" className="rounded-xl bg-ivory p-3 text-center">
              <p className="text-xl font-bold text-navy-800">{p.n}</p>
              <p className="text-[12px] text-muted">{p.label}</p>
            </Link>
          ))}
        </div>
      </section>

      </div>
      <div className="min-w-0 space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy-800">My work</h2>
            <Link to="/m/tasks" className="text-[14px] font-semibold text-gold-700">Tasks</Link>
          </div>
          <ul className="mt-2 divide-y divide-navy-800/5">
            {myTasks.length + myCases.length === 0 && <li className="py-2 text-[14px] text-muted">Nothing assigned to you.</li>}
            {myCases.slice(0, 4).map((c) => (
              <li key={c.id}><Link to={`/m/cases/${c.id}`} className="flex items-center gap-2 py-2.5 text-[14.5px]"><Briefcase className="h-4 w-4 text-gold-600" /><span className="flex-1 truncate">{String(c.title)}</span></Link></li>
            ))}
            {myTasks.slice(0, 5).map((x) => (
              <li key={x.id}>
                <Link to={`/m/tasks/${x.id}`} className="flex items-center gap-2 py-2.5 text-[14.5px]">
                  <ClipboardList className="h-4 w-4 text-gold-600" />
                  <span className="flex-1 truncate">{String(x.title)}</span>
                  {x.due_on ? <span className={`text-[12px] ${String(x.due_on) < t ? "font-semibold text-red-700" : "text-muted"}`}>{niceDate(String(x.due_on))}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy-800">Coming up</h2>
            <Link to="/m/calendar" className="text-[14px] font-semibold text-gold-700">Calendar</Link>
          </div>
          <ul className="mt-2 divide-y divide-navy-800/5">
            {deadlines.length === 0 && <li className="py-2 text-[14px] text-muted">No deadlines in the next 30 days.</li>}
            {deadlines.slice(0, 5).map((d) => (
              <li key={d.id}>
                <Link to={d.to} className="flex items-center gap-2 py-2.5 text-[14.5px]">
                  <d.icon className={`h-4 w-4 ${d.date < t ? "text-red-600" : "text-gold-600"}`} />
                  <span className="flex-1 truncate">{d.title}</span>
                  <span className={`text-[12px] ${d.date < t ? "font-semibold text-red-700" : "text-muted"}`}>{niceDate(d.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Link to="/ration" className="card flex items-center gap-4 p-5">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><PackageOpen className="h-5 w-5" /></span>
        <span className="flex-1">
          <span className="block font-semibold text-navy-800">Monthly ration</span>
          <span className="block text-[13px] text-muted">{monthly.length ? `${rationDone} of ${monthly.length} families given this month` : "Add families to the monthly list"}</span>
          {monthly.length > 0 && <span className="mt-2 block h-1.5 rounded-full bg-navy-800/5"><span className="block h-1.5 rounded-full bg-emerald-500" style={{ width: `${(rationDone / monthly.length) * 100}%` }} /></span>}
        </span>
        <ChevronRight className="h-5 w-5 text-muted" />
      </Link>
      </div>
      </div>
    </div>
  );
}
