// Vector trace of the official logo (packages/brand/logo.jpg), in that image's own coordinates.
// Sharp at any size. Writes the frame (everything but the heart) and the heart separately.
import { readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const root = new URL("../", import.meta.url);
const AXIS = 445.5; // the logo is mirrored around this line
const f = (n) => Math.round(n * 10) / 10;

/** Point on a cubic Bezier. */
const bez = (b, t) => [0, 1].map((d) => (1 - t) ** 3 * b[0][d] + 3 * (1 - t) ** 2 * t * b[1][d] + 3 * (1 - t) * t * t * b[2][d] + t ** 3 * b[3][d]);

/** One clean curve through roughly these points (least squares), so a line never wobbles or kinks. */
function fit(pts) {
  const a = pts[0], z = pts.at(-1);
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  let ts = at.map((v) => v / at.at(-1));
  let curve;
  for (let round = 0; round < 12; round++) {
    let c11 = 0, c12 = 0, c22 = 0;
    const x = [[0, 0], [0, 0]];
    ts.forEach((t, i) => {
      const u = 1 - t, b1 = 3 * u * u * t, b2 = 3 * u * t * t;
      c11 += b1 * b1; c12 += b1 * b2; c22 += b2 * b2;
      for (const d of [0, 1]) {
        const rest = pts[i][d] - u ** 3 * a[d] - t ** 3 * z[d];
        x[0][d] += b1 * rest; x[1][d] += b2 * rest;
      }
    });
    const det = c11 * c22 - c12 * c12 || 1;
    curve = [a, [0, 1].map((d) => (x[0][d] * c22 - x[1][d] * c12) / det), [0, 1].map((d) => (c11 * x[1][d] - c12 * x[0][d]) / det), z];
    // move each sample to the nearest place on the new curve
    ts = ts.map((t, i) => {
      if (i === 0 || i === ts.length - 1) return t;
      let best = t, bd = Infinity;
      for (let k = -20; k <= 20; k++) {
        const s = Math.min(1, Math.max(0, t + k * 0.004)), q = bez(curve, s);
        const d = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]);
        if (d < bd) { bd = d; best = s; }
      }
      return best;
    });
  }
  return curve;
}
const sample = (curve, steps = 90) => Array.from({ length: steps + 1 }, (_, i) => bez(curve, i / steps));

/** Smooth curve through points (Catmull-Rom), used where the shape must follow every point: the hands. */
function smooth(pts, steps = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(pts.at(-1));
  return out;
}
const path = (pts) => "M" + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join("L") + "Z";

/** A brush stroke: thick in the middle, fading to points at both ends. */
function stroke(pts, width, curves) {
  // Either exact curves (long arcs that turn a long way) or one fitted to the traced points.
  const c = curves ? curves.flatMap((k, i) => sample(k).slice(i ? 1 : 0)) : pts.length < 4 ? smooth(pts, 40) : sample(fit(pts));
  const left = [], right = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    const half = (width / 2) * Math.pow(Math.sin(Math.PI * (0.02 + 0.96 * (i / (c.length - 1)))), 0.55);
    left.push([p[0] + nx * half, p[1] + ny * half]);
    right.push([p[0] - nx * half, p[1] - ny * half]);
  });
  return path([...left, ...right.reverse()]);
}
const flip = (pts) => pts.map(([x, y]) => [2 * AXIS - x, y]);
const both = (pts, width, attrs, curves) => `<path d="${stroke(pts, width, curves)}" ${attrs}/><path d="${stroke(pts && flip(pts), width, curves?.map(flip))}" ${attrs}/>`;

// ---- lines ----
const gold = 'fill="url(#line)"', teal = 'fill="url(#teal)"';
const lines = [
  both(null, 7, gold, [[[447, 188], [412, 126], [356, 82], [286, 83]], [[286, 83], [190, 85], [122, 172], [124, 280]]]),
  both(null, 4.6, gold, [[[372, 164], [348, 144], [316, 134], [282, 134]], [[282, 134], [212, 134], [153, 208], [154, 295]]]),
  both([[249, 260], [217, 258], [188, 273], [170, 293], [156, 314]], 4.4, gold),
  both([[264, 203], [230, 211], [197, 234], [172, 262]], 3.4, `${teal} opacity=".85"`),
  both([[252, 309], [217, 307], [196, 322], [182, 345]], 3.6, `${teal} opacity=".7"`),
  both([[265, 345], [232, 342], [204, 355]], 3, `${teal} opacity=".55"`),
  both([[300, 121], [232, 126], [184, 156], [155, 194], [146, 232]], 5, `${teal} opacity=".35"`),
  both([[102, 208], [92, 260], [93, 310], [110, 361], [140, 413], [178, 455], [218, 488]], 8, gold),
  both([[59, 314], [49, 362], [48, 412], [58, 462], [80, 501], [113, 553], [157, 599], [204, 635], [256, 666], [299, 688]], 8, gold),
  both([[47, 385], [50, 453], [68, 523], [103, 600], [163, 667], [237, 716], [332, 756]], 8.5, teal),
  both([[118, 448], [127, 507], [157, 563], [203, 613], [266, 659]], 5, teal),
  both([[183, 345], [210, 403], [241, 446], [285, 478]], 3.6, `${gold} opacity=".55"`),
].join("");

