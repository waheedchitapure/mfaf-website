import { useState } from "react";
import { FileText, ImageIcon, Paperclip } from "lucide-react";
import { useApp, useData } from "~/lib/app";
import type { Row, TableName } from "~/lib/types";

const MAX = 10 * 1024 * 1024;

/** Photos, bills and papers attached to a record. */
export function Attachments({ entity, id }: { entity: TableName; id: string }) {
  const { backend, changed, toast } = useApp();
  const { data } = useData(async (b) => (await b.list("attachments")).filter((a) => a.entity === entity && a.entity_id === id), [] as Row[]);
  const [busy, setBusy] = useState(false);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        if (file.size > MAX) {
          toast(`${file.name} is larger than 10 MB`);
          continue;
        }
        const path = await backend.upload(file);
        await backend.insert("attachments", { entity, entity_id: id, path, name: file.name, size: file.size, mime: file.type });
      }
      changed();
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const openFile = async (path: string) => {
    try {
      window.open(await backend.fileUrl(path), "_blank", "noopener");
    } catch (e) {
      toast((e as Error).message);
    }
  };

  return (
    <section className="card p-5">
      <h2 className="font-semibold text-navy-800">Files and photos</h2>
      <ul className="mt-3 space-y-2">
        {data.length === 0 && <li className="text-[14px] text-muted">Nothing attached yet.</li>}
        {data.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => openFile(String(a.path))} className="flex w-full items-center gap-3 rounded-xl bg-ivory p-3 text-start hover:bg-gold-100/60">
              {String(a.mime).startsWith("image/") ? <ImageIcon className="h-5 w-5 text-gold-600" /> : <FileText className="h-5 w-5 text-gold-600" />}
              <span className="min-w-0 flex-1 truncate text-[14.5px] text-navy-800">{String(a.name)}</span>
              <span className="text-[12px] text-muted">{Math.ceil(Number(a.size) / 1024)} KB</span>
            </button>
          </li>
        ))}
      </ul>
      <label className={`btn-ghost mt-3 w-full cursor-pointer ${busy ? "opacity-50" : ""}`}>
        <Paperclip className="h-5 w-5" /> {busy ? "Uploading…" : "Add photo or file"}
        <input type="file" multiple accept="image/*,application/pdf" className="sr-only" disabled={busy} onChange={(e) => add(e.target.files)} />
      </label>
    </section>
  );
}
