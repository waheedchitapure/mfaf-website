import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { Search } from "lucide-react";
import { Check } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import { moduleByPath } from "~/lib/modules";
import { canWrite } from "~/lib/policy";
import type { Member, Row } from "~/lib/types";
import { Empty, ErrorNote, Fab, PageTitle } from "~/components/ui";
import { TonePill } from "~/components/fields";

export default function ModuleList() {
  const { module: path = "" } = useParams();
  const def = moduleByPath(path);
  const { session, backend, changed, toast } = useApp();
  const { data, error, loading } = useData(async (b) => (def ? { rows: await b.list(def.table), members: await b.listMembers() } : { rows: [], members: [] }), { rows: [] as Row[], members: [] as Member[] });
  const [filter, setFilter] = useState(0);
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    if (!def) return [];
    const f = def.filters?.[filter];
    const needle = q.trim().toLowerCase();
    const list = data.rows.filter((r) => (!f || f.test(r, session!)) && (!needle || Object.values(r).some((v) => typeof v === "string" && v.toLowerCase().includes(needle))));
    const key = def.dateKey;
    return key ? [...list].sort((a, b) => String(b[key] ?? "").localeCompare(String(a[key] ?? ""))) : list;
  }, [data.rows, def, filter, q, session]);

  if (!def) return <Navigate to="/" replace />;
  const writable = canWrite(def.table, session!.member.role);
  const who = (id: unknown) => data.members.find((m) => m.id === id)?.full_name;

  return (
    <>
      <PageTitle title={def.title} back="/more" action={writable && <span className="hidden lg:block"><Fab to={`/m/${def.path}/new`} label="Add" /></span>} />
      <p className="-mt-3 mb-4 text-[14px] text-muted">{def.intro}</p>
      <label className="relative block">
        <Search className="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted" />
        <input className="field mt-0 pl-11" placeholder={`Search ${def.title.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {def.filters && (
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
          {def.filters.map((f, i) => {
            const n = data.rows.filter((r) => f.test(r, session!)).length;
            return (
              <button key={f.label} type="button" onClick={() => setFilter(i)} className={`shrink-0 rounded-full px-4 py-1.5 text-[14px] ${filter === i ? "bg-navy-800 text-gold-200" : "border border-navy-800/10 bg-white text-muted"}`}>
                {f.label} <span className="opacity-70">{n}</span>
              </button>
            );
          })}
        </div>
      )}
      <div className="mt-4 space-y-2.5">
        {error && <ErrorNote>{error}</ErrorNote>}
        {!loading && rows.length === 0 && <Empty>Nothing here yet.{writable ? " Tap Add to create the first one." : ""}</Empty>}
        {rows.map((r) => {
          const tone = def.status ? def.status.values[String(r[def.status.key])] : undefined;
          const owner = who(r.assigned_to);
          return (
            <Link key={r.id} to={`/m/${def.path}/${r.id}`} className="card flex items-start gap-3 p-4 transition hover:border-gold-400/50">
              {def.table === "tasks" && (
                <button
                  type="button"
                  aria-label={r.status === "done" ? "Mark not done" : "Mark done"}
                  onClick={async (e) => {
                    e.preventDefault();
                    try {
                      await backend.update("tasks", r.id, { status: r.status === "done" ? "todo" : "done" });
                      changed();
                    } catch (err) {
                      toast((err as Error).message);
                    }
                  }}
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${r.status === "done" ? "border-emerald-600 bg-emerald-600 text-white" : "border-navy-800/25"}`}
                >
                  {r.status === "done" && <Check className="h-4 w-4" />}
                </button>
              )}
              {r.priority === "urgent" && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" title="Urgent" />}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-navy-800">{def.titleOf(r) || "Untitled"}</span>
                <span className="block truncate text-[12.5px] text-muted">{def.subtitleOf?.(r)}</span>
                {owner && <span className="mt-1 block text-[12px] text-gold-700">→ {owner}</span>}
              </span>
              <TonePill tone={tone} />
            </Link>
          );
        })}
      </div>
      {writable && <span className="lg:hidden"><Fab to={`/m/${def.path}/new`} label="Add" /></span>}
    </>
  );
}
