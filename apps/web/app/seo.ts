import type { MetaDescriptor } from "react-router";
import { dictFor, langFromPath, langs, localePath, type Lang } from "./i18n";
import { site } from "./site";
import frauncesUrl from "@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url";
import montserratUrl from "@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2?url";
import manropeUrl from "@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url";
import devanagariUrl from "@fontsource-variable/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-wght-normal.woff2?url";
import nastaliqUrl from "@fontsource-variable/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-wght-normal.woff2?url";

/** Start downloading the fonts this language actually uses, in parallel with the CSS. */
const fontPreloads: Record<Lang, string[]> = {
  en: [manropeUrl, frauncesUrl],
  hi: [devanagariUrl, manropeUrl],
  ur: [nastaliqUrl],
};

const ogLocale: Record<Lang, string> = { en: "en_IN", hi: "hi_IN", ur: "ur_IN" };

/** Title, description, canonical, hreflang alternates and Open Graph for one page. */
export function seo(pathname: string, page: "/" | "/donate" | "/volunteer", title: string, description: string): MetaDescriptor[] {
  const lang = langFromPath(pathname);
  const alt = (l: Lang) => site.url + localePath(l, page);
  const url = alt(lang);
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...langs.map((l) => ({ tagName: "link", rel: "alternate", hrefLang: l.code, href: alt(l.code) })),
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: alt("en") },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: `${import.meta.env.VITE_ASSET_URL || site.url}/og.png` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:locale", content: ogLocale[lang] },
    { name: "twitter:card", content: "summary_large_image" },
    ...[...fontPreloads[lang], montserratUrl].map((href) => ({ tagName: "link", rel: "preload", as: "font", type: "font/woff2", href, crossOrigin: "anonymous" })),
  ];
}

/** Structured data so search engines understand who we are. */
export function orgJsonLd(pathname: string) {
  const lang = langFromPath(pathname);
  return {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "NGO",
      name: site.name,
      legalName: site.legalName,
      url: site.url,
      logo: `${site.url}/icon-512.png`,
      email: site.email,
      slogan: dictFor(lang).footer.tagline,
      description: dictFor(lang).meta.homeDesc,
      taxID: site.pan,
      identifier: [{ "@type": "PropertyValue", propertyID: "CIN", value: site.cin }],
      nonprofitStatus: "Nonprofit",
      address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
      areaServed: "IN",
      sameAs: [site.facebook, site.whatsappChannel],
    },
  };
}
