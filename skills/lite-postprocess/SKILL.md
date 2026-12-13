---
name: lite-postprocess
description: Build Babylon Lite fullscreen effects and frame-graph post-processing with bloom, selective emissive glow, chromatic aberration, depth of field, TAA, SMAA, SSAO, custom passes, EffectWrapper, and EffectRenderer. Use when rendering a scene through an offscreen target, chaining image effects, adding antialiasing, ambient occlusion, neon/emissive glow, or lens aberration, or drawing a procedural fullscreen WGSL effect or website header backdrop without scene geometry.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.44.0 <1.45.0"
  last-verified: "2026-12-10"
---

# Post-processing in Babylon Lite

Choose between two paths:

| Need | Path |
|---|---|
| Process scene color or chain several passes | Frame-graph post-process tasks |
| Draw one fullscreen effect directly to a canvas | `createEffectWrapper` + `createEffectRenderer` |
| Draw an effect into an offscreen target | `createEffectRenderTask` |

Post-process tasks consume and produce `RenderTarget` objects. They do not accept a canvas texture,
a Babylon.js `PostProcess`, or raw WebGPU views.

## Render the scene to an offscreen target

Create the scene with `{ defaultRenderTask: false }`, render it into a single-sample target, then add
post-process tasks after the source render task:

```ts
import {
    addTask,
    addTaskAtStart,
    createBloomPostProcessTask,
    createRenderTarget,
    createRenderTask,
    type EngineContext,
    type SceneContext,
} from "@babylonjs/lite";

export function addBloom(engine: EngineContext, scene: SceneContext) {
    const sceneColor = createRenderTarget({
        lbl: "scene-color",
        format: engine.format,
        dFormat: "depth24plus-stencil8",
        samples: 1,
        size: engine,
    });
    const render = createRenderTask(
        {
            name: "scene-render",
            rt: sceneColor,
            clrColor: scene.clearColor,
            clr: true,
        },
        engine,
        scene,
    );
    const bloom = createBloomPostProcessTask(
        {
            name: "bloom",
            sourceTexture: sceneColor,
            targetTexture: engine.scRT,
            threshold: 0.8,
            weight: 0.35,
            kernel: 48,
        },
        engine,
        scene,
    );
    addTaskAtStart(scene, render);
    addTask(scene, bloom);
    return bloom;
}
```

Add and configure tasks before `registerScene`. Frame-graph order is execution order, so every input
producer must precede its consumer. A source sampled by a post-process must be single-sample; render
an MSAA source with a matching single-sample resolve target when antialiasing is required.

Bloom chains highlight extraction, horizontal and vertical blur, and merge. Its defaults are
`threshold: 0.2`, `exposure: 1`, `kernel: 64`, `weight: 0.25`, and `bloomScale: 0.5`. After changing
live parameters, call `bloom.updateUniforms()`.

For HDR additive scenes (bright emissive cores, glowing sparks, or HDR shaders) where values exceed
`1.0`, render into an `format: "rgba16float"` offscreen target, run bloom into a second
`rgba16float` target, and finish with a fullscreen tonemap + sRGB/gamma `createEffectRenderTask` to
`engine.scRT` so highlights bloom smoothly without hard-clipping before the blur pass.

## Choose a built-in task

- `createBloomPostProcessTask`: add blurred highlights back over scene color.
- `createDepthOfFieldPostProcessTask`: combine scene color with depth and a camera; choose
  `DepthOfFieldBlurLevel`.
- `createTaaPostProcessTask({ sourceRenderTask, ... }, engine, scene)`: `sourceRenderTask` is the
  `RenderTask` that draws the scene into `sourceTexture`; TAA jitters that task's camera projection
  and maintains history. Optional fields: `factor` (default `0.05`), `samples` (8 Halton samples) and
  `disableOnCameraMove` (default `true`).
- `createSmaaPostProcessTask`: run morphological antialiasing near the end of the chain.
- `createGlowPostProcessTask`: render selected meshes' emissive contribution, blur it, and add it to
  a borrowed color destination.
- `createChromaticAberrationPostProcessTask`: add radial or directional RGB lens fringing
  (`aberrationAmount`, `radialIntensity`, `direction`, `centerPosition`).
- Bloom and glow pick up bright and emissive surfaces. Set a PBR material's emissive color with
  `setPbrEmissive(material, [r, g, b])`; `createPbrMaterial` has no `emissiveFactor` option.
- `createSceneSsaoPipeline` + `attachSceneSsaoPipeline`: use the high-level scene-output ambient
  occlusion path.
- `createSsaoTask`: use the lower-level AO-only output when composing a custom graph. It consumes
  single-sample depth, optionally normals and velocity, and enables temporal reconstruction by
  default.

Depth of field, SSAO, contact shadows, and screen-space global illumination need the corresponding
depth or geometry inputs. Create those producers first and schedule them before the effect.

