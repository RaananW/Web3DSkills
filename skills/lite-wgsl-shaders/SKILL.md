---
name: lite-wgsl-shaders
description: Author custom WGSL materials and low-level render shaders in Babylon Lite with createShaderMaterial, typed uniforms, textures, storage buffers, built-in material plugins, Node Material snippet or JSON graphs, and createRenderShader/createRenderDrawTask for custom bind groups or GPU-driven indirect draws. Use when writing a custom vertex/fragment shader, animating shader parameters, extending PBR or Standard shading without replacing it, loading a Babylon Node Material, or drawing directly from compute storage buffers with custom render pipelines in a WebGPU-only Lite scene.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-10"
---

# WGSL shaders in Babylon Lite

Use WGSL only. Import every API from `@babylonjs/lite`; do not deep-import shader helpers.

Choose the smallest extension point:

| Need | Use |
|---|---|
| Replace the complete surface shader on a scene mesh | `createShaderMaterial` |
| Add a small effect to built-in PBR or Standard lighting | `MaterialPlugin` + `enableMaterialPlugins` |
| Load a graph exported by the Babylon Node Material Editor | `parseNodeMaterialFromSnippet` |
| Full custom WGSL render pipeline, custom bind groups, or GPU indirect draws | `createRenderShader` + `createRenderDrawTask` |
| Draw a fullscreen shader without scene geometry | `createEffectWrapper`; see `lite-postprocess` |
| Run compute work | `createComputeShader`; see `lite-compute` |

## Create a shader material

`createShaderMaterial` validates the declared attributes, uniforms, samplers, storage buffers, and
defines. It requires a `position` attribute. Babylon Lite prepends the declared interfaces to the
WGSL:

- `VertexInput` contains exactly the attributes listed in `attributes`.
- `shaderSystem` contains declared system uniforms such as `worldViewProjection`.
- `shaderUniforms` contains declared custom uniforms.
- A sampler named `albedo` becomes `albedo: texture_2d<f32>` and
  `albedoSampler: sampler`.

Vertex and fragment entry points are `mainVertex` and `mainFragment`.

```ts
import { createShaderMaterial, setShaderFloat, wgsl } from "@babylonjs/lite";

const material = createShaderMaterial({
    name: "pulse",
    vertexSource: wgsl`
struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) normal: vec3f,
}
@vertex fn mainVertex(input: VertexInput) -> VertexOutput {
    var out: VertexOutput;
    out.position = shaderSystem.worldViewProjection * vec4f(input.position, 1.0);
    out.normal = input.normal;
    return out;
}`,
    fragmentSource: wgsl`
struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) normal: vec3f,
}
@fragment fn mainFragment(input: VertexOutput) -> @location(0) vec4f {
    let pulse = 0.5 + 0.5 * sin(shaderUniforms.time);
    let color = mix(vec3f(0.05, 0.2, 0.8), vec3f(1.0, 0.2, 0.05), pulse);
    return vec4f(color * (0.4 + 0.6 * abs(normalize(input.normal).y)), 1.0);
}`,
    attributes: ["position", "normal"],
    uniforms: ["worldViewProjection", { name: "time", type: "f32" }],
});

setShaderFloat(material, "time", 1.5);
```

Assign the material to a mesh, add the mesh before `registerScene`, and update animated values with
`setShaderUniform`, `setShaderFloat`, `setShaderVector3`, or `setShaderMatrix`. See the complete
procedural example in [assets/main.ts](assets/main.ts).

Supported custom uniform types are `f32`, `u32`, `i32`, `vec2<f32>`, `vec3<f32>`, `vec4<f32>`, and
`mat4x4<f32>`. The setter validates the element count. Do not mutate the `Float32Array` returned by
`getShaderUniform`; use a setter so the GPU upload is invalidated.

