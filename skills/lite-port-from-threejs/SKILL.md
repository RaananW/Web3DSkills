---
name: lite-port-from-threejs
description: Port three.js code to Babylon Lite (@babylonjs/lite) - renderer and render loop, scene graph and Groups, PerspectiveCamera and OrbitControls, lights and shadows, BufferGeometry to custom mesh data, MeshStandardMaterial to PBR, color management, GLTFLoader, InstancedMesh to thin instances, AnimationMixer to animation groups, and GLSL ShaderMaterial to WGSL shader materials, including right-handed coordinates. Use when migrating a three.js app, example or snippet to Babylon Lite, replacing three.js in a project, or translating three.js classes and GLSL shaders into Lite equivalents.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Port three.js code to Babylon Lite

Replace three.js completely: remove every `three` and `three/addons` import, and never run three.js
next to Lite or keep it as a fallback. Lite objects are plain data made by factory functions, and
nothing renders until you pass it to `addToScene`.

## 1. Pre-flight

1. List every `three` class and addon the code uses (`OrbitControls`, `GLTFLoader`, `EffectComposer`,
   `CSS2DRenderer`, ...).
2. If the app must run without WebGPU, Lite can't do it: tell the user, and use Babylon.js instead
   (see `choose-babylon-engine`).
3. Look up each feature in the generated feature table of the `choose-babylon-engine` skill
   (`references/lite-feature-status.md`) and in `lite-api-reference`. For a feature with no Lite API,
   offer another approach (for example HTML overlays positioned with `projectWorldToScreen` instead of
   `CSS2DRenderer`) or Babylon.js. Don't invent APIs.

## 2. Decide the handedness first

three.js is right-handed; Lite is left-handed by default. Pick one route before translating numbers.

**Recommended: build Lite right-handed.** Add the `babylon-lite-rh` resolve condition to the bundler.
It's build-time and applies to the whole bundle (Lite's docs mark it experimental).

```ts no-check
// vite.config.ts (Vite 6+). For webpack: resolve.conditionNames: ["babylon-lite-rh", "..."]
import { defineConfig, defaultClientConditions } from "vite";

export default defineConfig({
    resolve: { conditions: [...defaultClientConditions, "babylon-lite-rh"] },
});
```

Then positions, scales, quaternions, Euler angles (three.js order `"XYZ"` equals Lite's `rotation`
order), camera positions and targets carry over unchanged. Only custom index buffers change: Lite
treats the opposite winding as front-facing, so reverse each triangle (section 5).

**Without the condition** (for example the prebuilt CDN bundle), mirror Z everywhere: negate the z of
every position, normal, direction and camera point; turn Euler `(x, y, z)` into `(-x, -y, z)` and a
quaternion `(x, y, z, w)` into `(-x, -y, z, w)`; keep index order. Copying the numbers unchanged
renders a mirror image with inside-out custom meshes.

glTF files need neither treatment: `loadGltf` converts them in both builds.

## 3. Translate the scene

This three.js app:

```ts foreign
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101820);
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(6, 5, 8);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1, 0);
controls.enableDamping = true;

scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x404030, 1));
const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(5, 10, 4);
sun.castShadow = true;
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: 0x556655 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.25, 128, 16),
    new THREE.MeshStandardMaterial({ color: 0xff7a1a, metalness: 0.3, roughness: 0.35 }),
);
knot.position.y = 1.5;
knot.castShadow = true;
scene.add(knot);

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
    knot.rotation.y += clock.getDelta();
    controls.update();
    renderer.render(scene, camera);
});
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
```

becomes:

