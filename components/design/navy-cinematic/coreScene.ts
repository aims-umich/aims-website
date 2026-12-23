import * as THREE from "three";

// A hexagonal core seen from above through pool water. Every surface is lit by
// one source: the blue light of the fuel itself. Turning the drums (absorber in
// or out) sets how bright that source is, so light is the readout of the model.

const ASSEMBLY_RINGS = 4;
const DRUMS = 12;
const DRUM_ORBIT = 6.55;
const DRUM_RADIUS = 1.36;
const ABSORBER_HALF_ANGLE = (62 * Math.PI) / 180;

export type CoreScene = {
  /** Draw one frame. `time` in seconds, `angle` in degrees (0 = absorber in). */
  render: (time: number, angle: number) => void;
  resize: (width: number, height: number, pixelRatio: number) => void;
  dispose: () => void;
};

/** Relative power for a drum angle: a smooth S-shaped drum worth curve. */
export const powerAt = (angle: number) =>
  0.05 + 0.95 * Math.pow((1 - Math.cos((angle * Math.PI) / 180)) / 2, 1.25);

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  // Light focused by surface waves: bright filaments where wave fronts cross.
  float caustic(vec2 p, float t) {
    vec2 q = p;
    float c = 0.0;
    for (int i = 0; i < 3; i++) {
      float n = t * (0.35 + 0.12 * float(i));
      q = p + vec2(cos(n - q.x) + sin(n + q.y), sin(n - q.y) + cos(n + q.x));
      c += 1.0 / length(vec2(p.x / (sin(q.x + n) * 90.0), p.y / (cos(q.y + n) * 90.0)));
    }
    c = 1.17 - pow(c / 60.0, 1.4);
    return clamp(pow(abs(c), 8.0), 0.0, 1.0);
  }
