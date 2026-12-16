import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture,
  DirectionalLight, ExtrudeGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  PMREMGenerator, PerspectiveCamera, PointLight, Points, PointsMaterial, SRGBColorSpace, Scene, Shape,
  TorusGeometry, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Gold 3D heart that sits inside the logo's hands.
 * Plain three.js with named imports so only the parts we use are downloaded.
 */
export default function HeroScene({ onReady }: { onReady?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const mobile = window.innerWidth < 768;

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    el.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0, 6.2);

    // Studio reflections generated in code (no HDR file to download).
    const pmrem = new PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;

    scene.add(new AmbientLight(0xffffff, 0.25));
    const key = new DirectionalLight(0xfff1d0, 2.4);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new PointLight(0x4e8ba6, 25);
    rim.position.set(-4, -2, 3);
    scene.add(rim);

    // Heart
    const s = new Shape();
    s.moveTo(0, -1.15);
    s.bezierCurveTo(-0.35, -0.78, -1.3, -0.32, -1.3, 0.38);
    s.bezierCurveTo(-1.3, 0.92, -0.86, 1.2, -0.52, 1.2);
    s.bezierCurveTo(-0.22, 1.2, -0.04, 1.0, 0, 0.78);
    s.bezierCurveTo(0.04, 1.0, 0.22, 1.2, 0.52, 1.2);
    s.bezierCurveTo(0.86, 1.2, 1.3, 0.92, 1.3, 0.38);
    s.bezierCurveTo(1.3, -0.32, 0.35, -0.78, 0, -1.15);
    const heartGeo = new ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.24, bevelSegments: 8, curveSegments: 40 });
    heartGeo.center();
    heartGeo.computeVertexNormals();
    const gold = new MeshPhysicalMaterial({ color: 0xcf9a3e, metalness: 1, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.25, envMapIntensity: 0.5 });
    const heart = new Group();
    heart.add(new Mesh(heartGeo, gold));
    heart.scale.setScalar(0.42);
    heart.position.y = 0.18;
    scene.add(heart);

    // Thin orbiting arcs
    const arcs = [
      { r: 1.95, tube: 0.008, arc: Math.PI * 0.8, color: 0xe6c477, speed: 0.12, tilt: [0.2, 0.3, 0], opacity: 0.8 },
      { r: 2.15, tube: 0.006, arc: Math.PI * 0.9, color: 0xe6c477, speed: -0.08, tilt: [-0.25, -0.2, 1.4], opacity: 0.7 },
      { r: 2.35, tube: 0.005, arc: Math.PI * 1.1, color: 0x4e8ba6, speed: 0.05, tilt: [0.4, -0.35, 2.6], opacity: 0.6 },
    ].map((a) => {
      const m = new Mesh(
        new TorusGeometry(a.r, a.tube, 12, 160, a.arc),
        new MeshBasicMaterial({ color: a.color, transparent: true, opacity: a.opacity, toneMapped: false }),
      );
      m.rotation.set(a.tilt[0], a.tilt[1], a.tilt[2]);
      scene.add(m);
      return { mesh: m, speed: a.speed };
    });

    // Golden dust
    const count = mobile ? 45 : 90;
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4.2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2;
      seeds[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new BufferGeometry();
    dustGeo.setAttribute("position", new BufferAttribute(pos, 3));
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,240,200,1)");
    grd.addColorStop(0.3, "rgba(243,213,138,.6)");
    grd.addColorStop(1, "rgba(243,213,138,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    const sprite = new CanvasTexture(c);
    const dustMat = new PointsMaterial({ map: sprite, size: 0.09, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xf3d58a });
    const dust = new Points(dustGeo, dustMat);
    scene.add(dust);

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Pointer (mouse or touch) tilts the heart.
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // Drag with a finger or mouse to spin the heart; it keeps turning after a flick.
    // "pan-y" leaves vertical swipes for page scrolling.
    let spin = 0;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastMove = 0;
    el.style.touchAction = "pan-y";
    el.style.cursor = "grab";
    el.style.userSelect = "none";
    const onDown = (e: PointerEvent) => {
      dragging = true;
      velocity = 0;
      lastX = e.clientX;
      lastMove = performance.now();
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const onDrag = (e: PointerEvent) => {
      if (!dragging) return;
      const turn = ((e.clientX - lastX) / Math.max(el.clientWidth, 1)) * Math.PI * 2.4;
      const now = performance.now();
      velocity = turn / Math.max((now - lastMove) / 1000, 0.008);
      spin += turn;
      lastX = e.clientX;
      lastMove = now;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      el.style.cursor = "grab";
      // A finger that stopped before lifting should not fling the heart.
      velocity = performance.now() - lastMove > 90 ? 0 : MathUtils.clamp(velocity, -18, 18);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onDrag);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    let baseY = 0;

    // Render only while on screen, to save battery.
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);

    const t0 = performance.now();
    let last = t0;
    let raf = 0;
    let first = true;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      const t = (now - t0) / 1000;
      const scroll = Math.min(window.scrollY / window.innerHeight, 1.2);
      baseY = MathUtils.damp(baseY, (dragging ? 0 : pointer.x * 0.35 + Math.sin(t * 0.6) * 0.22) + scroll * Math.PI * 1.2, 3, dt);
      if (!dragging) {
        spin += velocity * dt;
        velocity *= Math.exp(-1.6 * dt);
      }
      heart.rotation.y = baseY + spin;
      heart.rotation.x = MathUtils.damp(heart.rotation.x, -pointer.y * 0.25, 3, dt);
      heart.position.y = 0.18 + Math.sin(t * 1.1) * 0.035;
      for (const a of arcs) a.mesh.rotation.z += dt * a.speed;
      const arr = dustGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) arr[i * 3 + 1] += Math.sin(t * 0.6 + seeds[i]) * 0.0012;
      dustGeo.attributes.position.needsUpdate = true;
      dust.rotation.y = t * 0.03;
      dustMat.opacity = 0.55 + Math.sin(t * 1.3) * 0.2;
      renderer.render(scene, camera);
      if (first) {
        first = false;
        requestAnimationFrame(() => readyRef.current?.());
      }
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onDrag);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      heartGeo.dispose();
      gold.dispose();
      arcs.forEach((a) => {
        a.mesh.geometry.dispose();
        (a.mesh.material as MeshBasicMaterial).dispose();
      });
      dustGeo.dispose();
      dustMat.dispose();
      sprite.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} data-heart className="absolute inset-0" aria-hidden />;
}