```ts
import {
    addToScene,
    attachControl,
    createArcRotateCamera,
    createDirectionalLight,
    createEngine,
    createGround,
    createHemisphericLight,
    createPbrMaterial,
    createPcfDirectionalShadowGenerator,
    createSceneContext,
    createTorusKnot,
    onBeforeRender,
    registerSceneWithShadowSupport,
    setShadowTaskCasterMeshes,
    srgbByteToLinear,
    startEngine,
    type ArcRotateCamera,
    type Vec3,
} from "@babylonjs/lite";

/** three.js stores `new Color(0xrrggbb)` as linear RGB; Lite lights and PBR materials take linear RGB too. */
function hexToLinear(hex: number): [number, number, number] {
    return [srgbByteToLinear((hex >> 16) & 255), srgbByteToLinear((hex >> 8) & 255), srgbByteToLinear(hex & 255)];
}

function hexToLinearRgba(hex: number, alpha = 1): [number, number, number, number] {
    return [...hexToLinear(hex), alpha];
}

/** OrbitControls setup (camera.position + controls.target) as an arc-rotate camera. */
function createOrbitCamera(position: Vec3, target: Vec3): ArcRotateCamera {
    const dx = position.x - target.x;
    const dy = position.y - target.y;
    const dz = position.z - target.z;
    const radius = Math.hypot(dx, dy, dz);
    return createArcRotateCamera(Math.atan2(dz, dx), Math.acos(dy / radius), radius, target);
}

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement; // sized with CSS
    const engine = await createEngine(canvas); // 4x MSAA by default; sizes the canvas every frame
    const scene = createSceneContext(engine);
    scene.clearColor = { r: 0x10 / 255, g: 0x18 / 255, b: 0x20 / 255, a: 1 }; // display values, not linear

    const camera = createOrbitCamera({ x: 6, y: 5, z: 8 }, { x: 0, y: 1, z: 0 });
    camera.fov = (50 * Math.PI) / 180; // three.js uses degrees
    camera.nearPlane = 0.1;
    camera.farPlane = 100;
    addToScene(scene, camera);
    attachControl(camera, canvas, scene); // damping is on by default (camera.inertia)

    const sky = createHemisphericLight([0, 1, 0], 1);
    sky.diffuseColor = hexToLinear(0xbfd8ff);
    sky.groundColor = hexToLinear(0x404030);
    addToScene(scene, sky);

    // three.js lights shine from position toward target (the origin here).
    const sun = createDirectionalLight([-5, -10, -4], 1); // three.js intensities aren't Lite units: tune by eye
    sun.position.set(5, 10, 4);
    addToScene(scene, sun);

    const ground = createGround(engine, { width: 20, height: 20 }); // a PlaneGeometry laid flat
    ground.material = createPbrMaterial({ baseColorFactor: hexToLinearRgba(0x556655) });
    ground.receiveShadows = true;
    addToScene(scene, ground);

    const knot = createTorusKnot(engine, { radius: 0.8, tube: 0.25, tubularSegments: 128, radialSegments: 16 });
    knot.material = createPbrMaterial({
        baseColorFactor: hexToLinearRgba(0xff7a1a),
        metallicFactor: 0.3,
        roughnessFactor: 0.35,
    });
    knot.position.y = 1.5;
    addToScene(scene, knot);

    const shadows = createPcfDirectionalShadowGenerator(engine, sun);
    sun.shadowGenerator = shadows;
    setShadowTaskCasterMeshes(shadows, [knot]);

    onBeforeRender(scene, (deltaMs) => {
        knot.rotation.y += deltaMs / 1000; // three.js Clock deltas are seconds
    });

    await registerSceneWithShadowSupport(scene);
    await startEngine(engine);
}

main().catch(console.error);
```

The page version is [assets/main.ts](assets/main.ts). Every class, property and addon mapping is in
[references/api-mapping.md](references/api-mapping.md).

## 4. Rules that change behavior

- **Colors.** three.js converts hex and CSS colors from sRGB to linear (`new Color(0xff8800)`), but
  takes `setRGB` / `new Color(r, g, b)` floats as linear already. Lite PBR materials and lights want
  linear: convert hex with `srgbByteToLinear` per channel, copy float colors as they are.
  `scene.clearColor` and fog colors are display values: use `hex / 255` per channel. Standard
  materials (`MeshLambertMaterial`, `MeshPhongMaterial` ports) also take display values.
