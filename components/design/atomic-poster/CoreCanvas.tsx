"use client"

import { useEffect, useMemo, useRef, type RefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import {
  DRUM, DRUMS, ELEVATION, HEAT_STEPS, HEX_RADIUS, HEXES, INITIAL_YAW, INKS, LIGHT_BEARING, ON_BLUE, ON_MAIZE,
  PLATE, START_WITHDRAWAL, TONE_STEPS, VIEW, columnHeight, drumAngle, relativePower, type Ink,
} from "./core-model"

/* One turn takes two minutes: present, never busy. */
const YAW_SPEED = (Math.PI * 2) / 120

/* Raw sRGB triples. The shader writes them untouched so facets match the CSS fields exactly. */
const triple = (hex: string) =>
  new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number])

const ink = (name: Ink) => INKS.indexOf(name)

const vertexShader = /* glsl */ `
  attribute float aInk;
  attribute float aWall;
  attribute float aHeat;
  varying float vInk;
  varying float vWall;
  varying float vHeat;
  varying float vLight;
  void main() {
    vInk = aInk;
    vWall = aWall;
    vHeat = aHeat;
    vec3 facing = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
    vLight = dot(normalize(facing.xy + vec2(1e-5)), vec2(cos(${LIGHT_BEARING.toFixed(5)}), sin(${LIGHT_BEARING.toFixed(5)})));
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uInks[${INKS.length * 2}];
  uniform float uSplit;
  varying float vInk;
  varying float vWall;
  varying float vHeat;
  varying float vLight;
  void main() {
    int side = gl_FragCoord.x < uSplit ? 0 : ${INKS.length};
    int base = side + int(vInk + 0.5);
    vec3 color = uInks[base];
    if (vWall > 0.5) {
      color = mix(uInks[base + 2], uInks[base + 1], smoothstep(-0.03, 0.03, vLight - (${TONE_STEPS[0].toFixed(3)})));
      color = mix(color, uInks[base], smoothstep(-0.03, 0.03, vLight - (${TONE_STEPS[1].toFixed(3)})));
    } else if (int(vInk + 0.5) == 0) {
      color = mix(uInks[base], uInks[base + 1], smoothstep(-0.02, 0.02, vHeat - ${HEAT_STEPS[0].toFixed(3)}));
      color = mix(color, uInks[base + 2], smoothstep(-0.02, 0.02, vHeat - ${HEAT_STEPS[1].toFixed(3)}));
    }
    gl_FragColor = vec4(color, 1.0);
  }
`

/** Unit-height prism with flat normals. Each wall and lid carries the ink it prints in. */
function prismGeometry(radius: number, sides: number, turn: number, wall: (i: number) => Ink, lid: Ink, absorber?: number) {
  const position: number[] = []
  const normal: number[] = []
  const inks: number[] = []
  const walls: number[] = []
  const corner = (i: number, r = radius) => {
    const a = turn + (i / sides) * Math.PI * 2
    return [Math.cos(a) * r, Math.sin(a) * r]
  }
  const push = (points: number[][], n: number[], name: Ink, isWall: boolean) => {
    for (const p of points) {
      position.push(...p)
      normal.push(...n)
      inks.push(ink(name))
      walls.push(isWall ? 1 : 0)
    }
  }
  for (let i = 0; i < sides; i++) {
    const [ax, ay] = corner(i)
    const [bx, by] = corner(i + 1)
    const mid = turn + ((i + 0.5) / sides) * Math.PI * 2
    push([[ax, ay, 0], [bx, by, 0], [bx, by, 1], [ax, ay, 0], [bx, by, 1], [ax, ay, 1]],
      [Math.cos(mid), Math.sin(mid), 0], wall(i), true)
    if (absorber && i < DRUM.absorberSides) {
      /* The lid stops where the absorber starts: one surface, so no seam shows through. */
      const [cx, cy] = corner(i, absorber)
      const [dx, dy] = corner(i + 1, absorber)
      push([[0, 0, 1], [cx, cy, 1], [dx, dy, 1]], [0, 0, 1], lid, false)
      push([[cx, cy, 1], [ax, ay, 1], [bx, by, 1], [cx, cy, 1], [bx, by, 1], [dx, dy, 1]], [0, 0, 1], "absorberTop", false)
    } else {
      push([[0, 0, 1], [ax, ay, 1], [bx, by, 1]], [0, 0, 1], lid, false)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3))
  geometry.setAttribute("aInk", new THREE.Float32BufferAttribute(inks, 1))
  geometry.setAttribute("aWall", new THREE.Float32BufferAttribute(walls, 1))
  return geometry
}

