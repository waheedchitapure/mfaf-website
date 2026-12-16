import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Member, Row, TableName } from "~/lib/types";

/** Running updates on a record: "Called the family", "Hospital confirmed bill", ... */
export function Notes({ entity, id }: { entity: TableName; id: string }) {
  const { backend, changed, toast } = useApp();
  const { data } = useData(async (b) => ({ notes: (await b.list("notes")).filter((n) => n.entity === entity && n.entity_id === id), members: await b.listMembers() }), { notes: [] as Row[], members: [] as Member[] });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const who = (uid: unknown) => data.members.find((m) => m.user_id === uid)?.full_name ?? "Team";

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await backend.insert("notes", { entity, entity_id: id, body: text.trim() });
      setText("");
      changed();
    } catch (err) {
      toast((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const notes = [...data.notes].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
  return (
    <section className="card p-5">
      <h2 className="font-semibold text-navy-800">Updates</h2>
      <ol className="mt-3 space-y-3">
        {notes.length === 0 && <li className="text-[14px] text-muted">No updates yet.</li>}
        {notes.map((n) => (
          <li key={n.id} className="rounded-xl bg-ivory p-3">
            <p className="whitespace-pre-wrap text-[14.5px] text-ink">{String(n.body)}</p>
            <p className="mt-1 text-[12px] text-muted">{who(n.created_by)} · {new Date(String(n.created_at)).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
          </li>
        ))}
      </ol>
      <form onSubmit={add} className="mt-3 flex gap-2">
        <input className="field mt-0" placeholder="Write an update…" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} />
        <button className="btn-gold shrink-0 px-4" disabled={busy || !text.trim()} aria-label="Add update"><Send className="h-5 w-5" /></button>
      </form>
    </section>
  );
}
