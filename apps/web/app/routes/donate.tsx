import { Link } from "react-router";
import { ArrowLeft, Clock, Plus, ShieldCheck } from "lucide-react";
import type { Route } from "./+types/donate";
import { dictFor, langFromPath, localePath, useLang } from "~/i18n";
import { seo } from "~/seo";
import { site } from "~/site";
import { CopyButton } from "~/components/sections";
import { WhatsAppIcon } from "~/components/BrandIcons";

export function meta({ location }: Route.MetaArgs) {
  const t = dictFor(langFromPath(location.pathname));
  return [
    ...seo(location.pathname, "/donate", t.meta.donateTitle, t.meta.donateDesc),
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: t.donate.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    },
  ];
}

export default function Donate() {
  const { lang, t } = useLang();
  const d = t.donate;
  const bank = site.bank;

  return (
    <>
      <section className="grain relative overflow-hidden bg-navy-900 pt-36 pb-28 text-gold-50 lg:pt-44 lg:pb-36">
        <div className="pointer-events-none absolute -top-40 start-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-teal-deep/70 blur-[130px] rtl:translate-x-1/2" />
        <div className="relative mx-auto max-w-4xl px-5 text-center">
          <Link to={localePath(lang, "/")} className="inline-flex items-center gap-2 text-[14px] text-gold-100/60 hover:text-gold-100">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t.common.backHome}
          </Link>
          <p className="mt-8 text-[12.5px] font-bold tracking-[0.28em] text-gold-300 uppercase">{d.kicker}</p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6.5vw,4.8rem)] leading-[1.04] font-medium">
            <span className="text-gold-gradient">{d.title}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-gold-50/70">{d.sub}</p>
        </div>
      </section>

      <section className="relative flow-root bg-ivory pb-24">
        <div className="mx-auto -mt-16 grid max-w-6xl items-start gap-6 px-5 lg:-mt-20 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          {/* bank card */}
          <div data-reveal className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-navy-800 via-navy-800 to-teal-deep p-7 text-gold-50 shadow-[0_40px_80px_-40px_rgba(10,28,46,.7)] sm:p-9">
            <div className="pointer-events-none absolute -end-20 -top-20 h-64 w-64 rounded-full bg-gold-400/20 blur-3xl" />
            <p className="text-[12px] font-bold tracking-[0.25em] text-gold-300 uppercase">{d.bankTitle}</p>
            {bank ? (
              <dl className="mt-6 divide-y divide-white/10">
                {[
                  [d.accountName, bank.name],
                  [d.accountNo, bank.account],
                  [d.ifsc, bank.ifsc],
                  [d.branch, bank.branch],
                  ...(bank.upi ? [[d.upi, bank.upi]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="text-[14px] text-gold-50/55">{k}</dt>
                    <dd className="flex items-center gap-1 font-mono text-[15px] text-gold-100" dir="ltr">
                      {v}
                      <CopyButton value={v} />
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="mt-6">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold-400/15 text-gold-300">
                  <Clock className="h-7 w-7" strokeWidth={1.7} />
                </span>
                <h2 className="mt-6 font-display text-3xl font-medium">{d.bankPendingTitle}</h2>
                <p className="mt-3 max-w-md text-[16px] leading-relaxed text-gold-50/70">{d.bankPendingText}</p>
                <a
                  href={site.whatsappChannel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 px-7 py-4 text-[16px] font-bold text-navy-900"
                >
                  <WhatsAppIcon />
                  {d.follow}
                </a>
              </div>
            )}
          </div>

          {/* rules */}
          <div data-reveal data-delay="0.08" className="rounded-[28px] border border-navy-800/10 bg-white p-7 sm:p-9">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-800 text-gold-300">
              <ShieldCheck className="h-7 w-7" strokeWidth={1.7} />
            </span>
            <h2 className="mt-6 font-display text-2xl font-medium text-navy-800">{d.rulesTitle}</h2>
            <ul className="mt-5 space-y-4">
              {d.rules.map((r, i) => (
                <li key={i} className="flex gap-3.5 text-[15.5px] leading-relaxed text-muted">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-100 text-[12px] font-bold text-gold-700" dir="ltr">
                    {i + 1}
                  </span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* FAQ */}
        <div className="mx-auto mt-24 max-w-3xl px-5">
          <h2 data-reveal className="text-center font-display text-[clamp(2rem,4.5vw,3rem)] font-medium text-navy-800">{d.faqTitle}</h2>
          <div className="mt-10 space-y-3">
            {d.faqs.map((f, i) => (
              <details key={i} data-reveal className="group rounded-2xl border border-navy-800/10 bg-white px-6 open:shadow-[0_20px_40px_-30px_rgba(15,42,68,.4)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-semibold text-navy-800 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus className="h-5 w-5 shrink-0 text-gold-600 transition duration-300 group-open:rotate-45" />
                </summary>
                <p className="pb-6 text-[15.5px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
