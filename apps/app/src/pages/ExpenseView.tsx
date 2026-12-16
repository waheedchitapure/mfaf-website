import { useParams } from "react-router";
import { FileText } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Expense } from "~/lib/types";
import { categoryLabel, modeLabel, niceDate, rupees } from "~/lib/rules";
import { ErrorNote, PageTitle, StatusPill } from "~/components/ui";
import { ReviewBar } from "~/components/Review";

export default function ExpenseView() {
  const { id } = useParams();
  const { backend, session, changed, toast } = useApp();
  const { data, error, loading } = useData((b) => b.listExpenses(), [] as Expense[]);
  const e = data.find((x) => x.id === id);
  if (loading) return <p className="text-muted">Loading…</p>;
  if (!e) return <><PageTitle title="Expense" back="/expenses" /><ErrorNote>{error ?? "Not found."}</ErrorNote></>;
  const manager = session!.member.role !== "member";

  const review = async (status: "approved" | "rejected", note?: string) => {
    try {
      await backend.reviewExpense(e.id, status, note);
      changed();
      toast(`Expense ${status}`);
    } catch (err) {
      toast((err as Error).message);
    }
  };
  const openBill = async () => {
    try {
      window.open(await backend.billUrl(e.bill_path!), "_blank", "noopener");
    } catch (err) {
      toast((err as Error).message);
    }
  };

  const rows: [string, string | null][] = [
    ["Date", niceDate(e.spent_on)],
    ["Category", categoryLabel[e.category]],
    ["Paid by", modeLabel[e.mode]],
    ["Reference", e.reference],
    ["For", e.description],
    ["Review note", e.review_note],
  ];
  return (
    <>
      <PageTitle title="Expense" back="/expenses" />
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-muted">Paid to</p>
            <p className="text-xl font-bold text-navy-800">{e.paid_to}</p>
          </div>
          <StatusPill status={e.status} />
        </div>
        <p className="mt-4 text-[32px] font-bold text-navy-800">{rupees(Number(e.amount))}</p>
        <dl className="mt-4 divide-y divide-navy-800/5 text-[14.5px]">
          {rows.filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-end font-medium text-navy-800">{v}</dd></div>
          ))}
        </dl>
        {e.bill_path ? (
          <button type="button" className="btn-ghost mt-3 w-full" onClick={openBill}><FileText className="h-5 w-5" /> View bill</button>
        ) : (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-800">No bill attached. Audits need a bill for every expense.</p>
        )}
      </div>
      {manager && e.status === "pending" && <div className="mt-4"><ReviewBar onApprove={() => review("approved")} onReject={(n) => review("rejected", n)} /></div>}
    </>
  );
}
