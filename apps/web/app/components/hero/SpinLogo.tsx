import { useEffect, useRef } from "react";

/**
 * The complete logo as a thick plaque that can be turned by hand.
 * Both faces carry the same artwork, so it never appears mirrored.
 */
export function SpinLogo() {
  const host = useRef<HTMLDivElement>(null);
  const plaque = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    const card = plaque.current;
    if (!el || !card) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0, velocity = 0, lastX = 0, held = false, frame = 0, touched = false;

    const draw = (t: number) => {
      if (!held) {
        angle += velocity;
        velocity *= 0.95;
        // Once the spin slows, settle on a face so the logo is always readable.
        if (Math.abs(velocity) < 1.5) angle += (Math.round(angle / 180) * 180 - angle) * 0.07;
      }
      const sway = still || touched ? 0 : Math.sin(t / 1400) * 9;
      card.style.transform = `rotateY(${angle + sway}deg)`;
      frame = requestAnimationFrame(draw);
    };
    const down = (e: PointerEvent) => {
      held = touched = true;
      lastX = e.clientX;
      velocity = 0;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      velocity = (e.clientX - lastX) * 0.55;
      angle += velocity;
      lastX = e.clientX;
    };
    const up = () => {
      held = false;
      el.style.cursor = "grab";
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  const src = `${import.meta.env.BASE_URL}logo.jpg`;
  const face = "absolute inset-0 h-full w-full select-none rounded-[28px] object-cover object-top [backface-visibility:hidden]";
  return (
    <div ref={host} data-logo3d className="relative aspect-[899/1076] w-full cursor-grab select-none [perspective:1400px] [touch-action:pan-y]">
      <div ref={plaque} className="relative h-full w-full [transform-style:preserve-3d]">
        {[-8, -5, -2, 1, 4, 7].map((z) => (
          <div key={z} aria-hidden className="absolute inset-0 rounded-[28px] bg-[#8f6f38]" style={{ transform: `translateZ(${z}px)` }} />
        ))}
        <img src={src} alt="Mercy For All Foundation logo" width={899} height={1076} draggable={false} fetchPriority="high" className={face} style={{ transform: "translateZ(9px)" }} />
        <img src={src} alt="" aria-hidden width={899} height={1076} draggable={false} className={face} style={{ transform: "rotateY(180deg) translateZ(10px)" }} />
      </div>
    </div>
  );
}