Declare textures in `samplers`, then bind them with `setShaderTexture`. Declare read-only storage
buffers in `storageBuffers`, then bind them with `setShaderStorageBuffer`. Use
`setShaderAttributeFormats` before scene registration when an attribute has a non-canonical GPU
format, such as a `float32x4` position whose `.w` carries extra data.

## Extend PBR or Standard materials

Use a material plugin when the built-in lighting model should remain intact. Attach the plugin,
enable the bridge on the scene, then register:

```ts
import {
    enableMaterialPlugins,
    type MaterialPlugin,
    type PbrMaterialProps,
    type SceneContext,
} from "@babylonjs/lite";

const coolTint: MaterialPlugin = {
    name: "cool-tint",
    getCustomCode(stage) {
        if (stage !== "fragment") return null;
        return {
            CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `
color.r = color.r * 0.75;
color.g = color.g * 0.9;
color.b = min(color.b * 1.2, 1.0);`,
        };
    },
};

export function addCoolTint(scene: SceneContext, material: PbrMaterialProps): void {
    material.plugins = [coolTint];
    enableMaterialPlugins(scene);
}
```

Call `enableMaterialPlugins(scene)` after adding plugin materials and before `registerScene`.
Plugins may also declare UBO fields, varyings, and samplers through `getUniforms`, `getVaryings`,
and `getSamplers`. If shader-affecting plugin state changes after registration, call
`reconcileMaterialPlugins(scene, material)`.

## Load a Node Material graph

`parseNodeMaterialFromSnippet` accepts either a snippet-server ID or inline editor JSON. Supplying
`json` bypasses the network. Texture overrides are keyed by the graph's texture block name.

```ts
import {
    parseNodeMaterialFromSnippet,
    type EngineContext,
    type NodeMaterial,
} from "@babylonjs/lite";

export async function loadNodeGraph(engine: EngineContext, json: object): Promise<NodeMaterial> {
    return parseNodeMaterialFromSnippet(engine, "", { json });
}
```

Use `createNodeMaterialBlockLoader` when the graph's block set is known and bundle size matters.
Node Material parsing is asynchronous because block emitters and optional features may be loaded
lazily.

## Low-level render shaders and indirect draws

When you need a vertexless procedural pass, custom bind groups shared directly with compute
shaders, or GPU-driven indirect drawing, use `createRenderShader` instead of `createShaderMaterial`.
Unlike `createShaderMaterial`, `createRenderShader` does not inject `VertexInput`, `shaderSystem`,
or `shaderUniforms`—you write the full WGSL declarations and declare bindings with the same helpers
used by `lite-compute` (`computeUniformBufferBinding`, `computeStorageBufferBinding`,
`computeTextureBinding`, `computeSamplerBinding`).

```ts
import {
    addRenderDraw,
    computeStorageBufferBinding,
    createRenderBindingSet,
    createRenderDraw,
    createRenderDrawTask,
    createRenderShader,
    disposeRenderBindingSet,
    disposeRenderShader,
    setRenderDrawIndirect,
    wgsl,
    type EngineContext,
    type RenderDrawTask,
    type RenderTarget,
    type StorageBuffer,
} from "@babylonjs/lite";

export function createIndirectPointPass(
    engine: EngineContext,
    target: RenderTarget,
    pointsBuffer: StorageBuffer,
    indirectArgsBuffer: StorageBuffer
): { task: RenderDrawTask; dispose: () => void } {
    const shader = createRenderShader(engine, {
        name: "indirect-points",
        renderSource: wgsl`
@group(0) @binding(0) var<storage, read> points: array<vec4f>;

@vertex fn vsMain(@builtin(vertex_index) idx: u32) -> @builtin(position) vec4f {
    return vec4f(points[idx].xyz, 1.0);
}

