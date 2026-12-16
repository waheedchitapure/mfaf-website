import { Link, Navigate } from "react-router";
import { HandCoins, Receipt } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Donation, Expense } from "~/lib/types";
import { categoryLabel, niceDate, purposeLabel, rupees } from "~/lib/rules";
import { Empty, PageTitle } from "~/components/ui";

export default function Approvals() {
  const { session } = useApp();
  const { data, loading } = useData(async (b) => {
    const [d, e] = await Promise.all([b.listDonations(), b.listExpenses()]);
    return { d: d.filter((x) => x.status === "pending"), e: e.filter((x) => x.status === "pending") };
  }, { d: [] as Donation[], e: [] as Expense[] });
  if (session!.member.role === "member") return <Navigate to="/" replace />;
  const items = [
    ...data.d.map((x) => ({ id: x.id, to: `/donations/${x.id}`, icon: HandCoins, title: x.donor_name, sub: `Donation · ${purposeLabel[x.purpose]} · ${niceDate(x.donated_on)}`, amount: x.amount })),
    ...data.e.map((x) => ({ id: x.id, to: `/expenses/${x.id}`, icon: Receipt, title: x.paid_to, sub: `Expense · ${categoryLabel[x.category]} · ${niceDate(x.spent_on)}`, amount: x.amount })),
  ];
  return (
    <>
      <PageTitle title="Waiting for approval" />
      {!loading && items.length === 0 && <Empty>All caught up. Nothing to approve.</Empty>}
      <div className="space-y-2.5">
        {items.map((i) => (
          <Link key={i.id} to={i.to} className="card flex items-center gap-3 p-4 hover:border-gold-400/50">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-50 text-amber-700"><i.icon className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-navy-800">{i.title}</span>
              <span className="block text-[12.5px] text-muted">{i.sub}</span>
            </span>
            <span className="font-bold text-navy-800">{rupees(Number(i.amount))}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
