# @babylonjs/lite API: compute

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addComputeDispatch(task: ComputeTask, dispatch: ComputeDispatch): void` — Append a dispatch to a task without transferring ownership.
- `armComputeOneShot(oneShot: ComputeOneShot): Promise<void>` — Arm another one-shot execution and resolve after its submitted GPU work completes.
- `computeSamplerBinding(name: string, options: ComputeSamplerBindingOptions): ComputeBindingDecl` — Declare a sampler binding and opt into sampler support.
- `computeStorageBufferBinding(name: string, options: ComputeStorageBufferBindingOptions): ComputeBindingDecl` — Declare a storage-buffer binding and opt the shader into storage-buffer support.
- `computeStorageTextureBinding(name: string, options: ComputeStorageTextureBindingOptions): ComputeBindingDecl` — Declare a write-only 2D storage texture and opt into storage-texture support.
- `computeStorageTextureViewBinding(name: string, options: ComputeStorageTextureViewBindingOptions): ComputeBindingDecl` — Declare a storage texture with explicit dimension and access.
- `computeTextureBinding(name: string, options: ComputeTextureBindingOptions): ComputeBindingDecl` — Declare a sampled 2D texture binding and opt into texture support.
- `computeTextureViewBinding(name: string, options: ComputeTextureViewBindingOptions): ComputeBindingDecl` — Declare a sampled texture view other than the compact default 2D path.
- `computeUniformBufferBinding(name: string, options: ComputeUniformBufferBindingOptions): ComputeBindingDecl` — Declare a uniform-buffer binding and opt the shader into uniform-buffer support.
- `createComputeBindingSet(shader: ComputeShader, resources: ComputeBindingResources): ComputeBindingSet` — Create an immutable, prevalidated resource combination for a compute shader.
- `createComputeDispatch(shader: ComputeShader, bindings: ComputeBindingSet, options: ComputeDispatchOptions): ComputeDispatch` — Create a reusable direct dispatch record.
- `createComputeImmediateShader(engine: EngineContext, options: ComputeImmediateShaderOptions): ComputeShader` — Create a compute program whose explicit pipeline layout includes an immediate-data range.
- `createComputeIndirectDispatch(shader: ComputeShader, bindings: ComputeBindingSet, options: ComputeIndirectDispatchOptions): ComputeDispatch` — Create an opt-in indirect dispatch.
- `createComputeOneShot(task: ComputeTask): ComputeOneShot` — Configure a compute task to execute once on the current device.
- `createComputePipelineVariant(shader: ComputeShader, constants: ComputePipelineConstants): ComputePipelineVariant` — Create a reusable override-constant pipeline variant.
- `createComputeSampler(engine: EngineContext, descriptor?: GPUSamplerDescriptor): ComputeSampler` — Create a compute sampler without entering the shared render sampler cache.
- `createComputeShader(engine: EngineContext, options: ComputeShaderOptions): ComputeShader` — Create an immutable compute program descriptor.
- `createComputeStorageTextureMipmapsTask(name: string, resources: readonly ComputeStorageTexture[]): Task` — Create a task that regenerates mip chains for sampled 2D compute storage textures.
- `createComputeTask(engine: EngineContext, name?: string): ComputeTask` — Create an empty compute scheduling task.
- `createComputeTextureResource(engine: EngineContext, texture: Texture2D, options?: ComputeTextureResourceOptions): Promise<ComputeTextureResource>` — Adapt and validate an existing 2D texture against the shader's GPU device.
- `createComputeTextureViewResource(engine: EngineContext, texture: Texture2D, options: ComputeTextureViewResourceOptions): Promise<ComputeTextureResource>` — Validate and adapt a 1D, array, cube, cube-array, 3D, or explicit 2D view.
- `createComputeTimestampQuery(engine: EngineContext, capacity?: number): ComputeTimestampQuery | null` — Create storage for GPU timestamps written by timestamp tasks, or null when the engine's device lacks the WebGPU `timestamp-query` feature.
- `createComputeTimestampTask(query: ComputeTimestampQuery, name?: string, resolve?: boolean): ComputeTask` — Create a task that writes one GPU timestamp into `query` at its position in the task order, as an empty compute pass, in a frame graph or a direct compute submission.
- `createComputeUniformArena(task: ComputeTask, slotByteLength: number, slotCount: number, options?: UniformBufferOptions): ComputeUniformArena` — Create a task-owned uniform arena.
- `createComputeUniformF16Writer(arena: ComputeUniformArena, slot: number, layout: ComputeUniformLayout): ComputeUniformWriter` — Create a typed arena writer whose layout may contain f16 scalar, vector, or matrix fields.
- `createComputeUniformLayout(fields: readonly ComputeUniformField[]): ComputeUniformLayout` — Precompute offsets and setter metadata for a WGSL uniform struct.
- `createComputeUniformWriter(arena: ComputeUniformArena, slot: number, layout: ComputeUniformLayout): ComputeUniformWriter` — Create an allocation-free typed writer for one arena slot.
- `createComputeVariantDispatch(variant: ComputePipelineVariant, bindings: ComputeBindingSet, options: ComputeVariantDispatchOptions): ComputeDispatch` — Create a direct dispatch that opts into one pipeline variant.
- `createEngineWithFeatures(canvas: RenderCanvas, options: EngineFeatureOptions): Promise<EngineContext>` — Create an engine after validating and requesting explicit adapter-supported WebGPU features.
- `createStorageBufferClearTask(engine: EngineContext, clears?: readonly StorageBufferClear[], name?: string): ComputeTask` — Create a task that zeroes storage-buffer ranges at its position in the task order.
- `disposeComputeBindingSet(bindings: ComputeBindingSet): void` — Dispose device-relative bind groups.
- `disposeComputeOneShot(oneShot: ComputeOneShot): void` — Detach one-shot scheduling without disposing the task.
- `disposeComputeShader(shader: ComputeShader): void` — Dispose program caches.
- `disposeComputeTimestampQuery(query: ComputeTimestampQuery): void` — Release the query's GPU resources; its timestamp tasks then write nothing.
- `disposeUniformBuffer(buffer: UniformBuffer): void` — Destroy a uniform allocation.
- `getComputeUniformSlotOffset(arena: ComputeUniformArena, slot: number): number` — Return the dynamic offset for one arena slot.
- `invalidateComputeTextureResource(resource: ComputeTextureResource): void` — Notify cached compute bindings after replacing a texture's GPU view on the same device.
- `isComputeF16Supported(engine: EngineContext): boolean` — Query adapter capability before engine creation, or enabled support on an existing engine.
  - `isComputeF16Supported(): Promise<boolean>`
- `isComputeImmediatesSupported(): boolean` — Whether this browser exposes WGSL's `immediate_address_space`.
- `prepareComputePipelineVariant(variant: ComputePipelineVariant): Promise<void>` — Prepare an override-constant pipeline variant.
- `prepareComputeShader(shader: ComputeShader): Promise<void>` — Compile the default pipeline outside the frame loop.
- `prepareComputeTask(task: ComputeTask): Promise<void>` — Prepare every pipeline variant and binding set used by a task.
- `readComputeTimestamps(query: ComputeTimestampQuery): Promise<ComputeTimestamps | null>` — The most recent resolved set whose encoder has been submitted, then forget it.
- `removeComputeDispatch(task: ComputeTask, dispatch: ComputeDispatch): void` — Remove a dispatch from a task.
- `setComputeDispatchDynamicOffset(dispatch: ComputeDispatch, bindingName: string, byteOffset: number): void` — Mutate one retained dynamic-offset slot, allocating offset arrays only on first use.
- `setComputeDispatchImmediates(dispatch: ComputeDispatch, data: ComputeImmediateData): void` — Retain the complete immediate-data image used by this dispatch.
- `setComputeDispatchSize(dispatch: ComputeDispatch, size: ComputeDirectDispatch): void` — Replace direct workgroup dimensions.
- `setComputeIndirectDispatch(dispatch: ComputeDispatch, buffer: StorageBuffer, byteOffset?: number): void` — Replace the GPU argument source of an indirect dispatch.
- `setComputeUniform(writer: ComputeUniformWriter, name: string, value: number | ArrayLike<number>): void` — Generic validated convenience setter.
- `setComputeUniformF16(writer: ComputeUniformWriter, name: string, value: number): void` — Set one declared `f16` scalar.
- `setComputeUniformF32(writer: ComputeUniformWriter, name: string, value: number): void` — Set one declared `f32` scalar.
- `setComputeUniformI32(writer: ComputeUniformWriter, name: string, value: number): void` — Set one declared `i32` scalar.
- `setComputeUniformMatrix(writer: ComputeUniformWriter, name: string, value: ArrayLike<number>): void` — Set one declared column-major matrix from an exactly sized array-like value.
- `setComputeUniformU32(writer: ComputeUniformWriter, name: string, value: number): void` — Set one declared `u32` scalar.
- `setComputeUniformVector(writer: ComputeUniformWriter, name: string, value: ArrayLike<number>): void` — Set one declared vector from an exactly sized array-like value.
- `setStorageBufferClearTaskRanges(task: ComputeTask, clears: readonly StorageBufferClear[]): void` — Replace the ranges a storage-buffer clear task zeroes; an empty list makes it record nothing.
- `submitComputeTasks(tasks: readonly ComputeTask[]): void` — Submit recorded compute tasks immediately, without rendering a frame or acquiring a swapchain texture.
- `submitComputeTasksWithMappedReadback(tasks: readonly ComputeTask[], buffer: StorageBuffer, byteOffset?: number, byteLength?: number): Promise<MappedComputeReadback>` — Like `submitComputeTasksWithReadback`, but resolves to the mapped staging range itself instead of a copy, so large results are decoded in place.
- `submitComputeTasksWithReadback(tasks: readonly ComputeTask[], buffer: StorageBuffer, byteOffset?: number, byteLength?: number): Promise<ArrayBuffer>` — Submit recorded compute tasks and read back an aligned range of a writable storage buffer in the same command buffer: the result of `submitComputeTasks` followed by `readStorageBuffer`, without a second submission.
- `updateComputeUniformSlot(arena: ComputeUniformArena, slot: number, data: ArrayBufferView, byteOffset?: number): void` — Update CPU staging bytes for one slot.
- `updateUniformBuffer(engine: EngineContext, buffer: UniformBuffer, data: ArrayBufferView, byteOffset?: number): void` — Replace an aligned byte range without changing binding identity.

## Interfaces

- `interface ComputeBindingDecl` — Opaque resource-binding declaration created by a resource-specific helper.
- `interface ComputeBindingSet` — Immutable reusable resources for one compute program.
- `interface ComputeDirectDispatch` — Direct workgroup dimensions.
- `interface ComputeDispatch` — One reusable invocation of a compute shader with one immutable binding set.
- `interface ComputeDispatchOptions` — Options for a direct reusable dispatch.
- `interface ComputeImmediateShaderOptions extends ComputeShaderOptions` — Compute-shader options with a fully initialized WebGPU immediate-data range.
- `interface ComputeIndirectDispatchOptions` — Options for an indirect dispatch whose workgroup dimensions live on the GPU.
- `interface ComputeOneShot` — One-shot scheduling state for a compute task on its current device.
- `interface ComputePipelineVariant` — Prepared override-constant variant of a compute shader.
- `interface ComputeSampler` — Opaque compute sampler with known device ownership and binding type.
- `interface ComputeSamplerBindingOptions` — Options for a compute sampler declaration.
- `interface ComputeShader` — Immutable compute program and its device-relative pipeline variants.
- `interface ComputeShaderOptions` — Options for `createComputeShader`.
- `interface ComputeStorageBufferBindingOptions` — Options for a compute storage-buffer declaration.
- `interface ComputeStorageTextureBindingOptions` — Options for a compute storage-texture declaration.
- `interface ComputeStorageTextureViewBindingOptions` — Advanced storage-texture declaration options.
- `interface ComputeTask extends Task` — A frame-graph task that records an ordered dispatch list into one compute pass.
- `interface ComputeTextureBindingOptions` — Options for a sampled 2D texture declaration.
- `interface ComputeTextureResource` — Validated sampled 2D texture resource for compute bindings.
- `interface ComputeTextureResourceOptions` — Options for adapting a Texture2D to compute binding validation.
- `interface ComputeTextureViewBindingOptions extends ComputeTextureBindingOptions` — Sampled-texture declaration with an explicit WebGPU view dimension.
- `interface ComputeTextureViewResourceOptions` — Options for adapting a non-default sampled texture view to compute.
- `interface ComputeTimestampQuery` — GPU timestamp storage shared by timestamp tasks.
- `interface ComputeTimestamps` — Timestamps written into one command encoder and resolved there, in execution order.
- `interface ComputeUniformArena` — Task-owned dynamic-uniform storage with one aligned slice per dispatch slot.
- `interface ComputeUniformBufferBindingOptions` — Options for a compute uniform-buffer declaration.
- `interface ComputeUniformField` — One named field in a typed compute-uniform layout.
- `interface ComputeUniformLayout` — Precomputed WGSL uniform-address-space layout.
- `interface ComputeUniformWriter` — Allocation-free writer targeting one slot of a task-owned uniform arena.
- `interface ComputeVariantDispatchOptions` — Options for a direct dispatch using a pipeline variant.
- `interface EngineFeatureOptions extends EngineOptions` — Engine options that explicitly require additional WebGPU device features.
- `interface MappedComputeReadback` — A readback range that stays mapped, without a copy, until it is released.
- `interface StorageBufferClear` — A writable storage-buffer range zeroed by a storage-buffer clear task.
- `interface UniformBuffer` — A GPU uniform allocation exposed without leaking its WebGPU handle.
- `interface UniformBufferOptions` — Options for `createUniformBuffer`.

## Types

- `type ComputeBindingResources = Readonly<Record<string, unknown>>` — Named resources consumed by resource-specific binding helpers.
- `type ComputeImmediateData = ArrayBuffer | ArrayBufferView<ArrayBuffer>` — Complete byte image for a WebGPU immediate-data range.
- `type ComputePipelineConstants = Readonly<Record<string, number>>` — Pipeline override values for one compute variant.

