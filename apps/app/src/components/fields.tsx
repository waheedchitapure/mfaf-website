import type { Field, Tone } from "~/lib/modules";
import type { Member, Row } from "~/lib/types";
import { niceDate, rupees } from "~/lib/rules";

const toneClass: Record<Tone["tone"], string> = {
  grey: "bg-slate-200 text-slate-700",
  blue: "bg-sky-100 text-sky-800",
  amber: "bg-amber-100 text-amber-800",
  green: "bg-emerald-100 text-emerald-800",
  red: "bg-red-100 text-red-800",
  violet: "bg-violet-100 text-violet-800",
};
export function TonePill({ tone }: { tone?: Tone }) {
  if (!tone) return null;
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${toneClass[tone.tone]}`}>{tone.label}</span>;
}

/** One form control for a module field. */
export function FieldInput({ f, value, members, cases }: { f: Field; value: unknown; members: Member[]; cases: Row[] }) {
  const common = { name: f.key, required: f.required, className: "field", placeholder: f.placeholder };
  const v = value == null ? "" : String(value);
  let control;
  switch (f.type) {
    case "textarea":
      control = <textarea {...common} rows={3} defaultValue={v} maxLength={2000} />;
      break;
    case "number":
      control = <input {...common} type="number" inputMode="numeric" min="0" step="1" defaultValue={v} />;
      break;
    case "money":
      control = <input {...common} type="number" inputMode="decimal" min="0" step="0.01" defaultValue={v} />;
      break;
    case "date":
      control = <input {...common} type="date" defaultValue={v} />;
      break;
    case "phone":
      control = <input {...common} type="tel" inputMode="tel" maxLength={15} defaultValue={v} />;
      break;
    case "email":
      control = <input {...common} type="email" maxLength={120} defaultValue={v} />;
      break;
    case "select":
      control = (
        <select {...common} defaultValue={v}>
          <option value="">Select</option>
          {Object.entries(f.options ?? {}).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      );
      break;
    case "member":
      control = (
        <select {...common} defaultValue={v}>
          <option value="">Nobody yet</option>
          {members.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
        </select>
      );
      break;
    case "case":
      control = (
        <select {...common} defaultValue={v}>
          <option value="">None</option>
          {cases.map((c) => <option key={c.id} value={c.id}>{String(c.title)}</option>)}
        </select>
      );
      break;
    case "checkbox":
      return (
        <label className={`flex items-start gap-3 rounded-xl bg-ivory p-3 text-[14.5px] text-navy-800 ${f.wide ? "sm:col-span-2" : ""}`}>
          <input type="checkbox" name={f.key} required={f.required} defaultChecked={!!value} className="mt-0.5 h-5 w-5 shrink-0 accent-navy-800" />
          {f.label}
        </label>
      );
    default:
      control = <input {...common} maxLength={200} defaultValue={v} />;
  }
  return (
    <label className={`label ${f.wide ? "sm:col-span-2" : ""}`}>
      {f.label}{f.required ? " *" : ""}
      {control}
      {f.hint && <span className="mt-1 block text-[12px] font-normal text-muted">{f.hint}</span>}
    </label>
  );
}

/** Read a submitted form into a record using the field types. */
export function readForm(form: HTMLFormElement, fields: Field[]) {
  const fd = new FormData(form);
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const raw = String(fd.get(f.key) ?? "").trim();
    if (f.type === "checkbox") out[f.key] = fd.get(f.key) === "on";
    else if (f.type === "number") out[f.key] = raw === "" ? null : parseInt(raw, 10);
    else if (f.type === "money") out[f.key] = raw === "" ? null : Number(raw);
    else out[f.key] = raw === "" ? null : raw;
  }
  return out;
}

/** Human-readable value for the detail page. */
export function showValue(f: Field, v: unknown, members: Member[], cases: Row[]): string | null {
  if (v == null || v === "") return null;
  switch (f.type) {
    case "checkbox": return v ? "Yes" : "No";
    case "money": return rupees(Number(v));
    case "date": return niceDate(String(v));
    case "select": return f.options?.[String(v)] ?? String(v);
    case "member": return members.find((m) => m.id === v)?.full_name ?? "Former member";
    case "case": return String(cases.find((c) => c.id === v)?.title ?? "Case");
    default: return String(v);
  }
}
