import * as THREE from "three";
import {
  CORE,
  RAMP,
  absorberFacing,
  assemblies,
  coreOutline,
  dipAt,
  drumPosition,
  insertion,
  pinSites,
  shapeAt,
} from "@/components/research/schematics/core-model";

// The core cut across just above the fuel: hexagonal graphite blocks, a
// reflector that follows their stepped edge, drums set into it, and a steel
// container. It is dry, and lit like a machined part in a dark studio by lights
// that never change. The only color that carries data is the face of each fuel
// compact, which is drawn unlit so that it matches the legend exactly.
//
// Section coordinates (x, y) from core-model map to world (x, z).

export type CoreScene = {
  /** Draw one frame. `time` in seconds, `angle` in degrees (0 = absorbers face the core). */
  render: (time: number, angle: number) => void;
  resize: (width: number, height: number, pixelRatio: number) => void;
  dispose: () => void;
};

const GROUND = new THREE.Color(0x00152b);
/** Shape of core-wide.webp. Keep in step with .home-scene in home.css. */
const STILL_ASPECT = 2200 / 1263;
const TOP = { blocks: 0, reflector: -0.05, drums: 0.05, rim: 0.42 };

/** Shape in the section plane, extruded downward from y = 0. */
function slab(shape: THREE.Shape, depth: number, bevel: number, curveSegments = 24) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments,
  });
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, -bevel, 0);
  return geometry;
}

