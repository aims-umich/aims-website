"use client"

import dynamic from "next/dynamic"
import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Pause, Play } from "lucide-react"
import CorePoster from "./CorePoster"
import { REST_WITHDRAWAL, START_WITHDRAWAL } from "./core-model"

const CoreCanvas = dynamic(() => import("./CoreCanvas"), { ssr: false })
const Poster = memo(CorePoster)

const reducedQuery = "(prefers-reduced-motion: reduce)"
const subscribeReduced = (notify: () => void) => {
  const media = window.matchMedia(reducedQuery)
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}

let webgl: boolean | undefined
const hasWebGL = () => (webgl ??= !!document.createElement("canvas").getContext("webgl2"))
const never = () => () => {}

type Mode = "server" | "still" | "live"

/**
 * The core and its one control. Turning the drums is the only input: absorber
 * facing the fuel holds power down, facing away lets the columns rise.
 */
export default function ReactorStage() {
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => null)
  const capable = useSyncExternalStore(never, hasWebGL, () => null)
  const mode: Mode = reduced === null || capable === null ? "server" : reduced || !capable ? "still" : "live"

  /* Null until someone, or the opening move, sets the drums. */
  const [chosen, setChosen] = useState<number | null>(null)
  const [ready, setReady] = useState(false)
  const [turning, setTurning] = useState(true)
  const [visible, setVisible] = useState(true)
  const stage = useRef<HTMLDivElement>(null)
  const target = useRef(START_WITHDRAWAL)
  const lastX = useRef<number | null>(null)

  const value = chosen ?? (mode === "still" || ready ? REST_WITHDRAWAL : START_WITHDRAWAL)

  useEffect(() => { target.current = value }, [value])

  useEffect(() => {
    const node = stage.current
    if (!node) return
    let onScreen = true
    const update = () => setVisible(onScreen && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update() })
    observer.observe(node)
    document.addEventListener("visibilitychange", update)
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update) }
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  const percent = Math.round(value * 100)

  return (
    <>
      <div
        ref={stage}
        className="ap-stage"
        role="img"
        aria-label="Illustration of a hexagonal reactor core ringed by control drums"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || mode !== "live") return
          if (lastX.current !== null) {
            const travel = (e.clientX - lastX.current) / (e.currentTarget.clientWidth * 0.6)
            setChosen(Math.min(1, Math.max(0, value + travel)))
          }
          lastX.current = e.clientX
        }}
        onPointerLeave={() => { lastX.current = null }}
      >
        <div className="ap-stage-still" data-hidden={mode === "live" && ready}>
          <Poster withdrawal={mode === "still" ? value : START_WITHDRAWAL} />
        </div>
        {mode === "live" && (
          <div className="ap-stage-live" data-ready={ready}>
            <CoreCanvas target={target} value={value} turning={turning} visible={visible} onReady={onReady} />
          </div>
        )}
      </div>

      <div className="ap-drum-control">
        <div className="ap-drum-head">
          <svg viewBox="-12 -12 24 24" className="ap-drum-dial" aria-hidden="true" focusable="false">
            <circle r="11" />
            <g style={{ transform: `rotate(${180 - value * 180}deg)` }}>
              <path d="M5.5 -9.526A11 11 0 0 1 5.5 9.526L3 5.196A6 6 0 0 0 3 -5.196Z" />
            </g>
          </svg>
          <label htmlFor="ap-drums">Control drums</label>
          {mode === "live" && (
            <button type="button" className="ap-pause" aria-label={turning ? "Pause rotation" : "Resume rotation"} onClick={() => setTurning(!turning)}>
              {turning ? <Pause size={16} fill="currentColor" strokeWidth={0} aria-hidden /> : <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden />}
            </button>
          )}
        </div>
        <input
          id="ap-drums"
          type="range"
          min={0}
          max={100}
          value={percent}
          aria-valuetext={`${percent}% withdrawn`}
          onChange={(e) => setChosen(Number(e.target.value) / 100)}
        />
        <div className="ap-drum-ends" aria-hidden="true"><span>Inserted</span><span>Withdrawn</span></div>
        <p>Column height shows relative power</p>
      </div>
    </>
  )
}
