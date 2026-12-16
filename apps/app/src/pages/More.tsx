import { Link } from "react-router";
import { Download, History, LogOut, PackageOpen, RotateCcw, Users } from "lucide-react";
import { useApp } from "~/lib/app";
import { MODULES } from "~/lib/modules";
import { roleLabel } from "~/lib/rules";

export default function More() {
  const { backend, session } = useApp();
  const m = session!.member;
  const tiles = [
    ...MODULES.map((d) => ({ to: `/m/${d.path}`, label: d.title, icon: d.icon })),
    { to: "/ration", label: "Monthly ration", icon: PackageOpen },
    ...(m.role === "admin" ? [{ to: "/members", label: "Members", icon: Users }, { to: "/activity", label: "Activity log", icon: History }] : []),
  ];
  return (
    <>
      <div className="card flex items-center gap-4 p-5">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-navy-800 text-xl font-bold text-gold-200">{m.full_name.slice(0, 1)}</span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-navy-800">{m.full_name}</p>
          <p className="truncate text-[13.5px] text-muted">{m.email || "Demo user"} · {roleLabel[m.role]}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="card flex flex-col items-center gap-2 p-4 text-center transition hover:border-gold-400/50">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-navy-800 text-gold-300"><t.icon className="h-5 w-5" /></span>
            <span className="text-[13px] font-medium leading-tight text-navy-800">{t.label}</span>
          </Link>
        ))}
      </div>

      <div className="card mt-4 p-5">
        <p className="flex items-center gap-2 font-semibold text-navy-800"><Download className="h-5 w-5 text-gold-600" /> Install on your phone</p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-[14px] text-muted">
          <li>Android (Chrome): menu ⋮ → <b>Add to Home screen</b> / <b>Install app</b></li>
          <li>iPhone (Safari): Share → <b>Add to Home Screen</b></li>
        </ul>
        <p className="mt-2 text-[13px] text-muted">No Play Store needed. It opens like a normal app.</p>
      </div>

      <div className="mt-4 space-y-2">
        <button type="button" className="btn-ghost w-full text-red-700" onClick={() => backend.signOut()}><LogOut className="h-5 w-5" /> Log out</button>
        {backend.mode === "demo" && (
          <button type="button" className="w-full py-2 text-[13.5px] text-muted underline" onClick={async () => { if (confirm("Delete all demo data in this browser?")) (await import("~/lib/demo")).resetDemo(); }}>
            <RotateCcw className="me-1 inline h-4 w-4" /> Reset demo data
          </button>
        )}
      </div>
    </>
  );
}
