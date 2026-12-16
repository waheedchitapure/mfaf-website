import { Link } from "react-router";
import { BarChart3, CheckCheck, ChevronRight, HandCoins, Receipt } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Donation, Expense } from "~/lib/types";
import { rupees } from "~/lib/rules";
import { PageTitle } from "~/components/ui";

export default function Money() {
  const { session } = useApp();
  const manager = session!.member.role !== "member";
  const { data } = useData(async (b) => ({ d: await b.listDonations(), e: await b.listExpenses() }), { d: [] as Donation[], e: [] as Expense[] });
  const sum = (xs: { amount: number }[]) => xs.reduce((a, x) => a + Number(x.amount), 0);
  const pending = data.d.filter((x) => x.status === "pending").length + data.e.filter((x) => x.status === "pending").length;
  const tiles = [
    { to: "/donations", icon: HandCoins, title: "Donations", sub: `${rupees(sum(data.d.filter((x) => x.status === "approved")))} received` },
    { to: "/expenses", icon: Receipt, title: "Expenses", sub: `${rupees(sum(data.e.filter((x) => x.status === "approved")))} spent` },
    ...(manager ? [{ to: "/approvals", icon: CheckCheck, title: "Approvals", sub: pending ? `${pending} waiting` : "Nothing waiting" }] : []),
    { to: "/reports", icon: BarChart3, title: "Reports and Excel", sub: "Year summary for the CA" },
  ];
  return (
    <>
      <PageTitle title="Money" />
      <div className="grid grid-cols-2 gap-3">
        <Link to="/donations/new" className="btn-gold">+ Donation</Link>
        <Link to="/expenses/new" className="btn-ghost">+ Expense</Link>
      </div>
      <div className="card mt-4 divide-y divide-navy-800/5">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="flex items-center gap-3 p-4 hover:bg-navy-800/[.02]">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-800 text-gold-300"><t.icon className="h-5 w-5" /></span>
            <span className="flex-1"><span className="block font-semibold text-navy-800">{t.title}</span><span className="block text-[13px] text-muted">{t.sub}</span></span>
            <ChevronRight className="h-5 w-5 text-muted" />
          </Link>
        ))}
      </div>
    </>
  );
}
