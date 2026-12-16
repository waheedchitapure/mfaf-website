import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Heart } from "lucide-react";
import { localePath, samePath, useLang } from "~/i18n";
import { site } from "~/site";
import { WhatsAppIcon } from "./BrandIcons";

/** Thumb-reach donate bar on phones, shown after the hero. Hidden on the donate page. */
export function MobileDonateBar() {
  const { lang, t, pathname } = useLang();
  const [show, setShow] = useState(false);
  const donatePath = localePath(lang, "/donate");
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (samePath(pathname, donatePath)) return null;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 sm:hidden ${show ? "translate-y-0" : "translate-y-[120%]"}`}
    >
      <div className="flex gap-2 rounded-full border border-white/10 bg-navy-900/90 p-1.5 shadow-2xl backdrop-blur-xl">
        <a href={site.whatsappChannel} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/5 text-gold-200">
          <WhatsAppIcon />
        </a>
        <Link to={donatePath} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 text-[16px] font-bold text-navy-900">
          <Heart className="h-5 w-5" fill="currentColor" />
          {t.nav.donate}
        </Link>
      </div>
    </div>
  );
}
