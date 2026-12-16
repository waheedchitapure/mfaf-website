import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Camera } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Row } from "~/lib/types";
import type { Category, ExpenseInput, Mode } from "~/lib/types";
import { categoryLabel, modeLabel, today } from "~/lib/rules";
import { ErrorNote, PageTitle } from "~/components/ui";

const MAX_BILL = 8 * 1024 * 1024;

export default function ExpenseNew() {
  const { backend, session, changed, toast } = useApp();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bill, setBill] = useState<File | null>(null);
  const manager = session!.member.role !== "member";
  const [params] = useSearchParams();
  const { data: cases } = useData(async (b) => (await b.list("cases")).filter((c) => !["closed", "rejected"].includes(String(c.status))), [] as Row[]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const input: ExpenseInput = {
      spent_on: s("spent_on"),
      category: s("category") as Category,
      paid_to: s("paid_to"),
      amount: Number(s("amount")),
      mode: s("mode") as Mode,
      reference: s("reference") || null,
      description: s("description") || null,
      case_id: s("case_id") || null,
    };
    setError(null);
    if (!(input.amount > 0)) return setError("Amount must be more than 0.");
    if (bill && bill.size > MAX_BILL) return setError("The bill file is larger than 8 MB. Please take a smaller photo.");
    if (!bill && input.mode === "cash") return setError("Cash expenses need a bill or voucher photo.");
    setBusy(true);
    try {
      const row = await backend.addExpense(input, bill);
      changed();
      toast(manager ? "Expense saved and approved" : "Expense saved. Waiting for approval.");
      nav(`/expenses/${row.id}`, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title="New expense" back="/expenses" />
      <form onSubmit={onSubmit} className="card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="label">Paid to (hospital, school, shop) *<input name="paid_to" required maxLength={100} className="field" /></label>
          <label className="label">Amount (₹) *<input name="amount" type="number" inputMode="decimal" min="1" step="0.01" required className="field" /></label>
          <label className="label">Date *<input name="spent_on" type="date" required defaultValue={today()} max={today()} className="field" /></label>
          <label className="label">Category *
            <select name="category" required defaultValue="" className="field">
              <option value="" disabled>Select</option>
              {Object.entries(categoryLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="label">Paid by *
            <select name="mode" defaultValue="bank" className="field">
              {Object.entries(modeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="label">UTR / cheque no.<input name="reference" maxLength={60} className="field" /></label>
          <label className="label sm:col-span-2">For case (optional)
            <select name="case_id" key={cases.length} defaultValue={params.get("case_id") ?? ""} className="field">
              <option value="">Not linked to a case</option>
              {cases.map((c) => <option key={c.id} value={c.id}>{String(c.title)}</option>)}
            </select>
          </label>
        </div>
        <label className="label">What was it for?<textarea name="description" rows={2} maxLength={300} placeholder="e.g. School fees for 1 student, Class 8" className="field" /></label>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-navy-800/15 p-4 text-[14.5px] text-muted hover:border-gold-400">
          <Camera className="h-6 w-6 text-gold-600" />
          <span className="flex-1">{bill ? <b className="text-navy-800">{bill.name}</b> : "Add bill photo or PDF"}</span>
          <input type="file" accept="image/*,application/pdf" capture="environment" className="sr-only" onChange={(e) => setBill(e.target.files?.[0] ?? null)} />
        </label>

        {error && <ErrorNote>{error}</ErrorNote>}
        <button className="btn-gold w-full" disabled={busy}>{busy ? "Saving…" : "Save expense"}</button>
        <p className="text-center text-[12.5px] text-muted">Rule: fees and hospital bills are paid directly to the school or hospital.</p>
      </form>
    </>
  );
}