@fragment fn fsMain() -> @location(0) vec4f {
    return vec4f(0.2, 0.85, 1.0, 1.0);
}`,
        vertexEntryPoint: "vsMain",
        fragmentEntryPoint: "fsMain",
        primitive: { topology: "point-list" },
        bindings: [
            computeStorageBufferBinding("points", {
                group: 0,
                binding: 0,
                access: "read",
            }),
        ],
    });

    const bindings = createRenderBindingSet(shader, { points: pointsBuffer });
    const draw = createRenderDraw(shader, bindings, { vertexCount: 1 });
    // Switch draw to GPU-written DrawIndirectParameters (vertexCount, instanceCount, firstVertex, firstInstance)
    setRenderDrawIndirect(draw, indirectArgsBuffer);

    const task = createRenderDrawTask(engine, { name: "indirect-points-pass", target, clear: false });
    addRenderDraw(task, draw);

    return {
        task,
        dispose() {
            disposeRenderBindingSet(bindings);
            disposeRenderShader(shader);
        },
    };
}
```

Key runtime helpers for render draws (zero pipeline rebuilds per frame):

- `prepareRenderShader(shader, target)` pre-compiles the pipeline for a target format ahead of the
  first frame.
- `setRenderDrawCount(draw, vertexCount, instanceCount?)` updates draw counts dynamically without
  recreating the draw.
- `setRenderDrawDynamicOffset(draw, bindingName, byteOffset)` updates dynamic uniform/storage offsets.
- `setRenderDrawIndirect(draw, buffer, byteOffset?)` drives `drawIndirect` / `drawIndexedIndirect`
  from a storage buffer created with `{ writable: true, indirect: true }`.
- `setRenderDrawTaskTarget(task, target)` retargets a render task (for example, on resize).
- `removeRenderDraw(task, draw)` removes a draw from a task; dispose binding sets and shaders with
  `disposeRenderBindingSet` and `disposeRenderShader`.

Common integration details when combining `createRenderDrawTask` with a scene and compute compaction:

- **Depth-testing against scene meshes:** passing `{ target: sceneColor, clear: false }` to
  `createRenderDrawTask` preserves both color and depth already written by an earlier `RenderTask`
  on the same target. Set `depth: { depthWriteEnabled: false, depthCompare: "greater-equal" }`
  (Lite uses reverse-Z) on `createRenderShader` for additive or transparent draws that depth-test
  against scene geometry.
- **Camera matrices and inertia sync:** pack `getViewProjectionMatrix(camera, aspect)` and
  `getCameraPosition(camera)` (plus `getViewMatrix(camera)` for camera-facing billboards) into a
  `UniformBuffer` updated via `updateUniformBuffer` inside `onBeforeRender`. Register that
  `onBeforeRender` callback **after** `attachControl(camera, canvas)` so camera inertia updates
  before you read the matrices.
- **Resetting atomic indirect counts each frame:** add a 1-thread reset compute dispatch
  (`workgroups: [1, 1, 1]`) to the same `ComputeTask` before the culling/compaction dispatch so
  `indirect.instanceCount` resets to `0u` atomically on the GPU before survivors append to it.

## Render state

Set render state in `createShaderMaterial`:

- `needAlphaBlending: true` enables blending and defaults `depthWrite` to `false`.
- `blendMode: "additive"` is suitable for light and glow effects.
- `backFaceCulling` defaults to `true`.
- `depthCompare` defaults to reverse-Z `"greater-equal"`.
- `topology` supports point, line, and triangle lists; strip topologies are rejected.

## Don't

- Don't write GLSL or use Babylon.js `ShaderMaterial`, `Effect.ShadersStore`, or the `BABYLON`
  global.
- Don't declare a WGSL binding yourself for a ShaderMaterial uniform or sampler; declare it in the
  options and use the injected `shaderSystem`, `shaderUniforms`, and sampler names.
- Don't omit `position` from `attributes`.
- Don't mutate a uniform's returned backing array directly.
- Don't attach plugins after registration without reconciling the material.
- Don't fetch Node Material JSON when it is already available locally; pass it through `json`.
