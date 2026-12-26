# @babylonjs/lite API: resource

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `acquireTexture(texture: Texture2D): void` — Increment ref count on a Texture2D.
- `clearSamplerCache(engine: EngineContext): void` — Clear sampler cache for one device.
- `clearStorageBuffer(engine: EngineContext, buffer: StorageBuffer, byteOffset?: number, byteLength?: number): void` — Clear an aligned storage-buffer range on the GPU.
- `cloneComputeStorageTexture2D(resource: ComputeStorageTexture2D, transform: Partial<Pick<Texture2D, "uScale" | "vScale" | "uOffset" | "vOffset" | "uAng">>): Texture2D` — Clone the sampled facade while sharing the underlying storage texture.
- `createComputeStorageTexture(engine: EngineContext, options: ComputeStorageTextureOptions): Promise<ComputeStorageTexture>` — Create and validate an arbitrary-dimensional storage texture.
- `createComputeStorageTexture2D(engine: EngineContext, options: ComputeStorageTexture2DOptions): ComputeStorageTexture2D` — Create an empty compute-writable texture with a stable sampled Texture2D facade.
- `createStorageBuffer(engine: EngineContext, source: ArrayBufferView | number, labelOrOptions?: string | StorageBufferOptions): StorageBuffer` — Create a shader storage buffer.
- `createUniformBuffer(engine: EngineContext, source: ArrayBufferView | number, options?: UniformBufferOptions): UniformBuffer` — Create a CPU-authored uniform allocation with stable wrapper identity.
- `disposeComputeStorageTexture(resource: ComputeStorageTexture): void` — Dispose an advanced storage texture.
- `disposeComputeStorageTexture2D(resource: ComputeStorageTexture2D): void` — Destroy a storage texture.
- `disposeStorageBuffer(buffer: StorageBuffer): void` — Destroy a storage buffer.
- `getOrCreateSampler(engine: EngineContext, descriptor?: GPUSamplerDescriptor): GPUSampler` — Get or create a deduplicated sampler.
- `readStorageBuffer(buffer: StorageBuffer): Promise<ArrayBuffer>` — Read an aligned range of a GPU-writable storage allocation through one lazily reused staging buffer.
  - `readStorageBuffer(buffer: StorageBuffer, byteOffset: number, byteLength?: number): Promise<ArrayBuffer>`
- `readStorageBufferAfterFrame(buffer: StorageBuffer, byteOffset?: number, byteLength?: number, noDelay?: boolean): Promise<ArrayBuffer>` — Read storage data after the active frame submits, or immediately when outside a frame.
- `releaseTexture(texture: Texture2D): boolean` — Decrement ref count on a Texture2D.
- `updateStorageBuffer(engine: EngineContext, buffer: StorageBuffer, data: ArrayBufferView, byteOffset?: number): void` — Replace a byte range without changing the storage buffer's binding identity.
- `updateStorageBufferRange(engine: EngineContext, buffer: StorageBuffer, data: ArrayBufferView, byteOffset?: number): void` — Write a storage-buffer range using Babylon.js/WebGPU alignment and zero-padding semantics.

## Interfaces

- `interface ComputeStorageTexture` — Storage texture with stable identity until explicit or engine disposal.
- `interface ComputeStorageTexture2D extends ComputeStorageTexture` — Compact write-only, sampled 2D storage texture.
- `interface ComputeStorageTexture2DOptions` — Options for `createComputeStorageTexture2D`.
- `interface ComputeStorageTextureOptions` — Advanced storage texture dimensions, format, access, and sampling options.
- `interface StorageBuffer` — A GPU storage allocation exposed without leaking its WebGPU handle.
- `interface StorageBufferOptions` — Options for `createStorageBuffer`.

