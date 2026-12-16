import type { Look } from "~/lib/looks";

/** Coloured square icon used for every section. */
export function IconTile({ look, size = "md" }: { look: Look; size?: "sm" | "md" | "lg" }) {
  const box = { sm: "h-10 w-10 rounded-xl", md: "h-12 w-12 rounded-2xl", lg: "h-14 w-14 rounded-[18px]" }[size];
  const glyph = { sm: "h-5 w-5", md: "h-6 w-6", lg: "h-7 w-7" }[size];
  return (
    <span
      className={`grid shrink-0 place-items-center text-white shadow-sm ${box}`}
      style={{ background: `linear-gradient(145deg, color-mix(in srgb, ${look.color} 80%, white), ${look.color})` }}
    >
      <look.icon className={glyph} strokeWidth={2} />
    </span>
  );
}
