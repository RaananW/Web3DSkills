# @babylonjs/lite API: frame-graph

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addMeshesToTask(task: RenderTask, meshes: readonly Mesh[], opts?: { material?: Material; }): void` — Add meshes in order, binding at most once on a live task.
- `addMeshToTask(task: RenderTask, mesh: Mesh, opts?: { material?: Material; }): void` — Add a mesh with an optional per-pass material override.
- `addPassDependencies(pass: Pass, deps: RenderTarget | readonly RenderTarget[]): void` — Add one or more render-target dependencies to the pass.
- `addRenderPass(target: FrameGraph | SceneContext, name: string): RenderPass` — Create a `RenderPass`, wire it to the task currently recording, and return it.
- `addTask(target: FrameGraph | SceneContext, task: Task): void` — Add a task at the END of execute order.
- `addTaskAfter(target: FrameGraph | SceneContext, task: Task, after: Task): void` — Insert a task immediately AFTER another task in execute order.
- `addTaskAtStart(target: FrameGraph | SceneContext, task: Task): void` — Insert a task at the START of user execute order.
- `addTaskBefore(target: FrameGraph | SceneContext, task: Task, before: Task): void` — Insert a task BEFORE another task in execute order.
- `buildFrameGraphTask(fg: FrameGraph, task: Task): void` — Record and initialize one task already present in a live graph without rebuilding existing tasks.
- `createClearTextureTask(config: ClearTextureTaskConfig, engine: EngineContext, scene?: SceneContext): ClearTextureTask` — Create a drawless clear task with independently selectable attachment aspects.
- `createCopyToTextureTask(config: CopyToTextureTaskConfig, engine: EngineContext, scene: SceneContext): CopyToTextureTask` — Create a frame-graph task that copies, blits, or resolves one render target color attachment into another.
- `createDepthPyramid(engine: EngineContext, opts: DepthPyramidOptions): DepthPyramid` — Create a hierarchical depth pyramid for a `width`×`height` depth source.
- `createDepthPyramidTask(engine: EngineContext, scene: SceneContext, opts: DepthPyramidTaskOptions | DepthPyramidRenderTargetTaskOptions): Task` — Create a frame-graph task that rebuilds `pyramid` from `source()` into the FRAME command encoder each frame.
- `createDepthResolveTask(config: DepthResolveTaskConfig, engine: EngineContext, scene: SceneContext): Task` — Create a frame-graph task that resolves `sourceTexture`'s multisampled depth into `targetTexture`'s single-sample depth.
- `createFrameGraphContext(surface: SurfaceContext, options?: FrameGraphContextOptions): FrameGraphContext` — Create a scene-less frame-graph context bound to `surface`, for fullscreen effects and post-process chains.
- `createGenerateMipMapsTask<T extends RenderTarget | Texture2D>(config: GenerateMipMapsTaskConfig<T>, engine: EngineContext, scene?: SceneContext): GenerateMipMapsTask<T>` — Create a task that records prepared mipmap blits into the current frame encoder.
- `createGeometryRendererTask(config: GeometryRendererTaskConfig, engine: EngineContext, scene: SceneContext): GeometryRendererTask` — Create a geometry-renderer task.
- `createImageProcessingTask(config: ImageProcessingTaskConfig, engine: EngineContext, scene: SceneContext): Task` — Create a frame-graph task that applies the scene's image-processing settings (exposure, contrast, tone mapping) to a color source and draws it to the swapchain.
- `createMsaaResolveTask(config: MsaaResolveTaskConfig, engine: EngineContext, scene?: SceneContext): MsaaResolveTask` — Create a task that resolves a multisampled colour target, and optionally its depth, into single-sample targets for post-process and screen-space tasks.
- `createRenderTask(config: RenderTaskConfig, engine: EngineContext, scene: SceneContext): RenderTask` — Create a render task, auto-mirroring the scene unless disabled or populated with `addMeshToTask`.
- `disposeFrameGraphContext(ctx: FrameGraphContext): void` — Unregister and dispose all GPU resources owned by the standalone frame graph.
- `enableGeometryVelocity(task: GeometryRendererTask, options?: GeometryVelocityOptions): void` — Enable previous material-point motion for PBR/Standard geometry before scene registration.
- `enableRenderTaskMeshRefresh(task: RenderTask): void` — Opt an `autoMirror: false` render task into following runtime geometry and material rebuilds for scene-owned meshes added without a per-task material override.
- `enableRenderTaskTransmission(task: RenderTask, engine: EngineContext, options?: TransmissionOptions): SceneColorGrab` — Enable mid-pass scene-color grabs for a single render task and return the live texture handle.
- `enableSceneTransmission(scene: SceneContext, engine: EngineContext): void` — Enable scene-color transmission for every render task currently registered in a scene.
- `getFrameGraphTasks(frameGraph: FrameGraph): readonly Task[]` — Returns the tasks registered on a frame graph, in execution order.
- `registerFrameGraphContext(ctx: FrameGraphContext): void` — Build and register the standalone frame-graph context with its surface.
- `registerFrameGraphContextAsync(ctx: FrameGraphContext): Promise<void>` — Prepare task-owned async resources, then build and register a standalone frame graph.
- `removeMeshesFromTask(task: RenderTask, meshes: readonly object[]): void` — Remove meshes and their task-owned resources in one pass.
- `removeMeshFromTask(task: RenderTask, mesh: object): void` — Remove a mesh and its task-owned resources from this task.
- `removeTask(target: FrameGraph | SceneContext, task: Task): boolean` — Detach every registration of a task without disposing its passes or resources.
- `setShadowCasterMaxCascade(mesh: Mesh, maxCascade: number): void` — Cap the cascades a caster mesh renders into: the mesh casts only into cascade layers `0..maxCascade` (0 = the nearest).
- `setShadowTaskCasterMeshes(shadowGenerator: ShadowGenerator, casterMeshes: readonly Mesh[]): void` — Register scene-owned shadow caster inputs for a generator.
- `splitLinearSceneTasks(scene: SceneContext, engine: EngineContext): LinearSceneTasks` — Split the linear HDR rendering of an unregistered scene into opaque, after-opaque and transparent frame-graph tasks, so that other tasks can run between them.
- `unregisterFrameGraphContext(ctx: FrameGraphContext): void` — Unregister the standalone frame-graph context from its surface.

## Enums

- `enum GeometryTextureType { IRRADIANCE, WORLD_POSITION, LOCAL_POSITION, REFLECTIVITY, VIEW_DEPTH, NORMALIZED_VIEW_DEPTH, SCREENSPACE_DEPTH, VIEW_NORMAL, WORLD_NORMAL, ALBEDO, LINEAR_VELOCITY, MESH_BLEND_TAG }` — Identifies a single geometry texture supported by `createGeometryRendererTask`.

## Interfaces

- `interface ClearTextureTask extends Task` — Clear selected color, depth, and stencil aspects in place.
- `interface ClearTextureTaskConfig` — Inputs matching Babylon.js FrameGraphClearTextureTask, using concrete render targets.
- `interface CopyToTextureTask extends Task`
- `interface CopyToTextureTaskConfig` — Options used to create a copy-to-texture frame-graph task.
- `interface DepthPyramid` — A rebuildable hierarchical depth pyramid.
- `interface DepthPyramidOptions`
- `interface DepthPyramidRenderTargetTaskOptions` — Options for `createDepthPyramidTask` reading a render target's depth attachment (e.g. a geometry renderer's `geometryDepthTexture`); the pyramid follows the target's size.
- `interface DepthPyramidTaskOptions` — Options for `createDepthPyramidTask` reading a sampled depth texture.
- `interface DepthResolveTaskConfig` — Options for a depth-resolve frame-graph task.
- `interface FrameGraph` — The frame graph — an ordered list of tasks.
- `interface FrameGraphContext extends RenderingContext_2` — A scene-less rendering context driven directly by a FrameGraph.
- `interface FrameGraphContextOptions` — Options for a standalone frame-graph rendering context.
- `interface GenerateMipMapsTask<T extends RenderTarget | Texture2D = RenderTarget | Texture2D> extends Task` — Regenerate an existing texture's mip chain in place without taking texture ownership.
- `interface GenerateMipMapsTaskConfig<T extends RenderTarget | Texture2D = RenderTarget | Texture2D>` — Inputs matching Babylon.js FrameGraphGenerateMipMapsTask, using concrete textures.
- `interface GeometryRendererTask extends Task`
- `interface GeometryRendererTaskConfig` — Configuration for a geometry-renderer frame-graph task.
- `interface GeometryVelocityOptions`
- `interface ImageProcessingTaskConfig` — Configuration for `createImageProcessingTask`: the color source to apply exposure/contrast/tone-mapping to.
- `interface LinearSceneTasks` — The phases of a linear HDR scene render task, exposed as frame-graph tasks.
- `interface MsaaResolveTask extends Task` — Resolves a multisampled colour target, and optionally its depth, into single-sample targets it owns.
- `interface MsaaResolveTaskConfig` — Configuration for `createMsaaResolveTask`.
- `interface Pass` — Base interface every frame-graph pass implements: a named unit of GPU work with `_initialize` / `_execute` / `_dispose` lifecycle hooks.
- `interface RenderPass extends Pass` — A frame-graph pass that begins a render pass into its bound `RenderTarget`, runs an execute callback, then ends the pass.
- `interface RenderTask extends Task` — A frame-graph task that records a single `RenderPass`, binds the scene's `RenderTarget`, and draws renderables into it.
- `interface RenderTaskConfig` — Configuration for `createRenderTask`: render target, clear state, optional camera override, and transmission settings.
- `interface SceneColorGrab` — Handle to a render task's scene-color grab, returned by `enableRenderTaskTransmission`.
- `interface Task` — Polymorphic interface that all frame-graph tasks implement: records `Pass` objects during `record()` and is executed once per frame.
- `interface TransmissionOptions` — Options controlling how a render task exposes opaque scene color to transmissive materials.