`;

const VERTEX = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vLocal;
  varying vec2 vCell;
  void main() {
    mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix;
    #endif
    vec4 w = m * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(m) * normal);
    vLocal = position;
    vCell = m[3].xz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const SURFACE = /* glsl */ `
  uniform float uPower;
  uniform float uTime;
  uniform float uClear;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vLocal;
  varying vec2 vCell;
  ${NOISE}

  const vec3 DEEP = vec3(0.000, 0.0095, 0.030);
  const vec3 BLUE = vec3(0.012, 0.270, 1.0);
  const vec3 PALE = vec3(0.30, 0.64, 1.0);

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vWorld);
    float r = length(vWorld.xz);
    float dist = length(cameraPosition - vWorld);

    // The core as a soft area light sitting just above the fuel.
    vec3 L = vec3(0.0, 1.15, 0.0) - vWorld;
    float d2 = dot(L, L);
    L = normalize(L);
    float wrap = max(dot(N, L) * 0.97 + 0.03, 0.0);
    float falloff = 210.0 / (60.0 + d2 * (1.0 + d2 * 0.030));
    vec3 light = mix(BLUE, PALE, 0.22) * wrap * falloff * uPower * 0.30;

    // Skylight from the pool surface, carrying the caustic pattern.
    float up = max(N.y, 0.0);
    float ca = caustic(vWorld.xz * 0.42 + 40.0, uTime * 0.7);
    vec3 sky = vec3(0.006, 0.022, 0.052) * (0.35 + 0.65 * up) * (0.5 + 2.6 * ca * up);

    light *= 0.62 + 1.5 * ca;

    // Gloss on machined edges.
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * falloff * uPower;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    vec3 albedo = vec3(0.46, 0.58, 0.72);
    vec3 emit = vec3(0.0);
    float gloss = 1.0;

    #if KIND == 1
      // Fuel assembly can: dark rim, walls brighter with depth because the
      // light comes from the water below.
      float cell = length(vCell) / 5.2;
      float shape = cos(cell * 1.2) * (0.86 + 0.28 * hash(vCell));
      float well = 1.0 - exp(-max(-vWorld.y - 0.02, 0.0) * 2.1);
      vec2 hp = abs(vLocal.xz);
      float apothem = max(hp.y, hp.y * 0.5 + hp.x * 0.8660254);
      float outer = smoothstep(0.445, 0.455, apothem) * smoothstep(3.0, 3.3, length(vCell));
      emit = mix(BLUE, PALE, well * mix(0.6, 0.0, outer)) * well * shape * uPower * mix(4.6, 0.55, outer);
      emit *= mix(1.0, exp(vWorld.y * 0.55), outer);
      albedo *= 0.55;
    #elif KIND == 2
      // Fuel pins: dark caps standing in the bright water between them.
      float cell = length(vCell) / 5.2;
      float shape = cos(cell * 1.2);
      float well = 1.0 - exp(-max(-vWorld.y - 0.27, 0.0) * 2.4);
      emit = mix(BLUE, PALE, 0.35) * well * shape * uPower * 1.5;
      emit += BLUE * up * shape * uPower * 0.2;
      albedo *= 0.5;
    #elif KIND == 7
      // The lit water itself, filling each can between the pins.
      float cell = length(vCell) / 5.2;
      float shape = cos(cell * 1.2) * (0.86 + 0.28 * hash(vCell));
      float edge = 1.0 - smoothstep(0.24, 0.46, length(vLocal.xz));
      float flick = 0.92 + 0.16 * noise(vWorld.xz * 1.7 + uTime * 0.6);
      emit = mix(BLUE, PALE, 0.62) * (0.22 + 0.95 * edge) * shape * flick * uPower * 9.0;
      albedo *= 0.0;
      gloss = 0.0;
    #elif KIND == 3
      // Control drum: a cylinder with an absorber over one sector.
      float a = abs(atan(vLocal.x, vLocal.z));
      float rl = length(vLocal.xz);
      float half_ = ${ABSORBER_HALF_ANGLE.toFixed(4)};
      float px = fwidth(rl) + 0.004;
      float sector = 1.0 - smoothstep(half_ - 0.012, half_ + 0.012, a);
      float band = smoothstep(1.07 - px, 1.07 + px, rl) * sector * smoothstep(-1.4, -0.2, vWorld.y);
      float rings = 0.0;
      if (N.y > 0.8) {
        rings += smoothstep(px, 0.0, abs(rl - 1.0)) * 0.6;
        rings += smoothstep(px, 0.0, abs(rl - 0.46)) * 0.6;
        // fine turning marks from the lathe
        albedo *= 0.94 + 0.06 * sin(rl * 150.0) * smoothstep(0.02, 0.0, px - 0.012);
        albedo *= 1.0 - 0.45 * rings;
      }
      albedo = mix(albedo, vec3(0.9, 0.5, 0.0), band);
      emit += vec3(1.0, 0.585, 0.0015) * band * (0.12 + 0.95 * up);
      gloss = 1.0 - band;
    #elif KIND == 4
      // Reflector block: matte, with a dark seam where each drum sits.
      float sectorA = atan(vWorld.x, vWorld.z);
      float stepA = 6.2831853 / ${DRUMS.toFixed(1)};
      float ca2 = (floor(sectorA / stepA) + 0.5) * stepA;
      vec2 dc = vec2(sin(ca2), cos(ca2)) * ${DRUM_ORBIT.toFixed(2)};
      float toDrum = length(vWorld.xz - dc) - ${DRUM_RADIUS.toFixed(2)};
      albedo *= 0.5 * (0.2 + 0.75 * smoothstep(0.02, 0.42, toDrum));
      albedo *= 0.55 + 0.45 * smoothstep(-2.2, 0.0, vWorld.y);
      gloss = 0.35;
    #elif KIND == 5
      // Pool floor.
      albedo *= 0.4;
      light *= 0.5 * smoothstep(6.0, 12.0, r);
      gloss = 0.0;
        #endif

    vec3 color = albedo * (light + sky) + emit;
    color += PALE * spec * gloss * 1.3;
    color += (BLUE * 0.30 * uPower * falloff + vec3(0.003, 0.012, 0.028)) * rim * gloss;

    // Water absorbs with distance; deeper means bluer and darker.
    float murk = KIND == 0 || KIND >= 3 && KIND <= 5 ? max(-vWorld.y - 0.4, 0.0) * 0.22 : 0.0;
    float fog = 1.0 - exp(-max(dist - uClear, 0.0) * 0.020 - murk);
    vec3 water = DEEP * 0.42 + BLUE * 0.022 * uPower * exp(-r * 0.16);
    color = mix(color, water, clamp(fog, 0.0, 1.0));

    gl_FragColor = vec4(color, dist);
  }
