import { useMemo, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Donation, Expense } from "~/lib/types";
import { categoryLabel, fyOf, modeLabel, purposeLabel, rupees, statusLabel, today } from "~/lib/rules";
import { PageTitle } from "~/components/ui";

export default function Reports() {
  const { toast } = useApp();
  const { data } = useData(async (b) => ({ d: await b.listDonations(), e: await b.listExpenses() }), { d: [] as Donation[], e: [] as Expense[] });
  const years = useMemo(() => {
    const set = new Set([fyOf(today()), ...data.d.map((x) => fyOf(x.donated_on)), ...data.e.map((x) => fyOf(x.spent_on))]);
    return [...set].sort().reverse();
  }, [data]);
  const [fy, setFy] = useState(fyOf(today()));

  const d = data.d.filter((x) => x.status === "approved" && fyOf(x.donated_on) === fy);
  const e = data.e.filter((x) => x.status === "approved" && fyOf(x.spent_on) === fy);
  const sum = (xs: { amount: number }[]) => xs.reduce((a, x) => a + Number(x.amount), 0);
  const income = sum(d), spent = sum(e);
  const byPurpose = Object.entries(purposeLabel).map(([k, v]) => [v, sum(d.filter((x) => x.purpose === k))] as const).filter(([, n]) => n > 0);
  const byCategory = Object.entries(categoryLabel).map(([k, v]) => [v, sum(e.filter((x) => x.category === k))] as const).filter(([, n]) => n > 0);
  const cash = sum(d.filter((x) => x.mode === "cash"));

  async function exportExcel() {
    try {
      const { default: writeXlsxFile } = await import("write-excel-file/browser");
      const head = (t: string[]) => t.map((value) => ({ value, fontWeight: "bold" as const }));
      const donations = [
        head(["Receipt no", "Date", "Donor", "Company", "PAN", "Amount", "Mode", "Reference", "Purpose", "Status"]),
        ...data.d.filter((x) => fyOf(x.donated_on) === fy).map((x) => [
          { value: x.receipt_no ?? "" }, { value: x.donated_on }, { value: x.donor_name }, { value: x.company ?? "" }, { value: x.donor_pan ?? "" },
          { value: Number(x.amount), type: Number }, { value: modeLabel[x.mode] }, { value: x.reference ?? "" }, { value: purposeLabel[x.purpose] }, { value: statusLabel[x.status] },
        ]),
      ];
      const expenses = [
        head(["Date", "Paid to", "Category", "Amount", "Mode", "Reference", "Description", "Bill attached", "Status"]),
        ...data.e.filter((x) => fyOf(x.spent_on) === fy).map((x) => [
          { value: x.spent_on }, { value: x.paid_to }, { value: categoryLabel[x.category] }, { value: Number(x.amount), type: Number },
          { value: modeLabel[x.mode] }, { value: x.reference ?? "" }, { value: x.description ?? "" }, { value: x.bill_path ? "Yes" : "No" }, { value: statusLabel[x.status] },
        ]),
      ];
      const summary = [
        head(["Financial year", fy]),
        [{ value: "Total donations (approved)" }, { value: income, type: Number }],
        [{ value: "Total expenses (approved)" }, { value: spent, type: Number }],
        [{ value: "Surplus" }, { value: income - spent, type: Number }],
      ];
      await writeXlsxFile([
        { sheet: "Summary", data: summary },
        { sheet: "Donations", data: donations },
        { sheet: "Expenses", data: expenses },
      ] as never).toFile(`MFAF-accounts-${fy}.xlsx`);
    } catch (err) {
      toast((err as Error).message);
    }
  }

  return (
    <>
      <PageTitle title="Reports" />
      <div className="flex flex-wrap items-center gap-3">
        <label className="label flex items-center gap-2">Financial year
          <select className="field mt-0 w-auto" value={fy} onChange={(ev) => setFy(ev.target.value)}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <button type="button" className="btn-ghost ms-auto" onClick={exportExcel}><FileSpreadsheet className="h-5 w-5 text-emerald-700" /> Excel for CA</button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <Stat label="Donations" value={rupees(income)} tone="text-emerald-700" />
        <Stat label="Expenses" value={rupees(spent)} tone="text-rose-700" />
        <Stat label="Surplus" value={rupees(income - spent)} tone="text-navy-800" />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Breakdown title="Donations by purpose" rows={byPurpose} total={income} color="bg-emerald-500" />
        <Breakdown title="Expenses by category" rows={byCategory} total={spent} color="bg-rose-400" />
      </div>
      <p className="mt-4 text-[13px] text-muted">
        {d.length} donations and {e.length} expenses approved in {fy}. Cash donations: {rupees(cash)}. Only approved entries are counted.
      </p>
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="card p-3.5">
      <p className="text-[12.5px] text-muted">{label}</p>
      <p className={`mt-1 text-[17px] font-bold ${tone}`}>{value}</p>
    </div>
  );
}

function Breakdown({ title, rows, total, color }: { title: string; rows: readonly (readonly [string, number])[]; total: number; color: string }) {
  return (
    <section className="card p-5">
      <h2 className="font-semibold text-navy-800">{title}</h2>
      {rows.length === 0 && <p className="mt-3 text-[14px] text-muted">Nothing yet.</p>}
      <ul className="mt-3 space-y-3">
        {rows.map(([k, n]) => (
          <li key={k}>
            <div className="flex justify-between text-[14px]"><span>{k}</span><b>{rupees(n)}</b></div>
            <div className="mt-1 h-2 rounded-full bg-navy-800/5"><div className={`h-2 rounded-full ${color}`} style={{ width: `${(n / Math.max(total, 1)) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
