import { useEffect, useRef, useState } from "react";

// Where the heart sits inside logo-frame.svg (both drawn by scripts/trace-logo.mjs).
const FRAME = { w: 830, h: 780 };
const HEART = { x: 218, y: 140, w: 395, h: 341 };
const MAX_TILT = 0.7; // about 40 degrees: it always still looks like a heart

/** The logo without any background. Only the heart moves: it is rounded in 3D and tilts with the finger or mouse. */
export function HeartLogo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const base = import.meta.env.BASE_URL;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let stop = () => {};
    const img = new Image();
    img.onload = () => {
      const made = spinHeart(el, img);
      if (made) {
        stop = made;
        setLive(true);
      }
    };
    img.src = `${base}heart.svg`;
    return () => {
      img.onload = null;
      stop();
    };
  }, [base]);

  const spot = {
    left: `${(HEART.x / FRAME.w) * 100}%`,
    top: `${(HEART.y / FRAME.h) * 100}%`,
    width: `${(HEART.w / FRAME.w) * 100}%`,
    height: `${(HEART.h / FRAME.h) * 100}%`,
  };
  return (
    <div className="relative w-full select-none" style={{ aspectRatio: `${FRAME.w} / ${FRAME.h}` }}>
      <img src={`${base}logo-frame.svg`} alt="Mercy For All Foundation logo" width={FRAME.w} height={FRAME.h} fetchPriority="high" draggable={false} className="absolute inset-0 h-full w-full" />
      {/* Flat heart until 3D is running, and for browsers without WebGL. */}
      {!live && <img src={`${base}heart.svg`} alt="" width={HEART.w} height={HEART.h} draggable={false} className="absolute" style={spot} />}
      <canvas ref={canvas} data-heart className="absolute cursor-grab [touch-action:pan-y]" style={{ ...spot, opacity: live ? 1 : 0 }} />
    </div>
  );
}

const VERT = `
attribute vec3 p; attribute vec3 n; attribute vec2 uv;
uniform mediump float a; uniform float side; uniform vec2 halfSize;
varying vec2 vUv; varying vec3 vN;
void main() {
  float c = cos(a), s = sin(a), z = p.z * side;
  vec3 m = vec3(n.xy, n.z * side);
  vUv = uv;
  vN = vec3(m.x * c + m.z * s, m.y, -m.x * s + m.z * c);
  gl_Position = vec4((p.x * c + z * s) / halfSize.x, p.y / halfSize.y, -(-p.x * s + z * c) / 600.0, 1.0);
}`;

// Facing front, the colours are exactly those of the logo; light and shine appear only while it turns.
const FRAG = `
precision mediump float;
uniform sampler2D t; uniform mediump float a;
varying vec2 vUv; varying vec3 vN;
void main() {
  // Facing front the colours are exactly the artwork; light and shine move across it as it tilts.
  float turn = min(1.0, abs(a) * 1.8);
  vec3 col = texture2D(t, vUv).rgb;
  vec3 n = normalize(vN);
  float light = 0.74 + 0.36 * max(dot(n, normalize(vec3(-0.45, 0.55, 0.7))), 0.0);
  float shine = pow(max(dot(n, normalize(vec3(-0.2, 0.3, 1.0))), 0.0), 14.0) * 0.16;
  gl_FragColor = vec4(col * mix(1.0, light, turn) + shine * turn, 1.0);
}`;

