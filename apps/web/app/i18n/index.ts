import { useLocation } from "react-router";
import en from "./en";
import hi from "./hi";
import ur from "./ur";

export type Lang = "en" | "hi" | "ur";
export const langs: { code: Lang; label: string; short: string }[] = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "हि" },
  { code: "ur", label: "اردو", short: "اُ" },
];
const dicts = { en, hi, ur };

export function langFromPath(pathname: string): Lang {
  const seg = pathname.split("/")[1];
  return seg === "hi" || seg === "ur" ? seg : "en";
}

export const dirOf = (lang: Lang) => (lang === "ur" ? "rtl" : "ltr");

/**
 * Path inside a language, always with a trailing slash (static hosts serve "dir/index.html" there):
 * localePath("hi", "/donate") -> "/hi/donate/", localePath("en", "/") -> "/".
 */
export function localePath(lang: Lang, path = "/") {
  const base = lang === "en" ? "" : `/${lang}`;
  const clean = path.replace(/\/+$/, "");
  return `${base}${clean}/`;
}

/** Same page in another language. */
export function switchLang(pathname: string, to: Lang) {
  const rest = pathname.replace(/^\/(hi|ur)(?=\/|$)/, "") || "/";
  return localePath(to, rest);
}

/** Compare paths ignoring a trailing slash. */
export const samePath = (a: string, b: string) => a.replace(/\/+$/, "") === b.replace(/\/+$/, "");

export function useLang() {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  return { lang, t: dicts[lang], dir: dirOf(lang), pathname };
}

export const dictFor = (lang: Lang) => dicts[lang];
