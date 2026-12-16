import { useState } from "react";
import { useParams } from "react-router";
import { Download, Share2, Ban } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Donation } from "~/lib/types";
import { modeLabel, niceDate, purposeLabel, rupees } from "~/lib/rules";
import { ErrorNote, PageTitle, StatusPill } from "~/components/ui";
import { ReviewBar } from "~/components/Review";

export default function DonationView() {
  const { id } = useParams();
  const { backend, session, changed, toast } = useApp();
  const { data, error, loading } = useData((b) => b.listDonations(), [] as Donation[]);
  const [busy, setBusy] = useState(false);
  const d = data.find((x) => x.id === id);
  const manager = session!.member.role !== "member";

  if (loading) return <p className="text-muted">Loading…</p>;
  if (!d) return <><PageTitle title="Donation" back="/donations" /><ErrorNote>{error ?? "Not found."}</ErrorNote></>;

  const review = async (status: "approved" | "rejected" | "cancelled", note?: string) => {
    try {
      await backend.reviewDonation(d.id, status, note);
      changed();
      toast(`Donation ${status}`);
    } catch (e) {
      toast((e as Error).message);
    }
  };

  async function pdf(share: boolean) {
    setBusy(true);
    try {
      const { receiptPdf } = await import("~/lib/receipt");
      const blob = await receiptPdf(d!);
      const name = `${d!.receipt_no!.replace(/\//g, "-")}.pdf`;
      const file = new File([blob], name, { type: "application/pdf" });
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `Receipt ${d!.receipt_no}`, text: `Thank you for your donation to Mercy For All Foundation. Receipt ${d!.receipt_no}.` });
      } else {
        const url = URL.createObjectURL(blob);
        const a = Object.assign(document.createElement("a"), { href: url, download: name });
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        if (share) toast("Sharing is not available here, so the PDF was downloaded.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const rows: [string, string | null | undefined][] = [
    ["Receipt no.", d.receipt_no ?? "Given after approval"],
    ["Date", niceDate(d.donated_on)],
    ["Purpose", purposeLabel[d.purpose]],
    ["Paid by", modeLabel[d.mode]],
    ["Reference", d.reference],
    ["Company", d.company],
    ["PAN", d.donor_pan],
    ["Phone", d.donor_phone],
    ["Address", d.donor_address],
    ["Notes", d.notes],
    ["Review note", d.review_note],
  ];

  return (
    <>
      <PageTitle title="Donation" back="/donations" />
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-muted">From</p>
            <p className="text-xl font-bold text-navy-800">{d.donor_name}</p>
          </div>
          <StatusPill status={d.status} />
        </div>
        <p className="mt-4 text-[32px] font-bold text-navy-800">{rupees(Number(d.amount))}</p>
        <dl className="mt-4 divide-y divide-navy-800/5 text-[14.5px]">
          {rows.filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted">{k}</dt>
              <dd className="text-end font-medium text-navy-800">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-4 space-y-3">
        {d.status === "approved" && d.receipt_no && (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} className="btn-ghost" onClick={() => pdf(false)}><Download className="h-5 w-5" /> Receipt PDF</button>
            <button type="button" disabled={busy} className="btn-gold" onClick={() => pdf(true)}><Share2 className="h-5 w-5" /> Share</button>
          </div>
        )}
        {manager && d.status === "pending" && <ReviewBar onApprove={() => review("approved")} onReject={(n) => review("rejected", n)} />}
        {manager && d.status === "approved" && (
          <button
            type="button"
            className="w-full py-2 text-[14px] text-red-700 underline"
            onClick={() => {
              const why = prompt("Cancel this receipt? Write the reason:");
              if (why?.trim()) review("cancelled", why.trim());
            }}
          >
            <Ban className="me-1 inline h-4 w-4" /> Cancel receipt
          </button>
        )}
      </div>
    </>
  );
}
