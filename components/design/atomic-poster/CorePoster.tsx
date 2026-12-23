import type { CSSProperties } from "react"
import { INITIAL_YAW, INKS, ON_BLUE, ON_MAIZE, VIEW, projectCore, type Ink } from "./core-model"

const inks = (set: Record<Ink, string>) =>
  Object.fromEntries(INKS.map((ink, i) => [`--k${i}`, set[ink]])) as CSSProperties

/**
 * The core as flat vector art: the first paint, and the whole picture when
 * motion is reduced or WebGL is missing. Drawn once, inked twice.
 */
export default function CorePoster({ withdrawal }: { withdrawal: number }) {
  const half = VIEW.width / 2
  return (
    <svg className="ap-core-art" viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} aria-hidden="true" focusable="false">
      <defs>
        <g id="ap-core">
          {projectCore(withdrawal, INITIAL_YAW).map((facet, i) => {
            const ink = `var(--k${INKS.indexOf(facet.ink)})`
            return <polygon key={i} points={facet.points} fill={ink} stroke={ink} strokeWidth={0.012} />
          })}
        </g>
        <clipPath id="ap-core-left"><rect width={half} height={VIEW.height} /></clipPath>
        <clipPath id="ap-core-right"><rect x={half} width={half} height={VIEW.height} /></clipPath>
      </defs>
      <g clipPath="url(#ap-core-left)"><use href="#ap-core" style={inks(ON_MAIZE)} /></g>
      <g clipPath="url(#ap-core-right)"><use href="#ap-core" style={inks(ON_BLUE)} /></g>
    </svg>
  )
}