`;

const QUAD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const DOWNSAMPLE = /* glsl */ `
  uniform sampler2D tMap;
  uniform vec2 uTexel;
  uniform float uThreshold;
  varying vec2 vUv;
  vec3 tap(vec2 o) {
    vec3 c = min(texture2D(tMap, vUv + o * uTexel).rgb, vec3(12.0));
    float l = max(c.b, c.r);
    return c * smoothstep(uThreshold, uThreshold + 0.6, l + 0.0001);
  }
  void main() {
    vec3 c = tap(vec2(-1, -1)) + tap(vec2(1, -1)) + tap(vec2(-1, 1)) + tap(vec2(1, 1));
    gl_FragColor = vec4(c * 0.25, 1.0);
  }
`;

const BLUR = /* glsl */ `
  uniform sampler2D tMap;
  uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tMap, vUv).rgb * 0.1964826;
    c += (texture2D(tMap, vUv + uStep * 1.4117647).rgb + texture2D(tMap, vUv - uStep * 1.4117647).rgb) * 0.2969069;
    c += (texture2D(tMap, vUv + uStep * 3.2941176).rgb + texture2D(tMap, vUv - uStep * 3.2941176).rgb) * 0.0944704;
    c += (texture2D(tMap, vUv + uStep * 5.1764706).rgb + texture2D(tMap, vUv - uStep * 5.1764706).rgb) * 0.0103813;
    gl_FragColor = vec4(c, 1.0);
  }
`;

// Shafts: the bright water between the pins streaked outward from the core.
const RAYS = /* glsl */ `
  uniform sampler2D tMap;
  uniform vec2 uCenter;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 dir = (vUv - uCenter);
    vec3 c = vec3(0.0);
    float w = 1.0, total = 0.0;
    float j = hash(gl_FragCoord.xy);
    for (int i = 0; i < 40; i++) {
      float t = (float(i) + j) / 40.0;
      c += texture2D(tMap, vUv - dir * t * 0.72).rgb * w;
      total += w;
      w *= 0.965;
    }
    gl_FragColor = vec4(c / total, 1.0);
  }
