import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useApp } from "~/lib/app";
import type { DonationInput, Mode, Purpose } from "~/lib/types";
import { CASH_LIMIT, modeLabel, purposeLabel, today, validateDonation } from "~/lib/rules";
import { ErrorNote, PageTitle } from "~/components/ui";

export default function DonationNew() {
  const { backend, session, changed, toast } = useApp();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("upi");
  const manager = session!.member.role !== "member";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const input: DonationInput = {
      donated_on: s("donated_on"),
      donor_name: s("donor_name"),
      donor_pan: s("donor_pan").toUpperCase() || null,
      donor_phone: s("donor_phone") || null,
      donor_address: s("donor_address") || null,
      company: s("company") || null,
      amount: Number(s("amount")),
      mode,
      reference: s("reference") || null,
      purpose: s("purpose") as Purpose,
      notes: s("notes") || null,
    };
    setError(null);
    try {
      validateDonation(input);
      setBusy(true);
      const row = await backend.addDonation(input);
      changed();
      toast(manager ? "Donation saved and approved" : "Donation saved. Waiting for approval.");
      nav(`/donations/${row.id}`, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title="New donation" back="/donations" />
      <form onSubmit={onSubmit} className="card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="label">Donor name *<input name="donor_name" required maxLength={100} className="field" /></label>
          <label className="label">Amount (₹) *<input name="amount" type="number" inputMode="decimal" min="1" step="0.01" required className="field" /></label>
          <label className="label">Date *<input name="donated_on" type="date" required defaultValue={today()} max={today()} className="field" /></label>
          <label className="label">Purpose
            <select name="purpose" defaultValue="general" className="field">
              {Object.entries(purposeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>

        <fieldset>
          <legend className="label">Paid by *</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {(Object.keys(modeLabel) as Mode[]).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-xl border px-2 py-2.5 text-[13.5px] font-medium ${mode === m ? "border-navy-800 bg-navy-800 text-gold-200" : "border-navy-800/15 bg-white text-muted"}`}>
                {modeLabel[m].replace(" transfer", "")}
              </button>
            ))}
          </div>
          {mode === "cash" && <p className="mt-2 text-[13px] text-amber-800">Cash above ₹{CASH_LIMIT.toLocaleString("en-IN")} is not allowed by law.</p>}
        </fieldset>
        {mode !== "cash" && (
          <label className="label">{mode === "cheque" ? "Cheque number" : "UTR / transaction ID"}<input name="reference" maxLength={60} className="field" /></label>
        )}

        <details className="rounded-xl bg-ivory p-4">
          <summary className="cursor-pointer text-[14px] font-semibold text-navy-800">Donor details for receipt (PAN, phone, address)</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="label">PAN<input name="donor_pan" maxLength={10} placeholder="ABCDE1234F" className="field uppercase" /></label>
            <label className="label">Phone<input name="donor_phone" type="tel" inputMode="tel" maxLength={15} className="field" /></label>
            <label className="label">Company (for CSR)<input name="company" maxLength={100} className="field" /></label>
            <label className="label sm:col-span-2">Address<textarea name="donor_address" rows={2} maxLength={200} className="field" /></label>
          </div>
          <p className="mt-3 text-[12.5px] text-muted">Only admin and approvers can see PAN, phone and address.</p>
        </details>

        <label className="label">Notes<textarea name="notes" rows={2} maxLength={300} className="field" /></label>

        {error && <ErrorNote>{error}</ErrorNote>}
        <button className="btn-gold w-full" disabled={busy}>{busy ? "Saving…" : "Save donation"}</button>
        {!manager && <p className="text-center text-[13px] text-muted">An approver will check this entry. The receipt number is given after approval.</p>}
      </form>
    </>
  );
}
