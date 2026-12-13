---
name: web-3d-visual-polish
description: Make a web 3D scene or website hero look deliberate and finished instead of flat default geometry - lighting ratios, color and tone mapping, grounding shadows and ambient occlusion, volumetric fog and dust motes, screen-space reflections, global illumination and contact shadows, special-effect materials (refractive/dispersive glass, iridescence, clearcoat, emissive glow), and live video or HTML surfaces. Use when a 3D scene looks plastic, flat, washed out or floating, when adding special effects, glass/crystal/holographic materials, atmospheric fog, sunlight shafts, floor reflections or live screens/video, or when elevating a working 3D prototype or website header to production visual quality.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.44.0 <1.45.0"
  babylonjs: ">=9.39.0 <9.40.0"
  last-verified: "2026-12-10"
---

# Visual polish, look-dev, and atmosphere for web 3D

Default 3D scenes almost always fail for the same five reasons: uncalibrated lighting without an
environment map, raw clipped linear colors, floating objects with no grounding contact, empty air
with no depth cues, and uniform shiny plastic materials. Fix those five layers in order before
adding expensive post-processing.

Use Babylon Lite (`@babylonjs/lite`) by default for WebGPU apps; fall back to Babylon.js
(`@babylonjs/core`) when WebGL2 support is required.

## 1. The look-dev checklist (highest visual payoff first)

Apply these in order—each layer gives more visual return than the one below it:

1. **Image-based lighting (IBL) first, directional key second.** Metals look pitch-black without an
   environment map, and dielectrics lose realistic rim highlights. Load a `.env` map or a procedural
   sky before tuning direct lights.
2. **Tone mapping and restrained exposure.** Turn on filmic (`AcesToneMapping`) or color-preserving
   (`NeutralToneMapping`) tone mapping so bright specular highlights roll off softly instead of
   clipping to harsh white or neon yellow.
3. **Material roughness contrast.** Real surfaces are rarely uniform `roughness: 0.5`. Contrast
   matte plaster/stone (`0.75–0.92`, `metallic: 0`) against satin paint (`0.35–0.5`) and brushed
   or polished metal (`0.08–0.28`, `metallic: 1`). Keep dielectric base albedo luminance under ~0.85
   so highlights still read.
4. **Ground every object.** Add a directional shadow (`PCF` or `CSM`), screen-space ambient
   occlusion (`SSAO`), or contact shadows where meshes meet the floor. Unshadowed objects look
   pasted onto the screen.
5. **Atmospheric depth and subtle finishing.** Add height fog or volumetric fog to separate
   foreground from background, then selectively add bloom (only on emissives above 1.0), SSR, or
   SMAA if the art direction calls for it.

## 2. Procedural sky IBL, matched sun light, and tone mapping

When you do not have an authored `.env` studio map yet, generate a physically based sky environment
and derive the sun light color from the same sky parameters so sky, reflections, and direct shadows
agree automatically.

