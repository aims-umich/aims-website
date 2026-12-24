import * as THREE from "three";
import landImage from "./where-land.webp";
import { angleBetween, toVec3, type Atlas, type Vec3 } from "./where-places";

// Draws the globe: a dark sphere lit from the upper left, land as a fine dot
// screen, an arc for every connection, and a mark for every place. It holds no
// clock and no input; WhereGlobe.tsx decides where to look and when to draw.

export type View = { lat: number; lng: number; zoom: number };

/** Where the globe sits in the canvas, in CSS pixels. `radius` is its outline at zoom 1. */
export type Placement = {
  width: number;
  height: number;
  x: number;
  y: number;
  radius: number;
  pixelRatio: number;
};

export type Palette = Record<
  "abyss" | "navy" | "raised" | "line" | "soft" | "white" | "maize",
  string
>;

export type GlobeScene = {
  setAtlas: (atlas: Atlas) => void;
  setFocus: (selected: string | null, hovered: string | null, instant: boolean) => void;
  place: (placement: Placement) => void;
  look: (view: View) => void;
  /** Move highlights along. Returns true while they are still changing. */
  advance: (dt: number) => boolean;
  render: () => void;
  /** Canvas position of a place, or null when it is around the back. */
  project: (at: Vec3) => { x: number; y: number } | null;
  dispose: () => void;
};

/** Camera distance in globe radii. */
const DISTANCE = 4.6;
/** Focal length, in outline radii, that makes the globe's outline one radius wide. */
const FOCAL = Math.sqrt(DISTANCE * DISTANCE - 1);
/** Just under the land, so arcs that pass behind the globe are hidden by it. */
const OCEAN_RADIUS = 0.9992;
const ARC_STEPS = 80;
/** Dots around the whole sphere, and the zoom range over which each screen shows. */
const LAND_SCREENS = [
  { count: 131072, from: 0, to: 4.5 },
  { count: 524288, from: 4.5, to: Infinity },
];
const DEG = 180 / Math.PI;

/** Zoom at which a circle of the given angular radius fills `reach` of the outline radius. */
export const zoomFor = (radius: number, reach: number) =>
  (reach * (DISTANCE - Math.cos(radius))) / (Math.max(Math.sin(radius), 1e-4) * FOCAL);

/** Degrees of rotation that move the front of the globe by one pixel. */
export const degreesPerPixel = (radius: number, zoom: number) =>
  ((DISTANCE - 1) / (FOCAL * radius * zoom)) * DEG;