// ---- hands ----
const handL = [
  // outer side of the fingers, down to the fork
  [[123, 303], [131, 298], [141, 303], [172, 346], [190, 390], [210, 420], [234, 448], [262, 469], [288, 481], [313, 492]],
  // inner side of the thumb, up to its tip
  [[313, 492], [289, 470], [261, 444], [241, 414], [233, 390], [236, 380], [244, 378]],
  // top of the thumb, round to the wrist
  [[244, 378], [252, 383], [281, 413], [320, 443], [366, 477], [398, 511], [420, 553], [429, 603], [432, 648]],
  // underside of the hand, back to the finger tip
  [[432, 648], [411, 618], [383, 585], [341, 560], [287, 537], [241, 510], [208, 481], [183, 446], [164, 409], [147, 360], [131, 323], [123, 303]],
];
const handPath = (segments) => path(segments.flatMap((s) => smooth(s)));
const fold = smooth([[140, 318], [171, 391], [196, 446], [240, 492], [313, 531], [380, 562], [414, 601], [431, 645]]);
const foldEdge = smooth([[432, 648], [411, 618], [383, 585], [341, 560], [287, 537], [241, 510], [208, 481], [183, 446], [164, 409], [147, 360], [131, 323], [123, 303]]);
const hand = (mirrored) => {
  const id = mirrored ? "r" : "l";
  return `<g ${mirrored ? `transform="translate(${2 * AXIS} 0) scale(-1 1)"` : ""}>
  <path d="${handPath(handL)}" fill="#05182a" opacity=".55" filter="url(#blur6)" transform="translate(-3 7)"/>
  <clipPath id="h${id}"><path d="${handPath(handL)}"/></clipPath>
  <path d="${handPath(handL)}" fill="url(#hand)"/>
  <g clip-path="url(#h${id})">
    <path d="${path([...fold, ...foldEdge])}" fill="url(#under)"/>
    <path d="${handPath(handL)}" fill="none" stroke="#ffe7ae" stroke-width="3" opacity=".55" transform="translate(1.4 1.8)"/>
  </g></g>`;
};

// ---- olive sprig ----
function leaf(tip, base, width) {
  const dx = tip[0] - base[0], dy = tip[1] - base[1], len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const at = (t, side) => `${f(base[0] + dx * t + nx * width * side)} ${f(base[1] + dy * t + ny * width * side)}`;
  return `<path d="M${at(0, 0)}C${at(0.2, 0.62)} ${at(0.65, 0.66)} ${at(1, 0)}C${at(0.65, -0.66)} ${at(0.2, -0.62)} ${at(0, 0)}Z" fill="url(#leaf)" stroke="url(#line)" stroke-width="3.2" stroke-linejoin="round"/>`;
}
const leaves = [[[307, 641], [354, 692], 24], [[369, 658], [392, 712], 19], [[407, 688], [425, 739], 17], [[328, 713], [388, 728], 21], [[367, 752], [422, 754], 18]];
const sprig = [false, true].map((m) => {
  const stem = [[352, 690], [392, 720], [422, 745], [443, 766], [440, 784]];
  const p = (pt) => (m ? [2 * AXIS - pt[0], pt[1]] : pt);
  return `<path d="${stroke(stem.map(p), 6)}" fill="url(#line)"/>` + leaves.map(([tip, base, w]) => leaf(p(tip), p(base), w)).join("");
}).join("");

// ---- heart ----
const heartD = "M445.5 237C428 200 392 173 347 173C290 174 251 218 251 276C251 360 362 432 445.5 508C529 432 640 360 640 276C640 218 601 174 544 173C499 173 463 200 445.5 237Z";
const outline = "M445.5 188C420 130 360 84 285 83C188 84 122 166 122 270C122 400 300 520 445.5 640C591 520 769 400 769 270C769 166 703 84 606 83C531 84 471 130 445.5 188Z";

