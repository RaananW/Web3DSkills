---
name: babylonjs-postprocess
description: Add post-processing and visual special effects to Babylon.js (@babylonjs/core) scenes with tree-shakable deep imports - DefaultRenderingPipeline (HDR bloom, tone mapping, FXAA/MSAA, chromatic aberration, grain, sharpen, depth of field), GlowLayer, HighlightLayer, SelectionOutlineLayer, and SSAO2RenderingPipeline. Use when adding bloom, emissive glow, hover/selection outlines, ambient occlusion, depth of field, or cinematic color grading to a Babylon.js WebGPU or WebGL2 scene, or when HighlightLayer renders nothing because stencil is missing.
license: Apache-2.0
metadata:
  engine: babylonjs
  babylonjs: ">=9.38.0 <10.0.0"
  last-verified: "2026-12-10"
---

# Post-processing and special effects in Babylon.js

Use Babylon.js only when Babylon Lite can't do the job (`choose-babylon-engine`), such as when
WebGL2 fallback is required or the project already uses Babylon.js. For WebGPU-only apps, use
`lite-postprocess` instead.

## 1. Choose the right effect system

| Visual goal | Class | Deep import |
|---|---|---|
| All-in-one HDR bloom, tone mapping, FXAA/MSAA, DoF, chromatic aberration, film grain, sharpen | `DefaultRenderingPipeline` | `@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline` |
| Soft halo around emissive materials/meshes | `GlowLayer` | `@babylonjs/core/Layers/glowLayer` |
| Colored stencil glow rim around hovered/picked meshes | `HighlightLayer` | `@babylonjs/core/Layers/highlightLayer` |
| Crisp depth-aware selection outline (no stencil required) | `SelectionOutlineLayer` | `@babylonjs/core/Layers/selectionOutlineLayer` |
| Screen-space crevice ambient occlusion | `SSAO2RenderingPipeline` | `@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssao2RenderingPipeline` |
| Glossy floor/surface reflections | `SSRRenderingPipeline` | `@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssrRenderingPipeline` |
| Custom fullscreen WGSL/GLSL shader pass | `PostProcess` | `@babylonjs/core/PostProcesses/postProcess` (see `babylonjs-shaders-and-compute`) |

Always import the non-`.pure` entry path (for example `.../defaultRenderingPipeline`, `.../glowLayer`)
so Babylon.js registers the required scene components and render-pipeline side effects.

## 2. `DefaultRenderingPipeline` (bloom, AA, DoF, chromatic aberration, grain)

`DefaultRenderingPipeline` combines the most common finishing passes into one HDR render pipeline.
Pass `hdr = true` so bright emissive surfaces (`> 1.0`) bloom cleanly without clipping first:

```ts engine=babylonjs
import { DefaultRenderingPipeline } from "@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline";
import { DepthOfFieldEffectBlurLevel } from "@babylonjs/core/PostProcesses/depthOfFieldEffect";
import { ImageProcessingConfiguration } from "@babylonjs/core/Materials/imageProcessingConfiguration";
import type { Camera } from "@babylonjs/core/Cameras/camera";
import type { Scene } from "@babylonjs/core/scene";

export function createFinishingPipeline(
    scene: Scene,
    camera: Camera,
): DefaultRenderingPipeline {
    const pipeline = new DefaultRenderingPipeline("finishing", true, scene, [camera]);

    // MSAA on the HDR buffer + FXAA cleanup on final output.
    pipeline.samples = 4;
    pipeline.fxaaEnabled = true;

    // Selective HDR bloom on bright highlights and emissives.
    pipeline.bloomEnabled = true;
    pipeline.bloomThreshold = 0.82;
    pipeline.bloomWeight = 0.35;
    pipeline.bloomKernel = 48;
    pipeline.bloomScale = 0.5;

    // Filmic tone mapping + gentle vignette.
    pipeline.imageProcessingEnabled = true;
    pipeline.imageProcessing.toneMappingEnabled = true;
    pipeline.imageProcessing.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
    pipeline.imageProcessing.exposure = 1.05;
    pipeline.imageProcessing.contrast = 1.08;
    pipeline.imageProcessing.vignetteEnabled = true;
    pipeline.imageProcessing.vignetteWeight = 1.6;

    // Subtle lens effects (keep low for website UI/product polish).
    pipeline.chromaticAberrationEnabled = true;
    pipeline.chromaticAberration.aberrationAmount = 8;
    pipeline.chromaticAberration.radialIntensity = 0.6;

    pipeline.grainEnabled = true;
    pipeline.grain.intensity = 6;
    pipeline.grain.animated = true;

    // Optional depth of field for hero product shots.
    pipeline.depthOfFieldEnabled = false;
    pipeline.depthOfFieldBlurLevel = DepthOfFieldEffectBlurLevel.Medium;
    pipeline.depthOfField.focalLength = 50;
    pipeline.depthOfField.fStop = 2.8;
    pipeline.depthOfField.focusDistance = 4500;

    return pipeline;
}
```

When toggling several properties at once during setup, pass `automaticBuild = false` as the 5th
constructor argument, configure all flags, and call `pipeline.prepare()` once to avoid rebuilding
passes multiple times. Dispose with `pipeline.dispose()` on teardown.

## 3. Selective emissive glow with `GlowLayer`

`GlowLayer` renders emissive geometry into a blurred offscreen layer and blends it additively over
the scene. By default every emissive mesh glows; use `setExcludedByDefault(true)` and
`addIncludedOnlyMesh(mesh)` to glow only specific hero accents (for example a hovered card or neon
trim):