function buildCore() {
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uInks: { value: [...INKS.map((k) => triple(ON_MAIZE[k])), ...INKS.map((k) => triple(ON_BLUE[k]))] },
      uSplit: { value: 0 },
    },
  })
  const instanced = (geometry: THREE.BufferGeometry, count: number) => {
    geometry.setAttribute("aHeat", new THREE.InstancedBufferAttribute(new Float32Array(count), 1))
    const mesh = new THREE.InstancedMesh(geometry, material, count)
    mesh.frustumCulled = false
    return mesh
  }
  const fuel = instanced(prismGeometry(HEX_RADIUS, 6, Math.PI / 6, () => "sideLight", "topCold"), HEXES.length)
  const drums = instanced(
    prismGeometry(DRUM.radius, DRUM.sides, -(DRUM.absorberSides / DRUM.sides) * Math.PI,
      (i) => (i < DRUM.absorberSides ? "absorberLight" : "drumLight"), "drumTop", DRUM.inner),
    DRUMS.length,
  )
  const plate = instanced(prismGeometry(PLATE.radius, PLATE.sides, Math.PI / PLATE.sides, () => "plateLight", "plateTop"), 1)
  plate.setMatrixAt(0, new THREE.Matrix4().makeScale(1, 1, -PLATE.bottom).setPosition(0, 0, PLATE.bottom))

  const group = new THREE.Group()
  group.add(plate, fuel, drums)
  group.rotation.z = INITIAL_YAW

  const matrix = new THREE.Matrix4()
  const pose = (withdrawal: number) => {
    const heat = fuel.geometry.getAttribute("aHeat") as THREE.InstancedBufferAttribute
    HEXES.forEach(([x, y], i) => {
      const power = relativePower(x, y, withdrawal)
      fuel.setMatrixAt(i, matrix.makeScale(1, 1, columnHeight(power)).setPosition(x, y, 0))
      heat.setX(i, power)
    })
    DRUMS.forEach(({ bearing, x, y }, i) => {
      matrix.makeRotationZ(drumAngle(bearing, withdrawal))
      matrix.scale(new THREE.Vector3(1, 1, DRUM.height)).setPosition(x, y, 0)
      drums.setMatrixAt(i, matrix)
    })
    heat.needsUpdate = true
    fuel.instanceMatrix.needsUpdate = true
    drums.instanceMatrix.needsUpdate = true
  }
  const dispose = () => {
    for (const mesh of [fuel, drums, plate]) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    material.dispose()
  }
  return {
    group,
    pose,
    dispose,
    turn: (radians: number) => { group.rotation.z += radians },
    setSplit: (px: number) => { material.uniforms.uSplit.value = px },
  }
}

function Core({ target, turning, onReady }: { target: RefObject<number>; turning: boolean; onReady: () => void }) {
  const core = useMemo(() => buildCore(), [])
  const current = useRef(START_WITHDRAWAL)
  const frames = useRef(0)
  const get = useThree((state) => state.get)
  const width = useThree((state) => state.size.width)

  useEffect(() => () => core.dispose(), [core])

  useEffect(() => {
    const { camera, invalidate } = get()
    camera.up.set(0, 0, 1)
    camera.position.set(0, -Math.cos(ELEVATION) * 40, VIEW.centerZ + Math.sin(ELEVATION) * 40)
    camera.lookAt(0, 0, VIEW.centerZ)
    camera.zoom = width / VIEW.width
    camera.updateProjectionMatrix()
    invalidate()
  }, [get, width])

  useEffect(() => { get().invalidate() }, [get, turning])

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05)
    const gap = target.current - current.current
    const moving = Math.abs(gap) > 0.0005
    current.current = moving ? current.current + gap * (1 - Math.exp(-step * 3.2)) : target.current
    core.pose(current.current)
    core.setSplit(state.gl.domElement.width / 2)
    if (turning) core.turn(step * YAW_SPEED)
    /* The second frame is the first one guaranteed to be on screen. */
    if (frames.current < 3 && ++frames.current === 2) onReady()
    if (moving || turning || frames.current < 3) state.invalidate()
  })

  return <primitive object={core.group} />
}

export default function CoreCanvas(props: {
  target: RefObject<number>
  value: number
  turning: boolean
  visible: boolean
  onReady: () => void
}) {
  return (
    <Canvas
      orthographic
      dpr={[1, 2]}
      frameloop={props.visible ? "demand" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ near: 1, far: 100 }}
      aria-hidden="true"
    >
      <Core target={props.target} turning={props.turning} onReady={props.onReady} />
      <Waker value={props.value} visible={props.visible} />
    </Canvas>
  )
}

/** The loop sleeps when nothing moves. A new value, or coming back on screen, wakes it. */
function Waker({ value, visible }: { value: number; visible: boolean }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => { invalidate() }, [invalidate, value, visible])
  return null
}
