import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Paperclip } from "lucide-react";
import { useData } from "~/lib/app";
import type { Expense } from "~/lib/types";
import { categoryLabel, niceDate, rupees } from "~/lib/rules";
import { Empty, ErrorNote, Fab, PageTitle, StatusPill } from "~/components/ui";

const tabs = ["all", "pending", "approved", "rejected"] as const;

export default function Expenses() {
  const { data, error, loading } = useData((b) => b.listExpenses(), [] as Expense[]);
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const rows = useMemo(() => data.filter((e) => tab === "all" || e.status === tab), [data, tab]);
  const total = rows.filter((e) => e.status === "approved").reduce((a, e) => a + Number(e.amount), 0);
  return (
    <>
      <PageTitle title="Expenses" action={<span className="hidden lg:block"><Fab to="/expenses/new" label="Add" /></span>} />
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`shrink-0 rounded-full px-4 py-1.5 text-[14px] capitalize ${tab === t ? "bg-navy-800 text-gold-200" : "border border-navy-800/10 bg-white text-muted"}`}>{t}</button>
        ))}
      </div>
      <p className="mt-3 text-[13.5px] text-muted">{rows.length} entries · approved total <b className="text-navy-800">{rupees(total)}</b></p>
      <div className="mt-3 space-y-2.5">
        {error && <ErrorNote>{error}</ErrorNote>}
        {!loading && rows.length === 0 && <Empty>No expenses here yet.</Empty>}
        {rows.map((e) => (
          <Link key={e.id} to={`/expenses/${e.id}`} className="card flex items-center gap-3 p-4 transition hover:border-gold-400/50">
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 truncate font-semibold text-navy-800">{e.paid_to}{e.bill_path && <Paperclip className="h-3.5 w-3.5 text-muted" />}</span>
              <span className="block text-[12.5px] text-muted">{categoryLabel[e.category]} · {niceDate(e.spent_on)}</span>
            </span>
            <span className="text-end">
              <span className="block font-bold text-navy-800">{rupees(Number(e.amount))}</span>
              <StatusPill status={e.status} />
            </span>
          </Link>
        ))}
      </div>
      <span className="lg:hidden"><Fab to="/expenses/new" label="Add" /></span>
    </>
  );
}
