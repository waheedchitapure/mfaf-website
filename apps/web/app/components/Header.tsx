import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { Globe, Menu, X, Heart } from "lucide-react";
import { langs, localePath, samePath, switchLang, useLang } from "~/i18n";
import { LogoMark, Wordmark } from "./Logo";
import { scrollToId } from "./MotionLayer";

export function Header() {
  const { lang, t } = useLang();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const home = localePath(lang, "/");
  const onHome = samePath(pathname, home);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // Close on Escape and pause page scroll while the menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const items = [
    { id: "work", label: t.nav.work },
    { id: "approach", label: t.nav.approach },
    { id: "transparency", label: t.nav.transparency },
  ];

  const goSection = (e: React.MouseEvent, id: string) => {
    if (!onHome) return;
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-gold-300 focus:px-4 focus:py-2 focus:text-navy-900">
        {t.common.skip}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "bg-navy-900/80 py-2 shadow-[0_10px_40px_-20px_rgba(0,0,0,.6)] backdrop-blur-xl" : "py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-5 lg:px-8">
          <Link to={home} className="flex items-center gap-3" aria-label={t.nav.home}>
            <LogoMark className="h-10 w-10 drop-shadow-[0_4px_14px_rgba(217,176,97,.35)] sm:h-11 sm:w-11" />
            <Wordmark />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {items.map((it) => (
              <Link
                key={it.id}
                to={`${home}#${it.id}`}
                onClick={(e) => goSection(e, it.id)}
                className="rounded-full px-4 py-2 text-[14px] font-medium text-gold-50/80 transition hover:bg-white/5 hover:text-gold-100"
              >
                {it.label}
              </Link>
            ))}
            <Link to={localePath(lang, "/volunteer")} className="rounded-full px-4 py-2 text-[14px] font-medium text-gold-50/80 transition hover:bg-white/5 hover:text-gold-100">
              {t.nav.volunteer}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <LangMenu />
            <Link
              to={localePath(lang, "/donate")}
              className="group hidden items-center gap-2 rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 px-5 py-2.5 text-[14px] font-bold text-navy-900 shadow-[0_8px_30px_-8px_rgba(217,176,97,.7)] transition hover:brightness-110 sm:inline-flex"
            >
              <Heart className="h-4 w-4 transition group-hover:scale-110" fill="currentColor" />
              {t.nav.donate}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-gold-100 sm:h-11 sm:w-11 lg:hidden"
              aria-label={t.nav.menu}
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-[60] flex flex-col bg-navy-950/95 backdrop-blur-2xl transition-[opacity,visibility] duration-300 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
            <div className="flex items-center justify-between px-5 py-4">
              <span className="flex items-center gap-3">
                <LogoMark className="h-11 w-11" />
                <Wordmark />
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-gold-100"
                aria-label={t.nav.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col justify-center gap-2 px-8" aria-label="Mobile">
              {items.map((it, i) => (
                <div key={it.id} className={`transition duration-700 ease-out-expo ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`} style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms" }}>
                  <Link
                    to={`${home}#${it.id}`}
                    onClick={(e) => goSection(e, it.id)}
                    className="block py-3 font-display text-4xl text-gold-100"
                  >
                    {it.label}
                  </Link>
                </div>
              ))}
              <Link to={localePath(lang, "/volunteer")} className="block py-3 font-display text-4xl text-gold-100">
                {t.nav.volunteer}
              </Link>
              <div className={`transition duration-700 ease-out-expo ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`} style={{ transitionDelay: open ? "300ms" : "0ms" }}>
                <Link
                  to={localePath(lang, "/donate")}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 px-7 py-4 text-lg font-bold text-navy-900"
                >
                  <Heart className="h-5 w-5" fill="currentColor" />
                  {t.nav.donate}
                </Link>
              </div>
            </nav>
            <div className="flex gap-2 px-8 pb-10">
              {langs.map((l) => (
                <Link
                  key={l.code}
                  to={switchLang(pathname, l.code)}
                  className={`rounded-full border px-4 py-2 text-sm ${l.code === lang ? "border-gold-400 bg-gold-400/10 text-gold-200" : "border-white/10 text-gold-50/70"}`}
                >
                  <span className="font-system">{l.label}</span>
                </Link>
              ))}
            </div>
      </div>
    </>
  );
}

function LangMenu() {
  const { lang, t, pathname } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  const current = langs.find((l) => l.code === lang)!;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-1.5 rounded-full border border-white/10 px-3 text-[14px] sm:h-11 sm:gap-2 sm:px-3.5 font-medium text-gold-100 transition hover:bg-white/5"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.nav.language}
      >
        <Globe className="h-4 w-4" />
        <span className="font-system">{current.short}</span>
      </button>
      <ul
        role="listbox"
        className={`absolute end-0 mt-2 w-40 origin-top overflow-hidden rounded-2xl border border-white/10 bg-navy-900/95 p-1.5 shadow-2xl backdrop-blur-xl transition duration-200 ${open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-1.5 scale-[.97] opacity-0"}`}
      >
            {langs.map((l) => (
              <li key={l.code} role="option" aria-selected={l.code === lang}>
                <Link
                  to={switchLang(pathname, l.code)}
                  onClick={() => setOpen(false)}
                  className={`block rounded-xl px-3 py-2.5 text-[15px] ${l.code === lang ? "bg-gold-400/15 text-gold-200" : "text-gold-50/80 hover:bg-white/5"}`}
                >
                  <span className="font-system">{l.label}</span>
                </Link>
              </li>
            ))}
      </ul>
    </div>
  );
}