/** Colors are used exactly as written in the stylesheet, so nothing here converts them. */
const rgb = (hex: string) => {
  const n = parseInt(hex.trim().slice(1), 16);
  return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const LIGHT_GLSL = /* glsl */ `
  const vec3 LIGHT = vec3(-0.52, 0.56, 0.645);
  float lit(vec3 normal) { return smoothstep(-0.55, 0.95, dot(normal, LIGHT)); }
`;

const OCEAN_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vToEye;
  void main() {
    vec4 eye = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalMatrix * normal;
    vToEye = -eye.xyz;
    gl_Position = projectionMatrix * eye;
  }
`;

const OCEAN_FRAGMENT = /* glsl */ `
  uniform vec3 uAbyss, uNavy, uRaised, uLine;
  varying vec3 vNormal;
  varying vec3 vToEye;
  ${LIGHT_GLSL}
  void main() {
    vec3 n = normalize(vNormal);
    float light = lit(n);
    float edge = 1.0 - max(dot(n, normalize(vToEye)), 0.0);
    vec3 color = mix(uAbyss, uNavy, light);
    color = mix(color, uRaised, pow(edge, 2.2) * light * 0.75);
    color = mix(color, uLine, pow(edge, 9.0) * (0.25 + 0.75 * light));
    // Half a step of noise, so the slow gradient does not band.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(color + grain / 255.0, 1.0);
  }
`;

const LAND_VERTEX = /* glsl */ `
  uniform float uSize;
  varying vec3 vNormal;
  varying vec2 vLean;
  varying float vFacing;
  void main() {
    vec4 eye = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalMatrix * position;
    vFacing = dot(vNormal, normalize(-eye.xyz));
    vLean = normalize(vNormal.xy - eye.xy / eye.z * vNormal.z + 1e-5);
    gl_PointSize = 2.0 * uSize + 2.0;
    gl_Position = vFacing > 0.02 ? projectionMatrix * eye : vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

// Each dot lies flat on the globe, so it narrows toward the edge.
const LAND_FRAGMENT = /* glsl */ `
  uniform float uSize, uShow;
  uniform vec3 uLine, uSoft;
  varying vec3 vNormal;
  varying vec2 vLean;
  varying float vFacing;
  ${LIGHT_GLSL}
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * vec2(1.0, -1.0) * (2.0 * uSize + 2.0);
    float along = dot(p, vLean) / max(vFacing, 0.22);
    float across = dot(p, vec2(-vLean.y, vLean.x));
    float ink = clamp(uSize + 0.5 - length(vec2(along, across)), 0.0, 1.0);
    float light = lit(vNormal);
    float alpha = ink * mix(0.42, 0.95, light) * smoothstep(0.02, 0.3, vFacing) * uShow;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uLine, uSoft, light * light * 0.62), alpha);
  }
`;

const ARC_VERTEX = /* glsl */ `
  attribute vec3 ahead;
  attribute vec2 strip;
  uniform vec2 uCanvas;
  uniform float uWidth;
  varying float vAlong;
  varying float vSide;
  varying float vFront;
  void main() {
    vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec4 b = projectionMatrix * modelViewMatrix * vec4(ahead, 1.0);
    vec2 run = (b.xy / b.w - a.xy / a.w) * uCanvas;
    vec2 off = vec2(-run.y, run.x) / max(length(run), 1e-5);
    a.xy += off * strip.y * (uWidth + 1.0) / uCanvas * a.w;
    vAlong = strip.x;
    vSide = strip.y * (uWidth + 1.0) * 0.5;
    vFront = dot(normalize(position), normalize(cameraPosition));
    gl_Position = a;
  }
`;

const ARC_FRAGMENT = /* glsl */ `
  uniform vec3 uBase, uHot;
  uniform float uWidth, uAlpha, uHead, uHeat, uFlip;
  varying float vAlong;
  varying float vSide;
  varying float vFront;
  void main() {
    float along = mix(vAlong, 1.0 - vAlong, uFlip);
    float heat = uHeat * (1.0 - step(uHead, along));
    float ink = clamp(uWidth * 0.5 + 0.5 - abs(vSide), 0.0, 1.0);
    float alpha = ink * mix(uAlpha, 1.0, heat) * mix(0.3, 1.0, smoothstep(0.0, 0.35, vFront));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uBase, uHot, heat), alpha);
  }
`;

const MARK_VERTEX = /* glsl */ `
  attribute vec3 mark;
  uniform float uScale;
  varying float vRadius;
  varying float vHot;
  varying float vAlpha;
  varying float vHalf;
  void main() {
    vec4 eye = modelViewMatrix * vec4(position, 1.0);
    float facing = dot(normalMatrix * position, normalize(-eye.xyz));
    vHot = mark.x;
    vRadius = (2.7 + 2.6 * mark.x + 0.9 * mark.y) * uScale;
    vAlpha = mark.z * smoothstep(0.0, 0.16, facing);
    vHalf = vRadius + 3.0 * uScale;
    gl_PointSize = 2.0 * vHalf;
    gl_Position = vAlpha > 0.0 ? projectionMatrix * eye : vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

// A dot with a dark gap around it, so it reads on top of land and lines.
const MARK_FRAGMENT = /* glsl */ `
  uniform vec3 uAbyss, uWhite, uHotColor;
  uniform float uScale;
  varying float vRadius;
  varying float vHot;
  varying float vAlpha;
  varying float vHalf;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0 * vHalf;
    float core = clamp(vRadius + 0.5 - d, 0.0, 1.0);
    float gap = clamp(vRadius + 1.5 * uScale + 0.5 - d, 0.0, 1.0);
    float alpha = max(core, gap * 0.9) * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uAbyss, mix(uWhite, uHotColor, vHot), core), alpha);
  }