const defs = `<defs>
  <filter id="blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur12" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>
  <radialGradient id="ground">
    <stop offset="0" stop-color="#1c4763"/><stop offset=".6" stop-color="#173c59"/><stop offset=".8" stop-color="#1a3e5b" stop-opacity=".7"/><stop offset="1" stop-color="#1f4461" stop-opacity="0"/></radialGradient>
  <radialGradient id="disc" gradientUnits="userSpaceOnUse" cx="330" cy="255" r="340">
    <stop offset="0" stop-color="#447577"/><stop offset=".4" stop-color="#35646f"/><stop offset=".75" stop-color="#22506a"/><stop offset="1" stop-color="#1a4261"/></radialGradient>
  <linearGradient id="line" gradientUnits="userSpaceOnUse" x1="100" y1="80" x2="780" y2="700">
    <stop offset="0" stop-color="#f4e0ac"/><stop offset=".35" stop-color="#e3c184"/><stop offset=".7" stop-color="#c2955a"/><stop offset="1" stop-color="#e2c188"/></linearGradient>
  <linearGradient id="teal" gradientUnits="userSpaceOnUse" x1="50" y1="200" x2="300" y2="760">
    <stop offset="0" stop-color="#67979d"/><stop offset="1" stop-color="#4a7686"/></linearGradient>
  <linearGradient id="hand" gradientUnits="userSpaceOnUse" x1="130" y1="300" x2="430" y2="640">
    <stop offset="0" stop-color="#f7d08a"/><stop offset=".45" stop-color="#eebc71"/><stop offset=".75" stop-color="#d9a25a"/><stop offset="1" stop-color="#a97337"/></linearGradient>
  <linearGradient id="under" gradientUnits="userSpaceOnUse" x1="150" y1="330" x2="430" y2="640">
    <stop offset="0" stop-color="#dca45c"/><stop offset=".5" stop-color="#c2883f"/><stop offset="1" stop-color="#8f5d2a"/></linearGradient>
  <linearGradient id="leaf" gradientUnits="userSpaceOnUse" x1="300" y1="640" x2="460" y2="770">
    <stop offset="0" stop-color="#3f7b85"/><stop offset="1" stop-color="#27586a"/></linearGradient>
  <radialGradient id="heart" gradientUnits="userSpaceOnUse" cx="342" cy="232" r="300">
    <stop offset="0" stop-color="#ffe4a8"/><stop offset=".22" stop-color="#f4cd8a"/><stop offset=".52" stop-color="#d5a35e"/><stop offset=".8" stop-color="#a9743a"/><stop offset="1" stop-color="#8a5a27"/></radialGradient>
  <linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="260" y1="190" x2="630" y2="470">
    <stop offset="0" stop-color="#ffeab5"/><stop offset=".5" stop-color="#d9a55c"/><stop offset="1" stop-color="#b57d3c"/></linearGradient>
</defs>`;

const frame = `${defs}
  <ellipse cx="445" cy="420" rx="415" ry="390" fill="url(#ground)"/>
  <path d="${outline}" fill="url(#disc)" filter="url(#blur12)"/>
  ${lines}
  <path d="${heartD}" fill="#06192b" opacity=".45" filter="url(#blur12)" transform="translate(0 10)"/>
  ${hand(false)}${hand(true)}${sprig}`;

const heart = `${defs}
  <clipPath id="hc"><path d="${heartD}"/></clipPath>
  <path d="${heartD}" fill="url(#heart)"/>
  <g clip-path="url(#hc)">
    <path d="${heartD}" fill="none" stroke="url(#rim)" stroke-width="16" opacity=".8" filter="url(#blur6)"/>
    <ellipse cx="330" cy="236" rx="56" ry="40" fill="#fff2cc" opacity=".35" filter="url(#blur12)" transform="rotate(-32 330 236)"/>
  </g>`;

const svg = (body, [x, y, w, h], scale) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="${x} ${y} ${w} ${h}">${body}</svg>`;
const out = (p, data) => writeFileSync(new URL(p, root), data);
const FRAME = [30, 30, 830, 780], HEART = [248, 170, 395, 341];
out("apps/web/public/logo-frame.svg", svg(frame, FRAME, 2));
out("apps/web/public/heart.svg", svg(heart, HEART, 3));
out("packages/brand/logo-vector.svg", svg(frame + heart.replace(defs, ""), FRAME, 1));

// Old beside new, for the team to compare.
const jpg = readFileSync(new URL("packages/brand/logo.jpg", root)).toString("base64");
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="780">
  <rect width="1680" height="780" fill="#0d2238"/>
  <svg width="830" height="780" viewBox="${FRAME.join(" ")}"><image href="data:image/jpeg;base64,${jpg}" width="899" height="1278"/></svg>
  <svg x="850" width="830" height="780" viewBox="${FRAME.join(" ")}">${frame}${heart.replace(defs, "")}</svg></svg>`;
const shot = process.argv[2];
if (shot) writeFileSync(shot, new Resvg(sheet).render().asPng());
console.log("vector logo written");