const polygon = <T extends THREE.Path>(path: T, points: [number, number][]) => {
  points.forEach(([x, y], i) => (i === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
  path.closePath();
  return path;
};

const glsl = (v: number) => v.toFixed(5);

/** Parts of the power map that do not change with drum angle, baked once. */
function powerTexture() {
  const size = 128;
  const span = 5;
  const data = new Float32Array(size * size * 4);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size) * 2 * span - span;
      const y = ((j + 0.5) / size) * 2 * span - span;
      data.set([shapeAt(x, y), dipAt(x, y, () => 1), 0, 1], (j * size + i) * 4);
    }
  const half = new Uint16Array(data.length);
  data.forEach((v, i) => (half[i] = THREE.DataUtils.toHalfFloat(v)));
  const texture = new THREE.DataTexture(half, size, size, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return { texture, span };
}

const RAMP_GLSL = /* glsl */ `
  vec3 powerColor(float v) {
    const vec3 stops[5] = vec3[5](${RAMP.map((c) => `vec3(${c.map((n) => glsl(n / 255)).join(", ")})`).join(", ")});
    float p = clamp(v, 0.0, 0.9999) * 4.0;
    int k = int(floor(p));
    vec3 c = mix(stops[k], stops[k + 1], fract(p));
    return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
  }
`;

/**
 * Rolls bright surfaces off toward a cool white without shifting their hue.
 * The fuel map is added after this step, so it never passes through it.
 */
const DEVELOP_GLSL = /* glsl */ `
  vec3 develop(vec3 c) {
    float m = max(max(c.r, c.g), c.b);
    float t = m < 0.45 ? m : 0.45 + 0.5 * (1.0 - exp(-(m - 0.45) / 0.5));
    return mix(c * t / max(m, 1e-5), vec3(0.72, 0.86, 1.0) * t, smoothstep(0.35, 1.9, m) * 0.9);
  }
`;

/** A dark room with a few softboxes, used only for reflections. */
function studio() {
  const room = new THREE.Scene();
  const geometry = new THREE.PlaneGeometry(1, 1);
  const materials: THREE.Material[] = [];
  const box = (
    position: [number, number, number],
    size: [number, number],
    color: [number, number, number],
  ) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    material.color.setRGB(...color);
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.scale.set(size[0], size[1], 1);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  room.background = new THREE.Color().setRGB(0.003, 0.011, 0.03);
  box([-7, 6, -7], [4.2, 1.5], [1.1, 2.7, 4.2]);
  box([9, 4, -6], [2, 7], [0.45, 1.6, 2.9]);
  box([-9, 1.5, 6], [1.2, 5], [0.15, 0.5, 1.2]);
  return {
    room,
    dispose() {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
    },
  };
}

export function createCoreScene(canvas: HTMLCanvasElement): CoreScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(GROUND, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.5, 120);

  const owned: { dispose: () => void }[] = [];
  const own = <T extends { dispose: () => void }>(item: T) => {
    owned.push(item);
    return item;
  };

  const pmrem = new THREE.PMREMGenerator(renderer);
  const lights = studio();
  scene.environment = own(pmrem.fromScene(lights.room, 0.02)).texture;
  lights.dispose();
  pmrem.dispose();

  // One key light, low from behind on the left, whose edge falls off across the
  // core so the near side sinks into the dark.
  const key = new THREE.SpotLight(0x7cc0ff, 2.9, 0, 0.5, 1, 0);
  key.position.set(-10, 13, -9);
  key.target.position.set(-1.2, 0, -0.9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.camera.near = 6;
  key.shadow.camera.far = 32;
  scene.add(key.target);
  scene.add(key);

  type Patch = (shader: THREE.WebGLProgramParametersWithUniforms) => void;
  /** Every lit material ends the same way: develop, then anything drawn unlit on top. */
  const finish = (material: THREE.MeshStandardMaterial, unlit = "", patch: Patch = () => {}) => {
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\n${DEVELOP_GLSL}`)
        .replace(
          "#include <tonemapping_fragment>",
          `gl_FragColor.rgb = develop(gl_FragColor.rgb);\n${unlit}`,
        );
      patch(shader);
    };
    material.customProgramCacheKey = () => unlit + patch.toString();
    return own(material);
  };
  const metal = (
    color: number,
    roughness: number,
    metalness: number,
    envMapIntensity: number,
    unlit?: string,
    patch?: Patch,
  ) =>
    finish(
      new THREE.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity, dithering: true }),
      unlit,
      patch,
    );
  const add = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  const m = new THREE.Matrix4();

  // Surfaces turned on a lathe stretch each highlight into a radial fan. The
  // rings are centered on the instance, or on the core for the container.
  const turned =
    (strength: number): Patch =>
    (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vAt;\nvarying vec3 vTurned;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vTurned = position;
          #ifdef USE_INSTANCING
            vAt = (instanceMatrix * vec4(position, 1.0)).xyz;
          #else
            vAt = position;
          #endif`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vAt;\nvarying vec3 vTurned;")
        .replace(
          "#include <opaque_fragment>",
          `
          float flatTop = step(0.9, abs(normalize(cross(dFdx(vAt), dFdy(vAt))).y));
          float rho = length(vTurned.xz);
          vec3 along = normalize(vec3(-vTurned.z, 0.0, vTurned.x) + 1e-5);
          vec3 toEye = normalize(cameraPosition - vAt);
          float grain = 0.8 + 0.2 * sin(rho * 173.0) * sin(rho * 61.0 + 1.3);
          grain = mix(grain, 0.8, smoothstep(0.004, 0.016, fwidth(rho)));
          float fan = 0.0;
          vec3 h1 = normalize(normalize(vec3(-10.0, 13.0, -9.0)) + toEye);
          vec3 h2 = normalize(normalize(vec3(9.0, 5.0, -7.0)) + toEye);
          fan += pow(max(1.0 - pow(dot(along, h1), 2.0), 0.0), 26.0);
          fan += 0.35 * pow(max(1.0 - pow(dot(along, h2), 2.0), 0.0), 40.0);
          float pool = smoothstep(9.0, -7.0, vAt.x + vAt.z * 0.9);
          outgoingLight += vec3(0.06, 0.24, 0.45) * fan * grain * pool * flatTop * ${glsl(strength)};
          #include <opaque_fragment>`,
        );
    };

  // ------------------------------------------------ Graphite blocks and fuel
  const baked = powerTexture();
  own(baked.texture);
  const inserted = { value: 0 };
  const fuelMap = "gl_FragColor.rgb = mix(gl_FragColor.rgb, powerColor(power), fuel);";
  const graphite = metal(0x0a2036, 0.6, 0.1, 0.8, fuelMap, (shader) => {
    shader.uniforms.uInserted = inserted;
    shader.uniforms.tPower = { value: baked.texture };
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        attribute float aRod;
        varying vec3 vBlock;
        varying vec2 vCenter;
        varying float vRod;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vBlock = position;
        vCenter = instanceMatrix[3].xz;
        vRod = aRod;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uInserted;
        uniform sampler2D tPower;
        varying vec3 vBlock;
        varying vec2 vCenter;
        varying float vRod;
        ${RAMP_GLSL}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        // Nearest pin site, by cube rounding on the triangular lattice.
        float fuel = 0.0;
        float power = 0.0;
        if (vBlock.y > -0.004) {
          vec2 p = vBlock.xz;
          float px = 0.7 * length(fwidth(p));
          float fr = p.y / ${glsl((CORE.pinPitch * Math.sqrt(3)) / 2)};
          float fq = p.x / ${glsl(CORE.pinPitch)} - fr * 0.5;
          float fs = -fq - fr;
          float q = floor(fq + 0.5), r = floor(fr + 0.5), s = floor(fs + 0.5);
          vec3 off = abs(vec3(q - fq, r - fr, s - fs));
          if (off.x > off.y && off.x > off.z) q = -r - s;
          else if (off.y > off.z) r = -q - s;
          float ring = max(max(abs(q), abs(r)), abs(q + r));
          vec2 site = vec2((q + r * 0.5) * ${glsl(CORE.pinPitch)}, r * ${glsl((CORE.pinPitch * Math.sqrt(3)) / 2)});
          float d = length(p - site);
          float isPipe = 1.0 - step(0.5, abs(mod(q - r + 30.0, 3.0)));
          float open = step(ring, 3.5) * (1.0 - vRod * step(ring, 1.5));
          // Every channel is bored: a dark annulus surrounds what sits in it.
          float bore = 1.0 - smoothstep(-px, px, d - ${glsl(CORE.fuelRadius + 0.012)});
          diffuseColor.rgb *= 1.0 - 0.8 * bore * open;
          fuel = (1.0 - smoothstep(-px, px, d - ${glsl(CORE.fuelRadius)})) * open * (1.0 - isPipe);
          // Shutdown rod position: a lined, empty channel.
          float rd = length(p);
          float liner = (1.0 - smoothstep(-px, px, abs(rd - ${glsl(CORE.rodRadius + 0.012)}) - 0.012)) * vRod;
          float hole = (1.0 - smoothstep(-px, px, rd - ${glsl(CORE.rodRadius)})) * vRod;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.42, 0.56), liner);
          diffuseColor.rgb *= 1.0 - 0.96 * hole;

          vec2 map = texture2D(tPower, (vCenter + site) / ${glsl(baked.span * 2)} + 0.5).rg;
          power = (1.0 - uInserted) * map.r * exp(-uInserted * map.g);
        }`,
      );
  });
  const corner = 1 / Math.sqrt(3);
  const hexagon = polygon(
    new THREE.Shape(),
    Array.from({ length: 6 }, (_, k) => {
      const a = (k * Math.PI) / 3;
      return [corner * 0.985 * Math.cos(a), corner * 0.985 * Math.sin(a)];
    }),
  );
  const blockGeometry = own(slab(hexagon, 1.6, 0.012));
  blockGeometry.setAttribute(
    "aRod",
    new THREE.InstancedBufferAttribute(Float32Array.from(assemblies, (a) => Number(a.rod)), 1),
  );
  const blocks = own(new THREE.InstancedMesh(blockGeometry, graphite, assemblies.length));
  assemblies.forEach((a, i) => blocks.setMatrixAt(i, m.makeTranslation(a.x, TOP.blocks, a.y)));
  add(blocks);

  // Heat pipes stand proud of the blocks: they carry on upward past the cut.
  const stub = 0.1;
  const pipeGeometry = own(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(CORE.pipeRadius, -0.05),
        new THREE.Vector2(CORE.pipeRadius, stub - 0.012),
        new THREE.Vector2(CORE.pipeRadius - 0.012, stub),
        new THREE.Vector2(0, stub),
      ],
      20,
    ),
  );
  const pipePlaces = assemblies.flatMap((a) =>
    pinSites
      .filter((s) => s.pipe && !(a.rod && s.ring <= 1))
      .map((s) => ({ x: a.x + s.x, y: a.y + s.y })),
  );
  const pipes = own(
    new THREE.InstancedMesh(pipeGeometry, metal(0xa9c6e8, 0.28, 1, 1.3), pipePlaces.length),
  );
  pipePlaces.forEach((p, i) => pipes.setMatrixAt(i, m.makeTranslation(p.x, 0, p.y)));
  add(pipes);

  // --------------------------------------------------------------- Reflector
  const ring = new THREE.Shape().absarc(0, 0, CORE.reflectorRadius, 0, Math.PI * 2, false);
  ring.holes.push(
    polygon(new THREE.Path(), coreOutline.map(([x, y]) => [x * 1.004, y * 1.004])),
  );
  const places = Array.from({ length: CORE.drums }, (_, k) => {
    const a = drumPosition(k);
    return { x: Math.cos(a) * CORE.drumOrbit, y: Math.sin(a) * CORE.drumOrbit };
  });
  places.forEach(({ x, y }) =>
    ring.holes.push(new THREE.Path().absarc(x, y, CORE.drumRadius + 0.035, 0, Math.PI * 2, true)),
  );
  const ceramic = metal(0x083156, 0.68, 0, 0.7);
  const reflector = new THREE.Mesh(own(slab(ring, 1.6, 0.014, 96)), ceramic);
  reflector.position.y = TOP.reflector;
  add(reflector);

  // ------------------------------------------------------------------- Drums
  const lathe = (points: [number, number][], segments = 96) =>
    own(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments));
  const R = CORE.drumRadius;
  const inner = R - 0.035;
  const drumBody = own(
    new THREE.InstancedMesh(
      lathe([[inner, -1.6], [inner, -0.02], [inner - 0.02, 0], [0, 0]]),
      metal(0x0e3d68, 0.55, 0.2, 0.7, "", turned(0.5)),
      CORE.drums,
    ),
  );
  const liner = own(
    new THREE.InstancedMesh(
      lathe([[R, -1.6], [R, 0.022], [R - 0.008, 0.03], [inner + 0.008, 0.03], [inner, 0.022], [inner, -0.1]]),
      metal(0x9cc0ea, 0.28, 1, 1.2),
      CORE.drums,
    ),
  );
  places.forEach(({ x, y }, k) => {
    m.makeTranslation(x, TOP.drums, y);
    drumBody.setMatrixAt(k, m);
    liner.setMatrixAt(k, m);
  });
  add(drumBody);
  add(liner);

  const half = CORE.absorberHalf;
  const arc = new THREE.Shape()
    .absarc(0, 0, inner - 0.004, -half, half, false)
    .absarc(0, 0, inner - CORE.absorberDepth, half, -half, true);
  const absorbers = own(
    new THREE.InstancedMesh(
      own(slab(arc, 0.4, 0.006, 64)),
      // Marked in maize to show which way each drum faces, so it is kept legible in shadow.
      own(new THREE.MeshBasicMaterial({ color: 0xffcb05 })),
      CORE.drums,
    ),
  );
  absorbers.frustumCulled = false;
  scene.add(absorbers);

  // --------------------------------------------------------------- Container
  const ground = `vec3(${[GROUND.r, GROUND.g, GROUND.b].map(glsl).join(", ")})`;
  const steel = metal(
    0x2a6296,
    0.3,
    1,
    0.85,
    // The outer wall runs down into the dark.
    `gl_FragColor.rgb = mix(${ground}, gl_FragColor.rgb, smoothstep(-4.2, 0.2, vAt.y));`,
    turned(0.2),
  );
  const inside = CORE.reflectorRadius + 0.02;
  const outside = CORE.containerRadius;
  add(
    new THREE.Mesh(
      lathe(
        [
          [outside, -5],
          [outside, TOP.rim - 0.03],
          [outside - 0.03, TOP.rim],
          [inside + 0.03, TOP.rim],
          [inside, TOP.rim - 0.03],
          [inside, -0.6],
        ],
        200,
      ),
      steel,
    ),
  );

  // Closes the narrow gaps, so nothing behind the core shows through them.
  const under = new THREE.Mesh(
    own(new THREE.CircleGeometry(outside - 0.1, 64)),
    own(new THREE.MeshBasicMaterial({ color: 0x000912 })),
  );
  under.rotation.x = -Math.PI / 2;
  under.position.y = -1.2;
  scene.add(under);

  renderer.shadowMap.needsUpdate = true;
  let narrow = false;

  return {
    render(time, angle) {
      const turn = (angle * Math.PI) / 180;
      inserted.value = insertion(turn);
      places.forEach(({ x, y }, k) => {
        // Section angles run from +x toward +z, the opposite way to a rotation about y.
        m.makeRotationY(-absorberFacing(k, turn));
        m.setPosition(x, TOP.drums + 0.012, y);
        absorbers.setMatrixAt(k, m);
      });
      absorbers.instanceMatrix.needsUpdate = true;

      const sway = Math.sin(time * 0.11) * 0.075;
      const elevation = narrow ? 1.12 : 1.0;
      const distance = narrow ? 42 : 21.6;
      camera.position.set(
        Math.sin(sway - 0.12) * Math.cos(elevation) * distance,
        Math.sin(elevation) * distance,
        Math.cos(sway - 0.12) * Math.cos(elevation) * distance,
      );
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    },

    resize(width, height, pixelRatio) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      narrow = width / height < 0.95;
      camera.aspect = width / height;
      // Seat the core right of center on wide screens and in the upper half on
      // tall ones, leaving dark ground behind the type.
      if (narrow) camera.setViewOffset(width, height, 0, height * 0.28, width, height);
      else {
        // Past the still's own shape, hold the core's distance from the right
        // edge, so the still and the live scene coincide at any width.
        const right = Math.max(width * 0.222, width / 2 - height * STILL_ASPECT * 0.278);
        camera.setViewOffset(width, height, -right, height * 0.055, width, height);
      }
      camera.updateProjectionMatrix();
    },

    dispose() {
      owned.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
