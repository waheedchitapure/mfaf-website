import { useId } from "react";

/** The heart-in-hands mark, drawn as vector so it stays sharp at any size. */
export function LogoMark({ className = "", title = "Mercy For All Foundation", hideHeart = false }: { className?: string; title?: string; hideHeart?: boolean }) {
  const id = useId().replace(/:/g, "");
  const g = `g${id}`, h = `h${id}`, l = `l${id}`, hand = `hand${id}`;
  return (
    <svg viewBox="0 0 512 512" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6E3A8" />
          <stop offset=".45" stopColor="#D9B061" />
          <stop offset="1" stopColor="#A57A2E" />
        </linearGradient>
        <radialGradient id={h} cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#FFF1C4" />
          <stop offset=".35" stopColor="#E6C177" />
          <stop offset=".8" stopColor="#B98B3C" />
          <stop offset="1" stopColor="#8E6526" />
        </radialGradient>
        <linearGradient id={l} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8CC66A" />
          <stop offset="1" stopColor="#3F7D34" />
        </linearGradient>
      </defs>
      <path
        d="M256 418C150 352 70 280 66 190C63 118 118 70 182 74C218 76 242 96 256 120C270 96 294 76 330 74C394 70 449 118 446 190C442 280 362 352 256 418Z"
        fill="none" stroke={`url(#${g})`} strokeWidth="7" strokeLinecap="round"
      />
      <path d="M40 220C34 310 92 392 190 430" fill="none" stroke={`url(#${g})`} strokeWidth="5" strokeLinecap="round" opacity=".9" />
      <path d="M472 220C478 310 420 392 322 430" fill="none" stroke={`url(#${g})`} strokeWidth="5" strokeLinecap="round" opacity=".9" />
      <path d="M22 250C26 340 86 420 176 452" fill="none" stroke="#4E8BA6" strokeWidth="3" strokeLinecap="round" opacity=".55" />
      <path d="M490 250C486 340 426 420 336 452" fill="none" stroke="#4E8BA6" strokeWidth="3" strokeLinecap="round" opacity=".55" />
      <path
        d="M256 318C196 284 150 246 148 196C146 160 172 134 206 134C230 134 248 148 256 166C264 148 282 134 306 134C340 134 366 160 364 196C362 246 316 284 256 318Z"
        fill={`url(#${h})`}
        style={{ opacity: hideHeart ? 0 : 1, transition: "opacity 1s ease" }}
      />
      <g id={hand} fill={`url(#${g})`}>
        <path d="M246 394C176 382 96 316 62 206C58 192 72 182 82 192C112 252 158 300 206 330C180 304 146 270 120 248C110 238 120 226 132 232C178 262 230 312 262 360C270 376 262 394 246 394Z" />
      </g>
      <use href={`#${hand}`} transform="matrix(-1 0 0 1 512 0)" />
      <g fill={`url(#${l})`}>
        <path d="M256 470C254 448 256 426 262 404" fill="none" stroke="#3F7D34" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="236" cy="452" rx="20" ry="7" transform="rotate(-35 236 452)" />
        <ellipse cx="278" cy="446" rx="20" ry="7" transform="rotate(35 278 446)" />
        <ellipse cx="238" cy="428" rx="18" ry="6.5" transform="rotate(-45 238 428)" />
        <ellipse cx="278" cy="422" rx="18" ry="6.5" transform="rotate(45 278 422)" />
        <ellipse cx="248" cy="406" rx="14" ry="5.5" transform="rotate(-60 248 406)" />
        <ellipse cx="272" cy="400" rx="14" ry="5.5" transform="rotate(60 272 400)" />
      </g>
    </svg>
  );
}

export function Wordmark({ light = true }: { light?: boolean }) {
  return (
    <span className="flex flex-col leading-none" dir="ltr">
      <span className={`font-display text-[13px] font-semibold tracking-[0.12em] sm:text-[15px] sm:tracking-[0.14em] ${light ? "text-gold-200" : "text-navy-800"}`}>
        MERCY FOR ALL
      </span>
      <span className={`mt-1 text-[8.5px] font-semibold tracking-[0.38em] sm:text-[9.5px] sm:tracking-[0.42em] ${light ? "text-gold-400/80" : "text-gold-600"}`}>
        FOUNDATION
      </span>
    </span>
  );
}
