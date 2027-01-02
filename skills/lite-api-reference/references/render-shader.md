# @babylonjs/lite API: render-shader

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addRenderDraw(task: RenderDrawTask, draw: RenderDraw): void` — Append a draw to the task's ordered list, without transferring ownership.
- `createRenderBindingSet(shader: RenderShader, resources: ComputeBindingResources): RenderBindingSet` — Create an immutable, prevalidated resource combination for a render program.
- `createRenderDraw(shader: RenderShader, bindings: RenderBindingSet, options: RenderDrawOptions): RenderDraw` — Create a reusable draw record.
- `createRenderDrawTask(engine: EngineContext, config: RenderDrawTaskConfig): RenderDrawTask` — Create a task that draws reusable `RenderDraw`s into a render target, in the frame's command encoder.
- `createRenderShader(engine: EngineContext, options: RenderShaderOptions): RenderShader` — Create an immutable render program.
- `disposeRenderBindingSet(bindings: RenderBindingSet): void` — Dispose device-relative bind groups.
- `disposeRenderShader(shader: RenderShader): void` — Dispose program caches.
- `prepareRenderShader(shader: RenderShader, target: RenderTarget): Promise<void>` — Compile the pipeline for `target` outside the frame loop, so the first frame that draws into it does not stall.
- `removeRenderDraw(task: RenderDrawTask, draw: RenderDraw): void` — Remove a draw from the task.
- `setRenderDrawCount(draw: RenderDraw, vertexCount: number, instanceCount?: number): void` — Replace the vertex (or index) and instance counts.
- `setRenderDrawDynamicOffset(draw: RenderDraw, bindingName: string, byteOffset: number): void` — Mutate one retained dynamic-offset slot, allocating the offset arrays only on first use.
- `setRenderDrawIndirect(draw: RenderDraw, buffer: StorageBuffer, byteOffset?: number): void` — Take the draw's counts from GPU memory: `buffer` (created with `indirect: true`) holds WebGPU's `drawIndirect` arguments at `byteOffset` (`drawIndexedIndirect` arguments for an indexed draw), so a compute pass can decid…
- `setRenderDrawTaskTarget(task: RenderDrawTask, target: RenderTarget): void` — Point the task at another borrowed target, for example the next tile layer.

## Interfaces

- `interface RenderBindingSet` — Immutable reusable resources for one render program.
- `interface RenderDraw` — One reusable draw of a render program with one immutable binding set.
- `interface RenderDrawOptions` — Options for `createRenderDraw`.
- `interface RenderDrawTask extends Task` — A frame-graph task that records an ordered list of draws into one render pass on one target.
- `interface RenderDrawTaskConfig` — Configuration for `createRenderDrawTask`.
- `interface RenderShader` — Immutable render program: WGSL, binding layout and fixed-function state, compiled per render-target format.
- `interface RenderShaderOptions` — Options for `createRenderShader`.

