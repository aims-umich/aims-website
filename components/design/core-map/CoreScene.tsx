"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import {
  CoreModel,
  DRUMS,
  DRUM_RADIUS,
  FUEL,
  PLATE_HALF_ANGLE,
  VESSEL_RADIUS,
  drumTurn,
} from "./physics";
import {
  CELL_R,
  COS_E,
  DECK_Z,
  DRUM_Z,
  INK,
  INK_FLIP,
  MAIZE,
  SIN_E,
  VIEW,
  cellTop,
  ramp,
} from "./view";

/*
 * The live core. Plan (x, y) maps to world (x, -y) on the ground plane, height is
 * world y. Frames are drawn on demand: when the drums and the power map have
 * settled, nothing renders.
 */

type Props = {
  bearing: number | null;
  onReady: () => void;
  onPeak: (power: number) => void;
};

const CELL_DEPTH = 2;
/** Below this many CSS pixels per pitch the numerals are too small to read, so they are left off. */
const MIN_NUMERAL_PITCH = 28;

function hexShape(r: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    if (i === 0) s.moveTo(Math.sin(a) * r, Math.cos(a) * r);
    else s.lineTo(Math.sin(a) * r, Math.cos(a) * r);
  }
  s.closePath();
  return s;
}

function plateShape() {
  const s = new THREE.Shape();
  const up = Math.PI / 2;
  s.absarc(0, 0, DRUM_RADIUS + 0.004, up - PLATE_HALF_ANGLE, up + PLATE_HALF_ANGLE, false);
  s.absarc(0, 0, DRUM_RADIUS * 0.8, up + PLATE_HALF_ANGLE, up - PLATE_HALF_ANGLE, true);
  s.closePath();
  return s;
}

/** Lays an extruded plan shape flat with its top face at y = 0. */
function slab(shape: THREE.Shape, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 40,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -depth - bevel, 0);
  return g;
}

/** Digits 0 to 9 and a point, in the page's own typeface. */
function numeralAtlas(family: string) {
  const w = 72;
  const h = 112;
  const canvas = document.createElement("canvas");
  canvas.width = w * 11;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.font = `600 100px ${family}`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  "0123456789.".split("").forEach((ch, i) => g.fillText(ch, w * (i + 0.5), 92));
  const t = new THREE.CanvasTexture(canvas);
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

const numeralVertex = /* glsl */ `
  attribute float aPower;
  attribute float aHot;
  varying vec2 vPlan;
  varying float vPower;
  varying float vHot;
  void main() {
    vPlan = vec2(position.x, -position.z);
    vPower = aPower;
    vHot = aHot;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

// Prints the cell's value as d.dd across its top face.
const numeralFragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uInk;
  uniform float uFlip;
  varying vec2 vPlan;
  varying float vPower;
  varying float vHot;
  const float H = 0.49;
  const float W = 0.19;
  const float DOT = 0.095;
  float glyph(float index, vec2 uv) {
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    return texture2D(uAtlas, vec2((index + clamp(uv.x, 0.02, 0.98)) / 11.0, uv.y), -0.8).a * inside;
  }
  void main() {
    float cents = floor(vPower * 100.0 + 0.5);
    float a = floor(cents / 100.0);
    float b = mod(floor(cents / 10.0), 10.0);
    float c = mod(cents, 10.0);
    vec2 p = vec2(vPlan.x + (3.0 * W + DOT) * 0.5, vPlan.y / H + 0.5);
    // Slots are wider than the pen advance, so each glyph is sampled around its own centre.
    float s = 0.257;
    float ink = glyph(a, vec2((p.x - W * 0.5) / s + 0.5, p.y));
    ink = max(ink, glyph(10.0, vec2((p.x - W - DOT * 0.5) / s + 0.5, p.y)));
    ink = max(ink, glyph(b, vec2((p.x - W * 1.5 - DOT) / s + 0.5, p.y)));
    ink = max(ink, glyph(c, vec2((p.x - W * 2.5 - DOT) / s + 0.5, p.y)));
    vec3 colour = mix(uInk, vec3(1.0), step(uFlip, vPower) * (1.0 - vHot));
    gl_FragColor = vec4(colour, ink);
    #include <colorspace_fragment>
  }
`;

const srgb = ([r, g, b]: readonly number[]) =>
  new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
const HOT = srgb(MAIZE);

/** Aims a parallel camera so world units land on the drawing's units. */
function frame(camera: THREE.OrthographicCamera, width: number) {
  // Centre of the drawing window, expressed along the camera's own up axis.
  const drop = VIEW.y + VIEW.h / 2;
  const target = new THREE.Vector3(0, COS_E, -SIN_E).multiplyScalar(-drop);
  camera.position.set(0, SIN_E, COS_E).multiplyScalar(40).add(target);
  camera.lookAt(target);
  camera.zoom = width / VIEW.w;
  camera.updateProjectionMatrix();
}

function View() {
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera;
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    frame(camera, width);
    invalidate();
  }, [camera, width, height, invalidate]);
  return null;
}