/** Inflates the flat heart into a rounded solid and animates it. Returns a cleanup, or null without WebGL. */
function spinHeart(el: HTMLCanvasElement, img: HTMLImageElement) {
  const gl = el.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;
  const W = img.width, H = img.height;

  // The heart can be seen whole from its middle, so it is built as rings around that point:
  // the outer ring follows the outline exactly and the rings inside it rise like a dome.
  const scratch = document.createElement("canvas");
  scratch.width = W;
  scratch.height = H;
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  const alpha = ctx.getImageData(0, 0, W, H).data;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && alpha[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 127;

  const SPOKES = 360, RINGS = 40, DEPTH = (92 * W) / 405;
  const cx = W / 2, cy = H * 0.48;
  const reach: number[] = [];
  for (let s = 0; s < SPOKES; s++) {
    const t = (s / SPOKES) * Math.PI * 2, ux = Math.cos(t), uy = Math.sin(t);
    let r = 0;
    while (inside(cx + ux * (r + 0.5), cy + uy * (r + 0.5))) r += 0.5;
    reach.push(r);
  }
  const edge = reach.slice(); // the true outline, before evening out
  // Even out pixel steps in the outline, which would show as ribs from the side.
  for (let pass = 0; pass < 6; pass++) {
    const prev = reach.slice();
    for (let s = 0; s < SPOKES; s++) reach[s] = (prev[(s + SPOKES - 1) % SPOKES] + 2 * prev[s] + prev[(s + 1) % SPOKES]) / 4;
  }
  for (let s = 0; s < SPOKES; s++) reach[s] = Math.min(reach[s], edge[s]); // never past the outline
  const pos: number[][] = [];
  const uvs: number[][] = [];
  for (let k = 0; k <= RINGS; k++) {
    const q = Math.sin((k / RINGS) * (Math.PI / 2)); // rings crowd towards the rim, where it curves most
    for (let s = 0; s < SPOKES; s++) {
      const t = (s / SPOKES) * Math.PI * 2, ux = Math.cos(t), uy = Math.sin(t);
      const x = cx + ux * reach[s] * q, y = cy + uy * reach[s] * q;
      pos.push([x - W / 2, H / 2 - y, DEPTH * Math.sqrt(Math.max(0, 1 - q * q))]);
      const safe = Math.min(reach[s] * q, edge[s] - 4); // keep colours clear of the very edge
      uvs.push([(cx + ux * safe) / W, (cy + uy * safe) / H]);
    }
  }
  const index: number[] = [];
  for (let k = 0; k < RINGS; k++) {
    for (let s = 0; s < SPOKES; s++) {
      const i = k * SPOKES + s, j = k * SPOKES + ((s + 1) % SPOKES);
      index.push(i, i + SPOKES, j, j, i + SPOKES, j + SPOKES);
    }
  }
  const nrm = pos.map(() => [0, 0, 0]);
  for (let f = 0; f < index.length; f += 3) {
    const [a, b, c] = [pos[index[f]], pos[index[f + 1]], pos[index[f + 2]]];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    for (const i of [index[f], index[f + 1], index[f + 2]]) n.forEach((value, d) => (nrm[i][d] += value));
  }
  // On the rim the surface faces straight out, so front and back join without a line.
  for (let s = 0; s < SPOKES; s++) nrm[RINGS * SPOKES + s][2] = 0;
  const verts: number[] = [];
  pos.forEach((p, i) => {
    const len = Math.hypot(...nrm[i]) || 1;
    verts.push(...p, ...nrm[i].map((value) => value / len), ...uvs[i]);
  });

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  for (const [name, size, offset] of [["p", 3, 0], ["n", 3, 3], ["uv", 2, 6]] as const) {
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 32, offset * 4);
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  // Gold behind the artwork, so a sample just outside the outline can never come out black.
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#c08a48";
  ctx.fillRect(0, 0, W, H);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
  for (const [key, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) {
    gl.texParameteri(gl.TEXTURE_2D, key, val);
  }
  gl.uniform2f(gl.getUniformLocation(prog, "halfSize"), W / 2, H / 2);
  const uAngle = gl.getUniformLocation(prog, "a");
  const uSide = gl.getUniformLocation(prog, "side");
  gl.enable(gl.DEPTH_TEST);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let angle = 0, target = 0, startX = 0, held = false, touched = false, frame = 0, visible = true;

  const draw = (time: number) => {
    frame = requestAnimationFrame(draw);
    if (!visible) return;
    const idle = still || touched ? 0 : Math.sin(time / 1500) * 0.22;
    angle += ((held ? target : idle) - angle) * (held ? 0.25 : 0.07);
    const size = Math.round(el.clientWidth * Math.min(devicePixelRatio, 2));
    if (el.width !== size) {
      el.width = size;
      el.height = Math.round((size * H) / W);
      gl.viewport(0, 0, el.width, el.height);
    }
    gl.uniform1f(uAngle, angle);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const side of [1, -1]) {
      gl.uniform1f(uSide, side);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    }
  };

  const down = (e: PointerEvent) => {
    held = touched = true;
    startX = e.clientX;
    target = angle;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (!held) return;
    target = Math.max(-MAX_TILT, Math.min(MAX_TILT, ((e.clientX - startX) / el.clientWidth) * 1.8));
  };
  const up = () => {
    held = false;
    el.style.cursor = "grab";
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  const watcher = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
  watcher.observe(el);
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
  };
}
