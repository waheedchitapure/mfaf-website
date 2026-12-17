import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { ChevronsUpDown, Home, LayoutGrid, LogOut, Repeat, UserRound, type LucideIcon } from "lucide-react";
import { LOOKS } from "~/lib/looks";
import { moduleByTable } from "~/lib/modules";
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
    { to: "/m/cases", label: "Cases", icon: LOOKS.cases.icon, color: LOOKS.cases.color },
    { to: "/money", label: "Money", icon: LOOKS.money.icon, color: LOOKS.money.color, badge: pending },
    { to: "/m/tasks", label: "Tasks", icon: LOOKS.tasks.icon, color: LOOKS.tasks.color },
    { to: "/more", label: "More", icon: LayoutGrid },
  ];
  const mod = (t: string) => {
    const m = moduleByTable(t)!;
    return { to: `/m/${m.path}`, label: m.title, icon: m.icon, color: LOOKS[t as keyof typeof LOOKS].color };
  };
  const groups: { title: string; items: { to: string; label: string; icon: LucideIcon; color?: string; badge?: number; end?: boolean }[] }[] = [
    { title: "", items: [{ to: "/", label: "Home", icon: Home, end: true }, { to: "/money", label: "Money", icon: LOOKS.money.icon, color: LOOKS.money.color, badge: pending }] },
    { title: "Help work", items: ["cases", "enquiries", "beneficiaries"].map(mod).concat({ to: "/ration", label: "Monthly ration", icon: LOOKS.ration.icon, color: LOOKS.ration.color }) },
    { title: "Team", items: ["tasks", "volunteers", "activities", "meetings"].map(mod) },
    { title: "Office", items: ["notices", "documents", "events"].map(mod) },
  ];

  return (
    <div className="min-h-svh lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col bg-navy-900 px-3 py-4 text-gold-100 lg:flex">
        <Brand />
        <nav className="no-scrollbar mt-4 min-h-0 flex-1 overflow-y-auto">
          {groups.map((g) => (
            <div key={g.title} className="mb-2">
              {g.title && <p className="px-3 pt-1 pb-1 text-[10.5px] font-bold tracking-[0.18em] text-gold-100/40 uppercase">{g.title}</p>}
              {g.items.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-[min(.5rem,0.75vh)] text-[14px] transition ${isActive ? "bg-gold-400/15 text-gold-200" : "text-gold-100/70 hover:bg-white/5"}`
                  }
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white" style={{ background: n.color ?? "#a9822f" }}>
                    <n.icon className="h-3.5 w-3.5" />
                  </span>
                  {n.label}
                  {!!n.badge && <span className="ms-auto rounded-full bg-gold-400 px-2 text-[11px] font-bold text-navy-900">{n.badge}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <AccountMenu variant="side" />
        {backend.mode === "demo" && <p className="mt-2 text-center text-[11.5px] text-gold-300/70">Demo · sample data, not real</p>}
      </aside>

      <div className="min-w-0 flex-1 pb-24 lg:pb-10">
        {/* mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between bg-navy-900 px-4 pt-[max(.75rem,env(safe-area-inset-top))] pb-3 text-gold-100 lg:hidden">
          <Brand />
          <AccountMenu variant="top" />
        </header>
        {backend.mode === "demo" && (
          <p className="bg-gold-100 px-4 py-1.5 text-center text-[12.5px] text-gold-700 lg:hidden">Demo · sample data, not real</p>
        )}
        <main className="mx-auto max-w-4xl px-4 py-5 lg:max-w-6xl lg:px-8 lg:py-7">{children}</main>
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
                <span
                  className="grid h-8 w-12 place-items-center rounded-full transition"
                  style={{
                    color: "color" in n ? n.color : "#0f2a44",
                    background: isActive ? `color-mix(in srgb, ${"color" in n ? n.color : "#c9a14a"} 18%, white)` : undefined,
                  }}
                >
                  <n.icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 2} />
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

/** Who is logged in, with switch / log out. Opens from the sidebar card or the top-bar chip. */
function AccountMenu({ variant }: { variant: "side" | "top" }) {
  const { session, backend } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const m = session!.member;

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const logout = async () => {
    setOpen(false);
    nav("/", { replace: true });
    await backend.signOut();
  };
  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-start text-[14px] hover:bg-navy-800/5";

  return (
    <div ref={ref} className="relative">
      {variant === "side" ? (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-2 flex w-full items-center gap-2.5 rounded-xl bg-white/5 p-2.5 text-start hover:bg-white/10">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-400 font-bold text-navy-900">{m.full_name.slice(0, 1)}</span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[13px] font-semibold">{m.full_name}</span>
            <span className="block text-[11.5px] text-gold-100/60">{roleLabel[m.role]}</span>
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-60" />
        </button>
      ) : (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Account" className="flex items-center gap-2 rounded-full bg-white/10 py-1 ps-1 pe-3 text-[12px]">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-400 font-bold text-navy-900">{m.full_name.slice(0, 1)}</span>
          {roleLabel[m.role]}
        </button>
      )}
      {open && (
        <div role="menu" className={`absolute z-50 w-56 rounded-xl border border-navy-800/10 bg-white p-1.5 text-navy-800 shadow-2xl ${variant === "side" ? "bottom-full left-0 mb-2" : "top-full right-0 mt-2"}`}>
          <p className="border-b border-navy-800/10 px-3 py-2">
            <span className="block truncate text-[13.5px] font-semibold">{m.full_name}</span>
            <span className="block truncate text-[12px] text-muted">{m.email}</span>
          </p>
          <Link to="/more" role="menuitem" className={item} onClick={() => setOpen(false)}>
            <UserRound className="h-4 w-4 text-gold-600" /> Profile and settings
          </Link>
          {backend.mode === "demo" && (
            <button type="button" role="menuitem" className={item} onClick={logout}>
              <Repeat className="h-4 w-4 text-gold-600" /> Switch role
            </button>
          )}
          <button type="button" role="menuitem" className={`${item} text-red-700`} onClick={logout}>
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <img src={`${base}logo-mark.png`} alt="" className="h-9 w-9 rounded-[22%]" />
      <span className="leading-none">
        <span className="block font-brand text-[14px] font-bold tracking-wider text-brand-gold">MFAF</span>
        <span className="block text-[11px] text-gold-100/60">Members</span>
      </span>
    </span>
  );
}
