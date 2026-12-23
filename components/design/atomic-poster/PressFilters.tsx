import type { GroupId } from "./groups"

/*
 * Prints four mismatched source images in the same inks.
 *
 * Three of them are dark renders. Each gets its own channel mix (the plate
 * exposure), then one shared tone curve maps dark to Michigan blue, middle to
 * maize and light to white. The Controls diagram is already drawn in navy,
 * maize and white, so it prints as it is and its small text stays crisp.
 */
export const exposures: Partial<Record<GroupId, [number, number, number]>> = {
  reactors: [0.45, 0.35, 0.2],
  computing: [0.55, 0.45, 0.05],
  software: [0.55, 0.55, 0.1],
}

const BLUE = [0, 0.153, 0.298]
const STEEL = [0.22, 0.42, 0.6]
const MAIZE = [1, 0.796, 0.02]
const WHITE = [1, 1, 1]
const curve = [BLUE, BLUE, STEEL, MAIZE, MAIZE, MAIZE, WHITE, WHITE, WHITE]
const table = (channel: number) => curve.map((stop) => stop[channel]).join(" ")
const plate = { colorInterpolationFilters: "sRGB", x: "0", y: "0", width: "100%", height: "100%" } as const

export default function PressFilters() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      {Object.entries(exposures).map(([id, mix]) => {
        const row = `${mix.join(" ")} 0 0`
        return (
          <filter key={id} id={`ap-press-${id}`} {...plate}>
            <feColorMatrix type="matrix" values={`${row} ${row} ${row} 0 0 0 1 0`} />
            <feComponentTransfer>
              <feFuncR type="table" tableValues={table(0)} />
              <feFuncG type="table" tableValues={table(1)} />
              <feFuncB type="table" tableValues={table(2)} />
            </feComponentTransfer>
          </filter>
        )
      })}
    </svg>
  )
}
