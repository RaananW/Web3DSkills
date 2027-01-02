---
name: lite-port-from-babylonjs
description: Port an existing Babylon.js (@babylonjs/core) scene or app to Babylon Lite (@babylonjs/lite) - feature pre-flight, engine/scene/render-loop rewrite, cameras, lights, MeshBuilder, materials, textures, SceneLoader, observables, thin instances, Vector3/Color3, rotation order, shadows, animation and dispose. Use when migrating Babylon.js code to Lite, converting a Babylon.js playground or sample, translating Babylon.js classes into Lite factory functions, or checking whether a Babylon.js project can move to Lite.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Port a Babylon.js scene to Babylon Lite

Lite renders the same pixels as Babylon.js, but its API has no classes: objects are plain data made by
factory functions, and the scene owns nothing until you call `addToScene`. Port in the order below and
remove every `@babylonjs/core`, `@babylonjs/loaders`, `@babylonjs/materials` and `@babylonjs/gui`
import. Never leave Lite and Babylon.js objects in the same scene.

## 1. Pre-flight: can this project move?

1. List what the code uses: collect every `@babylonjs/*` import path and every class it constructs.
2. If users need WebGL (no WebGPU), stop. Lite is WebGPU-only by design; stay on Babylon.js.
3. Look up each feature in the generated feature table of the `choose-babylon-engine` skill
   (`references/lite-feature-status.md`). For a "No Lite API found" row or a missing feature, search
   the `lite-api-reference` skill before concluding it's absent; Lite names differ
   (`createGlowPostProcessTask`, not `GlowLayer`).
4. For each truly missing feature, tell the user the options: rebuild that piece another way (for
   example HTML/CSS instead of `@babylonjs/gui`), or stay on Babylon.js. Don't port half a project.
5. If the scene sets `scene.useRightHandedSystem = true`, the Lite build needs the `babylon-lite-rh`
   resolve condition (see `lite-getting-started`). Keep all coordinates as they are.

## 2. Rewrite the lifecycle first

Every Lite app is create → add → register → start. Map the Babylon.js skeleton like this:

| Babylon.js | Babylon Lite |
|---|---|
| `new Engine(canvas)` / `new WebGPUEngine(canvas)` + `initAsync()` | `await createEngine(canvas)` |
| `new Scene(engine)` | `createSceneContext(engine)` |
| Constructors that take `scene` | Factory, then `addToScene(scene, object)` |
| `engine.runRenderLoop(() => scene.render())` | `await registerScene(scene)` then `await startEngine(engine)` |
| `scene.onBeforeRenderObservable.add(fn)`, `registerBeforeRender` | `onBeforeRender(scene, (deltaMs) => ...)` |
| `engine.getDeltaTime()` | the `deltaMs` callback argument |
| `window` resize listener + `engine.resize()` | Delete it; Lite sizes the canvas every frame |
| `mesh.dispose()` | `removeFromScene(scene, mesh)` |
| `scene.dispose()`, `engine.dispose()` | `stopEngine`, `disposeScene`, `disposeEngine` |

Add every mesh, light and loaded container before `registerScene`; later additions compile at runtime
and hitch. With shadows, register with `registerSceneWithShadowSupport` instead.

## 3. Side-by-side example

This Babylon.js scene:

```ts engine=babylonjs
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Engine } from "@babylonjs/core/Engines/engine";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import "@babylonjs/core/Meshes/thinInstanceMesh";
import { Scene } from "@babylonjs/core/scene";

const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
const engine = new Engine(canvas, true);
const scene = new Scene(engine);
scene.clearColor = new Color4(0.05, 0.06, 0.1, 1);

const camera = new ArcRotateCamera("camera", -Math.PI / 2, 1.1, 14, Vector3.Zero(), scene);
camera.attachControl(canvas, true);
camera.lowerRadiusLimit = 4;

new HemisphericLight("sky", new Vector3(0, 1, 0), scene).intensity = 0.4;
const sun = new DirectionalLight("sun", new Vector3(-1, -2, -1), scene);
sun.position = new Vector3(10, 20, 10);

const ground = MeshBuilder.CreateGround("ground", { width: 20, height: 20 }, scene);
const groundMaterial = new StandardMaterial("groundMaterial", scene);
groundMaterial.diffuseColor = new Color3(0.45, 0.5, 0.45);
ground.material = groundMaterial;
ground.receiveShadows = true;

const orange = new PBRMaterial("orange", scene);
orange.albedoColor = new Color3(0.9, 0.3, 0.1);
orange.metallic = 0.1;
orange.roughness = 0.4;

const posts = MeshBuilder.CreateBox("posts", { width: 0.4, height: 1, depth: 0.4 }, scene);
posts.material = orange;
const matrices = new Float32Array(25 * 16);
for (let i = 0; i < 25; i++) Matrix.Translation((i % 5) * 3 - 6, 0.5, Math.floor(i / 5) * 3 - 6).copyToArray(matrices, i * 16);
posts.thinInstanceSetBuffer("matrix", matrices, 16);

const ball = MeshBuilder.CreateSphere("ball", { diameter: 2, segments: 32 }, scene);
ball.material = orange;

const shadows = new ShadowGenerator(1024, sun);
shadows.usePercentageCloserFiltering = true;
shadows.addShadowCaster(ball);
shadows.addShadowCaster(posts);

let time = 0;
scene.onBeforeRenderObservable.add(() => {
    time += engine.getDeltaTime();
    ball.position.y = 3 + Math.sin(time * 0.002);
});
engine.runRenderLoop(() => scene.render());
window.addEventListener("resize", () => engine.resize());
```

