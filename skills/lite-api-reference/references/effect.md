# @babylonjs/lite API: effect

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `createEffectRenderer(surface: SurfaceContext, effect: EffectWrapper, options?: EffectRendererOptions): EffectRenderer` — Create an `EffectRenderer` that draws `effect` as a fullscreen pass to the swapchain each frame.
- `createEffectRenderTask(config: EffectRenderTaskConfig, engine: EngineContext, scene?: SceneContext): EffectRenderTask` — Create a frame-graph task that draws an effect as a fullscreen pass into `config.target`.
- `createEffectWrapper(engine: EngineContext, options: EffectWrapperOptions): EffectWrapper` — Create an `EffectWrapper` for the given engine, allocating uniform buffers and texture slots from `options.bindings`.
- `createUniformEffectRenderTask(config: UniformEffectRenderTaskConfig, engine: EngineContext, scene?: SceneContext): UniformEffectRenderTask` — Create a frame-graph task that draws a uniform-only effect as a fullscreen pass into `config.target`.
- `createUniformEffectWrapper(engine: EngineContext, options: UniformEffectWrapperOptions): UniformEffectWrapper` — Create a lightweight fullscreen effect with exactly one uniform buffer at binding 0.
- `disposeEffectRenderer(er: EffectRenderer): void` — Unregister and free all GPU resources owned by the renderer.
- `disposeEffectWrapper(wrapper: EffectWrapper): void` — Destroy the uniform buffers and clear the cached pipelines, bind groups, and slots owned by the effect wrapper.
- `disposeUniformEffectWrapper(wrapper: UniformEffectWrapper): void` — Destroy the uniform buffer and clear cached GPU objects owned by the uniform effect wrapper.
- `registerEffectRenderer(er: EffectRenderer): void` — Register the effect renderer with its surface.
- `setEffectTexture(wrapper: EffectWrapper, bindingNameOrIndex: string | number, texture: Texture2D): void` — Bind a texture to one of the effect's texture slots, marking the bind group dirty so it is rebuilt.
- `setEffectUniforms(wrapper: EffectWrapper, data: ArrayBuffer | ArrayBufferView | Record<string | number, ArrayBuffer | ArrayBufferView>): void` — Write data into the effect's uniform buffer(s).
- `setUniformEffectUniforms(wrapper: UniformEffectWrapper, data: ArrayBuffer | ArrayBufferView): void` — Write bytes into the uniform effect's single uniform buffer.
- `unregisterEffectRenderer(er: EffectRenderer): void` — Unregister the effect renderer from its surface.

## Interfaces

- `interface EffectRenderer extends RenderingContext_2` — `EffectRenderer` — a fullscreen-effect `RenderingContext` that draws directly to the swapchain without a `SceneContext` or frame-graph task.
- `interface EffectRendererOptions` — Options for `createEffectRenderer`.
- `interface EffectRenderTask extends Task` — A frame-graph task that renders an `EffectWrapper` as a fullscreen pass into an offscreen `RenderTarget`.
- `interface EffectRenderTaskConfig` — Configuration for `createEffectRenderTask`: the effect to draw, its render target, and optional clear state.
- `interface EffectWrapper` — A reusable fullscreen effect: owns its shader module, bind-group layout, pipelines, and uniform/texture slots.
- `interface EffectWrapperOptions` — Configuration for `createEffectWrapper`: the fullscreen fragment shader plus optional vertex shader, bindings, and blend state.
- `interface UniformEffectRenderTask extends Task` — A frame-graph task that draws a `UniformEffectWrapper` as a fullscreen pass into a render target.
- `interface UniformEffectRenderTaskConfig` — Configuration for `createUniformEffectRenderTask`: the uniform effect to draw, its render target, and optional clear state.
- `interface UniformEffectWrapper` — Lightweight reusable fullscreen effect with a single uniform buffer and no texture or sampler bindings.
- `interface UniformEffectWrapperOptions` — Configuration for a lightweight fullscreen effect with exactly one uniform buffer at bind group 0 / binding 0.