function Core({ bearing, onReady, onPeak }: Props) {
  const invalidate = useThree((s) => s.invalidate);
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  const cells = useRef<THREE.InstancedMesh>(null);
  const faces = useRef<THREE.InstancedMesh>(null);
  const drums = useRef<(THREE.Group | null)[]>([]);
  const turns = useRef(new Float64Array(DRUMS.length));
  const shown = useRef(new Float64Array(FUEL.length));
  const ready = useRef(0);

  const model = useMemo(() => {
    const m = new CoreModel();
    m.setDrums(new Float64Array(DRUMS.length));
    m.solve(400);
    return m;
  }, []);

  const geometry = useMemo(() => {
    const face = new THREE.ShapeGeometry(hexShape(CELL_R));
    face.rotateX(-Math.PI / 2);
    face.setAttribute(
      "aPower",
      new THREE.InstancedBufferAttribute(new Float32Array(FUEL.length), 1),
    );
    face.setAttribute("aHot", new THREE.InstancedBufferAttribute(new Float32Array(FUEL.length), 1));
    return {
      cell: slab(hexShape(CELL_R), CELL_DEPTH, 0.03),
      face,
      plate: slab(plateShape(), DRUM_Z - DECK_Z + 0.05, 0),
    };
  }, []);

  const numerals = useMemo(() => {
    const family = getComputedStyle(gl.domElement).fontFamily;
    return new THREE.ShaderMaterial({
      vertexShader: numeralVertex,
      fragmentShader: numeralFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uAtlas: { value: numeralAtlas(family) },
        uInk: { value: new THREE.Color(INK) },
        uFlip: { value: INK_FLIP },
      },
    });
  }, [gl]);

  useEffect(
    () => () => {
      numerals.uniforms.uAtlas.value.dispose();
      numerals.dispose();
      Object.values(geometry).forEach((g) => g.dispose());
    },
    [numerals, geometry],
  );

  useEffect(() => {
    invalidate();
  }, [bearing, size, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    let moving = false;

    const ease = 1 - Math.exp(-dt * 5.5);
    DRUMS.forEach((d, i) => {
      const goal = bearing === null ? 0 : drumTurn(d, bearing);
      const gap = goal - turns.current[i];
      if (Math.abs(gap) > 0.0015) {
        turns.current[i] += gap * ease;
        moving = true;
      } else {
        turns.current[i] = goal;
      }
      // Local -z is the plate's direction, so facing bearing f is a turn of -f.
      drums.current[i]?.rotation.set(0, -(d.bearing + Math.PI + turns.current[i]), 0);
    });

    model.setDrums(turns.current);
    model.solve(8);

    const mesh = cells.current!;
    const top = faces.current!;
    const power = geometry.face.getAttribute("aPower") as THREE.InstancedBufferAttribute;
    const hot = geometry.face.getAttribute("aHot") as THREE.InstancedBufferAttribute;
    const m = new THREE.Matrix4();
    FUEL.forEach((c, i) => {
      const p = model.power[i];
      if (Math.abs(p - shown.current[i]) > 0.0004) moving = true;
      shown.current[i] = p;
      const isHot = i === model.hottest;
      const z = cellTop(p);
      mesh.setMatrixAt(i, m.makeTranslation(c.x, z, -c.y));
      top.setMatrixAt(i, m.makeTranslation(c.x, z + 0.006, -c.y));
      mesh.setColorAt(i, isHot ? HOT : srgb(ramp(p)));
      power.setX(i, p);
      hot.setX(i, isHot ? 1 : 0);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    top.instanceMatrix.needsUpdate = true;
    power.needsUpdate = true;
    hot.needsUpdate = true;
    top.visible = size.width / VIEW.w >= MIN_NUMERAL_PITCH;
    onPeak(model.power[model.hottest]);

    if (ready.current < 2 && ++ready.current === 2) onReady();
    if (moving || ready.current < 2) invalidate();
  });

  return (
    <>
      <mesh position={[0, DECK_Z / 2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[VESSEL_RADIUS, VESSEL_RADIUS, DECK_Z, 128]} />
        <meshLambertMaterial color="#f8fbfd" />
      </mesh>
      {/* The floor under the fuel, seen only as the dark seams between cells. */}
      <mesh position={[0, DECK_Z + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.9, 6]} />
        <meshBasicMaterial color="#5d7c9b" />
      </mesh>

      <instancedMesh
        ref={cells}
        args={[geometry.cell, undefined, FUEL.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh
        ref={faces}
        args={[geometry.face, numerals, FUEL.length]}
        frustumCulled={false}
      />

      {DRUMS.map((d, i) => (
        <group key={d.bearing} position={[d.x, 0, -d.y]}>
          <mesh position={[0, DECK_Z + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[DRUM_RADIUS + 0.1, 64]} />
            <meshLambertMaterial color="#b4c6d7" />
          </mesh>
          <group ref={(g) => void (drums.current[i] = g)}>
            <mesh position={[0, DRUM_Z / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[DRUM_RADIUS, DRUM_RADIUS, DRUM_Z, 72]} />
              <meshLambertMaterial color="#f9fbfd" />
            </mesh>
            <mesh geometry={geometry.plate} position={[0, DRUM_Z + 0.012, 0]} castShadow>
              <meshLambertMaterial color="#00274c" />
            </mesh>
            <mesh position={[0, DRUM_Z + 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[DRUM_RADIUS - 0.022, DRUM_RADIUS, 96]} />
              <meshBasicMaterial color="#8fa9c2" />
            </mesh>
            <mesh position={[0, DRUM_Z + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.07, 24]} />
              <meshBasicMaterial color="#00274c" />
            </mesh>
          </group>
        </group>
      ))}
    </>
  );
}

function Sun() {
  const light = useRef<THREE.DirectionalLight>(null);
  return (
    <>
      <ambientLight intensity={1.8} color="#d3e4fb" />
      <directionalLight
        ref={light as RefObject<THREE.DirectionalLight>}
        position={[-9, 17, -3]}
        color="#fffaf2"
        intensity={2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={5}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-11, 11, 11, -11, 1, 40]} />
      </directionalLight>
    </>
  );
}

export default function CoreScene(props: Props) {
  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      dpr={[1, 2]}
      shadows="percentage"
      gl={{ antialias: true, alpha: true }}
      camera={{ near: 1, far: 90 }}
      style={{ pointerEvents: "none" }}
    >
      <View />
      <Sun />
      <Core {...props} />
    </Canvas>
  );
}