becomes this Lite scene:

```ts
import {
    addToScene,
    attachControl,
    createArcRotateCamera,
    createBox,
    createDirectionalLight,
    createEngine,
    createGround,
    createHemisphericLight,
    createPbrMaterial,
    createPcfDirectionalShadowGenerator,
    createSceneContext,
    createSphere,
    createStandardMaterial,
    onBeforeRender,
    registerSceneWithShadowSupport,
    setCameraLimits,
    setShadowTaskCasterMeshes,
    setThinInstances,
    startEngine,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);
    scene.clearColor = { r: 0.05, g: 0.06, b: 0.1, a: 1 };

    const camera = createArcRotateCamera(-Math.PI / 2, 1.1, 14, { x: 0, y: 0, z: 0 });
    addToScene(scene, camera);
    attachControl(camera, canvas, scene);
    setCameraLimits(camera, { lowerRadiusLimit: 4 });

    addToScene(scene, createHemisphericLight([0, 1, 0], 0.4));
    const sun = createDirectionalLight([-1, -2, -1]);
    sun.position.set(10, 20, 10);
    addToScene(scene, sun);

    const ground = createGround(engine, { width: 20, height: 20 });
    const groundMaterial = createStandardMaterial();
    groundMaterial.diffuseColor = [0.45, 0.5, 0.45];
    ground.material = groundMaterial;
    ground.receiveShadows = true;
    addToScene(scene, ground);

    const orange = createPbrMaterial({ baseColorFactor: [0.9, 0.3, 0.1, 1], metallicFactor: 0.1, roughnessFactor: 0.4 });

    const posts = createBox(engine, { width: 0.4, height: 1, depth: 0.4 });
    posts.material = orange;
    const matrices = new Float32Array(25 * 16);
    for (let i = 0; i < 25; i++) {
        const m = i * 16;
        matrices[m] = matrices[m + 5] = matrices[m + 10] = matrices[m + 15] = 1;
        matrices[m + 12] = (i % 5) * 3 - 6; // same column-major layout as Babylon.js Matrix
        matrices[m + 13] = 0.5;
        matrices[m + 14] = Math.floor(i / 5) * 3 - 6;
    }
    setThinInstances(posts, matrices, 25);
    addToScene(scene, posts);

    const ball = createSphere(engine, { diameter: 2, segments: 32 });
    ball.material = orange;
    addToScene(scene, ball);

    const shadows = createPcfDirectionalShadowGenerator(engine, sun, { mapSize: 1024 });
    sun.shadowGenerator = shadows;
    setShadowTaskCasterMeshes(shadows, [ball, posts]);

    let time = 0;
    onBeforeRender(scene, (deltaMs) => {
        time += deltaMs;
        ball.position.y = 3 + Math.sin(time * 0.002);
    });

    await registerSceneWithShadowSupport(scene);
    await startEngine(engine);
}

main().catch(console.error);
```

The same port runs as a page in [assets/main.ts](assets/main.ts). The full class-by-class mapping
(cameras, lights, every `MeshBuilder` shape, Standard/PBR properties, textures, loaders, animation,
picking, post-processing) is in [references/api-mapping.md](references/api-mapping.md). Check each
signature there or in `lite-api-reference` as you translate.

## 4. Translation rules that change behavior

- **Vectors and colors.** Camera positions and targets are `Vec3` objects (`{ x, y, z }`). Light
  directions and positions, and all colors, are tuples (`[x, y, z]`, `[r, g, b]`).
  `scene.clearColor` is `{ r, g, b, a }`. Node `position`, `scaling` and `rotationQuaternion` are
  read-only properties: mutate them with `.set(...)` or per component; never assign a new vector.
- **Euler rotation order differs.** Babylon.js applies `mesh.rotation` as yaw (Y), pitch (X), roll
  (Z). Lite's `rotation` is intrinsic X then Y then Z. A rotation around one axis is identical; with
  two or more non-zero axes, write the quaternion instead. Don't use `eulerXYZToQuatTuple` for this.

  ```ts
  import type { SceneNode } from "@babylonjs/lite";

  /** Same result as Babylon.js `node.rotation.set(x, y, z)` (Quaternion.RotationYawPitchRoll(y, x, z)). */
  export function setBabylonRotation(node: SceneNode, x: number, y: number, z: number): void {
      const sx = Math.sin(x / 2), cx = Math.cos(x / 2);
      const sy = Math.sin(y / 2), cy = Math.cos(y / 2);
      const sz = Math.sin(z / 2), cz = Math.cos(z / 2);
      node.rotationQuaternion.set(
          cy * sx * cz + sy * cx * sz,
          sy * cx * cz - cy * sx * sz,
          cy * cx * sz - sy * sx * cz,
          cy * cx * cz + sy * sx * sz,
      );
  }
  ```

