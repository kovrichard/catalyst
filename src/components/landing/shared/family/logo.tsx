import type { LogoArt } from "@/components/landing/content/family-logo";
import { cn } from "@/lib/utils";

export function CutLogo({ art, className }: { art: LogoArt; className?: string }) {
  const [, , width, height] = art.viewBox.split(" ").map(Number);

  return (
    <svg
      viewBox={art.viewBox}
      className={cn("block h-7 w-auto", className)}
      style={{ aspectRatio: `${width} / ${height}` }}
      role="img"
      aria-label={art.name}
    >
      {[...art.body, ...art.cut].map((d) => (
        <path key={d} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}
