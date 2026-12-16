import { useState } from "react";
import { Check, X } from "lucide-react";

/** Approve / reject buttons with an optional note for rejection. */
export function ReviewBar({ onApprove, onReject }: { onApprove: () => Promise<void>; onReject: (note: string) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };
  if (rejecting)
    return (
      <div className="card space-y-3 p-4">
        <label className="label">Why are you rejecting it?<textarea className="field" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} autoFocus /></label>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost flex-1" onClick={() => setRejecting(false)}>Back</button>
          <button type="button" disabled={busy || !note.trim()} className="flex-1 rounded-full bg-red-600 px-5 py-2.5 font-semibold text-white disabled:opacity-50" onClick={() => run(() => onReject(note.trim()))}>Reject</button>
        </div>
      </div>
    );
  return (
    <div className="flex gap-2">
      <button type="button" disabled={busy} className="btn-ghost flex-1 text-red-700" onClick={() => setRejecting(true)}><X className="h-5 w-5" /> Reject</button>
      <button type="button" disabled={busy} className="btn-gold flex-1" onClick={() => run(onApprove)}><Check className="h-5 w-5" /> Approve</button>
    </div>
  );
}
