import { Link } from "react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { langs, localePath, switchLang, useLang } from "~/i18n";
import { site } from "~/site";
import { LogoMark, Wordmark } from "./Logo";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./BrandIcons";

export function Footer() {
  const { lang, t, pathname } = useLang();
  const home = localePath(lang, "/");
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-950 pb-28 text-gold-50/70 sm:pb-10">
      <div className="mx-auto max-w-7xl px-5 pt-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link to={home} className="inline-flex items-center gap-3">
              <LogoMark className="h-14 w-14" />
              <Wordmark />
            </Link>
            <p className="mt-6 max-w-xs font-display text-lg italic text-gold-200/80">{t.footer.tagline}</p>
            <div className="mt-6 flex gap-3">
              <a href={site.whatsappChannel} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-gold-200 transition hover:border-gold-300/50 hover:bg-white/5">
                <WhatsAppIcon />
              </a>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-gold-200 transition hover:border-gold-300/50 hover:bg-white/5">
                <FacebookIcon />
              </a>
              {site.instagram ? (
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-gold-200 transition hover:border-gold-300/50 hover:bg-white/5">
                  <InstagramIcon />
                </a>
              ) : (
                <span role="img" aria-label={`Instagram: ${t.contact.soon}`} title={`Instagram: ${t.contact.soon}`} className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-gold-200">
                  <InstagramIcon />
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="text-[12px] font-bold tracking-[0.25em] text-gold-300 uppercase">{t.footer.explore}</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              <li><Link to={`${home}#work`} className="hover:text-gold-100">{t.nav.work}</Link></li>
              <li><Link to={`${home}#approach`} className="hover:text-gold-100">{t.nav.approach}</Link></li>
              <li><Link to={`${home}#transparency`} className="hover:text-gold-100">{t.nav.transparency}</Link></li>
              <li><Link to={localePath(lang, "/volunteer")} className="hover:text-gold-100">{t.nav.volunteer}</Link></li>
              <li><Link to={localePath(lang, "/donate")} className="hover:text-gold-100">{t.nav.donate}</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-bold tracking-[0.25em] text-gold-300 uppercase">{t.footer.connect}</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              <li className="flex items-start gap-2.5"><MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-400" />{site.city}</li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-gold-400" />
                {site.phone ? (
                  <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-gold-100" dir="ltr">{site.phone}</a>
                ) : (
                  <span>{t.contact.phone}: {t.contact.soon}</span>
                )}
              </li>
              <li className="flex items-start gap-2.5"><Mail className="mt-1 h-4 w-4 shrink-0 text-gold-400" /><a href={`mailto:${site.email}`} className="break-all hover:text-gold-100" dir="ltr">{site.email}</a></li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-2">
              {langs.map((l) => (
                <Link key={l.code} to={switchLang(pathname, l.code)} className={`rounded-full border px-3 py-1.5 text-[13px] ${l.code === lang ? "border-gold-400/60 text-gold-200" : "border-white/10 hover:text-gold-100"}`}>
                  <span className="font-system">{l.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[12px] font-bold tracking-[0.25em] text-gold-300 uppercase">{t.footer.legal}</p>
            <dl className="mt-5 space-y-2 text-[14px]" dir="ltr">
              <div className="flex gap-2"><dt className="text-gold-50/45">CIN</dt><dd className="font-mono">{site.cin}</dd></div>
              <div className="flex gap-2"><dt className="text-gold-50/45">Licence</dt><dd className="font-mono">{site.licence}</dd></div>
              <div className="flex gap-2"><dt className="text-gold-50/45">PAN</dt><dd className="font-mono">{site.pan}</dd></div>
            </dl>
            <p className="mt-4 text-[13px] text-gold-50/45">{t.footer.nonprofit}</p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-white/10 pt-8 text-[13px] text-gold-50/40 sm:flex-row sm:justify-between">
          <p>© {year} {site.name}. {t.footer.rights}</p>
          <p dir="ltr">mercyforallfoundation.org</p>
        </div>
      </div>
    </footer>
  );
}
