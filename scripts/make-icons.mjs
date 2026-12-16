// Renders the vector logo to PNG app icons and the social share image.
import { readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const root = new URL("../", import.meta.url);
const mark = readFileSync(new URL("packages/brand/logo-mark.svg", root), "utf8");
const inner = mark.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const out = (p, buf) => writeFileSync(new URL(`apps/web/public/${p}`, root), buf);
const fonts = { loadSystemFonts: false, fontFiles: ["C:/Windows/Fonts/georgia.ttf", "C:/Windows/Fonts/georgiab.ttf", "C:/Windows/Fonts/segoeui.ttf"], defaultFontFamily: "Georgia" };

// App icons: logo on navy, padded for maskable safe area.
const icon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs><radialGradient id="bg" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#16395b"/><stop offset="1" stop-color="#0a1c2e"/></radialGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(56 50) scale(.78)">${inner}</g></svg>`;
for (const s of [192, 512]) out(`icon-${s}.png`, new Resvg(icon(s), { fitTo: { mode: "width", value: s } }).render().asPng());
out("apple-touch-icon.png", new Resvg(icon(180), { fitTo: { mode: "width", value: 180 } }).render().asPng());

// Social share card 1200x630.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="bg" cx=".75" cy=".35" r=".9"><stop offset="0" stop-color="#174463"/><stop offset=".6" stop-color="#0d2640"/><stop offset="1" stop-color="#081726"/></radialGradient>
    <linearGradient id="gt" x1="0" x2="1"><stop offset="0" stop-color="#F6E3A8"/><stop offset=".5" stop-color="#D9B061"/><stop offset="1" stop-color="#B68A3A"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g transform="translate(730 95) scale(.86)">${inner}</g>
  <text x="80" y="170" fill="#E6C477" font-family="Segoe UI" font-size="22" letter-spacing="6">REGISTERED NON-PROFIT · PUNE, INDIA</text>
  <text x="80" y="265" fill="#FBF6E8" font-family="Georgia" font-weight="bold" font-size="66">Mercy For All</text>
  <text x="80" y="345" fill="url(#gt)" font-family="Georgia" font-weight="bold" font-size="66">Foundation</text>
  <text x="80" y="420" fill="#FBF6E8" fill-opacity=".75" font-family="Georgia" font-style="italic" font-size="32">Compassion Today… A Better Tomorrow.</text>
  <text x="80" y="540" fill="#FBF6E8" fill-opacity=".45" font-family="Segoe UI" font-size="20" letter-spacing="2">mercyforallfoundation.org  ·  CIN U88900PN2026NPL263607</text>
</svg>`;
out("og.png", new Resvg(og, { font: fonts }).render().asPng());
console.log("icons + og.png written");