```ts engine=lite
import {
    AcesToneMapping,
    addToScene,
    computeProceduralSkySunColor,
    createDirectionalLight,
    createPcfDirectionalShadowGenerator,
    loadProceduralSkyEnvironment,
    registerSceneWithShadowSupport,
    setSceneImageProcessing,
    setShadowTaskCasterMeshes,
    type EngineContext,
    type Mesh,
    type SceneContext,
} from "@babylonjs/lite";

export async function setupOutdoorLookDev(
    engine: EngineContext,
    scene: SceneContext,
    casters: readonly Mesh[],
    floor: Mesh,
): Promise<void> {
    const skyOptions = {
        sunDirection: [0.55, 0.42, 0.72] as const,
        luminance: 1.0,
        turbidity: 4,
        rayleigh: 1.8,
        mieCoefficient: 0.005,
        mieDirectionalG: 0.8,
    };

    // Call before registerScene() while scene.environment is unset.
    await loadProceduralSkyEnvironment(scene, skyOptions);

    // Match the directional sun color to the sky elevation; light direction points *from* sun.
    const sunColor = computeProceduralSkySunColor(skyOptions);
    const sun = createDirectionalLight(
        [-skyOptions.sunDirection[0], -skyOptions.sunDirection[1], -skyOptions.sunDirection[2]],
        2.4,
    );
    sun.diffuse = sunColor;
    sun.specular = sunColor;
    sun.position.set(12, 14, 16);
    addToScene(scene, sun);

    const shadow = createPcfDirectionalShadowGenerator(engine, sun, { mapSize: 1024 });
    sun.shadowGenerator = shadow;
    setShadowTaskCasterMeshes(shadow, [...casters]);
    floor.receiveShadows = true;

    // Configure ACES tone mapping before registration so materials bake it in cleanly.
    // Note: if you also call enableVolumetricFog(scene, ...), use StandardToneMapping
    // (or toneMappingEnabled: false) instead — ACES + volumetric fog throws Lite error #169.
    scene.imageProcessing = {
        exposure: 1.0,
        contrast: 1.08,
        toneMappingEnabled: true,
        toneMapping: AcesToneMapping,
    };

    await registerSceneWithShadowSupport(scene);

    // Changing exposure or tone mapping *after* registration uses setSceneImageProcessing:
    await setSceneImageProcessing(scene, { exposure: 1.05 });
}
```

Choose `NeutralToneMapping` instead of `AcesToneMapping` for e-commerce product viewers or brand-color
configurators where hue shifts in saturated reds/yellows are undesirable.

**Babylon.js fallback (WebGL2 or existing Babylon.js apps):** set
`scene.imageProcessingConfiguration.toneMappingEnabled = true` and
`scene.imageProcessingConfiguration.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES`
(or `TONEMAPPING_KHR_PBR_NEUTRAL` for color-accurate product renders).

```ts engine=babylonjs
import { ImageProcessingConfiguration } from "@babylonjs/core/Materials/imageProcessingConfiguration";
import type { Scene } from "@babylonjs/core/scene";

export function configureBabylonToneMapping(scene: Scene, productAccurate = false): void {
    const ip = scene.imageProcessingConfiguration;
    ip.toneMappingEnabled = true;
    ip.toneMappingType = productAccurate
        ? ImageProcessingConfiguration.TONEMAPPING_KHR_PBR_NEUTRAL
        : ImageProcessingConfiguration.TONEMAPPING_ACES;
    ip.exposure = 1.0;
    ip.contrast = 1.05;
}
```

## 3. Volumetric fog, light shafts, and dust motes

Volumetric fog gives instant scale and depth—and when paired with a shadowed directional sun,
produces true crepuscular light shafts ("god rays") and lit floating dust motes.

Install volumetric fog **before** `registerScene` (or `registerSceneWithShadowSupport`), configure
its add-ons before registration, and dispose it on teardown with `disposeVolumetricFog`.

```ts engine=lite
import {
    addTaskAfter,
    createFogVolume,
    createVolumetricFogDustTask,
    disposeVolumetricFog,
    enableVolumetricFog,
    enableVolumetricFogEnvironmentAmbient,
    enableVolumetricFogFarField,
    enableVolumetricFogSunAttenuation,
    enableVolumetricFogVolumes,
    getFrameGraph,
    getFrameGraphTasks,
    type DirectionalLight,
    type EngineContext,
    type SceneContext,
    type VolumetricFog,
} from "@babylonjs/lite";

export function addAtmosphere(
    engine: EngineContext,
    scene: SceneContext,
    sun: DirectionalLight,
): { fog: VolumetricFog; dispose: () => void } {
    const fog = enableVolumetricFog(scene, engine, {
        density: 0.014,
        height: 0,
        heightFalloff: 0.22,
        albedo: [0.88, 0.92, 0.98],
        sun,
        sunRadianceScale: 1.6,
        shadowsEnabled: true,
        anisotropy: 0.62,
        maxDistance: 70,
    });

    enableVolumetricFogEnvironmentAmbient(fog, { intensity: 0.7 });
    enableVolumetricFogFarField(fog, { maxOpacity: 0.75 });
    enableVolumetricFogSunAttenuation(fog);

    // Optional localized mist bank resting over the floor.
    const groundMist = createFogVolume({
        name: "ground-mist",
        shape: "box",
        size: [18, 2.5, 18],
        density: 0.035,
        edgeFade: 0.35,
    });
    enableVolumetricFogVolumes(fog, [groundMist]);

    // Dust motes draw into the fog's linear target, so insert right after the "scene" task
    // (before the linear-color present task).
    const dust = createVolumetricFogDustTask(fog, {
        count: 6000,
        radius: 10,
        size: 0.008,
        intensity: 8,
    });
    const sceneTask = getFrameGraphTasks(getFrameGraph(scene)).find((t) => t.name === "scene");
    if (sceneTask) addTaskAfter(scene, dust, sceneTask);

    return { fog, dispose: () => disposeVolumetricFog(fog) };
}
```

