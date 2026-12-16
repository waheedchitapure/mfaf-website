import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { Briefcase, ClipboardList, Home, Menu, Wallet } from "lucide-react";
import { MODULES } from "~/lib/modules";
import { useApp, useData } from "~/lib/app";
import { roleLabel } from "~/lib/rules";

const base = import.meta.env.BASE_URL;

export function Layout({ children }: { children: ReactNode }) {
  const { session, backend } = useApp();
  const manager = session!.member.role !== "member";
  const { data: pending } = useData(async (b) => {
    if (!manager) return 0;
    const [d, e] = await Promise.all([b.listDonations(), b.listExpenses()]);
    return d.filter((x) => x.status === "pending").length + e.filter((x) => x.status === "pending").length;
  }, 0);

  const nav = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/m/cases", label: "Cases", icon: Briefcase },
    { to: "/money", label: "Money", icon: Wallet, badge: pending },
    { to: "/m/tasks", label: "Tasks", icon: ClipboardList },
    { to: "/more", label: "More", icon: Menu },
  ];
  const sideNav = [
    nav[0],
    nav[2],
    ...MODULES.map((m) => ({ to: `/m/${m.path}`, label: m.title, icon: m.icon })),
    { to: "/more", label: "More", icon: Menu },
  ];

  return (
    <div className="min-h-svh lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col bg-navy-900 p-5 text-gold-100 lg:flex">
        <Brand />
        <nav className="mt-6 flex flex-col gap-0.5 overflow-y-auto">
          {sideNav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={"end" in n}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition ${isActive ? "bg-gold-400/15 text-gold-200" : "text-gold-100/70 hover:bg-white/5"}`
              }
            >
              <n.icon className="h-5 w-5" />
              {n.label}
              {"badge" in n && Number(n.badge) > 0 && <span className="ms-auto rounded-full bg-gold-400 px-2 text-[12px] font-bold text-navy-900">{String(n.badge)}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-xl bg-white/5 p-3 text-[13px]">
          <p className="font-semibold text-gold-100">{session!.member.full_name}</p>
          <p className="text-gold-100/60">{roleLabel[session!.member.role]}</p>
        </div>
        {backend.mode === "demo" && <p className="mt-3 text-[12px] text-gold-300/70">Demo mode · data stays in this browser</p>}
      </aside>

      <div className="min-w-0 flex-1 pb-24 lg:pb-10">
        {/* mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between bg-navy-900 px-4 pt-[max(.75rem,env(safe-area-inset-top))] pb-3 text-gold-100 lg:hidden">
          <Brand />
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[12px]">{roleLabel[session!.member.role]}</span>
        </header>
        {backend.mode === "demo" && (
          <p className="bg-gold-100 px-4 py-1.5 text-center text-[12.5px] text-gold-700 lg:hidden">Demo mode · data stays on this phone</p>
        )}
        <main className="mx-auto max-w-4xl px-4 py-5 lg:px-8 lg:py-8">{children}</main>
      </div>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-navy-800/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={"end" in n}
            className={({ isActive }) => `relative flex flex-col items-center gap-0.5 py-2.5 text-[11.5px] ${isActive ? "text-navy-800 font-semibold" : "text-muted"}`}
          >
            {({ isActive }) => (
              <>
                <span className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? "bg-gold-200/70" : ""}`}>
                  <n.icon className="h-5 w-5" />
                </span>
                {n.label}
                {"badge" in n && Number(n.badge) > 0 && (
                  <span className="absolute top-1.5 right-[calc(50%-22px)] min-w-5 rounded-full bg-red-600 px-1 text-center text-[11px] font-bold text-white">{String(n.badge)}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <img src={`${base}favicon.svg`} alt="" className="h-9 w-9" />
      <span className="leading-none">
        <span className="block text-[14px] font-bold tracking-wider text-gold-200">MFAF</span>
        <span className="block text-[11px] text-gold-100/60">Members</span>
      </span>
    </span>
  );
}