### Selective glow and chromatic aberration

Chain `createGlowPostProcessTask` directly onto the offscreen scene render target (glow composites
additively onto its borrowed `targetTexture`), then finish with
`createChromaticAberrationPostProcessTask` to present to `engine.scRT`:

```ts
import {
    addTask,
    addTaskAtStart,
    createChromaticAberrationPostProcessTask,
    createGlowPostProcessTask,
    createRenderTarget,
    createRenderTask,
    type EngineContext,
    type Mesh,
    type SceneContext,
} from "@babylonjs/lite";

export function addGlowAndChromaticAberration(
    engine: EngineContext,
    scene: SceneContext,
    glowMeshes: readonly Mesh[],
) {
    const sceneColor = createRenderTarget({
        lbl: "scene-color",
        format: engine.format,
        dFormat: "depth24plus-stencil8",
        samples: 1,
        size: engine,
    });
    const render = createRenderTask(
        { name: "scene-render", rt: sceneColor, clrColor: scene.clearColor, clr: true },
        engine,
        scene,
    );
    const glow = createGlowPostProcessTask(
        {
            name: "selective-glow",
            targetTexture: sceneColor,
            meshes: glowMeshes,
            intensity: 0.85,
            blurKernelSize: 48,
        },
        engine,
        scene,
    );
    const ca = createChromaticAberrationPostProcessTask(
        {
            name: "lens-ca",
            sourceTexture: sceneColor,
            targetTexture: engine.scRT,
            aberrationAmount: 10,
            radialIntensity: 0.65,
        },
        engine,
        scene,
    );
    addTaskAtStart(scene, render);
    addTask(scene, glow);
    addTask(scene, ca);
    return { glow, ca };
}
```

## Write a custom post-process

`createCustomPostProcessTask` injects the source bindings and fullscreen entry points. Supply only
`fn applyPostProcess(color: vec4f, uv: vec2f) -> vec4f`.

The built-in layout reserves group 0 binding 0 for `sourceSampler` and binding 1 for
`sourceTextureSampler`. Extra textures start at binding 2. A custom uniform follows them at binding
`2 + extraTextures.length`.

```ts
import {
    createCustomPostProcessTask,
    type EngineContext,
    type RenderTarget,
    type SceneContext,
} from "@babylonjs/lite";

export function createVignette(
    engine: EngineContext,
    scene: SceneContext,
    sourceTexture: RenderTarget,
) {
    let strength = 0.7;
    const task = createCustomPostProcessTask(
        {
            name: "vignette",
            sourceTexture,
            targetTexture: engine.scRT,
            uniformWGSL: `
struct VignetteParams { strength: f32, p0: f32, p1: f32, p2: f32 }
@group(0) @binding(2) var<uniform> vignette: VignetteParams;`,
            uniformByteLength: 16,
            writeUniforms(data) {
                data[0] = strength;
            },
            fragmentWGSL: `
fn applyPostProcess(color: vec4f, uv: vec2f) -> vec4f {
    let p = uv * 2.0 - vec2f(1.0);
    let mask = 1.0 - vignette.strength * smoothstep(0.3, 1.35, dot(p, p));
    return vec4f(color.rgb * mask, color.a);
}`,
        },
        engine,
        scene,
    );
    return {
        task,
        setStrength(value: number) {
            strength = value;
            task.updateUniforms();
        },
    };
}
```

The task owns an internally-created output when `targetTexture` is omitted. It preserves borrowed
input targets and a caller-supplied output when disposed.

## Draw directly to the canvas

For a procedural background or a standalone fullscreen shader, create an `EffectWrapper`, create an
`EffectRenderer`, register it, then start the engine. No `SceneContext` is needed. Babylon Lite
injects `EffectVertexOutput` and the default fullscreen vertex entry point; your fragment entry point
must be `effectFragment`.

Declare uniform, texture, and sampler slots in `bindings`. Update them with `setEffectUniforms` and
`setEffectTexture`. A sampler binding's `textureBinding` identifies the texture whose sampler it
uses. The complete animated example is in [assets/main.ts](assets/main.ts).

Use `unregisterEffectRenderer` to pause without freeing resources. Use `disposeEffectRenderer` and
`disposeEffectWrapper` for teardown.

## Don't

- Don't use Babylon.js `PostProcess`, `DefaultRenderingPipeline`, or `Effect.ShadersStore`.
- Don't sample an unresolved multisample render target.
- Don't leave the default scene render task enabled when creating a replacement scene-color task.
- Don't schedule a consumer before the task that writes its source texture.
- Don't write `@fragment fn postProcessFragment` for a custom task; implement `applyPostProcess`.
- Don't use `EffectRenderer` when later scene passes must sample the result; use an offscreen
  `createEffectRenderTask` or a post-process task.
