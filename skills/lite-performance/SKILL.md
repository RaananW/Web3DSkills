---
name: lite-performance
description: Optimize and profile Babylon Lite scenes with thin instances, fixed-capacity instance pools, GPU frustum culling and LOD partners, automatic opaque render bundles, draw-call counts, GPU frame timing, per-task timings, overdraw probes, pixel-ratio controls and tree-shakable imports. Use when rendering many copies, reducing draw calls, diagnosing frame cost, avoiding bundle invalidation, tuning culling, or shrinking a Lite production bundle.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Performance

Measure first. Reduce draw calls with thin instances, keep opaque render bundles reusable, and use
GPU timing only while profiling. [assets/main.ts](assets/main.ts) renders a procedural thin-instance
grid, enables GPU culling and displays draw-call and GPU-frame timing.

## Render many copies with thin instances

Build one mesh and material, then store one 4×4 world matrix per instance.

```ts
import { composeMat4, setThinInstances, type Mesh } from "@babylonjs/lite";

export function fillInstanceGrid(mesh: Mesh): void {
    const count = 1000;
    const matrices = new Float32Array(count * 16);
    for (let i = 0; i < count; i++) {
        const x = (i % 40) - 20;
        const z = Math.floor(i / 40) - 12;
        matrices.set(composeMat4(x, 0, z, 0, 0, 0, 1, 1, 1, 1), i * 16);
    }
    setThinInstances(mesh, matrices, count);
}
```

Thin instances share the prototype mesh's geometry and material. Lite has no `InstancedMesh`.

Choose updates by workload:

- `setThinInstanceMatrix(mesh, index, matrix)` updates one matrix and marks only that span dirty.
- `setThinInstanceColor` updates one color after initializing colors with
  `setThinInstanceColors`.
- `flushThinInstances(mesh)` marks all active matrices dirty after direct writes to the retained
  matrix array.
- `addThinInstance` and `removeThinInstance` are convenient for infrequent structural changes;
  removal swap-fills from the last instance.

## Keep a fixed-capacity pool

Preallocate once with `setThinInstances(mesh, matrices, capacity)`. For a changing active count:

1. Call `enableThinInstanceDynamicDrawCount(mesh)` before registration so warm-up creates stable
   indirect draw arguments.
2. Keep using the same matrix array.
3. Use `setThinInstanceCount(mesh, activeCount)` when the exposed matrix range changed.
4. Use `setThinInstanceDrawCount(mesh, activeCount)` only after the initial full GPU sync when no
   matrix or color data changed.

`setThinInstanceCount` retains capacity and avoids replacing the GPU buffer. Repeated
`setThinInstances` calls can replace the buffer and invalidate cached render/shadow bundles.

## Enable GPU culling when the pool is large

Call `enableThinInstanceGpuCulling(mesh)` after creating instances and before `registerScene`.
The feature is opt-in and its compute implementation is dynamically loaded only when used. Each
render task owns compacted visible matrices and indirect draw arguments, so cameras do not overwrite
one another.

The culler uses a sphere derived from prototype bounds. If vertex shader displacement can exceed the
authored bounds, call `setThinInstanceCullBoundsPad(mesh, maximumWorldDisplacement)` instead of
disabling culling.

For distance LOD:

1. Give both the full and low-detail meshes compatible thin-instance arrays.
2. Enable culling on the full mesh.
3. Call `setThinInstanceLodPartner(fullMesh, lodMesh, { distance, band? })` before registration.

The culler places visible near instances in the full mesh bucket and visible far instances in the
LOD bucket. `band` adds deterministic threshold dithering.

## Preserve render bundles

Lite records opaque mesh bindings into `GPURenderBundle`s automatically and replays them in the main
render pass. There is no public “enable render bundles” switch. Transparent bindings are sorted and
drawn directly instead.

Prefer public mutation functions that manage invalidation:

- `setMeshVisible` avoids an invalidation when visibility did not actually change.
- `setThinInstanceCount` promotes count changes to stable indirect arguments.
- `rebuildMaterial` handles material binding/pipeline changes.
- `invalidateRenderBundles(engine)` forces every cached render and shadow bundle to re-record on the
  next frame; reserve it for custom state changes not covered by a public setter.

Do not call `invalidateRenderBundles` every frame.

## Read frame stats

After each frame:

- `engine.drawCallCount` is the number of GPU draw calls in the latest `renderFrame`, summed across
  the selected surfaces.
- `engine.gpuFrameTimeMs` is the latest asynchronously read GPU interval after timing is enabled.

```ts
import { isGpuTimingSupported, setGpuTimingEnabled, type EngineContext } from "@babylonjs/lite";

export function enableProfiler(engine: EngineContext): void {
    if (isGpuTimingSupported(engine)) {
        setGpuTimingEnabled(engine, true);
    }
    console.log(engine.drawCallCount, engine.gpuFrameTimeMs);
}
```

GPU timing requires WebGPU `timestamp-query`; otherwise enabling is a no-op and
`gpuFrameTimeMs` remains zero. Readback runs a frame or two behind and does not stall rendering. The
reported interval includes all frame commands plus the profiler's marker dispatches, not CPU time.
Disable it with `setGpuTimingEnabled(engine, false)` after profiling.

For frame-graph detail:

- Check `isRenderTaskGpuTimingSupported`.
- Await `setRenderTaskGpuTimingEnabled(engine, true)`.
- Read `getRenderTaskGpuTimings(engine)` on later frames.
- Treat task intervals as potentially overlapping; use `totalDurationMs`, not the sum of task
  durations.
- `measureRenderTaskOverdrawCost(engine, task, { repeats? })` diagnoses one task after it has rendered
  at least once.

Both detailed timing and the overdraw probe load their implementations lazily.

## Control resolution cost

- Pass `maxDevicePixelRatio` to `createEngine`, or change `surface.maxDevicePixelRatio`, to cap
  high-DPI fill cost.
- Use `enableSurfaceResizeObserver(surface)` to avoid the per-frame layout read used by automatic
  resize.
- Choose `msaaSamples: 1` when 4× MSAA cost is not justified.

## Keep bundles small

- Import only used names from the single `@babylonjs/lite` entry point; never deep-import.
- Keep optional features opt-in. GPU culling, GPU timers, task profiling, overdraw diagnostics,
  decoder features and many material extensions are loaded or registered only when their public
  function is called.
- Avoid statically importing `decodeError` or `enableErrorDecoding` in a lean production entry.
  Dynamically import `decodeError` in the error path.
- Measure the production build, not the development module graph. If the bundler supports splitting,
  compare split and non-split output because Lite's optional dynamic features become separate chunks.

## Don't

- Don't create hundreds of duplicate meshes when they can share geometry and material through thin
  instances.
- Don't use `InstancedMesh`, `thinInstanceSetBuffer` or Babylon.js mesh methods.
- Don't enable GPU culling before `setThinInstances` or after registration.
- Don't replace the thin-instance matrix array every frame.
- Don't use `setThinInstanceDrawCount` before the pool has completed its initial GPU synchronization.
- Don't toggle raw `mesh.visible` when `setMeshVisible` should manage bundle invalidation.
- Don't sum per-task GPU durations and call the result frame time.
- Don't add a render-bundle toggle; opaque bundling is automatic.

