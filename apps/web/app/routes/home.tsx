import type { Route } from "./+types/home";
import { dictFor, langFromPath } from "~/i18n";
import { orgJsonLd, seo } from "~/seo";
import { Hero } from "~/components/hero/Hero";
import { Approach, FinalCta, Involve, Mission, Stats, Trust, Work } from "~/components/sections";

export function meta({ location }: Route.MetaArgs) {
  const t = dictFor(langFromPath(location.pathname));
  return [...seo(location.pathname, "/", t.meta.homeTitle, t.meta.homeDesc), orgJsonLd(location.pathname)];
}

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Mission />
      <Work />
      <Approach />
      <Trust />
      <Involve />
      <FinalCta />
    </>
  );
}