- **Units.** Camera `fov` is vertical in radians, not degrees. three.js `SpotLight.angle` is the half
  angle; Lite's `createSpotLight` angle is the full cone (`2 * angle`). Light intensities follow
  different physical units: start near 1 and tune.
- **Factories differ in orientation.** `PlaneGeometry` faces +Z; Lite's `createPlane` faces -Z, so set
  `plane.rotation.y = Math.PI` (or use `createGround` for a floor). `TorusGeometry` lies in the XY
  plane; `createTorus` lies in XZ, so set `rotation.x = Math.PI / 2`. Lite sizes are diameters:
  `SphereGeometry(r)` → `createSphere(engine, { diameter: 2 * r })`; `TorusGeometry(R, t)` →
  `createTorus(engine, { diameter: 2 * R, thickness: 2 * t })`. `TorusKnotGeometry` options map 1:1.
- **Transforms are read-only objects.** Mutate `position`, `scaling` and `rotationQuaternion` with
  `.set(...)` or per component; `rotation.x/y/z` writes work. `Object3D.add(child)` becomes
  `parent.children.push(child)` before adding the root, or `setParent(child, parent)` afterwards.
- **Removal is disposal.** `removeFromScene` releases a mesh's GPU resources and the mesh can't be
  added again. For `object.visible = false` use `setMeshVisible(mesh, false)`.
- **The loop is the engine's.** `setAnimationLoop` / `requestAnimationFrame` + `renderer.render`
  become `onBeforeRender` + `startEngine`. Delete resize handlers, `setPixelRatio`, `setSize` and
  `controls.update()`. Cap pixel ratio with `createEngine(canvas, { maxDevicePixelRatio })`.
- **Order.** Add everything before `registerScene` (or `registerSceneWithShadowSupport` when a light
  has a shadow generator).

## 5. BufferGeometry → custom mesh

Lite needs positions, normals and a `Uint32Array` index. There's no `computeVertexNormals`, so
supply normals. With the right-handed build, reverse every triangle:

```ts
import { createMeshFromData, type EngineContext, type Mesh } from "@babylonjs/lite";

/** Port `geometry.attributes.position/normal/uv` and `geometry.index` arrays (right-handed Lite build). */
export function meshFromThreeGeometry(
    engine: EngineContext,
    name: string,
    positions: Float32Array,
    normals: Float32Array,
    index: ArrayLike<number> | null,
    uvs?: Float32Array,
): Mesh {
    const count = index ? index.length : positions.length / 3;
    const indices = new Uint32Array(count);
    for (let i = 0; i < count; i += 3) {
        indices[i] = index ? index[i]! : i;
        indices[i + 1] = index ? index[i + 2]! : i + 2; // swap the 2nd and 3rd corner
        indices[i + 2] = index ? index[i + 1]! : i + 1;
    }
    return createMeshFromData(engine, name, positions, normals, indices, uvs);
}
```

UVs carry over unchanged because `loadTexture2D` flips images on upload like three.js `flipY`.

## 6. Materials, loaders, instances, animation

- `MeshStandardMaterial({ color, metalness, roughness, map, normalMap, emissive })` →
  `createPbrMaterial({ baseColorFactor, metallicFactor, roughnessFactor, baseColorTexture, normalTexture })`
  + `setPbrEmissive(material, color)`. Load color maps with `loadTexture2D(engine, url, { srgb: true })`
  and data maps without `srgb`. `transparent` + `opacity` → `alphaBlend: true` + `alpha`;
  `side: DoubleSide` → `doubleSided: true`; `MeshBasicMaterial` → PBR + `setPbrUnlit(material)`.
- `GLTFLoader.loadAsync(url)` → `addToScene(scene, await loadGltf(engine, url))`. `gltf.scene` is
  `container.entities[0]`; `gltf.animations` are `container.animationGroups`. The first clip plays
  on its own; `mixer.update` is unnecessary.