- **Disposal is permanent.** `removeFromScene` disposes a mesh's GPU claims; re-adding it throws. To
  hide something temporarily (Babylon.js `isVisible = false` or `setEnabled(false)`), call
  `setMeshVisible(mesh, false)`.
- **Per-frame callbacks can't be removed.** `onBeforeRender` returns nothing. Translate
  `observable.remove(observer)` into a flag the callback checks.
- **Parenting.** Babylon.js `child.parent = node` keeps the local transform: in Lite push the child
  into `node.children` before adding the root. Babylon.js `child.setParent(node)` keeps the world
  transform: use Lite `setParent(child, node)`.
- **Loaded glTF.** `loadGltf` returns an `AssetContainer` (`entities`, `animationGroups`), not
  Babylon.js's `{ meshes }` result. Delete `import "@babylonjs/loaders/glTF"`.

  ```ts
  import { addToScene, getContainerMeshes, loadGltf, setMeshVisible, type EngineContext, type SceneContext } from "@babylonjs/lite";

  // Babylon.js: const result = await ImportMeshAsync(url, scene); result.meshes[0].setEnabled(false);
  export async function loadHidden(engine: EngineContext, scene: SceneContext, url: string) {
      const container = await loadGltf(engine, url);
      addToScene(scene, container);
      const root = container.entities[0]; // the glTF root transform node (Babylon.js "__root__")
      if (root) setMeshVisible(root, false);
      const meshes = getContainerMeshes(container); // replaces result.meshes
      const walk = container.animationGroups?.[0]; // replaces result.animationGroups[0]
      if (walk) walk.loopAnimation = true;
      return { root, meshes, walk };
  }
  ```

  The root's `scaling` carries the handedness conversion: parent it under your own transform node
  instead of overwriting its scale.
- **Lights.** Hemispheric lights use `diffuseColor` / `specularColor` / `groundColor`; other lights use
  `diffuse` / `specular`. After registration, change intensity or color with `setLightIntensity` and
  `setLightDiffuseColor`. `includedOnlyMeshes` and `excludedMeshes` are `Set`s, not arrays.
- **Shadows.** Assign the generator to `light.shadowGenerator`, pass the complete caster list to
  `setShadowTaskCasterMeshes`, and register with `registerSceneWithShadowSupport`.
- **Instances.** `mesh.createInstance()` has no Lite equivalent; use thin instances. Babylon.js
  thin-instance matrix buffers use the same layout and can be passed to `setThinInstances` unchanged.
- **Materials.** PBR uses glTF names (`baseColorFactor`, `metallicFactor`, `roughnessFactor`,
  `normalTexture`, `ormTexture`); set emissive color with `setPbrEmissive`. Standard keeps Babylon.js
  names, but optional texture slots go through setters such as `setStandardBumpTexture`. Mutating a
  material after registration needs `markMaterialUboDirty` (values) or `rebuildMaterial` (textures,
  features).
- **Cameras.** `minZ` / `maxZ` become `nearPlane` / `farPlane`; radius and angle limits go through
  `setCameraLimits`. `scene.activeCamera = c` becomes `scene.camera = c`. `UniversalCamera` becomes
  `createFreeCamera` with `attachFreeControl`.
- **Delete performance switches** such as `freezeWorldMatrix`, `freezeActiveMeshes` and
  `material.freeze()`. Lite caches opaque draws in render bundles automatically.

## 5. Verify the port

1. No import from `@babylonjs/core`, `@babylonjs/loaders`, `@babylonjs/materials`, `@babylonjs/gui`
   or `babylonjs` remains, and no `new`, `BABYLON.`, `MeshBuilder` or `SceneLoader`.
2. The project type-checks against the pinned `@babylonjs/lite`.
3. Compare the running scene with the original from the same camera pose: object placement,
   orientation (watch multi-axis rotations), lighting and shadows.
4. Remove the Babylon.js packages from `package.json` once nothing imports them.

## Don't

- Don't keep Babylon.js and Lite objects in one scene, or keep a Babylon.js fallback "just in case".
- Don't copy multi-axis `rotation` values verbatim; convert them with the yaw-pitch-roll quaternion.
- Don't pass a mesh name or `scene` to Lite factories: `createBox(engine, { size: 1 })`.
- Don't use `removeFromScene` to hide a mesh you'll show again.
- Don't assign new vectors to `position`, `rotationQuaternion` or `scaling`; call `.set(...)`.
- Don't overwrite a loaded glTF root's `scaling`; wrap the root in your own transform node.
- Don't read `container.meshes`; use `container.entities` and `getContainerMeshes(container)`.
- Don't invent a Lite API for a feature the pre-flight found missing; rebuild it another way or stay
  on Babylon.js.
- Don't keep `engine.resize()` listeners, `runRenderLoop` or `scene.render()` calls.
