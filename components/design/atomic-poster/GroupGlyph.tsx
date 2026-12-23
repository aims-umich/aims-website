import type { GroupId } from "./groups"

/*
 * One flat glyph per group, all on the same 8 by 8 module. Colors come from
 * three custom properties so a glyph can be re-inked by the field it sits on.
 */
const a = "var(--glyph-a)"
const b = "var(--glyph-b)"
const c = "var(--glyph-c)"

const hex = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const t = (Math.PI / 3) * i + Math.PI / 6
    return `${(cx + r * Math.cos(t)).toFixed(3)},${(cy + r * Math.sin(t)).toFixed(3)}`
  }).join(" ")

const shapes: Record<GroupId, React.ReactNode> = {
  /* A cluster of seven fuel assemblies. */
  reactors: (
    <>
      <polygon points={hex(4, 4, 1.12)} fill={b} />
      {Array.from({ length: 6 }, (_, i) => {
        const t = (Math.PI / 3) * i
        return <polygon key={i} points={hex(4 + 2.06 * Math.cos(t), 4 + 2.06 * Math.sin(t), 1.12)} fill={i % 2 ? c : a} />
      })}
    </>
  ),
  /* Four learned functions, the building blocks of a network. */
  computing: (
    <>
      <path d="M1 4V1A3 3 0 0 1 4 4Z" fill={a} />
      <path d="M4 4V3H5V2H6V1H7V4Z" fill={b} />
      <path d="M1 7A1.5 1.5 0 0 1 4 7Z" fill={c} />
      <path d="M4 7L7 4V7Z" fill={a} />
    </>
  ),
  /* A control drum seen from above, absorber arc turned to one side. */
  controls: (
    <>
      <circle cx="4" cy="4" r="3" fill={a} />
      <path d="M4 4L5.5 1.402A3 3 0 0 1 5.5 6.598Z" fill={b} />
      <circle cx="4" cy="4" r="1.5" fill={c} />
    </>
  ),
  /* Stacked slabs of data. */
  software: (
    <>
      <path d="M4 4.1L7 5.6L4 7.1L1 5.6Z" fill={a} />
      <path d="M4 2.5L7 4L4 5.5L1 4Z" fill={c} />
      <path d="M4 .9L7 2.4L4 3.9L1 2.4Z" fill={b} />
    </>
  ),
}

export default function GroupGlyph({ id, className }: { id: GroupId; className?: string }) {
  return (
    <svg viewBox="0 0 8 8" className={className} aria-hidden="true" focusable="false">
      {shapes[id]}
    </svg>
  )
}
