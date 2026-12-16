import { Link } from "react-router";
import { ArrowDownLeft, ArrowUpRight, Clock, Plus, Wallet } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Donation, Expense } from "~/lib/types";
import { monthKey, niceDate, purposeLabel, categoryLabel, rupees, today } from "~/lib/rules";
import { ErrorNote, StatusPill } from "~/components/ui";

export default function Dashboard() {
  const { session } = useApp();
  const { data, error } = useData(async (b) => {
    const [donations, expenses] = await Promise.all([b.listDonations(), b.listExpenses()]);
    return { donations, expenses };
  }, { donations: [] as Donation[], expenses: [] as Expense[] });

  const inD = data.donations.filter((d) => d.status === "approved");
  const outE = data.expenses.filter((e) => e.status === "approved");
  const thisMonth = monthKey(today());
  const sum = (xs: { amount: number }[]) => xs.reduce((a, x) => a + Number(x.amount), 0);
  const monthIn = sum(inD.filter((d) => monthKey(d.donated_on) === thisMonth));
  const monthOut = sum(outE.filter((e) => monthKey(e.spent_on) === thisMonth));
  const balance = sum(inD) - sum(outE);
  const pending = data.donations.filter((d) => d.status === "pending").length + data.expenses.filter((e) => e.status === "pending").length;

  // last 6 months
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    return d.toLocaleDateString("en-CA").slice(0, 7);
  });
  const series = months.map((m) => ({
    m,
    in: sum(inD.filter((d) => monthKey(d.donated_on) === m)),
    out: sum(outE.filter((e) => monthKey(e.spent_on) === m)),
  }));
  const max = Math.max(1, ...series.flatMap((s) => [s.in, s.out]));

  const recent = [
    ...data.donations.map((d) => ({ id: d.id, kind: "in" as const, date: d.donated_on, title: d.donor_name, sub: purposeLabel[d.purpose], amount: d.amount, status: d.status, to: `/donations/${d.id}` })),
    ...data.expenses.map((e) => ({ id: e.id, kind: "out" as const, date: e.spent_on, title: e.paid_to, sub: categoryLabel[e.category], amount: e.amount, status: e.status, to: `/expenses/${e.id}` })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[14px] text-muted">Assalamualaikum,</p>
        <h1 className="text-[22px] font-bold text-navy-800">{session!.member.full_name}</h1>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-800 to-navy-900 p-6 text-gold-100">
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gold-400/20 blur-3xl" />
        <p className="flex items-center gap-2 text-[13px] text-gold-100/70"><Wallet className="h-4 w-4" /> Balance (approved entries)</p>
        <p className="mt-1 text-[34px] font-bold text-gold-200">{rupees(balance)}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="flex items-center gap-1.5 text-[12.5px] text-gold-100/60"><ArrowDownLeft className="h-4 w-4 text-emerald-300" /> This month in</p>
            <p className="mt-1 text-lg font-semibold">{rupees(monthIn)}</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="flex items-center gap-1.5 text-[12.5px] text-gold-100/60"><ArrowUpRight className="h-4 w-4 text-rose-300" /> This month out</p>
            <p className="mt-1 text-lg font-semibold">{rupees(monthOut)}</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Link to="/donations/new" className="btn-gold"><Plus className="h-5 w-5" /> Donation</Link>
        <Link to="/expenses/new" className="btn-ghost"><Plus className="h-5 w-5" /> Expense</Link>
      </div>

      {pending > 0 && (
        <Link to={session!.member.role === "member" ? "/donations" : "/approvals"} className="card flex items-center gap-3 border-amber-200 bg-amber-50 p-4">
          <Clock className="h-5 w-5 text-amber-700" />
          <span className="flex-1 text-[15px] text-amber-900">{pending} {pending === 1 ? "entry is" : "entries are"} waiting for approval</span>
        </Link>
      )}

      <section className="card p-5">
        <h2 className="font-semibold text-navy-800">Last 6 months</h2>
        <div className="mt-4 flex h-36 items-end gap-2">
          {series.map((s) => (
            <div key={s.m} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-28 w-full items-end justify-center gap-1">
                <span className="w-2.5 rounded-t bg-emerald-500" style={{ height: `${(s.in / max) * 100}%` }} title={`In ${rupees(s.in)}`} />
                <span className="w-2.5 rounded-t bg-rose-400" style={{ height: `${(s.out / max) * 100}%` }} title={`Out ${rupees(s.out)}`} />
              </div>
              <span className="text-[11px] text-muted">{new Date(s.m + "-01").toLocaleDateString("en-IN", { month: "short" })}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 flex gap-4 text-[12px] text-muted">
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Donations</span>
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Expenses</span>
        </p>
      </section>

      <section className="card divide-y divide-navy-800/5">
        <h2 className="p-4 font-semibold text-navy-800">Recent</h2>
        {recent.length === 0 && <p className="p-4 text-[14px] text-muted">No entries yet. Add the first donation.</p>}
        {recent.map((r) => (
          <Link key={r.kind + r.id} to={r.to} className="flex items-center gap-3 p-4 hover:bg-navy-800/[.02]">
            <span className={`grid h-10 w-10 place-items-center rounded-full ${r.kind === "in" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
              {r.kind === "in" ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-navy-800">{r.title}</span>
              <span className="block text-[12.5px] text-muted">{r.sub} · {niceDate(r.date)}</span>
            </span>
            <span className="text-end">
              <span className={`block font-semibold ${r.kind === "in" ? "text-emerald-700" : "text-rose-700"}`}>{r.kind === "in" ? "+" : "−"}{rupees(r.amount)}</span>
              {r.status !== "approved" && <StatusPill status={r.status} />}
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
