# @babylonjs/lite API: particle

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `animateParticleSystem(system: ParticleSystem, scaledRatio: number): void` — Advance the simulation by one step.
- `buildNodeParticleSet(engine: EngineContext, scene: SceneContext, graph: ParticleGraph, options?: BuildNodeParticleOptions): Promise<NodeParticleSet>` — Build data-oriented particle systems from a parsed graph.
- `buildNodeParticleSetWithBlendModes(engine: EngineContext, scene: SceneContext, graph: ParticleGraph, options?: BuildNodeParticleOptions): Promise<NodeParticleSet>` — Build an NPE set with exact Babylon.js particle blend rendering enabled.
- `buildNodeParticleSetWithEmitterProvider(engine: EngineContext, scene: SceneContext, graph: ParticleGraph, provider: NodeParticleEmitterProvider, options?: BuildNodeParticleOptions): Promise<NodeParticleSet>` — Build an NPE set with a live emitter provider.
- `buildNodeParticleSetWithFlowMaps(engine: EngineContext, scene: SceneContext, graph: ParticleGraph, options?: BuildNodeParticleOptions): Promise<NodeParticleSet>` — **Deprecated.** Build an NPE set with `UpdateFlowMapBlock` support.
- `buildNodeParticleSetWithNoiseTextures(engine: EngineContext, scene: SceneContext, graph: ParticleGraph, options?: BuildNodeParticleOptions): Promise<NodeParticleSet>` — **Deprecated.** Build an NPE set with `UpdateNoiseBlock` support.
- `buildNodeParticleSetWithTextureUpdates(engine: EngineContext, scene: SceneContext, graph: ParticleGraph, options?: BuildNodeParticleOptions): Promise<NodeParticleSet>` — **Deprecated.** Build an NPE set with both flow-map and noise-texture updates.
- `createParticleBillboard(system: ParticleSystem): FacingBillboardSpriteSystem` — Convert a particle system into its camera-facing billboard rendering representation, drawn with the system's Babylon.js render settings (billboard mode, translation pivot, texture mask).
- `createParticleSprite2DBridge(system: ParticleSystem, options?: ParticleSprite2DBridgeOptions): ParticleSprite2DBridge` — Create a pure-2D render bridge for `system`.
- `createParticleSprite2DBridgeWithBlendModes(system: ParticleSystem, options?: ParticleSprite2DBridgeOptions): ParticleSprite2DBlendModesBridge` — Create an exact-blend pure-2D bridge for one particle system.
- `disposeNodeParticleSet2DBinding(binding: NodeParticleSet2DBinding): void` — Detach a renderer binding.
- `disposeNodeParticleSet2DBlendModesBinding(binding: NodeParticleSet2DBlendModesBinding): void` — Detach an exact-blend renderer binding.
- `enableNodeParticleBlendModes(set: NodeParticleSet): NodeParticleSet` — Enable exact Babylon.js particle blend rendering on any built NPE set.
- `getParticleSystems(scene: SceneContext): readonly ParticleSystem[]` — Systems registered through registerNodeParticleSet, in first-registration order, listed once.
- `isParticleSystemStarted(system: ParticleSystem): boolean` — Whether emission is started.
- `normalizeNodeParticleGraph(graph: ParticleGraph): Promise<ParticleGraph>` — Normalize supported graph plumbing in a graph returned by `parseNodeParticleSource`.
- `parseNodeParticleSetFromSnippet(engine: EngineContext, scene: SceneContext, snippetId: string, options?: ParseNodeParticleOptions): Promise<NodeParticleSet>` — Parse a Node Particle Editor graph (from the Babylon snippet server or inline JSON) and build its runtime particle systems.
- `parseNodeParticleSource(source: unknown): ParticleGraph` — Parse a node-particle graph source object (the inner `nodeParticle` payload) into a `ParticleGraph`.
- `registerNodeParticleSet(scene: SceneContext, set: NodeParticleSet, options?: RegisterNodeParticleOptions): void` — Register a built node particle set with the scene: each system is rendered as a camera-facing billboard system and advanced once per frame (scaled by the real frame delta).
- `registerNodeParticleSet2D(renderer: SpriteRenderer, set: NodeParticleSet, options?: RegisterNodeParticleSet2DOptions): NodeParticleSet2DBinding` — Register a built NPE set with a pure-2D SpriteRenderer.
- `registerNodeParticleSet2DWithBlendModes(renderer: SpriteRenderer, set: NodeParticleSet, options?: RegisterNodeParticleSet2DOptions): NodeParticleSet2DBlendModesBinding` — Register an NPE set with exact Sprite2D blend modes and managed renderer lifetime.
- `startParticleSystem(system: ParticleSystem): void` — Start emission.
- `stopParticleSystem(system: ParticleSystem): void` — Stop emission.
- `syncParticleBillboard(system: ParticleSystem, billboard: FacingBillboardSpriteSystem): void` — Upload the current set of alive particles into the billboard instance buffer (call once per frame).
- `syncParticleSprite2DBridge(bridge: ParticleSprite2DBridge): void` — Copy the bridge's current live NPE columns into its Sprite2D layer.
- `syncParticleSprite2DBridgeWithBlendModes(bridge: ParticleSprite2DBlendModesBridge): void` — Synchronize every pass from the bridge's one logical mapping and primary presentation layer.
- `withNodeParticleEmitterProvider<T extends object = BuildNodeParticleOptions>(provider: NodeParticleEmitterProvider, options?: T & BuildNodeParticleOptions): T & BuildNodeParticleOptions` — Return a provider-backed copy of options while preserving builder-specific option fields.

## Interfaces

- `interface BuildNodeParticleOptions` — Options for building a node-particle set.
- `interface NodeParticleSet` — A built data-oriented particle set.
- `interface NodeParticleSet2DBinding` — Binding returned by `registerNodeParticleSet2D`.
- `interface NodeParticleSet2DBlendModesBinding` — Managed exact-blend binding returned by `registerNodeParticleSet2DWithBlendModes`.
- `interface ParseNodeParticleOptions extends BuildNodeParticleOptions` — Options for `parseNodeParticleSetFromSnippet`.
- `interface ParticleSprite2DBlendModesBridge` — One logical exact-blend bridge.
- `interface ParticleSprite2DBridge` — Pure-state connection between one NPE system and one exclusively-owned Sprite2D layer.
- `interface ParticleSprite2DBridgeOptions` — Options for `createParticleSprite2DBridge`.
- `interface ParticleSystem` — Pure-state data-oriented particle system.
- `interface RegisterNodeParticleOptions` — Options for `registerNodeParticleSet`.
- `interface RegisterNodeParticleSet2DOptions extends ParticleSprite2DBridgeOptions` — Options for `registerNodeParticleSet2D`.

## Types

- `type FacingBillboardSpriteSystem = BillboardSpriteSystem<"facing">` — A camera-facing billboard sprite system.
- `type NodeParticleEmitterProvider = () => Mat4` — Pure-state source sampled for the emitter world transform.