Keep `density` modest (`0.005–0.025`) and `anisotropy` in `0.45–0.75` for sunlit air; high density
washes out contrast across the whole frame.

**Tone-mapping constraint with volumetric fog:** Lite's volumetric fog renders into a linear scene
color target whose shared final present pass supports only `StandardToneMapping` (or tone mapping
disabled). Combining `enableVolumetricFog` with `AcesToneMapping` or `NeutralToneMapping` throws
error `#169`.

## 4. Grounding and screen-space realism (SSAO, contact shadows, SSGI, SSR, SMAA)

Pick only the screen-space passes that earn their GPU budget on your target devices:

| Visual problem | Pass (Babylon Lite) | Cost |
|---|---|---|
| Crevices and object bases look ungrounded | `createSceneSsaoPipeline` + `attachSceneSsaoPipeline` | Low–Medium |
| Small details lack crisp shadow contact | `createScreenSpaceContactShadowsPostProcessTask` | Low |
| Indirect color bounce between walls/floors | `createScreenSpaceGlobalIlluminationPostProcessTask` | Medium–High |
| Glossy floors or wet streets need real reflections | `createScreenSpaceReflectionTask` + `createScreenSpaceReflectionCompositeTask` | Medium–High |
| Jagged edges on offscreen / post-processed output | `createSmaaPostProcessTask` | Low |

For quick crevice grounding in Lite, attach the scene SSAO pipeline right after setting up your
camera and scene:

```ts engine=lite
import {
    attachSceneSsaoPipeline,
    createSceneSsaoPipeline,
    disposeSceneSsaoPipeline,
    type Camera,
    type EngineContext,
    type SceneContext,
} from "@babylonjs/lite";

export function addSceneSsao(
    engine: EngineContext,
    scene: SceneContext,
    camera: Camera,
): () => void {
    const ssao = createSceneSsaoPipeline(
        { radius: 0.6, intensity: 0.9, base: 0.12, resolutionScale: 0.5 },
        engine,
        scene,
        camera,
    );
    attachSceneSsaoPipeline(ssao);
    return () => disposeSceneSsaoPipeline(ssao);
}
```

When you already render the scene into a frame-graph `RenderTarget` (see `lite-postprocess`), chain
contact shadows, SSGI, SSR (using `createDepthPyramid`, `createGeometryRendererTask`, and
`enableScreenSpaceReflectionReducedResolution` to halve cost), and SMAA before presentation.

**Babylon.js fallback for glossy reflections:** use `SSRRenderingPipeline` from
`@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssrRenderingPipeline`.

```ts engine=babylonjs
import { SSRRenderingPipeline } from "@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssrRenderingPipeline";
import type { Camera } from "@babylonjs/core/Cameras/camera";
import type { Scene } from "@babylonjs/core/scene";

export function addBabylonSsr(scene: Scene, camera: Camera): SSRRenderingPipeline {
    const ssr = new SSRRenderingPipeline("ssr", scene, [camera], false);
    ssr.strength = 0.85;
    ssr.reflectionSpecularFalloffExponent = 2;
    ssr.step = 2;
    ssr.thickness = 0.25;
    return ssr;
}
```

