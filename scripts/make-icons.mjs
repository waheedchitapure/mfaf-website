// Cuts app icons and the share image out of the official logo (packages/brand/logo.jpg).
// The artwork is only cropped and resized, never redrawn or recoloured.
import { readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const root = new URL("../", import.meta.url);
const data = `data:image/jpeg;base64,${readFileSync(new URL("packages/brand/logo.jpg", root)).toString("base64")}`;
const W = 899, H = 1278;
const CROP = "35 0 820 820"; // the emblem, without the lettering
const BG = "#17385a";

const png = (svg, size) => new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
const image = `<image href="${data}" width="${W}" height="${H}"/>`;
// The clean vector trace of the emblem (scripts/trace-logo.mjs), in the same coordinates as the original.
const vector = readFileSync(new URL("packages/brand/logo-vector.svg", root), "utf8").replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const art = `<svg x="30" y="30" width="830" height="780" viewBox="30 30 830 780">${vector}</svg>`;
const emblem = (size) => png(`<svg xmlns="http://www.w3.org/2000/svg" width="820" height="820" viewBox="${CROP}"><rect x="35" width="820" height="820" fill="${BG}"/>${art}</svg>`, size);
// Android may cut icons to a circle, so this one keeps a wide margin with softened edges.
const maskable = (size) => png(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
  <defs>
    <radialGradient id="f" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="m"><rect x="70" y="70" width="860" height="860" fill="url(#f)"/></mask>
  </defs>
  <rect width="1000" height="1000" fill="${BG}"/>
  <g mask="url(#m)"><svg x="90" y="90" width="820" height="820" viewBox="${CROP}">${art}</svg></g></svg>`, size);
const ico = (buf, size) => {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head.writeUInt8(size, 6); head.writeUInt8(size, 7);
  head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(buf.length, 14); head.writeUInt32LE(22, 18);
  return Buffer.concat([head, buf]);
};

for (const app of ["web", "app"]) {
  const out = (p, buf) => writeFileSync(new URL(`apps/${app}/public/${p}`, root), buf);
  // Header and footer mark: no background square.
  out("logo-mark.png", png(`<svg xmlns="http://www.w3.org/2000/svg" width="830" height="830" viewBox="30 5 830 830">${art}</svg>`, 256));
  out("favicon.png", emblem(64));
  out("apple-touch-icon.png", emblem(180));
  out("icon-192.png", emblem(192));
  out("icon-512.png", emblem(512));
  out("icon-maskable-512.png", maskable(512));
  if (app === "web") {
    out("favicon.ico", ico(emblem(48), 48));
    // Social share card 1200x630: the full logo, centred.
    out("og.png", png(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <rect width="1200" height="630" fill="#143450"/>
      <svg x="337" y="0" width="526" height="630" viewBox="0 0 ${W} 1076">${image}</svg></svg>`, 1200));
  }
}
console.log("logo icons written");
