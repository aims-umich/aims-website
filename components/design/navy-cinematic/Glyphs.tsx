import type { SVGProps } from "react";
import type { GroupId } from "./content";

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
  "aria-hidden": true,
};

const hex = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** One mark per research group: a miniature of that group's schematic. */
export function GroupGlyph({ id, ...props }: { id: GroupId } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {id === "reactors" && (
        <>
          <polygon points={hex(12, 12, 4)} fill="currentColor" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (Math.PI / 3) * i;
            return (
              <polygon
                key={i}
                points={hex(
                  Number((12 + 6.93 * Math.cos(a)).toFixed(2)),
                  Number((12 + 6.93 * Math.sin(a)).toFixed(2)),
                  4,
                )}
              />
            );
          })}
        </>
      )}
      {id === "computing" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="1" />
          <path d="M6.5 15.5c2.6 0 2.6-7.5 5.5-7.5s2.9 7.5 5.5 7.5" />
        </>
      )}
      {id === "controls" && (
        <>
          <path d="M3 17h6V7h12" strokeDasharray="1.5 2.6" />
          <path d="M3 17h5c3.4 0 2.6-11.5 6-11.5 2 0 2 1.5 7 1.5" />
        </>
      )}
      {id === "software" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="1" />
          <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
          <rect x="9" y="3" width="6" height="6" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function AppGlyph({ id, ...props }: { id: "studio" | "dashboard" } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {id === "studio" ? (
        <>
          <rect x="3" y="4" width="18" height="16" rx="1" />
          <path d="M3 16.5l5-5 4.5 4.5 3-3 5.5 5.5" />
          <circle cx="15.5" cy="8.5" r="1.4" />
        </>
      ) : (
        <>
          <path d="M3 12h18" />
          <path d="M6 12V8M10 12V5M14 12v5M18 12V6.5" strokeWidth="2.5" strokeLinecap="butt" />
        </>
      )}
    </svg>
  );
}