## 5. Website special-effect materials (refractive glass, dispersion, iridescence, hover glow)

Modern landing pages and product heroes frequently rely on tactile optical materials rather than
heavy particle emitters. Combine PBR optical extensions before `registerScene`:

- **Liquid glass / crystal with prismatic dispersion:** combine `setPbrTransmission` (refraction),
  `setPbrSubsurface` (volume thickness + subtle absorption tint), and `setPbrDispersion` (RGB
  prismatic edge splitting).
- **Holographic / pearl-coat metal:** layer `setPbrClearCoat` + `setPbrIridescence` over a dark
  low-roughness metallic base so grazing angles shift smoothly across cyan, violet, and gold.
- **Hover micro-interaction:** smoothly ramp `setPbrEmissive(mat, [r, g, b])` on hover/focus (and
  pair with `createGlowPostProcessTask` or `GlowLayer` for a soft halo).

```ts engine=lite
import {
    createPbrMaterial,
    setPbrClearCoat,
    setPbrDispersion,
    setPbrEmissive,
    setPbrIridescence,
    setPbrSubsurface,
    setPbrTransmission,
    type PbrMaterialProps,
} from "@babylonjs/lite";

export function createWebsiteHeroMaterials(): {
    crystalGlass: PbrMaterialProps;
    iridescentShell: PbrMaterialProps;
} {
    const crystalGlass = createPbrMaterial({
        baseColorFactor: [0.95, 0.98, 1.0, 1],
        metallicFactor: 0,
        roughnessFactor: 0.05,
    });
    setPbrTransmission(crystalGlass, {
        intensity: 0.94,
        indexOfRefraction: 1.52,
        useThicknessAsDepth: true,
    });
    setPbrSubsurface(crystalGlass, {
        thickness: { min: 0.2, max: 1.4 },
        tint: { color: [0.84, 0.94, 1.0], atDistance: 3.5 },
    });
    setPbrDispersion(crystalGlass, 1.8);

    const iridescentShell = createPbrMaterial({
        baseColorFactor: [0.12, 0.16, 0.28, 1],
        metallicFactor: 0.85,
        roughnessFactor: 0.16,
    });
    setPbrClearCoat(iridescentShell, { isEnabled: true, intensity: 1.0, roughness: 0.06 });
    setPbrIridescence(iridescentShell, {
        isEnabled: true,
        intensity: 0.9,
        indexOfRefraction: 1.35,
        minimumThickness: 140,
        maximumThickness: 480,
    });
    setPbrEmissive(iridescentShell, [0.06, 0.14, 0.28]);

    return { crystalGlass, iridescentShell };
}
```

## 6. Live video screens and HTML surfaces in 3D

In-world monitors, billboards, kiosks, and live UI panels bring a 3D scene to life.

### Zero-copy video textures (Babylon Lite)

WebGPU can sample an `HTMLVideoElement` directly with zero pixel copies via
`createExternalTexture` on a custom `createShaderMaterial`:

```ts engine=lite
import {
    createExternalTexture,
    createShaderMaterial,
    isExternalTextureReady,
    setShaderExternalTexture,
    wgsl,
    type ExternalTexture,
    type ShaderMaterial,
} from "@babylonjs/lite";

export function createVideoScreenMaterial(video: HTMLVideoElement): {
    material: ShaderMaterial;
    texture: ExternalTexture;
    sync: () => void;
} {
    const texture = createExternalTexture(video);
    const material = createShaderMaterial({
        name: "video-screen",
        vertexSource: wgsl`
struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
}
@vertex fn mainVertex(input: VertexInput) -> VertexOutput {
    var out: VertexOutput;
    out.position = shaderSystem.worldViewProjection * vec4f(input.position, 1.0);
    out.uv = input.uv;
    return out;
}`,
        fragmentSource: wgsl`
struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
}
@fragment fn mainFragment(input: VertexOutput) -> @location(0) vec4f {
    return textureSampleBaseClampToEdge(video, videoSampler, input.uv);
}`,
        attributes: ["position", "uv"],
        uniforms: ["worldViewProjection"],
        externalTextures: ["video"],
    });

    return {
        material,
        texture,
        sync: () => {
            if (isExternalTextureReady(texture)) {
                setShaderExternalTexture(material, "video", texture);
            }
        },
    };
}
```

For PBR screens that must receive scene lighting or bloom, copy video frames into a
`DynamicTexture2D` via `updateDynamicTexture(engine, dynTex, video)` when `video.readyState >= 2`,
or use `VideoTexture` (`@babylonjs/core/Materials/Textures/videoTexture`) in Babylon.js.

### Live DOM / HTML-in-Canvas textures (Babylon Lite)

For GPU-presented HTML UI, transitions, and shader effects on DOM elements, default to **Underglass**
(`web-3d-underglass-ui`). When you need to map a non-interactive HTML display directly onto a 3D
mesh inside a lit scene, feature-detect HTML-in-Canvas first and fall back to a
`CanvasRenderingContext2D` dynamic texture:

```ts engine=lite
import {
    createHtmlTexture,
    disposeHtmlTexture,
    isHtmlInCanvasSupported,
    whenHtmlTextureReady,
    type EngineContext,
    type HtmlTexture2D,
} from "@babylonjs/lite";

export async function createLiveHtmlSurface(
    engine: EngineContext,
    element: HTMLElement,
): Promise<{ texture: HtmlTexture2D; dispose: () => void } | null> {
    if (!isHtmlInCanvasSupported(engine)) return null;
    const texture = createHtmlTexture(engine, element, {
        width: 512,
        height: 256,
        autoUpdate: true,
    });
    await whenHtmlTextureReady(texture);
    return { texture, dispose: () => disposeHtmlTexture(texture) };
}
```

## Common mistakes

- Calling `loadProceduralSkyEnvironment` or `enableVolumetricFog` **after** `registerScene`. Both
  must be installed before registration so materials and frame-graph passes compile with them.
- Mutating `scene.imageProcessing` fields directly after `registerScene` and expecting them to take
  effect—call `await setSceneImageProcessing(scene, update)` after registration.
- Using `AcesToneMapping` or `NeutralToneMapping` alongside `enableVolumetricFog`—Lite's shared
  linear present pass supports only `StandardToneMapping` (or disabled tone mapping) and throws
  `#169` otherwise.
- Using `AcesToneMapping` on a brand-color product configurator and wondering why bright red turns
  slightly orange—switch to `NeutralToneMapping` (or `TONEMAPPING_KHR_PBR_NEUTRAL` in Babylon.js).
- Setting metallic surfaces to `metallicFactor: 1` without a `scene.environment`, making them render
  black.
- Sampling an external video texture with `textureSample` instead of
  `textureSampleBaseClampToEdge` in WGSL (WebGPU validation rejects `textureSample` on
  `texture_external`).

## Runnable example

[assets/main.ts](assets/main.ts) renders a sunlit sculptural showcase combining a procedural sky
environment, matched sun light with PCF shadows, `StandardToneMapping`, volumetric fog with
floating dust motes, and contrasting metallic/matte/ceramic PBR materials.

## Where to go next

- `web-3d-website-backgrounds`: transparent-canvas hero headers, invisible shadow catchers,
  fullscreen WGSL shader backdrops, and scroll-driven 3D sections.
- `lite-materials` / `babylonjs-materials-lighting`: PBR extensions (clearcoat, transmission,
  sheen, iridescence) and detailed shadow tuning.
- `lite-postprocess` / `babylonjs-postprocess`: custom frame-graph chains, bloom, selective glow,
  chromatic aberration, depth of field, and TAA.
- `web-3d-controls-and-cameras`: framing, orbit bounds, and hotspot camera moves for showcasing
  the polished scene.
