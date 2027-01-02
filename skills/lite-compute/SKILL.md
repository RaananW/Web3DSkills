---
name: lite-compute
description: Run WebGPU compute through Babylon Lite with compute shaders, explicit binding declarations, storage buffers and textures, frame-graph dispatches, one-shot execution, readback, indirect dispatch, and GPU-produced mesh vertices. Use when transforming data on the GPU, generating geometry, writing textures, reading results to the CPU, or connecting compute output directly to rendering.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Compute in Babylon Lite

Keep WebGPU ownership inside Babylon Lite. Do not request an adapter, device, command encoder, or raw
GPU buffer.

The compute model has four reusable pieces:

1. `createComputeShader` stores complete WGSL and an explicit binding layout.
2. `createComputeBindingSet` validates named resources against that layout.
3. `createComputeDispatch` stores workgroup counts.
4. `createComputeTask` records ordered dispatches into the frame graph.

The complete procedural example in [assets/main.ts](assets/main.ts) writes triangle vertices in a
compute pass, renders directly from the same storage allocation, and reads the result back after the
one-shot pass completes.

## Declare matching WGSL and bindings

Every helper declaration must match the WGSL's name, group, binding, access, and resource type:

```ts
import {
    computeStorageBufferBinding,
    createComputeBindingSet,
    createComputeDispatch,
    createComputeShader,
    createStorageBuffer,
    type EngineContext,
} from "@babylonjs/lite";

export function createScaleDispatch(engine: EngineContext, count: number) {
    const values = createStorageBuffer(engine, count * 4, { writable: true, label: "values" });
    const shader = createComputeShader(engine, {
        name: "scale-values",
        computeSource: `
@group(0) @binding(0) var<storage, read_write> values: array<f32>;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
    if (id.x < ${count}u) {
        values[id.x] = values[id.x] * 2.0;
    }
}`,
        bindings: [
            computeStorageBufferBinding("values", {
                group: 0,
                binding: 0,
                access: "read-write",
            }),
        ],
    });
    const bindings = createComputeBindingSet(shader, { values });
    const dispatch = createComputeDispatch(shader, bindings, {
        size: { x: Math.ceil(count / 64) },
    });
    return { values, shader, bindings, dispatch };
}
```

`entryPoint` defaults to `"main"`. Direct dispatch dimensions default missing `y` and `z` to `1`;
zero is a valid no-op. Use `prepareComputeShader` or `prepareComputeTask` before the first frame when
pipeline compilation must not hitch.

Use the resource-specific declaration helper for each binding:

- `computeStorageBufferBinding`
- `computeUniformBufferBinding`
- `computeTextureBinding` or `computeTextureViewBinding`
- `computeStorageTextureBinding` or `computeStorageTextureViewBinding`
- `computeSamplerBinding`

`createComputeBindingSet` requires every declared resource exactly once and rejects unknown names.
Binding sets do not own their resources.

## Schedule the task

Create a task, add dispatches in execution order, and insert it before the render task that consumes
its output:

```ts
import {
    addComputeDispatch,
    addTaskAtStart,
    createComputeOneShot,
    createComputeTask,
    type ComputeDispatch,
    type EngineContext,
    type SceneContext,
} from "@babylonjs/lite";

export function scheduleOnce(
    engine: EngineContext,
    scene: SceneContext,
    dispatch: ComputeDispatch,
) {
    const task = createComputeTask(engine, "generate-once");
    addComputeDispatch(task, dispatch);
    const oneShot = createComputeOneShot(task);
    addTaskAtStart(scene, task);
    return oneShot.completion;
}
```

`createComputeOneShot` arms the task immediately, disables it after its submitted GPU work
completes, and exposes `completion`. Call `armComputeOneShot` to run it again. For continuous work,
omit the one-shot and leave `task.executionEnabled` true.

Use `addTaskBefore` when a particular producer task must be named explicitly. `addTaskAtStart`
places the compute task before ordinary user render tasks while preserving required built-in system
tasks.

## Storage buffers and readback

`createStorageBuffer` rounds capacity to four-byte alignment:

- Pass typed data for CPU-initialized, read-only storage.
- Pass a byte count with `{ writable: true }` for a compute target.
- Add `vertex: true`, `index: true`, or `indirect: true` only when the allocation will serve that
  additional GPU role.

Update an aligned range with `updateStorageBuffer`. Read a writable buffer with
`readStorageBuffer` only after the producing frame has submitted; an active frame encoder is
rejected. `readStorageBufferAfterFrame` is the scheduling-safe alternative when the caller may be
inside a frame callback. Dispose caller-owned allocations with `disposeStorageBuffer`.

Writable, vertex, index, and indirect storage buffers keep no CPU recovery copy. Recreate them and
rerun their producer after device loss.

## Feed compute output directly to a mesh

Create the output with `{ writable: true, vertex: true }`, then pass it to
`createMeshFromStorageBuffer`. The mesh borrows the storage allocation. Supply:

- `vertexCount` and four-byte-aligned `arrayStride`
- typed-array indices, or a shared `{ index: true }` storage buffer
- analytic `boundMin` and `boundMax` so culling works before CPU geometry exists
- `attributeOffsets` for interleaved streams

If the shader consumes a non-canonical format, call `setShaderAttributeFormats` before
`registerScene`. A common layout is `array<vec4f>` with `arrayStride: 16` and
`position: "float32x4"`, using `.xyz` for position and `.w` for computed metadata.

## Storage textures and indirect work

Use `createComputeStorageTexture2D` for a sampled 2D output with a stable `Texture2D` facade. Use
`createComputeStorageTexture` for explicit dimensions, formats, access modes, arrays, or 3D
textures. The binding declaration must use the same format, access, and view dimension.

Use `createComputeIndirectDispatch` with a storage buffer created using `indirect: true` when the
GPU produces the next dispatch's workgroup counts. The byte offset must address WebGPU's three
`u32` dispatch arguments. `setRenderDrawIndirect` (with `createRenderShader` and
`createRenderDrawTask`, covered in `lite-wgsl-shaders`) provides the equivalent compute-to-render
path for raw render-shader draws.

## Don't

- Don't call `navigator.gpu.requestAdapter`, `device.createBuffer`, or create your own command
  encoder.
- Don't use `automaticLayout` when explicit helpers can describe the bindings; it disables dynamic
  offsets and gives up Lite's declaration validation.
- Don't mismatch WGSL access (`read`/`read_write`) with the binding helper.
- Don't read a storage buffer while a frame encoder is active.
- Don't forget `vertex: true`, `index: true`, or `indirect: true` for secondary GPU uses.
- Don't dispose a buffer while a binding set, mesh, or indirect dispatch still uses it.