- `mixer.clipAction(clip).play()` → `playAnimation(group)`; `.setLoop(LoopOnce)` →
  `group.loopAnimation = false`; `.timeScale` → `group.speedRatio`; `crossFadeTo` → an animation
  manager with `enableAnimationBlending` and `crossFadeAnimationGroups` (see `lite-animation`).
- `new InstancedMesh(geometry, material, n)` + `setMatrixAt` → one mesh + `setThinInstances(mesh,
  matrices, n)`; `matrix.elements` uses the same column-major layout, so copy it into the
  `Float32Array`. `setColorAt` → `setThinInstanceColors`.
- `ShaderMaterial` / `RawShaderMaterial` (GLSL) → `createShaderMaterial` (WGSL). Built-ins map to
  declared system uniforms: `projectionMatrix * modelViewMatrix` → `shaderSystem.worldViewProjection`,
  `modelMatrix` → `world`, `viewMatrix` → `view`, `cameraPosition` → `cameraPosition`. Attributes
  listed in `attributes` arrive as `input.position`, `input.normal`, `input.uv`. Varyings become an
  output struct with `@location`s. Use the GLSL→WGSL table in `lite-port-shadertoy`; see
  `lite-wgsl-shaders` for the material API.

```ts foreign
const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x3399ff) } },
    vertexShader: `varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
        void main() { gl_FragColor = vec4(uColor * (0.5 + 0.5 * sin(uTime + vUv.x * 10.0)), 1.0); }`,
});
// every frame: material.uniforms.uTime.value = elapsedSeconds;
```

```ts
import { createShaderMaterial, setShaderFloat, setShaderVector3, srgbByteToLinear, wgsl } from "@babylonjs/lite";

const varyings = wgsl`struct VertexOutput { @builtin(position) position: vec4f, @location(0) vUv: vec2f }`;

export const stripes = createShaderMaterial({
    name: "stripes",
    vertexSource: wgsl`${varyings}
@vertex fn mainVertex(input: VertexInput) -> VertexOutput {
    var out: VertexOutput;
    out.position = shaderSystem.worldViewProjection * vec4f(input.position, 1.0);
    out.vUv = input.uv;
    return out;
}`,
    fragmentSource: wgsl`${varyings}
@fragment fn mainFragment(input: VertexOutput) -> @location(0) vec4f {
    return vec4f(shaderUniforms.uColor * (0.5 + 0.5 * sin(shaderUniforms.uTime + input.vUv.x * 10.0)), 1.0);
}`,
    attributes: ["position", "uv"],
    uniforms: ["worldViewProjection", { name: "uTime", type: "f32" }, { name: "uColor", type: "vec3<f32>" }],
});
// THREE.Color(0x3399ff) holds linear values, and a raw ShaderMaterial outputs them unconverted.
setShaderVector3(stripes, "uColor", [srgbByteToLinear(0x33), srgbByteToLinear(0x99), srgbByteToLinear(0xff)]);
// every frame, from onBeforeRender: setShaderFloat(stripes, "uTime", elapsedSeconds);
setShaderFloat(stripes, "uTime", 0);
```

## Don't

- Don't reach for Babylon.js camera fields such as `minZ`/`maxZ`; Lite cameras use `nearPlane` and
  `farPlane`.
- Don't import `three` or keep any three.js code path, including for "unsupported" features.
- Don't copy three.js coordinates into the default left-handed build without mirroring Z.
- Don't pass three.js index buffers unchanged in the right-handed build; reverse the winding.
- Don't pass hex colors to Lite as `hex / 255` for lights and PBR materials; convert to linear.
- Don't pass degrees to `camera.fov` or a half angle to `createSpotLight`.
- Don't use `removeFromScene` to hide an object temporarily.
- Don't port GLSL by pasting it into a WGSL string; translate it.
