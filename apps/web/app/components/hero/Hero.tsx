import { Link } from "react-router";
import { ArrowRight, Heart, Rotate3d, ShieldCheck } from "lucide-react";
import { localePath, useLang } from "~/i18n";
import { site } from "~/site";
import { HeartLogo } from "./HeartLogo";
import { scrollToId } from "../MotionLayer";

export function Hero() {
  const { lang, t } = useLang();

  return (
    <section className="grain relative isolate flex min-h-svh items-center overflow-hidden bg-navy-900 pt-24 text-gold-50 lg:pt-28">
      {/* background light */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 start-1/2 h-[720px] w-[720px] -translate-x-1/2 rounded-full bg-teal-deep/70 blur-[120px] rtl:translate-x-1/2 lg:start-[68%]" />
        <div className="absolute bottom-[-20%] start-[-10%] h-[520px] w-[520px] rounded-full bg-gold-500/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "linear-gradient(rgba(230,196,119,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(230,196,119,.6) 1px,transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at 60% 40%, black 10%, transparent 70%)",
          }}
        />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-5 pb-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8 lg:pb-0">
        {/* visual */}
        <div className="relative order-1 mx-auto w-[60vw] max-w-[min(520px,66svh)] lg:order-2 lg:w-full">
          <div className="pointer-events-none absolute inset-[8%] rounded-full bg-gold-400/25 blur-3xl [animation:glow-pulse_6s_ease-in-out_infinite]" />
          <HeartLogo />
          <div className="relative mt-3 flex flex-col items-center font-brand text-brand-gold" dir="ltr">
            <span className="text-[clamp(1.35rem,5.6vw,2.6rem)] font-bold leading-none tracking-[0.06em]">MERCY FOR ALL</span>
            <span className="mt-1.5 text-[clamp(1rem,4vw,1.8rem)] font-bold leading-none tracking-[0.16em]">FOUNDATION</span>
          </div>
          <p className="pointer-events-none mt-4 flex items-center justify-center gap-2 text-[12.5px] text-gold-200/70">
            <Rotate3d className="h-4 w-4" />
            {t.hero.spin}
          </p>
        </div>

        {/* copy */}
        <div className="relative order-2 text-center lg:order-1 lg:text-start">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-gold-400/5 px-4 py-1.5 text-[12.5px] font-semibold tracking-wide text-gold-200">
            <ShieldCheck className="h-4 w-4 text-gold-300" />
            {t.hero.eyebrow}
          </p>
          <h1 className="mt-6 text-[clamp(2.3rem,6.4vw,4.4rem)] font-extrabold leading-[1.12] tracking-tight">
            <span className="block text-gold-50">{t.hero.title1}</span>
            <span className="block text-gold-gradient">{t.hero.title2}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-gold-50/70 lg:mx-0 lg:text-lg">{t.hero.sub}</p>
          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              to={localePath(lang, "/donate")}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 px-8 py-4 text-[16px] font-bold text-navy-900 shadow-[0_18px_50px_-12px_rgba(217,176,97,.75)] transition hover:brightness-110 sm:w-auto"
            >
              <Heart className="h-5 w-5" fill="currentColor" />
              {t.hero.ctaDonate}
            </Link>
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("work");
              }}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold-200/20 px-8 py-4 text-[16px] font-semibold text-gold-100 transition hover:border-gold-200/50 hover:bg-white/5 sm:w-auto"
            >
              {t.hero.ctaWork}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </a>
          </div>
          <p className="mt-8 font-mono text-[11.5px] tracking-wider text-gold-50/40" dir="ltr">
            CIN {site.cin}
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] tracking-[0.3em] text-gold-100/50 uppercase rtl:translate-x-1/2 lg:flex">
        <span>{t.hero.scroll}</span>
        <span className="relative h-9 w-5 rounded-full border border-gold-100/30">
          <span className="absolute start-1/2 top-2 h-1.5 w-1 -translate-x-1/2 rounded-full bg-gold-300 [animation:scroll-dot_1.8s_ease-in-out_infinite]" />
        </span>
      </div>
    </section>
  );
}
