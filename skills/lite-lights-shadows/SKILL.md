---
name: lite-lights-shadows
description: Light Babylon Lite scenes with hemispheric, directional, point, spot, clustered, and rectangular area lights (including studio 3-point and softbox setups), then add PCF, CSM, or ESM shadows and invisible shadow catchers (setShadowOnly) with explicit casters and receivers. Use when choosing a light type, lighting a product or website hero, limiting light influence, preparing area lights, configuring shadow maps, casting shadows onto a transparent webpage canvas, fixing missing shadows, or replacing Babylon.js Light, ShadowOnlyMaterial, and ShadowGenerator patterns.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.44.0 <1.45.0"
  last-verified: "2026-12-10"
---

# Light scenes and cast shadows

Create lights as plain data, configure them, and add them before scene registration. Materials use
the scene's shared light buffer. Babylon Lite supports 16 ordinary scene lights by default; call
`setMaxLights(n)` before pipelines compile when more are required.

## Choose a light

| Need | Factory | Important state |
|---|---|---|
| Broad ambient sky/ground fill | `createHemisphericLight(direction, intensity)` | `diffuseColor`, `specularColor`, `groundColor` |
| Sun or other parallel rays | `createDirectionalLight(direction, intensity)` | `direction`, `position`, `diffuse`, `specular` |
| Bulb emitting in every direction | `createPointLight(position, intensity)` | `position`, `range`, `diffuse`, `specular` |
| Cone-shaped source | `createSpotLight(position, direction, angle, exponent, intensity)` | Full cone `angle`, edge `exponent`, `range` |
| Physical rectangular emitter | `createRectAreaLight(position, width, height, intensity)` | `width`, `height`, `diffuse`, `specular` |

Directions are the directions light travels, not vectors pointing back toward the source. Point and
spot `range` defaults to `Number.MAX_VALUE`. Use `setLightIntensity` and `setLightDiffuseColor` for
updates that explicitly invalidate the shared light buffer.

Limit a light by object identity with `includedOnlyMeshes` / `excludedMeshes`, or by mesh IDs with
`includedOnlyMeshIds` / `excludedMeshIds`. An include set takes priority over its matching exclude
set.

For hundreds of local point or spot lights, use `createClusteredLightContainer`, create clustered
lights in it, then call `addClusteredLightContainer(scene, container)`. Do not put hundreds of
ordinary lights in the shared light buffer.

## Add a directional PCF shadow

Shadow setup has four distinct parts:

1. Create and add the light.
2. Create a generator and assign it to `light.shadowGenerator`.
3. Supply caster meshes with `setShadowTaskCasterMeshes`.
4. Set `receiveShadows = true` on receiver meshes and register with
   `registerSceneWithShadowSupport`.

```ts
import {
    addToScene,
    createDirectionalLight,
    createEngine,
    createGround,
    createPbrMaterial,
    createPcfDirectionalShadowGenerator,
    createSceneContext,
    createSphere,
    registerSceneWithShadowSupport,
    setShadowTaskCasterMeshes,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);

    const light = createDirectionalLight([-1, -2, -1], 1.5);
    light.position.set(10, 15, 10);
    addToScene(scene, light);

    const caster = createSphere(engine, { diameter: 2, segments: 24 });
    caster.position.y = 2;
    caster.material = createPbrMaterial({ baseColorFactor: [0.8, 0.2, 0.1, 1] });
    addToScene(scene, caster);

    const receiver = createGround(engine, { width: 20, height: 20 });
    receiver.material = createPbrMaterial({ baseColorFactor: [0.7, 0.7, 0.7, 1] });
    receiver.receiveShadows = true;
    addToScene(scene, receiver);

    const shadow = createPcfDirectionalShadowGenerator(engine, light, { mapSize: 1024 });
    light.shadowGenerator = shadow;
    setShadowTaskCasterMeshes(shadow, [caster]);

    await registerSceneWithShadowSupport(scene);
}

main().catch(console.error);
```

Do not add the generator separately. The shadow task discovers it through the light.

## Choose a shadow technique

- `createPcfDirectionalShadowGenerator`: one orthographic map fitted to directional-light caster
  bounds, sampled with PCF. Use for compact scenes.
- `createCsmDirectionalShadowGenerator`: up to four camera-frustum cascades (four by default), each
  sampled with PCF. Use for large outdoor views. Tune `shadowMaxZ`, `lambda`,
  `cascadeBlendPercentage`, and optional stabilization.
- `createEsmDirectionalShadowGenerator`: exponential shadow map with blur controls. Use when the ESM
  look and blur are desired.
- `createPcfSpotlightShadowGenerator`: perspective shadow map derived from the spot cone. Its default
  map size is 512; directional PCF defaults to 1024.

