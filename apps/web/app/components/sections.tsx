import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight, BadgeCheck, BookOpen, Check, ClipboardCheck, Copy, FileText, HandHeart,
  HeartPulse, Landmark, LifeBuoy, Megaphone, Search, Send, Users,
} from "lucide-react";
import { localePath, useLang } from "~/i18n";
import { site } from "~/site";
import { LogoMark } from "./Logo";

function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p data-reveal className={`flex items-center gap-3 text-[12.5px] font-bold tracking-[0.28em] uppercase ${light ? "text-gold-300" : "text-gold-600"}`}>
      <span className={`h-px w-8 ${light ? "bg-gold-300/60" : "bg-gold-600/50"}`} />
      {children}
    </p>
  );
}

/* ---------------- Impact numbers ---------------- */
export function Stats() {
  const { t } = useLang();
  const items = [
    { n: site.stats.years, suffix: "+", label: t.stats.years },
    { n: site.stats.cases, suffix: "+", label: t.stats.cases },
    { n: site.stats.families, suffix: "", label: t.stats.families },
    { n: site.stats.areas, suffix: "", label: t.stats.areas },
  ];
  return (
    <section id="impact" className="relative bg-ivory py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Kicker>{t.stats.kicker}</Kicker>
        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-gold-600/15 bg-gold-600/15 lg:grid-cols-4">
          {items.map((it, i) => (
            <div key={i} data-reveal data-delay={i * 0.08} className="bg-ivory p-6 sm:p-8 lg:p-10">
              <p className="font-display text-[clamp(2.6rem,7vw,4.5rem)] leading-none font-medium text-navy-800" dir="ltr">
                <span data-count={it.n}>{it.n}</span>
                <span className="text-gold-500">{it.suffix}</span>
              </p>
              <p className="mt-4 max-w-[14rem] text-[14.5px] leading-snug text-muted">{it.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Story with scroll-lit words ---------------- */
export function Mission() {
  const { t } = useLang();
  const words = t.mission.text.split(" ");
  return (
    <section className="bg-ivory pb-24 lg:pb-36">
      <div className="mx-auto max-w-5xl px-5 lg:px-8">
        <Kicker>{t.mission.kicker}</Kicker>
        <p data-words className="mt-8 font-display text-[clamp(1.7rem,4.4vw,3.4rem)] leading-[1.22] font-normal text-navy-800">
          {words.map((w, i) => (
            <span key={i} className="w">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

/* ---------------- Four areas of work ---------------- */
const workStyle = [
  { icon: HandHeart, color: "var(--color-human)" },
  { icon: BookOpen, color: "var(--color-edu)" },
  { icon: HeartPulse, color: "var(--color-heal)" },
  { icon: LifeBuoy, color: "var(--color-relief)" },
];

export function Work() {
  const { t } = useLang();
  return (
    <section id="work" className="bg-navy-900 text-gold-50">
      {/* GSAP pins this inner box (it wraps it in a new element), so React can still remove the section on page change. */}
      <div data-hscroll className="grain relative overflow-hidden bg-navy-900 py-24 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:pt-20 lg:pb-0">
      <div className="pointer-events-none absolute -end-40 top-0 h-[600px] w-[600px] rounded-full bg-teal-deep/60 blur-[140px]" />
      <div className="relative mx-auto w-full max-w-7xl px-5 lg:px-8">
        <Kicker light>{t.work.kicker}</Kicker>
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 data-reveal className="font-display text-[clamp(2.2rem,5.5vw,4rem)] leading-[1.05] font-medium">{t.work.title}</h2>
          <p data-reveal className="max-w-md text-[16px] text-gold-50/60">{t.work.sub}</p>
        </div>
      </div>
      <div className="relative mt-12 lg:mt-14">
        <div data-hscroll-track className="flex flex-col gap-5 px-5 lg:w-max lg:flex-row lg:gap-6 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pe-24">
          {t.work.items.map((it, i) => {
            const { icon: Icon, color } = workStyle[i];
            return (
              <article
                key={i}
                data-reveal
                className="group relative flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-7 backdrop-blur-sm transition duration-500 hover:border-white/20 sm:p-9 lg:h-[440px] lg:w-[400px]"
                style={{ ["--c" as string]: color }}
              >
                <div className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full opacity-25 blur-3xl transition duration-700 group-hover:opacity-50" style={{ background: color }} />
                <div className="flex items-start justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10" style={{ color, background: `color-mix(in srgb, ${color} 14%, transparent)` }}>
                    <Icon className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <span className="font-display text-5xl text-white/10" dir="ltr">0{i + 1}</span>
                </div>
                <h3 className="mt-8 font-display text-[28px] leading-tight font-medium" style={{ color }}>{it.title}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-gold-50/70">{it.text}</p>
                <ul className="mt-auto space-y-2 pt-7">
                  {it.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-[14.5px] text-gold-50/85">
                      <Check className="h-4 w-4 shrink-0" style={{ color }} />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
      </div>
    </section>
  );
}

/* ---------------- Five-step process ---------------- */
const stepIcons = [Send, Search, ClipboardCheck, Landmark, FileText];

export function Approach() {
  const { t } = useLang();
  return (
    <section id="approach" className="relative bg-ivory py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-8">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Kicker>{t.approach.kicker}</Kicker>
          <h2 data-reveal className="mt-6 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.05] font-medium text-navy-800">{t.approach.title}</h2>
          <p data-reveal className="mt-5 max-w-md text-[16.5px] leading-relaxed text-muted">{t.approach.sub}</p>
        </div>
        <ol className="relative">
          <span className="absolute start-[27px] top-2 bottom-2 w-px bg-navy-800/10" aria-hidden />
          <span data-line className="absolute start-[27px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-gold-400 to-gold-600" aria-hidden />
          {t.approach.steps.map((s, i) => {
            const Icon = stepIcons[i];
            return (
              <li key={i} data-step className="group relative flex gap-6 pb-12 last:pb-0">
                <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full border border-navy-800/10 bg-ivory text-navy-700 transition duration-500 group-[.is-active]:border-gold-400 group-[.is-active]:bg-navy-800 group-[.is-active]:text-gold-300 group-[.is-active]:shadow-[0_0_0_8px_rgba(217,176,97,.15)]">
                  <Icon className="h-6 w-6" strokeWidth={1.7} />
                </span>
                <div data-reveal className="pt-2">
                  <p className="text-[12px] font-bold tracking-[0.25em] text-gold-600 uppercase" dir="ltr">Step 0{i + 1}</p>
                  <h3 className="mt-1.5 font-display text-2xl font-medium text-navy-800">{s.title}</h3>
                  <p className="mt-2 max-w-lg text-[15.5px] leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Legal / transparency ---------------- */
export function Trust() {
  const { t } = useLang();
  const rows: [string, string, boolean?][] = [
    [t.trust.name, site.legalName],
    [t.trust.type, t.trust.typeValue],
    [t.trust.cin, site.cin, true],
    [t.trust.licence, site.licence, true],
    [t.trust.pan, site.pan, true],
    [t.trust.office, site.city],
    [t.trust.tax, t.trust.taxValue],
  ];
  return (
    <section id="transparency" className="grain relative overflow-hidden bg-navy-800 py-24 text-gold-50 lg:py-32">
      <div className="pointer-events-none absolute start-[-10%] top-1/3 h-[500px] w-[500px] rounded-full bg-gold-500/10 blur-[140px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2 lg:px-8">
        <div>
          <Kicker light>{t.trust.kicker}</Kicker>
          <h2 data-reveal className="mt-6 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.05] font-medium">{t.trust.title}</h2>
          <p data-reveal className="mt-5 max-w-lg text-[16.5px] leading-relaxed text-gold-50/65">{t.trust.sub}</p>
          <div data-reveal className="relative mt-12 hidden h-64 w-64 lg:block">
            <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full [animation:spin-slow_40s_linear_infinite]" aria-hidden>
              <defs>
                <path id="seal" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
              </defs>
              <text className="fill-gold-300/70 text-[11px] tracking-[0.35em]">
                <textPath href="#seal">MERCY FOR ALL FOUNDATION • SECTION 8 NON-PROFIT • </textPath>
              </text>
            </svg>
            <LogoMark className="absolute start-[22%] top-[22%] h-[56%] w-[56%]" />
          </div>
        </div>
        <div data-reveal className="rounded-[28px] border border-white/10 bg-white/[0.04] p-2 backdrop-blur">
          <dl className="divide-y divide-white/10">
            {rows.map(([k, v, copy]) => (
              <div key={k} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                <dt className="text-[14px] text-gold-50/55">{k}</dt>
                <dd className="flex items-center gap-2 text-end text-[15px] font-semibold text-gold-100">
                  <span dir={copy ? "ltr" : undefined} className={copy ? "font-mono text-[14px] tracking-wide" : ""}>{v}</span>
                  {copy && <CopyButton value={v} />}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col items-start gap-4 border-t border-white/10 p-5 sm:p-6">
            <p className="text-[13px] text-gold-50/50">{t.trust.note}</p>
            <a
              href={site.mcaVerify}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-gold-300/30 px-5 py-3 text-[14px] font-semibold text-gold-200 transition hover:bg-gold-300/10"
            >
              <BadgeCheck className="h-4 w-4" />
              {t.trust.verify}
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CopyButton({ value, dark = true }: { value: string; dark?: boolean }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        });
      }}
      className={`grid h-8 w-8 place-items-center rounded-full transition ${dark ? "text-gold-300/70 hover:bg-white/10 hover:text-gold-200" : "text-gold-700 hover:bg-gold-100"}`}
      aria-label={done ? t.donate.copied : `${t.donate.copy} ${value}`}
      title={done ? t.donate.copied : t.donate.copy}
    >
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

/* ---------------- Get involved ---------------- */
export function Involve() {
  const { lang, t } = useLang();
  const cards = [
    { icon: HandHeart, href: localePath(lang, "/donate"), internal: true },
    { icon: Users, href: localePath(lang, "/volunteer"), internal: true },
    { icon: Megaphone, href: site.whatsappChannel, internal: false },
  ];
  return (
    <section className="bg-sand/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Kicker>{t.involve.kicker}</Kicker>
        <h2 data-reveal className="mt-6 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.05] font-medium text-navy-800">{t.involve.title}</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {t.involve.cards.map((c, i) => {
            const { icon: Icon, href, internal } = cards[i];
            const cls =
              "group relative flex h-full flex-col rounded-[28px] border border-navy-800/10 bg-ivory p-8 transition duration-500 hover:-translate-y-1.5 hover:border-gold-400/50 hover:shadow-[0_30px_60px_-30px_rgba(15,42,68,.35)]";
            const inner = (
              <>
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-800 text-gold-300 transition duration-500 group-hover:rotate-[-6deg] group-hover:scale-105">
                  <Icon className="h-6 w-6" strokeWidth={1.7} />
                </span>
                <h3 className="mt-7 font-display text-2xl font-medium text-navy-800">{c.title}</h3>
                <p className="mt-3 flex-1 text-[15.5px] leading-relaxed text-muted">{c.text}</p>
                <span className="mt-8 inline-flex items-center gap-2 text-[15px] font-bold text-gold-700">
                  {c.cta}
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
                </span>
              </>
            );
            return (
              <div key={i} data-reveal data-delay={i * 0.08}>
                {internal ? (
                  <Link to={href} className={cls}>{inner}</Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Closing call to action ---------------- */
export function FinalCta() {
  const { lang, t } = useLang();
  return (
    <section className="grain relative overflow-hidden bg-navy-900 py-28 text-center text-gold-50 lg:py-40">
      <div className="pointer-events-none absolute start-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-500/15 blur-[140px] rtl:translate-x-1/2" />
      <div className="relative mx-auto max-w-4xl px-5">
        <div data-parallax="-0.15">
          <LogoMark className="mx-auto h-24 w-24 [animation:float-soft_7s_ease-in-out_infinite] lg:h-28 lg:w-28" />
        </div>
        <h2 data-reveal className="mt-10 font-display text-[clamp(2rem,5.5vw,4.2rem)] leading-[1.08] font-medium">{t.cta.title}</h2>
        <p data-reveal className="mt-5 text-lg text-gold-50/65">{t.cta.sub}</p>
        <div data-reveal className="mt-10">
          <Link
            to={localePath(lang, "/donate")}
            className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 px-10 py-5 text-[17px] font-bold text-navy-900 shadow-[0_20px_60px_-12px_rgba(217,176,97,.8)] transition hover:brightness-110"
          >
            <HandHeart className="h-5 w-5" />
            {t.cta.button}
          </Link>
        </div>
      </div>
    </section>
  );
}