`;

const COMPOSITE = /* glsl */ `
  uniform sampler2D tScene;
  uniform sampler2D tBloomA;
  uniform sampler2D tBloomB;
  uniform sampler2D tBloomC;
  uniform sampler2D tRays;
  uniform mat4 uInvViewProj;
  uniform vec3 uCam;
  uniform float uTime;
  uniform float uPower;
  uniform float uAspect;
  varying vec2 vUv;
  ${NOISE}

  float erf(float x) {
    float s = sign(x);
    float a = abs(x);
    float y = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
    y *= y;
    return s - s / (y * y);
  }

  // Exact integral of an ellipsoidal Gaussian haze along the view ray.
  float haze(vec3 o, vec3 d, float far, vec3 c, vec3 s) {
    vec3 q = (o - c) / s, e = d / s;
    float a = dot(e, e), b = dot(q, e);
    float closest = dot(q, q) - b * b / a;
    float k = sqrt(a);
    return exp(-closest) * 0.886227 / k * (erf(k * far + b / k) - erf(b / k));
  }

  void main() {
    // Looking down through a moving surface: two slow crossing swells.
    vec2 p = vUv * vec2(uAspect, 1.0);
    vec2 wob = vec2(
      noise(p * 5.0 + vec2(uTime * 0.16, uTime * 0.11)) - 0.5,
      noise(p * 5.0 + vec2(-uTime * 0.13, uTime * 0.17) + 19.0) - 0.5);
    wob += 0.16 * vec2(
      noise(p * 13.0 - vec2(uTime * 0.21, 0.0) + 7.0) - 0.5,
      noise(p * 13.0 + vec2(0.0, uTime * 0.23) + 31.0) - 0.5);
    vec2 uv = vUv + wob * 0.0042;

    vec4 s = texture2D(tScene, uv);
    vec3 color = s.rgb;

    vec4 fp = uInvViewProj * vec4(uv * 2.0 - 1.0, 1.0, 1.0);
    vec3 dir = normalize(fp.xyz / fp.w - uCam);
    float drift = 0.82 + 0.36 * noise(p * 2.6 + vec2(uTime * 0.05, -uTime * 0.12));
    float near = haze(uCam, dir, s.a, vec3(0.0, 0.5, 0.0), vec3(3.7, 1.8, 3.7));
    float wide = haze(uCam, dir, s.a, vec3(0.0, 2.6, 0.0), vec3(9.5, 5.2, 9.5));
    vec3 blue = vec3(0.010, 0.262, 1.0);
    vec3 veil = blue * near * 0.050 * uPower * drift + blue * wide * 0.0014 * uPower * drift;
    veil += texture2D(tBloomA, uv).rgb * 0.08;
    veil += texture2D(tBloomB, uv).rgb * 0.08;
    veil += texture2D(tBloomC, uv).rgb * 0.07;
    veil += max(texture2D(tRays, uv).rgb - 0.10, 0.0) * vec3(0.20, 0.58, 1.0) * 0.34;
    // Keep the maize clean where the blue light passes in front of it.
    color += veil * (1.0 - 0.8 * smoothstep(0.02, 0.25, s.r - s.b));

    // Deepen the shadows before the shoulder.
    color *= 0.25 + 0.75 * smoothstep(0.0, 0.40, max(color.r, color.b));
    color += vec3(0.0, 0.0062, 0.0200);

    // Hue-preserving shoulder: bright blue goes to white, never to cyan.
    float m = max(color.r, max(color.g, color.b));
    float t = 1.0 - exp(-m * 1.15);
    color *= t / max(m, 0.0001);
    float hot = smoothstep(1.1, 7.0, m) * smoothstep(-0.2, 0.3, color.b - color.r);
    color = mix(color, vec3(0.80, 0.91, 1.0), hot * 0.9);

    color = mix(color * 12.92, 1.055 * pow(max(color, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055,
                step(vec3(0.0031308), color));
    // Dither, or the dark water bands.
    color += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 160.0;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const MOTE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uPower;
  attribute float aSeed;
  varying float vGlow;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.05 + 0.07 * aSeed), 11.0);
    p.x += sin(uTime * 0.17 + aSeed * 40.0) * 0.35;
    p.z += cos(uTime * 0.14 + aSeed * 57.0) * 0.35;
    vec3 q = (p - vec3(0.0, 1.0, 0.0)) / vec3(6.6, 4.4, 6.6);
    vGlow = exp(-dot(q, q)) * uPower * smoothstep(0.0, 0.8, p.y);
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_PointSize = uScale * (0.035 + 0.04 * fract(aSeed * 17.0)) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const MOTE_FRAGMENT = /* glsl */ `
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(vec3(0.30, 0.58, 1.0) * vGlow * smoothstep(1.0, 0.1, d) * 1.5, 1.0);
  }
`;

function hexPath<T extends THREE.Path>(path: T, apothem: number): T {
  const r = apothem / Math.cos(Math.PI / 6);
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const x = r * Math.cos(a);
    const y = r * Math.sin(a);
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
  return path;
}

/** Extrude downward so the top face sits at y = 0. */
function extrudeDown(shape: THREE.Shape, depth: number, bevel: number, curveSegments = 12) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -depth - bevel, 0);
  return geometry;
}

