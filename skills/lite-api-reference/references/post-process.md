# @babylonjs/lite API: post-process

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `attachSceneSsaoPipeline(pipeline: SceneSsaoPipeline, camera?: Camera): void` — Attach a native scene-output SSAO pipeline to one fullscreen camera.
- `createAnaglyphPostProcessTask(config: AnaglyphPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): AnaglyphPostProcessTask` — Create a post-process task that merges a left-eye texture with the source (right eye) into a red/cyan anaglyph.
- `createBlackAndWhitePostProcessTask(config: BlackAndWhitePostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): BlackAndWhitePostProcessTask` — Create a post-process task that blends the image toward grayscale.
- `createBloomPostProcessTask(config: BloomPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): BloomPostProcessTask` — Create a bloom post-process task by chaining highlight extraction, separable blur, and a merge pass.
- `createBlurPostProcessTask(config: BlurPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): BlurPostProcessTask` — Create a separable Gaussian blur post-process task.
- `createChromaticAberrationPostProcessTask(config: ChromaticAberrationPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): ChromaticAberrationPostProcessTask` — Create a post-process task that simulates chromatic aberration by shifting color channels outward from a center point.
- `createCircleOfConfusionPostProcessTask(config: CircleOfConfusionPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): CircleOfConfusionPostProcessTask` — Create a circle-of-confusion post-process task.
- `createCustomPostProcessTask(config: CustomPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): PostProcessTask` — Create a custom fullscreen task over RenderTarget inputs.
- `createDepthOfFieldPostProcessTask(config: DepthOfFieldPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): DepthOfFieldPostProcessTask` — Create a depth-of-field post-process task.
- `createEnvironmentSpecularTextureDescription(): GeometryRendererTextureDescription` — Create the attachment description of the PBR environment-specular geometry output, to list in a geometry renderer's `textureDescriptions` (its texture is then `geometryEnvironmentSpecularTexture`).
- `createExtractHighlightsPostProcessTask(config: ExtractHighlightsPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): ExtractHighlightsPostProcessTask` — Create a post-process task that isolates bright highlights above a luminance threshold (used as the first stage of bloom).
- `createGlowPostProcessTask(config: GlowPostProcessTaskConfig, engine: EngineContext, scene: SceneContext): GlowPostProcessTask` — Create a glow task.
- `createMeshBlendingPostProcessTask(config: MeshBlendingPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): MeshBlendingPostProcessTask` — Create the task-owned fullscreen mesh-blending pass.
- `createMeshBlendRadiusDefinition(worldRadius: number, minimumProjectedRadius: number): MeshBlendRadiusDefinition` — Create one independently mutable, validating radius definition.
- `createSceneSsaoPipeline(options: SceneSsaoPipelineOptions, engine: EngineContext, scene: SceneContext, camera: Camera): SceneSsaoPipeline` — Create an initially detached native scene-output SSAO pipeline.
- `createScreenSpaceAmbientOcclusionPostProcessTask(config: ScreenSpaceAmbientOcclusionPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): ScreenSpaceAmbientOcclusionPostProcessTask` — Create a screen-space ambient-occlusion post-process task.
- `createScreenSpaceContactShadowsPostProcessTask(config: ScreenSpaceContactShadowsPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): ScreenSpaceContactShadowsPostProcessTask` — Create a screen-space contact-shadows post-process task.
- `createScreenSpaceGlobalIlluminationPostProcessTask(config: ScreenSpaceGlobalIlluminationPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): ScreenSpaceGlobalIlluminationPostProcessTask` — Create a screen-space global-illumination post-process task.
- `createScreenSpaceReflectionCompositeTask(config: ScreenSpaceReflectionCompositeTaskConfig, engine: EngineContext, scene?: SceneContext): ScreenSpaceReflectionCompositeTask` — Create the composite of screen-space reflections into PBR materials.
- `createScreenSpaceReflectionTask(config: ScreenSpaceReflectionTaskConfig, engine: EngineContext, scene?: SceneContext): ScreenSpaceReflectionTask` — Create a current-frame Hi-Z reflection tracer.
- `createSmaaPostProcessTask(config: SmaaPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): SmaaPostProcessTask` — Create an SMAA (Subpixel Morphological Anti-Aliasing) post-process task.
- `createSsaoTask(config: SsaoTaskConfig, engine: EngineContext, scene?: SceneContext): SsaoTask` — Create a native WebGPU ambient-occlusion task with spatial/temporal reconstruction enabled by default.
- `createTaaPostProcessTask(config: TaaPostProcessTaskConfig, engine: EngineContext, scene?: SceneContext): TaaPostProcessTask` — Create a Temporal Anti-Aliasing post-process task.
- `detachSceneSsaoPipeline(pipeline: SceneSsaoPipeline, camera?: Camera): void` — Detach and release the owned graph chain while preserving the pipeline settings.
- `disposeSceneSsaoPipeline(pipeline: SceneSsaoPipeline): void` — Permanently dispose a native scene-output SSAO pipeline.
- `enablePbrSsao(scene: SceneContext, task: SsaoTask, materials?: readonly PbrMaterialProps[]): Promise<void>` — Apply an AO task to selected PBR materials' diffuse environment illumination.
- `enableScreenSpaceReflectionReducedResolution(task: ScreenSpaceReflectionTask): ScreenSpaceReflectionReducedResolutionSettings` — Opt into reduced-resolution screen-space reflections, half by default: the task traces one ray per 2×2 pixels (each from one of their input pixels; one per 4×4 at scale 0.25) and runs its roughness filter at that size, …
- `enableSsaoHalfResolution(task: SsaoTask): SsaoHalfResolutionSettings` — Opt into reduced geometry, estimation and temporal reconstruction, followed by full-size edge-aware output.
- `enableSsaoMotionPruning(task: SsaoTask): SsaoMotionPruningSettings` — Opt into motion-mask pruning after temporal AO with object velocity has been enabled.
- `enableSsaoTaa(ao: SsaoTask, geometry: GeometryRendererTask, taa: TaaPostProcessTask): void` — Make PBR SSAO reconstruct from the TAA projection of its depth producer.
- `getTaaJitterToRef(taa: TaaPostProcessTask, out: Vec2, phase?: "before" | "after"): void` — Write the TAA source camera's subpixel offset in NDC (X right, Y up) into `out`.
- `resetSsaoTemporal(settings: SsaoTemporalSettings): void` — Invalidate temporal history at a known camera cut or scene-content discontinuity.

