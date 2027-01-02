# @babylonjs/lite API: sprite

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addBillboardSprite(system: BillboardSpriteSystem, init: BillboardSpriteInit): BillboardSpriteHandle` — Adds a billboard sprite to the system and returns a stable handle to it.
- `addBillboardSpriteIndex(system: BillboardSpriteSystem, props: BillboardSpriteInit): number` — Appends a billboard sprite to the system and returns its instance index.
- `addBillboardSystemToScene(scene: SceneContext, system: BillboardSpriteSystem): void` — Adds a billboard sprite system (camera-facing or axis-locked) to the scene so it is rendered each frame and pickable.
- `addDepthHostedSpriteLayerToScene(scene: SceneContext, layer: Sprite2DLayer): void` — Adds a depth-hosted Sprite2D layer to the scene so it is drawn, depth-tested against scene geometry.
- `addSprite2D(layer: Sprite2DLayer, props: Sprite2DProps): Sprite2DHandle` — Adds a sprite to the layer and returns a stable handle to it.
- `addSprite2DIndex(layer: Sprite2DLayer, props: Sprite2DProps): number` — Add one sprite.
- `addSpriteAnimation(manager: SpriteAnimationManager, animation: SpriteFrameAnimation): void` — Add an animation to a manager, transferring ownership if it already belongs to another manager.
- `addSpriteAnimationManager(manager: AnimationManager, spriteManager: SpriteAnimationManager): void` — Attaches a sprite animation manager to a shared animation manager so it ticks with it.
- `addSpriteRendererLayer(sr: SpriteRenderer, layer: Sprite2DLayer): void` — Add a pure-2D layer to the renderer.
- `appendSpriteAtlasFrames(engine: EngineContext, atlas: SpriteAtlas, sources: readonly SpriteAtlasFrameSource[]): number[]` — Append `sources` into the remaining free space of an atlas previously built by `createSpriteAtlasFromFrames`.
- `attachSpriteAnimationsToRenderer(renderer: SpriteRenderer, manager: SpriteAnimationManager): SpriteAnimationBinding` — Attaches a manager to a sprite renderer's update hooks so its animations advance each frame.
- `attachSpriteAnimationsToScene(scene: SceneContext, manager: SpriteAnimationManager): SpriteAnimationBinding` — Attaches a manager to a scene's before-render hooks so its animations advance each frame.
- `centerSprite2DView<T extends Sprite2DView>(view: T, worldX: number, worldY: number, screenWidthPx: number, screenHeightPx: number): T` — Position `view` so the supplied world point appears at the center of its logical screen space.
- `clearBillboardSprites(system: BillboardSpriteSystem): void` — Removes every sprite from the system, resetting its count to zero.
- `clearSprite2DLayer(layer: Sprite2DLayer): void` — Clear all sprites from a layer while preserving allocated capacity.
- `clearSpriteAnimations(manager: SpriteAnimationManager): void` — Removes every animation owned by the manager, leaving it empty.
- `createAxisLockedBillboardSystem(atlas: SpriteAtlas, axis: readonly [number, number, number], opts?: BillboardSpriteSystemOptions): AxisLockedBillboardSpriteSystem` — Creates a billboard sprite system whose quads rotate only around a fixed world axis.
- `createBillboardCustomShader(options: BillboardCustomShaderOptions): BillboardCustomShader` — Build a custom-shader descriptor to pass as `customShader` when creating a billboard system.
- `createFacingBillboardSystem(atlas: SpriteAtlas, opts?: BillboardSpriteSystemOptions): FacingBillboardSpriteSystem` — Creates a camera-facing billboard sprite system backed by the given atlas.
- `createGridSpriteAtlas(texture: Texture2D, options: GridAtlasOptions): SpriteAtlas` — Build a `SpriteAtlas` from a uniform grid over an existing texture.
- `createSprite2DCustomShader(options: Sprite2DCustomShaderOptions): Sprite2DCustomShader` — Create a custom fragment shader for a sprite layer.
- `createSprite2DLayer(atlas: SpriteAtlas, opts?: Sprite2DLayerOptions): Sprite2DLayer` — Create a new (empty) `Sprite2DLayer` backed by `atlas`.
- `createSpriteAnimationManager(options?: SpriteAnimationManagerOptions): SpriteAnimationManager` — Creates an empty sprite animation manager.
- `createSpriteAtlasFromFrames(engine: EngineContext, sources: readonly SpriteAtlasFrameSource[], options?: SpriteAtlasPackOptions): SpriteAtlas` — Pack `sources` into a single `SpriteAtlas`.
- `createSpriteFrameAnimation(target: SpriteAnimationTarget, from: number, to: number, loop: boolean, delayMs: number, options?: PlaySpriteAnimationOptions): SpriteFrameAnimation` — Creates a sprite frame animation and immediately shows its first frame.
- `createSpriteRenderer(surface: SurfaceContext, opts: SpriteRendererOptions): SpriteRenderer` — Create a `SpriteRenderer` for `surface`, pre-warming pipelines for the layers' blend modes.
- `disableSprite2DYSort(layer: Sprite2DLayer): boolean` — Disable Y-sort, release its layer-owned state, and mark canonical logical order for upload.
- `disposeSpriteAnimationBinding(binding: SpriteAnimationBinding): void` — Detaches a binding created by `attachSpriteAnimationsToScene` or `attachSpriteAnimationsToRenderer`.
- `disposeSpriteAtlas(atlas: SpriteAtlas): void` — Release the GPU texture backing `atlas`.
- `disposeSpriteRenderer(sr: SpriteRenderer): void` — Destroy all GPU resources owned by the renderer, unregister it from the engine, and clear `layers`.
- `enableSprite2DInstanceParams(layer: Sprite2DLayer): void` — Enable per-instance parameters on a custom-shader layer.
- `enableSprite2DYSort(layer: Sprite2DLayer, options?: Sprite2DYSortOptions): Sprite2DYSortState` — Enable stable ascending Y-sort for a pure Sprite2D layer.
- `getBillboardSpriteHandleIndex(handle: BillboardSpriteHandle): number` — Resolves the current instance index of the sprite referenced by `handle`.
- `getSceneBillboardSystems(scene: SceneContext): readonly BillboardSpriteSystem[]` — Returns a snapshot of the scene's billboard sprite systems, in add order.
- `getSceneDepthHostedSpriteLayers(scene: SceneContext): readonly Sprite2DLayer[]` — Returns a snapshot of the scene's depth-hosted Sprite2D layers, in add order.
- `getSprite2DHandleIndex(handle: Sprite2DHandle): number` — Resolves the current instance index of the sprite referenced by `handle`.
- `getSprite2DVisibleBoundsToRef<T extends Bounds2D>(view: Sprite2DView, screenWidthPx: number, screenHeightPx: number, result: T): T` — Write the rotation-safe world-space AABB visible through `view` for its logical screen size.
- `isBillboardSpriteHandleAlive(handle: BillboardSpriteHandle): boolean` — Returns `true` if the sprite referenced by `handle` is still present in its system.
- `isSprite2DHandleAlive(handle: Sprite2DHandle): boolean` — Returns `true` if the sprite referenced by `handle` is still present in its layer.
- `loadSpriteAtlas(engine: EngineContext, textureUrl: string, options?: LoadAtlasOptions): Promise<SpriteAtlas>` — Load a sprite atlas from an image URL.
- `onSceneBillboardSystemsChanged(scene: SceneContext, listener: SceneRenderableChangeListener<BillboardSpriteSystem>): () => void` — Subscribes to the scene's billboard sprite system membership changes.
- `onSceneDepthHostedSpriteLayersChanged(scene: SceneContext, listener: SceneRenderableChangeListener<Sprite2DLayer>): () => void` — Subscribes to the scene's depth-hosted Sprite2D layer membership changes.
- `pickBillboardSprite(scene: SceneContext, x: number, y: number, picker?: GpuPicker): Promise<BillboardPickInfo | null>` — Pick the topmost billboard sprite under a point, respecting occlusion by meshes and other billboards (closest wins).
- `pickSprite2D(layers: ReadonlyArray<Sprite2DLayer>, xPx: number, yPx: number): SpritePickInfo | null` — Hit-test a point against the sprites of one or more `Sprite2DLayer`s and return the topmost sprite under it, or `null` for a miss.
- `playBillboardSpriteAnimation(manager: SpriteAnimationManager, handle: BillboardSpriteHandle, from: number, to: number, loop: boolean, delayMs: number, options?: PlaySpriteAnimationOptions): SpriteFrameAnimation` — Plays a frame animation on a billboard sprite addressed by its stable handle.
- `playBillboardSpriteIndexAnimation(manager: SpriteAnimationManager, system: BillboardSpriteSystem, index: number, from: number, to: number, loop: boolean, delayMs: number, options?: PlaySpriteAnimationOptions): SpriteFrameAnimation` — Play a frame animation against a raw billboard sprite slot index.
- `playSprite2DAnimation(manager: SpriteAnimationManager, handle: Sprite2DHandle, from: number, to: number, loop: boolean, delayMs: number, options?: PlaySpriteAnimationOptions): SpriteFrameAnimation` — Plays a frame animation on a 2D sprite addressed by its stable handle.
- `playSprite2DIndexAnimation(manager: SpriteAnimationManager, layer: Sprite2DLayer, index: number, from: number, to: number, loop: boolean, delayMs: number, options?: PlaySpriteAnimationOptions): SpriteFrameAnimation` — Play a frame animation against a raw Sprite2D slot index.
- `playSpriteFrameAnimation(animation: SpriteFrameAnimation, from?: number, to?: number, loop?: boolean, delayMs?: number, options?: PlaySpriteAnimationOptions): void` — Replay an animation; omit options to keep callbacks/removal, pass options to overwrite them, or `{}` to clear them.
- `registerSpriteRenderer(sr: SpriteRenderer): void` — Push the renderer onto its engine's `_renderingContexts`.
- `removeBillboardSprite(handle: BillboardSpriteHandle): void` — Removes the billboard sprite referenced by `handle`.
- `removeBillboardSpriteIndex(system: BillboardSpriteSystem, index: number): void` — Removes the billboard sprite at the given instance index using swap-remove with the last sprite.
- `removeBillboardSystemFromScene(scene: SceneContext, system: BillboardSpriteSystem): boolean` — Removes a billboard sprite system from the scene.
- `removeDepthHostedSpriteLayerFromScene(scene: SceneContext, layer: Sprite2DLayer): boolean` — Removes a depth-hosted Sprite2D layer from the scene.
- `removeSprite2D(handle: Sprite2DHandle): void` — Removes the sprite referenced by `handle`.
- `removeSprite2DIndex(layer: Sprite2DLayer, index: number): void` — Swap-remove a sprite.
- `removeSpriteAnimation(manager: SpriteAnimationManager, animation: SpriteFrameAnimation): void` — Removes an animation from a manager and clears its ownership if the manager owns it.
- `removeSpriteAnimationManager(manager: AnimationManager, spriteManager: SpriteAnimationManager): void` — Detaches a sprite animation manager previously attached with `addSpriteAnimationManager`.
- `removeSpriteRendererLayer(sr: SpriteRenderer, layer: Sprite2DLayer): boolean` — Remove a layer from the renderer and destroy any GPU resources cached for it.
- `setBillboardShaderParams(system: BillboardSpriteSystem, params: readonly [number, number, number, number]): void` — Set the custom-shader `fx.params` vec4 for a billboard system created with a `customShader`.
- `setBillboardSpriteFrame(handle: BillboardSpriteHandle, frame: number): void` — Sets the atlas frame of the billboard sprite referenced by `handle`, preserving its world size and flip state.
- `setBillboardSpriteFrameIndex(system: BillboardSpriteSystem, index: number, frame: number): void` — Update only the frame UVs for one billboard sprite.
- `setSprite2DCoverageGamma(layer: Sprite2DLayer, gamma: number): void` — Enable (or update) coverage gamma on a sprite layer for anti-aliased glyph "stem darkening".
- `setSprite2DFrame(handle: Sprite2DHandle, frame: number): void` — Sets the atlas frame of the sprite referenced by `handle`.
- `setSprite2DFrameIndex(layer: Sprite2DLayer, index: number, frame: number): void` — Update only the frame UVs for one sprite.
- `setSprite2DInstanceParams(handle: Sprite2DHandle, params: Sprite2DInstanceParams): void` — Set parameters using a stable handle, resolving its current index after swap-removes.
- `setSprite2DInstanceParamsIndex(layer: Sprite2DLayer, index: number, params: Sprite2DInstanceParams): void` — Copy four finite Float32 parameters to one live sprite.
- `setSprite2DShaderParams(layer: Sprite2DLayer, params: readonly [number, number, number, number]): void` — Set the user `fx.params` vec4 fed to this layer's custom shader (`createSprite2DCustomShader`) each frame.
- `setSprite2DUvOffset(layer: Sprite2DLayer, index: number, uvOffset: readonly [number, number]): void` — Set (and enable) the per-sprite UV scroll offset for one sprite of `layer`.
- `setSprite2DYSortBias(layer: Sprite2DLayer, index: number, bias: number): void` — Set the ordering bias for one canonical logical sprite slot.
- `setSprite2DYSortHandleBias(handle: Sprite2DHandle, bias: number): void` — Set the Y-sort bias for the sprite referenced by a stable handle.
- `setSpriteRendererTarget(sr: SpriteRenderer, target: Texture2D | null): void` — Redirect a sprite renderer's output to an offscreen render `Texture2D` `target` (for render-to-texture / post-processing), or pass `null` to render to the swapchain (the default).
- `sprite2DScreenToWorldToRef<T extends Vec2>(view: Sprite2DView, screenX: number, screenY: number, result: T): T` — Unproject a point from the layer's logical backing-store screen space into world space.
- `sprite2DWorldToScreenToRef<T extends Vec2>(view: Sprite2DView, worldX: number, worldY: number, result: T): T` — Project a world-space point through `view` into the layer's logical backing-store screen space.
- `startSpriteAnimationManager(manager: SpriteAnimationManager): void` — Starts a sprite animation manager on its own autonomous animation loop.
- `stopSpriteAnimation(animation: SpriteFrameAnimation): void` — Pauses an animation without removing it; it can be resumed with `playSpriteFrameAnimation`.
- `stopSpriteAnimationManager(manager: SpriteAnimationManager): void` — Stops a sprite animation manager started with `startSpriteAnimationManager`.
- `unregisterSpriteRenderer(sr: SpriteRenderer): void` — Splice the renderer out of its engine's `_renderingContexts`.
- `updateBillboardSprite(handle: BillboardSpriteHandle, patch: Partial<BillboardSpriteInit>): void` — Updates the properties of the billboard sprite referenced by `handle`.
- `updateBillboardSpriteIndex(system: BillboardSpriteSystem, index: number, patch: Partial<BillboardSpriteInit>): void` — Updates the billboard sprite at the given instance index.
- `updateSprite2D(handle: Sprite2DHandle, patch: Partial<Sprite2DProps>): void` — Updates the properties of the sprite referenced by `handle`.
- `updateSprite2DIndex(layer: Sprite2DLayer, index: number, patch: Partial<Sprite2DProps>): void` — Patch one sprite.
- `updateSpriteAnimationManager(manager: SpriteAnimationManager, deltaMs: number): void` — Advances every animation in the manager by one time step, removing those that have finished.

## Constants

- `const billboardBlendAdditive: BillboardBlendDescriptor` — Additive blending for world-space billboards.
- `const billboardBlendAlpha: BillboardBlendDescriptor` — Straight-alpha "over" blending (the default) for transparent billboards.
- `const billboardBlendCutout: BillboardBlendDescriptor` — Alpha-test cutout: no color blend; fragments below `alphaCutoff` are discarded and surviving fragments write depth, so cutout billboards occlude correctly like opaque geometry.
- `const billboardBlendPremultiplied: BillboardBlendDescriptor` — Premultiplied-alpha "over" blending; per-system opacity scales RGB and A together.
- `const spriteBlendAdditive: SpriteBlendDescriptor` — Additive blending.
- `const spriteBlendAlpha: SpriteBlendDescriptor` — Straight-alpha "over" blending (the default).
- `const spriteBlendMultiply: SpriteBlendDescriptor` — Multiply blending.
- `const spriteBlendOneOne: SpriteBlendDescriptor` — Pure additive color blending (`src * 1 + dst`) whose color factors match Babylon.js `BLENDMODE_ONEONE` / `ALPHA_ONEONE`.
- `const spriteBlendOpaque: SpriteBlendDescriptor` — Opaque replacement color.
- `const spriteBlendPremultiplied: SpriteBlendDescriptor` — Premultiplied-alpha "over" blending.

## Interfaces

- `interface BillboardBlendDescriptor` — A billboard-system blend descriptor.
- `interface BillboardCustomShader` — Opaque custom-shader descriptor produced by `createBillboardCustomShader`.
- `interface BillboardCustomShaderOptions` — Options for `createBillboardCustomShader`.
- `interface BillboardPickInfo` — Result of a successful `pickBillboardSprite` hit (re-exported from the public picker).
- `interface BillboardSpriteHandle` — Stable identity for a single billboard sprite that survives swap-remove reindexing.
- `interface BillboardSpriteInit` — Initial properties for a single billboard sprite.
- `interface BillboardSpriteSystem<TOrientation extends BillboardOrientation = BillboardOrientation>`
- `interface BillboardSpriteSystemOptions` — Optional configuration for a billboard sprite system.
- `interface Bounds2D` — Mutable axis-aligned bounds in an arbitrary 2D coordinate space.
- `interface GridAtlasOptions` — Options for `createGridSpriteAtlas`.
- `interface LoadAtlasOptions` — Options for `loadSpriteAtlas`.
- `interface PlaySpriteAnimationOptions` — Optional callbacks and behaviour applied when starting a sprite frame animation.
- `interface Sprite2DCustomShader` — A compiled-on-demand custom sprite shader.
- `interface Sprite2DCustomShaderOptions` — Options for `createSprite2DCustomShader`.
- `interface Sprite2DHandle` — Stable identity for a single 2D sprite that survives swap-remove reindexing.
- `interface Sprite2DLayer` — A `Sprite2DLayer` — pure data, no methods.
- `interface Sprite2DLayerOptions` — Options accepted by `createSprite2DLayer`.
- `interface Sprite2DProps` — Per-sprite init record passed to `addSprite2DIndex` / `updateSprite2DIndex`.
- `interface Sprite2DView` — Per-layer 2D camera (pan / zoom / rotation).
- `interface Sprite2DYSortOptions` — Options validated on every enable call and applied when creating Y-sort state.
- `interface Sprite2DYSortState` — Pure CPU state for an enabled Sprite2D Y-sort layer.
- `interface SpriteAnimationBinding` — Handle to a sprite animation manager attached to a scene or renderer; dispose it to detach.
- `interface SpriteAnimationManager` — Owns a set of sprite frame animations and advances them in lockstep.
- `interface SpriteAnimationManagerOptions` — Optional configuration for a sprite animation manager.
- `interface SpriteAnimationTarget` — Abstracts the sprite a frame animation drives, decoupling the animation core from each sprite family.
- `interface SpriteAtlas` — A loaded sprite atlas — pure data, no methods.
- `interface SpriteAtlasFrameSource` — One source frame for `createSpriteAtlasFromFrames` / `appendSpriteAtlasFrames`.
- `interface SpriteAtlasPackOptions` — Options for `createSpriteAtlasFromFrames`.
- `interface SpriteBlendDescriptor` — A sprite-layer blend descriptor.
- `interface SpriteFrameAnimation` — A single frame-range animation playing on a `SpriteAnimationTarget`.
- `interface SpritePickInfo` — Result of a successful `pickSprite2D` hit.
- `interface SpriteRenderer extends RenderingContext_2` — A `SpriteRenderer` — pure data, plugs into `engine._renderingContexts`.
- `interface SpriteRendererOptions` — Options accepted by `createSpriteRenderer`.

## Types

- `type AxisLockedBillboardSpriteSystem = BillboardSpriteSystem<"axis-locked">` — A billboard sprite system that rotates only around a fixed world axis.
- `type SceneRenderableChangeListener<T> = (event: SceneRenderableChangeEvent<T>) => void` — Receives committed membership changes of one custom-renderable collection.
- `type Sprite2DInstanceParams = readonly [number, number, number, number] | Float32Array` — Four application-defined values, copied to owned Float32 storage by the setter.

