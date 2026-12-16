import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Check } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Row } from "~/lib/types";
import { Empty, PageTitle } from "~/components/ui";

/** Monthly ration checklist: tick each family when their kit is given. */
export default function Ration() {
  const { backend, session, changed, toast } = useApp();
  const [month, setMonth] = useState(new Date().toLocaleDateString("en-CA").slice(0, 7));
  const { data } = useData(async (b) => ({ people: await b.list("beneficiaries"), given: await b.list("ration") }), { people: [] as Row[], given: [] as Row[] });
  const [busy, setBusy] = useState<string | null>(null);

  const list = useMemo(() => data.people.filter((p) => p.active && p.monthly).sort((a, b) => String(a.area ?? "").localeCompare(String(b.area ?? "")) || String(a.name).localeCompare(String(b.name))), [data.people]);
  const givenMap = new Map(data.given.filter((g) => g.month === month).map((g) => [String(g.beneficiary_id), g]));
  const done = list.filter((p) => givenMap.has(p.id)).length;

  async function toggle(p: Row) {
    const g = givenMap.get(p.id);
    setBusy(p.id);
    try {
      if (g) {
        if (session!.member.role !== "admin") throw new Error("Only the admin can undo a ration entry.");
        await backend.remove("ration", g.id);
      } else {
        await backend.insert("ration", { beneficiary_id: p.id, month, given_on: new Date().toLocaleDateString("en-CA") });
      }
      changed();
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageTitle title="Monthly ration" back="/more" />
      <div className="card flex flex-wrap items-center gap-4 p-4">
        <label className="label flex items-center gap-2">Month
          <input type="month" className="field mt-0 w-auto" value={month} onChange={(e) => setMonth(e.target.value)} />
        </label>
        <div className="ms-auto text-end">
          <p className="text-2xl font-bold text-navy-800">{done}<span className="text-base text-muted"> / {list.length}</span></p>
          <p className="text-[12.5px] text-muted">families given</p>
        </div>
        <div className="h-2 w-full rounded-full bg-navy-800/5"><div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} /></div>
      </div>
      <div className="mt-4 space-y-2">
        {list.length === 0 && <Empty>No families on the monthly list. Add them in <Link className="underline" to="/m/beneficiaries">Beneficiaries</Link> and tick "On the monthly ration list".</Empty>}
        {list.map((p) => {
          const g = givenMap.get(p.id);
          return (
            <button key={p.id} type="button" disabled={busy === p.id} onClick={() => toggle(p)} className={`card flex w-full items-center gap-3 p-4 text-start transition ${g ? "border-emerald-200 bg-emerald-50/60" : ""}`}>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${g ? "border-emerald-600 bg-emerald-600 text-white" : "border-navy-800/20"}`}>{g && <Check className="h-5 w-5" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-navy-800">{String(p.name)}</span>
                <span className="block text-[12.5px] text-muted">{[p.area, p.family_members ? `${p.family_members} members` : ""].filter(Boolean).join(" · ")}</span>
              </span>
              {g && <span className="text-[12px] text-emerald-700">{new Date(String(g.given_on)).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}