## Enums

- `enum DepthOfFieldBlurLevel { Low, Medium, High }` — Quality of the depth-of-field blur.
- `enum MeshBlendDebugMode { Off, PackedTag, CandidateDirectionDistance, SeamFade, RejectionReason, StageWork, Continuation, TinyObject, MultiTarget, TargetColor, ShadowAttenuation, ColorInterpolation, … }`
- `enum MeshBlendDepthType { View, Screen }`
- `enum MeshBlendQuality { Low, Medium, High, Cinematic }`

## Interfaces

- `interface AnaglyphPostProcessTask extends PostProcessTask` — A post-process task that combines a left-eye and right-eye image into a red/cyan anaglyph 3D image.
- `interface AnaglyphPostProcessTaskConfig extends Omit<PostProcessTaskConfig, "_shader">` — Configuration for `createAnaglyphPostProcessTask`; `leftTexture` is the left-eye image combined with the source (right eye).
- `interface BlackAndWhitePostProcessTask extends PostProcessTask` — A post-process task that desaturates the image toward grayscale by `degree`.
- `interface BlackAndWhitePostProcessTaskConfig extends Omit<PostProcessTaskConfig, "_shader">` — Configuration for `createBlackAndWhitePostProcessTask`; `degree` is the desaturation strength (0 = color, 1 = full grayscale).
- `interface BloomPostProcessTask extends Task, PostProcessTaskSettings` — A composite post-process task that extracts highlights, blurs them, and merges the glow back over the source image.
- `interface BloomPostProcessTaskConfig extends PostProcessTaskSettings` — Configuration for `createBloomPostProcessTask`: highlight `threshold`/`exposure`, blur `kernel`, merge `weight`, and `bloomScale`.
- `interface BlurPostProcessTask extends PostProcessTask` — A separable Gaussian blur post-process pass along a single `direction`.
- `interface BlurPostProcessTaskConfig extends Omit<PostProcessTaskConfig, "_shader">` — Configuration for `createBlurPostProcessTask`; `direction` is the blur axis and `kernel` the sample-window size in pixels.
- `interface ChromaticAberrationPostProcessTask extends PostProcessTask` — A post-process task that offsets the red/green/blue channels to simulate lens chromatic aberration.
- `interface ChromaticAberrationPostProcessTaskConfig extends Omit<PostProcessTaskConfig, "_shader">` — Configuration for `createChromaticAberrationPostProcessTask`: shift `aberrationAmount`, `direction`, `radialIntensity`, and `centerPosition`.
- `interface CircleOfConfusionPostProcessTask extends PostProcessTask` — A post-process task that writes the per-pixel circle-of-confusion (grayscale) derived from scene depth and the lens focus parameters.
- `interface CircleOfConfusionPostProcessTaskConfig extends Omit<PostProcessTaskConfig, "_shader">` — Configuration for `createCircleOfConfusionPostProcessTask`.
- `interface CustomPostProcessTaskConfig extends PostProcessTaskSettings` — Application-defined fullscreen color pass, using the built-in post-process binding convention.
- `interface DepthOfFieldPostProcessTask extends Task, PostProcessTaskSettings` — A composite depth-of-field post-process task: circle-of-confusion → CoC-weighted blur pyramid → merge.
- `interface DepthOfFieldPostProcessTaskConfig extends PostProcessTaskSettings` — Configuration for `createDepthOfFieldPostProcessTask`.
- `interface ExtractHighlightsPostProcessTask extends PostProcessTask` — A post-process task that keeps only pixels whose luminance exceeds `threshold` and zeroes the rest.
- `interface ExtractHighlightsPostProcessTaskConfig extends Omit<PostProcessTaskConfig, "_shader">` — Configuration for `createExtractHighlightsPostProcessTask`: luminance `threshold` and `exposure` applied before thresholding.
- `interface GeometryRendererTextureDescription` — One MRT color attachment requested by the user.
- `interface GlowPostProcessTask extends Task` — One compound frame-graph task: emissive geometry, four blurs, then additive composition.
- `interface GlowPostProcessTaskConfig` — Selective emissive rendering and Gaussian glow over a borrowed color destination.
- `interface MeshBlendingPostProcessTask extends Task`
- `interface MeshBlendingPostProcessTaskConfig`
- `interface MeshBlendRadiusDefinition` — Radius values associated with one mesh-blending radius class.
- `interface PostProcessTask extends Task, PostProcessTaskSettings` — A fullscreen post-process pass that samples a source texture, applies a fragment shader, and writes to an output target.
- `interface SceneSsaoPipeline` — Native scene-output ambient-occlusion controller used by API adapters.
- `interface SceneSsaoPipelineOptions` — Options for a scene-output ambient-occlusion pipeline.
- `interface ScreenSpaceAmbientOcclusionPostProcessTask extends Task` — A screen-space ambient-occlusion frame-graph task.
- `interface ScreenSpaceAmbientOcclusionPostProcessTaskConfig` — Configuration for `createScreenSpaceAmbientOcclusionPostProcessTask`.
- `interface ScreenSpaceContactShadowsPostProcessTask extends Task` — A screen-space contact-shadows frame-graph task.
- `interface ScreenSpaceContactShadowsPostProcessTaskConfig` — Configuration for `createScreenSpaceContactShadowsPostProcessTask`.
- `interface ScreenSpaceGlobalIlluminationPostProcessTask extends Task` — A screen-space global-illumination frame-graph task.
- `interface ScreenSpaceGlobalIlluminationPostProcessTaskConfig` — Configuration for `createScreenSpaceGlobalIlluminationPostProcessTask`.
- `interface ScreenSpaceReflectionCompositeTask extends Task` — Replaces the environment specular of PBR surfaces by screen-space reflections, in linear HDR.
- `interface ScreenSpaceReflectionCompositeTaskConfig` — Configuration of `createScreenSpaceReflectionCompositeTask`.
- `interface ScreenSpaceReflectionReducedResolutionSettings` — Settings returned by `enableScreenSpaceReflectionReducedResolution`.
- `interface ScreenSpaceReflectionTask extends Task` — Produces the incident HDR reflection radiance of every reflective pixel (rough hits pre-filtered by the surface's roughness cone) and hit confidence in A; does not composite scene color.
- `interface ScreenSpaceReflectionTaskConfig` — Current-frame material inputs for the opt-in Hi-Z reflection tracer.
- `interface SmaaPostProcessTask extends Task, PostProcessTaskSettings` — A Subpixel Morphological Anti-Aliasing post-process task.
- `interface SmaaPostProcessTaskConfig extends PostProcessTaskSettings` — Configuration for `createSmaaPostProcessTask`.
- `interface SsaoHalfResolutionSettings` — Half-resolution geometry inputs, estimation and temporal reconstruction, with full-size output.
- `interface SsaoMotionPruningSettings` — Scene-dependent work pruning; disabling retains the original transport search.
- `interface SsaoTask extends Task` — Plain state and the standard frame-graph lifecycle; output is AO visibility, not scene color.
- `interface SsaoTaskConfig` — Configuration for an AO-only, full-resolution frame-graph task.
- `interface SsaoTemporalSettings` — Plain state; use resetSsaoTemporal for cuts or externally changed scene content.
- `interface TaaPostProcessTask extends Task, PostProcessTaskSettings` — A Temporal Anti-Aliasing post-process task: accumulates jittered frames into an anti-aliased image.
- `interface TaaPostProcessTaskConfig extends PostProcessTaskSettings` — Configuration for `createTaaPostProcessTask`.

