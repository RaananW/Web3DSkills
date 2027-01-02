# @babylonjs/lite API: shadow

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `createCsmDirectionalShadowGenerator(engine: EngineContext, _light: DirectionalLight, cfg?: CsmDirectionalShadowGeneratorConfig): ShadowGenerator` — Creates a cascaded shadow map (CSM) generator for a directional light.
- `createCsmRefitGate<M extends CsmRefitCaster>(options: CsmRefitGateOptions): CsmRefitGate<M>` — Create a refit gate.
- `createEsmDirectionalShadowGenerator(engine: EngineContext, _light: DirectionalLight, cfg?: EsmDirectionalShadowGeneratorConfig): ShadowGenerator` — Creates an exponential shadow map (ESM) shadow generator for a directional light, including the depth, blur, and final ESM textures plus the per-frame render task hooks.
- `createPcfDirectionalShadowGenerator(engine: EngineContext, _light: DirectionalLight, cfg?: PcfDirectionalShadowGeneratorConfig): ShadowGenerator` — Creates a PCF (percentage-closer filtering) shadow generator for a directional light, using an orthographic projection auto-fit to the caster meshes' world AABBs.
- `createPcfPointLightShadowGenerator(engine: EngineContext, light: PointLight, cfg?: PcfPointLightShadowGeneratorConfig): ShadowGenerator` — Creates a PCF (percentage-closer filtering) shadow generator for a point light: omnidirectional shadows rendered into six cube faces and filtered with one tap, PCF3 or the PCF5 kernel of the spot-light generator (`filte…
- `createPcfSpotlightShadowGenerator(engine: EngineContext, _light: SpotLight, cfg?: PcfSpotlightShadowGeneratorConfig): ShadowGenerator` — Creates a PCF (percentage-closer filtering) shadow generator for a spot light, using a perspective projection derived from the light's cone angle.
- `enableCsmStaticCache(engine: EngineContext, sg: ShadowGenerator, options: CsmStaticCacheOptions): Promise<void>` — Enables the opt-in static/dynamic caster cache for a CSM generator.
- `enableMorphTargetShadows(generator: ShadowGenerator): void` — Enable live morph-target bounds for one shadow generator.
- `enablePcfReceiverPlaneBias(generator: ShadowGenerator): void` — Correct PCF comparison depths for the local receiver plane.
- `enableSkeletonShadows(generator: ShadowGenerator): void` — Enable live skeletal bounds for one shadow generator.
- `getCsmReceiverTexture(sg: ShadowGenerator): Texture2D` — Returns the borrowed depth-array texture wrapper used by a custom CSM receiver.
- `isShadowGeneratorReady(shadowGenerator: ShadowGenerator): boolean` — Whether the generator's shadow pass is prepared for the caster set last supplied through `setShadowTaskCasterMeshes()` at runtime.
- `onCsmReceiverUpdate(sg: ShadowGenerator, cb: (data: Float32Array) => void): () => void` — Register a callback invoked on every frame the receiver UBO is republished (right after it is uploaded, before the shadow map renders) and on every frame the active camera's change key moves while the generator is enabl…
- `setShadowGeneratorEnabled(generator: ShadowGenerator, enabled: boolean): void` — Enable or disable a shadow generator at runtime while preserving its receiver bindings and resources.
- `whenShadowGeneratorReady(shadowGenerator: ShadowGenerator): Promise<void>` — Resolves once `isShadowGeneratorReady` is `true`.

## Interfaces

- `interface CsmDirectionalShadowGeneratorConfig` — Configuration for a directional-light cascaded shadow generator.
- `interface CsmRefitCaster` — Minimal caster shape the gate reads.
- `interface CsmRefitGate<M extends CsmRefitCaster>` — Per-frame refit/partition gate for the CSM static shadow cache.
- `interface CsmRefitGateOptions` — Options for `createCsmRefitGate`.
- `interface CsmStaticCacheOptions` — Options for `enableCsmStaticCache`.
- `interface DirectionalLight extends LightBase`
- `interface EsmDirectionalShadowGeneratorConfig` — Configuration for a directional-light ESM shadow generator: map size, depth scale, blur kernel, darkness, and ortho projection bounds.
- `interface PcfDirectionalShadowGeneratorConfig` — Configuration for a directional-light PCF shadow generator: map size, depth bias, darkness, and ortho projection bounds.
- `interface PcfPointLightShadowGeneratorConfig` — Configuration for a point-light PCF shadow generator: per-face map size, depth bias, darkness, and projection near/far planes.
- `interface PcfSpotlightShadowGeneratorConfig` — Configuration for a spot-light PCF shadow generator: map size, depth bias, darkness, and projection near/far planes.
- `interface ShadowGenerator` — Runtime state for a light's shadow generator: shadow technique, map textures, light matrix, and per-frame task hooks.