`;

/** Which parts of the world are land, one byte per cell of a latitude and longitude grid. */
export type LandMask = { cells: Uint8Array; columns: number; rows: number };

/**
 * where-land.webp is white where there is land. It was drawn once from Natural
 * Earth 1:50m land minus its largest lakes (public domain, naturalearthdata.com),
 * so the Great Lakes read as water.
 */
export async function loadLand(): Promise<LandMask> {
  const image = new Image();
  image.src = landImage.src;
  await image.decode();
  const { naturalWidth: columns, naturalHeight: rows } = image;
  const sheet = document.createElement("canvas");
  sheet.width = columns;
  sheet.height = rows;
  const ink = sheet.getContext("2d", { willReadFrequently: true });
  if (!ink) throw new Error("2D canvas unavailable");
  ink.drawImage(image, 0, 0);
  const { data } = ink.getImageData(0, 0, columns, rows);
  const cells = new Uint8Array(columns * rows);
  for (let i = 0; i < cells.length; i++) cells[i] = data[i * 4] >> 7;
  return { cells, columns, rows };
}

/** The land points of an even spiral of `count` points around the sphere. */
function landPositions({ cells, columns, rows }: LandMask, count: number) {
  const turn = Math.PI * (3 - Math.sqrt(5));
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * i + 1) / count;
    const lng = (i * turn) % (2 * Math.PI);
    const row = Math.floor((0.5 - Math.asin(y) / Math.PI) * rows);
    const column = Math.floor((lng / (2 * Math.PI) + 0.5) * columns) % columns;
    if (!cells[row * columns + column]) continue;
    const ring = Math.sqrt(1 - y * y);
    out.push(ring * Math.sin(lng), y, ring * Math.cos(lng));
  }
  return new Float32Array(out);
}

/**
 * A flat strip along the great circle, lifted by how far it travels. A short one
 * stays on the ground, or it would stick out past the globe's edge on its own.
 */
function arcGeometry(from: Vec3, to: Vec3) {
  const angle = angleBetween(from, to);
  const lift = 0.3 * angle * THREE.MathUtils.smoothstep(angle, 0.2, 0.9);
  const point = (t: number) => {
    const a = Math.sin((1 - t) * angle) / Math.sin(angle);
    const b = Math.sin(t * angle) / Math.sin(angle);
    const r = 1 + lift * 4 * t * (1 - t) * 0.5;
    return [0, 1, 2].map((k) => (from[k] * a + to[k] * b) * r);
  };
  const position: number[] = [];
  const ahead: number[] = [];
  const strip: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= ARC_STEPS; i++) {
    const t = i / ARC_STEPS;
    for (const side of [-1, 1]) {
      position.push(...point(t));
      ahead.push(...point(t + 0.25 / ARC_STEPS));
      strip.push(t, side);
    }
    if (i < ARC_STEPS) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("ahead", new THREE.Float32BufferAttribute(ahead, 3));
  geometry.setAttribute("strip", new THREE.Float32BufferAttribute(strip, 2));
  geometry.setIndex(index);
  return geometry;
}

/** A value that eases toward its goal. `rate` is per second; a head runs at constant speed. */
type Dial = { now: number; goal: number };
const dial = (now: number): Dial => ({ now, goal: now });
function ease(d: Dial, dt: number, rate: number) {
  if (d.now === d.goal) return false;
  d.now += (d.goal - d.now) * (1 - Math.exp(-dt * rate));
  if (Math.abs(d.goal - d.now) < 0.004) d.now = d.goal;
  return true;
}

/** 0 to 1 as the zoom passes `at`, over about a third of it. */
const fade = (at: number, zoom: number) =>
  at === 0 ? 1 : at === Infinity ? 0 : THREE.MathUtils.smoothstep(zoom, at * 0.85, at * 1.2);

export function createGlobeScene(
  canvas: HTMLCanvasElement,
  palette: Palette,
  land: LandMask,
): GlobeScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, DISTANCE + 2);
  const color = {
    abyss: rgb(palette.abyss),
    navy: rgb(palette.navy),
    raised: rgb(palette.raised),
    line: rgb(palette.line),
    soft: rgb(palette.soft),
    white: rgb(palette.white),
    maize: rgb(palette.maize),
  };

  const ocean = new THREE.Mesh(
    new THREE.SphereGeometry(OCEAN_RADIUS, 192, 128),
    new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERTEX,
      fragmentShader: OCEAN_FRAGMENT,
      uniforms: {
        uAbyss: { value: color.abyss },
        uNavy: { value: color.navy },
        uRaised: { value: color.raised },
        uLine: { value: color.line },
      },
    }),
  );
  ocean.renderOrder = 0;
  scene.add(ocean);

  // Two screens of dots: one for the whole globe, and a finer one for close views.
  const screens = LAND_SCREENS.map(({ count, from, to }) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(landPositions(land, count), 3));
    const material = new THREE.ShaderMaterial({
      vertexShader: LAND_VERTEX,
      fragmentShader: LAND_FRAGMENT,
      uniforms: {
        uSize: { value: 1 },
        uShow: { value: 1 },
        uLine: { value: color.line },
        uSoft: { value: color.soft },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    points.renderOrder = 1;
    scene.add(points);
    return { points, from, to, spacing: Math.sqrt((4 * Math.PI) / count) };
  });

  const canvasSize = new THREE.Vector2(1, 1);
  const arcBase = new THREE.Vector3().lerpVectors(color.line, color.soft, 0.55);
  const markMaterial = new THREE.ShaderMaterial({
    vertexShader: MARK_VERTEX,
    fragmentShader: MARK_FRAGMENT,
    uniforms: {
      uScale: { value: 1 },
      uAbyss: { value: color.abyss },
      uWhite: { value: color.white },
      uHotColor: { value: color.maize },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  type Arc = {
    from: string;
    to: string;
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    alpha: Dial;
    width: Dial;
    heat: Dial;
    head: Dial;
  };
  type Mark = { label: string; linked: Set<string>; hot: Dial; size: Dial; alpha: Dial };
  let arcs: Arc[] = [];
  let marks: Mark[] = [];
  let markPoints: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null;
  let markData: THREE.BufferAttribute | null = null;
  let current: Placement = { width: 1, height: 1, x: 0, y: 0, radius: 1, pixelRatio: 1 };

  const clearAtlas = () => {
    for (const { mesh } of arcs) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    if (markPoints) {
      scene.remove(markPoints);
      markPoints.geometry.dispose();
    }
  };

  const apply = () => {
    for (const { mesh, alpha, width, heat, head } of arcs) {
      const { uniforms } = mesh.material;
      uniforms.uAlpha.value = alpha.now;
      uniforms.uWidth.value = width.now * current.pixelRatio;
      uniforms.uHeat.value = heat.now;
      uniforms.uHead.value = head.now >= 1 ? 2 : 1 - (1 - head.now) ** 3;
      mesh.renderOrder = heat.now > 0 ? 3 : 2;
    }
    marks.forEach(({ hot, size, alpha }, i) => markData?.setXYZ(i, hot.now, size.now, alpha.now));
    if (markData) markData.needsUpdate = true;
  };

  return {
    setAtlas(atlas) {
      clearAtlas();
      arcs = atlas.links.map(({ from, to }) => {
        const mesh = new THREE.Mesh(
          arcGeometry(from.at, to.at),
          new THREE.ShaderMaterial({
            vertexShader: ARC_VERTEX,
            fragmentShader: ARC_FRAGMENT,
            uniforms: {
              uCanvas: { value: canvasSize },
              uBase: { value: arcBase },
              uHot: { value: color.maize },
              uWidth: { value: 1 },
              uAlpha: { value: 0 },
              uHead: { value: 0 },
              uHeat: { value: 0 },
              uFlip: { value: 0 },
            },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
        mesh.frustumCulled = false;
        scene.add(mesh);
        return {
          from: from.label,
          to: to.label,
          mesh,
          alpha: dial(0.8),
          width: dial(1.2),
          heat: dial(0),
          head: dial(0),
        };
      });
      marks = atlas.places.map((place) => ({
        label: place.label,
        linked: new Set(place.linked),
        hot: dial(0),
        size: dial(0),
        alpha: dial(1),
      }));
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(atlas.places.flatMap((p) => p.at), 3),
      );
      markData = new THREE.BufferAttribute(new Float32Array(marks.length * 3), 3);
      geometry.setAttribute("mark", markData);
      markPoints = new THREE.Points(geometry, markMaterial);
      markPoints.frustumCulled = false;
      markPoints.renderOrder = 4;
      if (marks.length) scene.add(markPoints);
      apply();
    },

    setFocus(selected, hovered, instant) {
      for (const arc of arcs) {
        const chosen = selected !== null && (arc.from === selected || arc.to === selected);
        const near = hovered !== null && (arc.from === hovered || arc.to === hovered);
        arc.alpha.goal = near ? 1 : selected ? 0.26 : hovered ? 0.5 : 0.8;
        arc.width.goal = chosen ? 2.2 : near ? 1.8 : 1.2;
        if (chosen) {
          const flip = arc.to === selected ? 1 : 0;
          if (arc.heat.goal === 0 || arc.mesh.material.uniforms.uFlip.value !== flip) {
            arc.mesh.material.uniforms.uFlip.value = flip;
            arc.head.now = 0;
            arc.heat.now = 1;
          }
          arc.head.goal = 1;
          arc.heat.goal = 1;
        } else {
          arc.heat.goal = 0;
        }
      }
      for (const mark of marks) {
        const chosen = mark.label === selected;
        const linked = selected !== null && mark.linked.has(selected);
        mark.hot.goal = chosen ? 1 : 0;
        mark.size.goal = linked ? 1 : 0;
        mark.alpha.goal = selected && !chosen && !linked && mark.label !== hovered ? 0.6 : 1;
      }
      if (instant) {
        for (const arc of arcs)
          for (const d of [arc.alpha, arc.width, arc.heat, arc.head]) d.now = d.goal;
        for (const mark of marks) for (const d of [mark.hot, mark.size, mark.alpha]) d.now = d.goal;
        apply();
      }
    },

    place(next) {
      current = next;
      renderer.setPixelRatio(next.pixelRatio);
      renderer.setSize(next.width, next.height, false);
      canvasSize.set(next.width * next.pixelRatio, next.height * next.pixelRatio);
      camera.aspect = next.width / next.height;
      markMaterial.uniforms.uScale.value = next.pixelRatio;
      apply();
    },

    look({ lat, lng, zoom }) {
      const { width, height, x, y, radius } = current;
      const focal = radius * zoom * FOCAL;
      // Coming closer, the camera drops toward the south and looks up across the
      // ground: the point stays put and the horizon stays where the top edge was.
      const drop = radius * (zoom - 1);
      const slope = drop / focal;
      const tilt = Math.asin((slope * DISTANCE) / Math.hypot(1, slope)) - Math.atan(slope);
      camera.position.set(...toVec3(lat - tilt * DEG, lng)).multiplyScalar(DISTANCE);
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(width, height, width / 2 - x, height / 2 - y - drop, width, height);
      camera.fov = 2 * Math.atan(height / 2 / focal) * DEG;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      // Dots grow with the zoom, but by less, so close views stay fine.
      for (const { points, from, to, spacing } of screens) {
        const { uniforms } = points.material;
        const show = Math.min(fade(from, zoom), 1 - fade(to, zoom));
        const gap = spacing * radius * current.pixelRatio * Math.max(1, from);
        points.visible = show > 0;
        uniforms.uShow.value = show;
        uniforms.uSize.value = Math.max(0.55, gap * 0.3) * (zoom / Math.max(1, from)) ** 0.55;
      }
    },

    advance(dt) {
      let moving = false;
      for (const { alpha, width, heat, head } of arcs) {
        const fades = [ease(alpha, dt, 10), ease(width, dt, 14), ease(heat, dt, 10)];
        if (heat.goal && head.now < 1) {
          head.now = Math.min(1, head.now + dt / 0.9);
          moving = true;
        }
        moving ||= fades.some(Boolean);
      }
      for (const { hot, size, alpha } of marks) {
        const fades = [ease(hot, dt, 12), ease(size, dt, 9), ease(alpha, dt, 10)];
        moving ||= fades.some(Boolean);
      }
      if (moving) apply();
      return moving;
    },

    render: () => renderer.render(scene, camera),

    project(at) {
      const eye = camera.position;
      if (at[0] * eye.x + at[1] * eye.y + at[2] * eye.z < 1) return null;
      const point = new THREE.Vector3(...at).project(camera);
      return {
        x: ((point.x + 1) / 2) * current.width,
        y: ((1 - point.y) / 2) * current.height,
      };
    },

    dispose() {
      clearAtlas();
      ocean.geometry.dispose();
      ocean.material.dispose();
      for (const { points } of screens) {
        points.geometry.dispose();
        points.material.dispose();
      }
      markMaterial.dispose();
      renderer.dispose();
    },
  };
}
