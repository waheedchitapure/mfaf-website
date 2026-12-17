/** The official emblem, cropped from the logo file the trust supplied. Never redraw it. */
export function LogoMark({ className = "", title = "Mercy For All Foundation" }: { className?: string; title?: string }) {
  return <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt={title} width={256} height={256} className={`rounded-[22%] ${className}`} />;
}

/** Name in the trust's standard font and gold. */
export function Wordmark() {
  return (
    <span className="flex flex-col items-center font-brand font-bold leading-[1.05] text-brand-gold" dir="ltr">
      <span className="text-[14px] tracking-[0.04em] sm:text-[16px]">MERCY FOR ALL</span>
      <span className="text-[11.5px] tracking-[0.12em] sm:text-[13px]">FOUNDATION</span>
    </span>
  );
}