```ts engine=babylonjs
import { GlowLayer } from "@babylonjs/core/Layers/glowLayer";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import type { Scene } from "@babylonjs/core/scene";

export function addSelectiveGlow(scene: Scene, glowingMeshes: readonly Mesh[]): GlowLayer {
    const glow = new GlowLayer("hero-glow", scene, {
        mainTextureFixedSize: 512,
        blurKernelSize: 48,
    });
    glow.intensity = 0.75;
    glow.setExcludedByDefault(true);
    for (const mesh of glowingMeshes) {
        glow.addIncludedOnlyMesh(mesh);
    }
    return glow;
}
```

Do not stack both `pipeline.glowLayerEnabled = true` and a separate `new GlowLayer(...)` on the
same scene unless you deliberately want two independent glow passes.

## 4. Hover highlights and selection outlines

Choose between two effect layers depending on whether you want a soft colored halo or a crisp
CAD/UI outline:

- **`HighlightLayer` (soft glowing rim):** **Requires a stencil buffer on the engine.** Pass
  `{ stencil: true }` to `new Engine(canvas, true, { stencil: true })` or
  `new WebGPUEngine(canvas, { stencil: true })`, otherwise the highlight renders nothing.
- **`SelectionOutlineLayer` (crisp uniform-width outline):** Works without a stencil buffer and
  supports depth-aware occlusion (`useDepthOcclusion = true`). Pass meshes or mesh groups to
  `addSelection(...)` and reset with `clearSelection()`.

```ts engine=babylonjs
import { HighlightLayer } from "@babylonjs/core/Layers/highlightLayer";
import { SelectionOutlineLayer } from "@babylonjs/core/Layers/selectionOutlineLayer";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import type { Scene } from "@babylonjs/core/scene";

export function createHoverEffects(scene: Scene): {
    setHoveredRim: (mesh: Mesh | null) => void;
    setSelectedOutline: (mesh: Mesh | null) => void;
    dispose: () => void;
} {
    // Requires Engine / WebGPUEngine created with { stencil: true }.
    const highlight = new HighlightLayer("hover-rim", scene);
    highlight.blurHorizontalSize = 0.8;
    highlight.blurVerticalSize = 0.8;

    const outline = new SelectionOutlineLayer("selection-outline", scene);
    outline.outlineColor = new Color3(0.22, 0.72, 1.0);
    outline.outlineThickness = 2.0;

    let currentHover: Mesh | null = null;

    return {
        setHoveredRim(mesh) {
            if (currentHover) highlight.removeMesh(currentHover);
            currentHover = mesh;
            if (mesh) highlight.addMesh(mesh, new Color3(0.3, 0.85, 1.0));
        },
        setSelectedOutline(mesh) {
            outline.clearSelection();
            if (mesh) outline.addSelection(mesh);
        },
        dispose() {
            highlight.dispose();
            outline.dispose();
        },
    };
}
```

## 5. Crevice ambient occlusion with `SSAO2RenderingPipeline`

`SSAO2RenderingPipeline` darkens contact creases and architectural corners on both WebGPU and
WebGL2. Run the AO pass at half resolution (`ssaoRatio: 0.5`) with full-resolution bilateral blur
(`blurRatio: 1.0`) for a good quality/cost balance:

```ts engine=babylonjs
import { SSAO2RenderingPipeline } from "@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssao2RenderingPipeline";
import type { Camera } from "@babylonjs/core/Cameras/camera";
import type { Scene } from "@babylonjs/core/scene";

export function addSsao2(scene: Scene, camera: Camera): SSAO2RenderingPipeline | null {
    if (!SSAO2RenderingPipeline.IsSupported) return null;

    const ssao = new SSAO2RenderingPipeline(
        "ssao2",
        scene,
        { ssaoRatio: 0.5, blurRatio: 1.0 },
        [camera],
    );
    ssao.radius = 1.6;
    ssao.totalStrength = 1.1;
    ssao.samples = 16;
    ssao.maxZ = 100;
    ssao.expensiveBlur = true;
    return ssao;
}
```

Dispose with `ssao.dispose(true)` when tearing down the scene so the underlying geometry/pre-pass
buffers are released.

## 6. Common mistakes

- Using `HighlightLayer` without `{ stencil: true }` in `Engine` / `WebGPUEngine` options—it fails
  silently and renders no rim.
- Importing `*.pure` paths for `DefaultRenderingPipeline`, `GlowLayer`, `HighlightLayer`, or
  `SSAO2RenderingPipeline` without registering their side effects, causing missing scene components.
- Enabling `DefaultRenderingPipeline` with `hdr = false` and expecting bright emissive surfaces to
  bloom selectively—without HDR (`true`), colors clamp to `1.0` before the bloom threshold runs.
- Setting `bloomThreshold` too low (e.g. `0.2`) on a bright white website scene so every lit
  surface washes out into fog. Keep `bloomThreshold >= 0.75` for clean selective highlights.
- Calling `SelectionOutlineLayer.addMesh` (which does not exist)—use `addSelection(mesh)` and
  `clearSelection()`.
- Using opaque full-screen post-processes like heavy vignette or SSAO over a transparent website
  canvas without checking alpha preservation (`clearColor.a = 0`).

## Where to go next

- `babylonjs-materials-lighting`: PBR emissive strength, tone mapping, IBL, and shadows.
- `babylonjs-shaders-and-compute`: custom WGSL/GLSL `PostProcess` passes and `MaterialPluginBase`.
- `web-3d-visual-polish`: look-dev order, glass/iridescence recipes, and SSR.
- `web-3d-website-backgrounds`: transparent canvases, shadow catchers, and website hero headers.