export function createCoreScene(canvas: HTMLCanvasElement): CoreScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.5, 120);
  const shared = { uPower: { value: 1 }, uTime: { value: 0 }, uClear: { value: 17 } };
  const owned: { dispose: () => void }[] = [];

  const surface = (kind: number) => {
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: SURFACE,
      uniforms: shared,
      defines: { KIND: kind },
    });
    owned.push(material);
    return material;
  };
  const own = <T extends { dispose: () => void }>(item: T) => {
    owned.push(item);
    return item;
  };

  // Fuel assemblies, with the six corner positions left out.
  const cells: THREE.Vector2[] = [];
  const n = ASSEMBLY_RINGS;
  for (let q = -n; q <= n; q++) {
    for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) {
      const s = -q - r;
      const corner = [q, r, s].filter((v) => Math.abs(v) === n).length === 2;
      if (corner) continue;
      cells.push(new THREE.Vector2((Math.sqrt(3) / 2) * q * 1.06, (r + q / 2) * 1.06));
    }
  }

  const canShape = hexPath(new THREE.Shape(), 0.49);
  canShape.holes.push(hexPath(new THREE.Path(), 0.4));
  const canGeometry = own(extrudeDown(canShape, 5, 0.022));
  const cans = new THREE.InstancedMesh(canGeometry, surface(1), cells.length);

  const pinOffsets: THREE.Vector2[] = [];
  for (let q = -2; q <= 2; q++)
    for (let r = Math.max(-2, -q - 2); r <= Math.min(2, -q + 2); r++)
      pinOffsets.push(new THREE.Vector2((q + r / 2) * 0.158, (Math.sqrt(3) / 2) * r * 0.158));
  const pinGeometry = own(new THREE.CylinderGeometry(0.047, 0.047, 5, 12, 1));
  pinGeometry.translate(0, -2.5, 0);
  const pins = new THREE.InstancedMesh(pinGeometry, surface(2), cells.length * pinOffsets.length);

  const wellGeometry = own(new THREE.CircleGeometry(0.46, 6));
  wellGeometry.rotateX(-Math.PI / 2);
  const wells = new THREE.InstancedMesh(wellGeometry, surface(7), cells.length);

  const m = new THREE.Matrix4();
  const quarter = new THREE.Matrix4().makeRotationY(Math.PI / 6);
  cells.forEach((cell, i) => {
    cans.setMatrixAt(i, m.makeTranslation(cell.x, 0, cell.y));
    wells.setMatrixAt(i, m.makeTranslation(cell.x, -0.35, cell.y));
    pinOffsets.forEach((pin, j) => {
      const v = new THREE.Vector3(pin.x, 0, pin.y).applyMatrix4(quarter);
      pins.setMatrixAt(i * pinOffsets.length + j, m.makeTranslation(cell.x + v.x, -0.27, cell.y + v.z));
    });
  });
  scene.add(cans, pins, wells);

  // Reflector: a ring with a bore for the core and one for each drum.
  const drumAngles = Array.from({ length: DRUMS }, (_, i) => ((i + 0.5) / DRUMS) * Math.PI * 2);
  const reflectorShape = new THREE.Shape().absarc(0, 0, 8.5, 0, Math.PI * 2, false);
  reflectorShape.holes.push(new THREE.Path().absarc(0, 0, 4.82, 0, Math.PI * 2, true));
  drumAngles.forEach((a) => {
    const x = Math.sin(a) * DRUM_ORBIT;
    const y = -Math.cos(a) * DRUM_ORBIT;
    reflectorShape.holes.push(new THREE.Path().absarc(x, y, DRUM_RADIUS + 0.1, 0, Math.PI * 2, true));
  });
  const reflector = new THREE.Mesh(own(extrudeDown(reflectorShape, 5, 0.05, 64)), surface(4));
  reflector.position.y = -0.12;
  scene.add(reflector);

  // Vessel lip and its bolt circle, which give the eye a sense of scale.
  const lip = new THREE.Mesh(
    own(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(8.62, -7),
          new THREE.Vector2(8.62, 0.42),
          new THREE.Vector2(8.68, 0.5),
          new THREE.Vector2(9.24, 0.5),
          new THREE.Vector2(9.3, 0.42),
          new THREE.Vector2(9.3, -0.1),
          new THREE.Vector2(9.0, -0.2),
          new THREE.Vector2(9.0, -7),
        ].reverse(),
        160,
      ),
    ),
    surface(0),
  );
  scene.add(lip);
  const BOLTS = 60;
  const bolts = new THREE.InstancedMesh(
    own(new THREE.CylinderGeometry(0.085, 0.095, 0.16, 6)),
    surface(0),
    BOLTS,
  );
  for (let i = 0; i < BOLTS; i++) {
    const a = (i / BOLTS) * Math.PI * 2;
    bolts.setMatrixAt(i, m.makeTranslation(Math.sin(a) * 8.96, 0.57, Math.cos(a) * 8.96));
  }
  scene.add(bolts);

  const drumProfile = [
    new THREE.Vector2(0, 0.06),
    new THREE.Vector2(DRUM_RADIUS - 0.05, 0.06),
    new THREE.Vector2(DRUM_RADIUS, 0.01),
    new THREE.Vector2(DRUM_RADIUS, -5),
  ].reverse();
  const drumGeometry = own(new THREE.LatheGeometry(drumProfile, 96));
  const drums = new THREE.InstancedMesh(drumGeometry, surface(3), DRUMS);
  drums.frustumCulled = false;
  scene.add(drums);

  const hubs = new THREE.InstancedMesh(
    own(new THREE.CylinderGeometry(0.24, 0.29, 0.34, 24)),
    surface(0),
    DRUMS,
  );
  drumAngles.forEach((a, i) => {
    const x = Math.sin(a) * DRUM_ORBIT;
    const z = Math.cos(a) * DRUM_ORBIT;
    hubs.setMatrixAt(i, m.makeTranslation(x, 0.2, z));
  });
  scene.add(hubs);

  const floor = new THREE.Mesh(own(new THREE.CircleGeometry(60, 64)), surface(5));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -7;
  scene.add(floor);

  // Suspended particles, visible only where the light catches them.
  const MOTES = 260;
  const positions = new Float32Array(MOTES * 3);
  const seeds = new Float32Array(MOTES);
  let s = 7;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < MOTES; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 9;
    positions.set([Math.cos(a) * r, rand() * 11, Math.sin(a) * r], i * 3);
    seeds[i] = rand();
  }
  const moteGeometry = own(new THREE.BufferGeometry());
  moteGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  moteGeometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  const moteUniforms = { ...shared, uScale: { value: 1 } };
  const motes = new THREE.Points(
    moteGeometry,
    own(
      new THREE.ShaderMaterial({
        vertexShader: MOTE_VERTEX,
        fragmentShader: MOTE_FRAGMENT,
        uniforms: moteUniforms,
        depthWrite: false,
        transparent: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneFactor,
      }),
    ),
  );
  motes.frustumCulled = false;
  scene.add(motes);

  // Post chain.
  const target = (samples = 0) =>
    own(
      new THREE.WebGLRenderTarget(4, 4, {
        type: THREE.HalfFloatType,
        samples,
        depthBuffer: samples > 0,
      }),
    );
  const rtScene = target(4);
  const mips = [0, 1, 2].map(() => [target(), target()] as const);
  const rtRays = target();

  const quadScene = new THREE.Scene();
  const quadCamera = new THREE.Camera();
  const quad = new THREE.Mesh(own(new THREE.PlaneGeometry(2, 2)));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const pass = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
    own(
      new THREE.ShaderMaterial({
        vertexShader: QUAD_VERTEX,
        fragmentShader,
        uniforms,
        depthTest: false,
        depthWrite: false,
      }),
    );
  const down = pass(DOWNSAMPLE, {
    tMap: { value: null },
    uTexel: { value: new THREE.Vector2() },
    uThreshold: { value: 0.5 },
  });
  const blur = pass(BLUR, { tMap: { value: null }, uStep: { value: new THREE.Vector2() } });
  const rays = pass(RAYS, {
    tMap: { value: mips[0][0].texture },
    uCenter: { value: new THREE.Vector2(0.5, 0.5) },
  });
  const composite = pass(COMPOSITE, {
    ...shared,
    tScene: { value: rtScene.texture },
    tBloomA: { value: mips[0][0].texture },
    tBloomB: { value: mips[1][0].texture },
    tBloomC: { value: mips[2][0].texture },
    tRays: { value: rtRays.texture },
    uInvViewProj: { value: new THREE.Matrix4() },
    uCam: { value: camera.position },
    uAspect: { value: 1 },
  });

  const draw = (material: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) => {
    quad.material = material;
    renderer.setRenderTarget(to);
    renderer.render(quadScene, quadCamera);
  };

  let narrow = false;

  const placeDrums = (angle: number) => {
    const turn = (angle * Math.PI) / 180;
    drumAngles.forEach((a, i) => {
      // Local +z carries the absorber; at 0 degrees it faces the core.
      m.makeRotationY(a + Math.PI + turn);
      m.setPosition(Math.sin(a) * DRUM_ORBIT, 0, Math.cos(a) * DRUM_ORBIT);
      drums.setMatrixAt(i, m);
    });
    drums.instanceMatrix.needsUpdate = true;
  };

  const center = new THREE.Vector3();

  return {
    render(time, angle) {
      shared.uTime.value = time;
      shared.uPower.value = powerAt(angle);
      placeDrums(angle);

      const sway = Math.sin(time * 0.11) * 0.075;
      const elevation = narrow ? 1.12 : 1.0;
      const distance = narrow ? 43 : 27.5;
      camera.position.set(
        Math.sin(sway - 0.12) * Math.cos(elevation) * distance,
        Math.sin(elevation) * distance,
        Math.cos(sway - 0.12) * Math.cos(elevation) * distance,
      );
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      renderer.setRenderTarget(rtScene);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(scene, camera);

      let source = rtScene.texture;
      let sw = rtScene.width;
      let sh = rtScene.height;
      mips.forEach(([a, b], level) => {
        down.uniforms.tMap.value = source;
        down.uniforms.uTexel.value.set(1 / sw, 1 / sh);
        down.uniforms.uThreshold.value = level === 0 ? 0.55 : -1;
        draw(down, a);
        for (let k = 0; k < 2; k++) {
          blur.uniforms.tMap.value = a.texture;
          blur.uniforms.uStep.value.set((1 + k) / a.width, 0);
          draw(blur, b);
          blur.uniforms.tMap.value = b.texture;
          blur.uniforms.uStep.value.set(0, (1 + k) / a.height);
          draw(blur, a);
        }
        source = a.texture;
        sw = a.width;
        sh = a.height;
      });

      center.set(0, -1.5, 0).project(camera);
      rays.uniforms.uCenter.value.set(center.x * 0.5 + 0.5, center.y * 0.5 + 0.5);
      draw(rays, rtRays);

      composite.uniforms.uInvViewProj.value
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .invert();
      draw(composite, null);
    },

    resize(width, height, pixelRatio) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      const w = Math.max(4, Math.round(width * pixelRatio));
      const h = Math.max(4, Math.round(height * pixelRatio));
      narrow = width / height < 0.95;
      shared.uClear.value = narrow ? 32 : 17;
      camera.aspect = width / height;
      // Seat the core right of center on wide screens and in the upper half on
      // tall ones, leaving dark water behind the type.
      if (narrow) camera.setViewOffset(width, height, 0, height * 0.245, width, height);
      else camera.setViewOffset(width, height, -width * 0.222, height * 0.055, width, height);
      camera.updateProjectionMatrix();
      rtScene.setSize(w, h);
      mips.forEach(([a, b], level) => {
        const k = 4 * 2 ** level;
        a.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)));
        b.setSize(a.width, a.height);
      });
      rtRays.setSize(Math.max(2, Math.round(w / 3)), Math.max(2, Math.round(h / 3)));
      composite.uniforms.uAspect.value = width / height;
      moteUniforms.uScale.value = h * 1.7;
    },

    dispose() {
      owned.forEach((item) => item.dispose());
      [cans, pins, bolts, drums, hubs, wells].forEach((mesh) => mesh.dispose());
      renderer.dispose();
    },
  };
}
