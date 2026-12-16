import { Link } from "react-router";
import { BarChart3, ChevronRight, Download, History, LogOut, RotateCcw, Users } from "lucide-react";
import { useApp } from "~/lib/app";
import { roleLabel } from "~/lib/rules";

export default function More() {
  const { backend, session } = useApp();
  const m = session!.member;
  const items = [
    { to: "/reports", label: "Reports and Excel", icon: BarChart3, show: true },
    { to: "/members", label: "Members", icon: Users, show: m.role === "admin" },
    { to: "/activity", label: "Activity log", icon: History, show: m.role === "admin" },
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
      <div className="card mt-4 divide-y divide-navy-800/5">
        {items.filter((i) => i.show).map((i) => (
          <Link key={i.to} to={i.to} className="flex items-center gap-3 p-4 hover:bg-navy-800/[.02]">
            <i.icon className="h-5 w-5 text-gold-600" />
            <span className="flex-1 font-medium text-navy-800">{i.label}</span>
            <ChevronRight className="h-5 w-5 text-muted" />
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
          <button
            type="button"
            className="w-full py-2 text-[13.5px] text-muted underline"
            onClick={async () => {
              if (confirm("Delete all demo data in this browser?")) (await import("~/lib/demo")).resetDemo();
            }}
          >
            <RotateCcw className="me-1 inline h-4 w-4" /> Reset demo data
          </button>
        )}
      </div>
    </>
  );
}