Common options include `mapSize`, `bias`, `darkness`, and `forceRefreshEveryFrame`. Start with
defaults and change bias only to address acne or detached shadows. Directional PCF and ESM use
`orthoMinZ` / `orthoMaxZ`; spotlight PCF uses `near` / `far`.

Call `setShadowTaskCasterMeshes` again after replacing the caster list or changing a caster material
that affects its shadow view. Runtime preparation is asynchronous; use `whenShadowGeneratorReady`
when application state must wait for a newly supplied caster set. Use
`setShadowGeneratorEnabled(generator, false)` to pause generation without discarding resources.

For animated deformations, call `enableSkeletonShadows(generator)` or
`enableMorphTargetShadows(generator)` so shadow bounds follow the live skeleton or morph targets.
For CSM only, `setShadowCasterMaxCascade(mesh, n)` can keep small casters out of distant cascade
layers; re-supply the caster list after changing the cap.

## Use rectangular area lights

Area lights illuminate from their local **-Z** side across their local X/Y rectangle. Width and
height are full local dimensions; transforms and parent transforms affect the emitter. Add a
separate emissive panel mesh when the source itself should be visible.

```ts no-check
const area = createRectAreaLight([0, 4, 2], 4, 2, 3);
area.diffuse = [1, 0.7, 0.4];
area.specular = [1, 0.7, 0.4];
area.rotation.x = Math.PI / 4;
addToScene(scene, area);

await enableRectAreaLights(scene);
await registerScene(scene);
```

Always await `enableRectAreaLights(scene)` before registration. It prepares LTC data and installs
PBR and Standard material support. Rectangular area lights do not support shadows, lit Node
Material graphs are not supported with them, and **layered PBR extensions (`clearcoat`, `sheen`,
`anisotropy`, `subsurface`, `iridescence`) are not supported yet with `RectAreaLight`** (error
`#565`). When a scene uses those layered PBR extensions, either exclude those meshes from the area
light or light them with directional/spot/point lights plus image-based lighting (IBL).

For image-based emission, load a color texture, pass it through
`processAreaLightTexture(engine, source)`, assign the processed result to
`area.emissionTexture`, then enable area lights. Do not assign an ordinary unprocessed texture.

## Studio lighting and invisible shadow catchers (`setShadowOnly`)

For website headers, product viewers, and floating 3D objects over HTML/CSS backgrounds, pair a
studio 3-point rig (directional key light + soft hemispheric fill + rectangular area softbox rim)
with an invisible shadow catcher plane using `setShadowOnly`. The catcher stays completely
transparent everywhere except where a real shadow falls, so the webpage's own CSS background shows
through:

```ts
import {
    addToScene,
    createGround,
    createPbrMaterial,
    setShadowOnly,
    type EngineContext,
    type Mesh,
    type SceneContext,
} from "@babylonjs/lite";

export function addShadowCatcher(engine: EngineContext, scene: SceneContext): Mesh {
    const catcher = createGround(engine, { width: 12, height: 12 });
    const mat = createPbrMaterial({ baseColorFactor: [1, 1, 1, 1] });
    setShadowOnly(mat, {
        color: [0.05, 0.08, 0.16],
        opacity: 0.35,
        falloff: 0.7,
    });
    catcher.material = mat;
    catcher.receiveShadows = true;
    addToScene(scene, catcher);
    return catcher;
}
```

Use `alphaMode: "premultiplied"` on `createEngine`, set `scene.clearColor = { r: 0, g: 0, b: 0, a: 0 }`,
and register with `registerSceneWithShadowSupport(scene)`. See `web-3d-website-backgrounds` for the
complete transparent-canvas hero pattern.

The complete procedural shadow example is in [assets/main.ts](assets/main.ts).

## Diagnose missing shadows

- Confirm the light is added and owns the same generator passed to `setShadowTaskCasterMeshes`.
- Confirm every caster is in the supplied array.
- Confirm receivers have `receiveShadows = true`.
- Use `registerSceneWithShadowSupport`, not ordinary `registerScene`.
- Keep the light direction, position, caster bounds, and projection near/far range consistent.
- For skinned or morphed casters, enable the matching deformation shadow support.

## Don't

- Don't construct Babylon.js `ShadowGenerator`, `CascadedShadowGenerator`, or light classes.
- Don't call ordinary `registerScene` for a scene that generates shadow maps.
- Don't expect `receiveShadows` to make a mesh cast; casters are supplied explicitly.
- Don't add a shadow generator separately from its light.
- Don't attach a shadow generator to a rectangular area light.
- Don't call `enableRectAreaLights` after registration and expect existing pipelines to change
  without preparing and rebuilding the scene.
