# @babylonjs/lite API: engine

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `captureEngineGpuErrors<T>(engine: EngineContext, callback: () => T): Promise<EngineGpuErrorCapture<T>>` — Run a synchronous callback inside validation, out-of-memory and internal error scopes on the engine's current device and report what its GPU commands raised.
- `captureScreenshot(surface: SurfaceContext): Promise<Screenshot>` — Capture the current canvas backbuffer of a `SurfaceContext` — the final presented frame (post-processing and all) with NO HTML/DOM overlay, since those are never drawn into the canvas.
- `createDevice(options?: DeviceOptions): Promise<DeviceContext>` — Acquire a GPU device without a canvas or engine, e.g. while the rest of the app downloads.
- `createEngine(canvas: RenderCanvas, options: EngineDeviceOptions): Promise<EngineContext>` — Create an engine that takes ownership of a device from `createDevice`.
  - `createEngine(canvas: RenderCanvas, options?: EngineOptions): Promise<EngineContext>`
- `createMipMappedRenderTarget(descriptor: RenderTargetDescriptor): RenderTarget` — Create an owned, single-sample color render target with a full mip chain.
- `createNullEngine(_options?: NullEngineOptions): EngineContext` — Create a **null engine** — a device-less, surface-less `EngineContext` that runs the simulation half of Babylon Lite (physics stepping, animation evaluation, `onBeforeRender` callbacks, transform updates) **without any …
- `createRenderTarget(descriptor: RenderTargetDescriptor): RenderTarget` — Create a render target descriptor (GPU textures allocated by `buildRenderTarget`).
- `createSurface(engine: EngineContext, canvas: RenderCanvas, options?: SurfaceOptions): SurfaceContext` — Create an auxiliary rendering surface bound to an existing engine.
- `disposeDevice(device: DeviceContext): void` — Destroy an unclaimed device, including one passed to a failed `createEngine` call.
- `disposeEngine(engine: EngineContext): void` — Release all engine-owned GPU resources (device + every attached surface's swapchain context).
- `disposeRenderTarget(rt: RenderTarget | null | undefined): void` — Free owned attachments, including sampled eager targets with an explicit owner hook.
- `disposeSurface(surface: SurfaceContext): void` — Remove and unconfigure an auxiliary surface from its engine.
- `enableDeviceLostSceneRecovery(engine: EngineContext, options?: DeviceLostRecoveryCallbacks): DeviceLostRecoveryHandle` — Enable best-effort WebGPU device-lost recovery for every registered SceneContext.
- `enableDeviceLostSpriteRecovery(engine: EngineContext, options?: DeviceLostRecoveryCallbacks): DeviceLostRecoveryHandle` — Enable best-effort WebGPU device-lost recovery for every registered SpriteRenderer.
- `enableDeviceLostTextRecovery(engine: EngineContext, options?: DeviceLostRecoveryCallbacks): DeviceLostRecoveryHandle` — Enable best-effort WebGPU device-lost recovery for every registered TextRenderer.
- `enableSurfaceResizeObserver(surface: SurfaceContext): () => void` — Cache a DOM surface's CSS dimensions with `ResizeObserver`, avoiding layout reads from the per-frame `resizeSurface` call.
- `forceWebGpuDeviceLossForTesting(engine: EngineContext): void`
- `getEngineAdapterInfo(engine: EngineContext): GPUAdapterInfo` — Identity of the adapter behind the engine's current device (vendor, architecture, fallback status), for diagnostics and capability reports.
- `getEngineLimits(engine: EngineContext): GPUSupportedLimits` — The limits of the engine's current device, for sizing buffers, arrays and dispatches.
- `getRenderingContextKind(context: RenderingContext_2): string` — Return a stable string identifying the concrete family of `context`.
- `getRenderingContexts(surface: SurfaceContext): readonly RenderingContext_2[]` — Return the rendering contexts currently registered on `surface`, in render order.
- `getRenderTaskGpuTimings(engine: EngineContext): RenderTaskGpuTimings` — Return the latest task GPU timing snapshot without stalling the GPU or CPU.
- `hasEngineFeature(engine: EngineContext, feature: GPUFeatureName): boolean` — Whether the engine's current device enabled an optional WebGPU feature (see `createEngineWithFeatures`).
- `isGpuTimingSupported(engine: EngineContext): boolean` — Whether GPU frame-time measurement is available on this engine's device — i.e. the adapter offered the WebGPU `timestamp-query` feature (requested opportunistically by `createEngine`).
- `isRenderTaskGpuTimingSupported(engine: EngineContext): boolean` — Whether per-render-task GPU timing can run on this engine's WebGPU device.
- `measureRenderTaskOverdrawCost(engine: EngineContext, task: RenderTask, options?: { repeats?: number; }): Promise<OverdrawCostMeasure>` — Measure the GPU cost of `task`'s overdraw.
- `moveRenderingContext(surface: SurfaceContext, context: RenderingContext_2, index: number): boolean` — Move a registered rendering context to `index` in `surface`'s render order.
- `onEngineDeviceLost(engine: EngineContext, callback: EngineDeviceLostCallback): () => void` — Subscribe to the loss of the engine's device, whether or not device-lost recovery is enabled; with recovery, the callback runs once per lost device, before the replacement is requested.
- `onEngineGpuError(engine: EngineContext, callback: EngineGpuErrorCallback): () => void` — Subscribe to GPU errors that no error scope caught on the engine's device, and on any device that device-lost recovery installs later.
- `renderFrame(engine: EngineContext, delta: number, surfaces?: readonly [SurfaceContext, ...SurfaceContext[]]): void` — Render one frame through one shared command encoder and queue submission.
- `resizeEngine(engine: EngineContext): void` — Resize every surface attached to this engine (including the engine's own primary surface).
- `resizeSurface(surface: SurfaceContext): void` — Resize this surface's swapchain backing store to match the canvas client size.
- `runHeadlessSteps(engine: EngineContext, scene: SceneContext, steps: number, deltaMs?: number): void` — Convenience driver: advance a headless scene by a fixed number of steps at a fixed timestep.
- `setEngineSize(engine: EngineContext, widthPx: number, heightPx: number): void` — Set the engine's primary-surface swapchain backing-store size directly, in device pixels.
- `setGpuTimingEnabled(engine: EngineContext, enabled: boolean): void` — Enable or disable per-frame GPU timing.
- `setRenderTaskGpuTimingEnabled(engine: EngineContext, enabled: boolean): Promise<RenderTaskGpuTimings>` — Enable or disable per-frame-graph-task GPU timing.
- `setSurfaceSize(surface: SurfaceContext, widthPx: number, heightPx: number): void` — Set this surface's swapchain backing-store size directly, in device pixels.
- `startEngine(engine: EngineContext): Promise<void>` — Start the render loop.
- `stepScene(engine: EngineContext, scene: SceneContext, deltaMs: number): void` — Advance one fixed simulation step of a headless scene created against a `createNullEngine` engine.
- `stopEngine(engine: EngineContext): void` — Stop the render loop.
- `waitForGpuIdle(engine: EngineContext): Promise<void>` — Resolve when every GPU command submitted before this call has completed.
- `waitForGpuResourceRetirements(engine: EngineContext): Promise<void>` — Wait for submitted GPU work and all outstanding resource-retirement callbacks.

## Constants

- `const VERSION: string` — Babylon Lite version string.

## Interfaces

- `interface DeviceContext` — WebGPU device acquired ahead of an engine.
- `interface DeviceLostRecoveryCallbacks` — Callback surface shared by public rendering-context device-recovery enablers.
- `interface DeviceLostRecoveryHandle` — Idempotent handle returned by a public rendering-context recovery enabler.
- `interface DeviceOptions` — Canvas-independent GPU acquisition settings, fixed for the device's lifetime.
- `interface EngineDeviceOptions extends Omit<EngineOptions, "requiredLimits" | "device">` — Engine/surface settings for a device from createDevice; acquisition settings belong to createDevice.
- `interface EngineGpuErrorCapture<T>` — Errors raised by the GPU commands that `captureEngineGpuErrors` issued, plus the callback's result.
- `interface EngineOptions extends SurfaceOptions` — Options for `createEngine`.
- `interface NullEngineOptions` — Options for `createNullEngine`.
- `interface OverdrawCostMeasure` — Result of one overdraw-cost measurement.
- `interface RenderTarget` — Allocated GPU state for a render target.
- `interface RenderTargetDescriptor` — Describes a render target — what attachments to create, not the GPU objects themselves.
- `interface RenderTaskGpuTimings` — Latest per-task GPU timing snapshot for an engine.
- `interface Screenshot` — A captured frame, read back from the canvas swapchain.
- `interface SurfaceContext` — Per-canvas rendering surface — owns the GPU canvas context, swapchain format, MSAA configuration, and the list of `RenderingContext`s (scenes, effect renderers, frame-graph contexts, sprite/text renderers) that present …
- `interface SurfaceOptions` — Options for `createSurface`, and for the per-surface portion of `createEngine`.

## Types

- `type EngineDeviceLostCallback = (info: GPUDeviceLostInfo) => void` — Receives the loss of the engine's device.
- `type EngineGpuErrorCallback = (error: GPUError) => void` — Receives a WebGPU validation, out-of-memory or internal error that no error scope caught.
- `type RenderCanvas = HTMLCanvasElement | OffscreenCanvas` — A surface Babylon Lite can render into.

