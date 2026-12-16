import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Search } from "lucide-react";
import { useData } from "~/lib/app";
import type { Donation, Status } from "~/lib/types";
import { niceDate, purposeLabel, rupees } from "~/lib/rules";
import { Empty, ErrorNote, Fab, PageTitle, StatusPill } from "~/components/ui";

const tabs: (Status | "all")[] = ["all", "pending", "approved", "rejected", "cancelled"];

export default function Donations() {
  const { data, error, loading } = useData((b) => b.listDonations(), [] as Donation[]);
  const [tab, setTab] = useState<Status | "all">("all");
  const [q, setQ] = useState("");
  const rows = useMemo(
    () =>
      data.filter(
        (d) =>
          (tab === "all" || d.status === tab) &&
          (!q || `${d.donor_name} ${d.company ?? ""} ${d.receipt_no ?? ""}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [data, tab, q],
  );
  const total = rows.filter((d) => d.status === "approved").reduce((a, d) => a + Number(d.amount), 0);

  return (
    <>
      <PageTitle title="Donations" action={<span className="hidden lg:block"><Fab to="/donations/new" label="Add" /></span>} />
      <label className="relative block">
        <Search className="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted" />
        <input className="field mt-0 pl-11" placeholder="Search donor or receipt no." value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`shrink-0 rounded-full px-4 py-1.5 text-[14px] capitalize ${tab === t ? "bg-navy-800 text-gold-200" : "border border-navy-800/10 bg-white text-muted"}`}>
            {t}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[13.5px] text-muted">{rows.length} entries · approved total <b className="text-navy-800">{rupees(total)}</b></p>
      <div className="mt-3 space-y-2.5">
        {error && <ErrorNote>{error}</ErrorNote>}
        {!loading && rows.length === 0 && <Empty>No donations here yet.</Empty>}
        {rows.map((d) => (
          <Link key={d.id} to={`/donations/${d.id}`} className="card flex items-center gap-3 p-4 transition hover:border-gold-400/50">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-navy-800">{d.donor_name}</span>
              <span className="block text-[12.5px] text-muted">
                {purposeLabel[d.purpose]} · {niceDate(d.donated_on)}{d.receipt_no ? ` · ${d.receipt_no}` : ""}
              </span>
            </span>
            <span className="text-end">
              <span className="block font-bold text-navy-800">{rupees(Number(d.amount))}</span>
              <StatusPill status={d.status} />
            </span>
          </Link>
        ))}
      </div>
      <span className="lg:hidden"><Fab to="/donations/new" label="Add" /></span>
    </>
  );
}
