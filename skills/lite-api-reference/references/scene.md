# @babylonjs/lite API: scene

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addToScene(scene: SceneContext, entity: SceneEntity): void` — Adds an entity (mesh, light, camera, transform node, shadow generator, or asset container) to the scene, dispatching on its type.
- `cloneTransformNode(src: SceneNode): SceneNode` — Deep-clone a SceneNode tree.
- `createDefaultCamera(scene: SceneContext): ArcRotateCamera` — Create an ArcRotateCamera framed to fit all loaded meshes, assign it to scene.
- `createOverlayScene(baseScene: SceneContext, options: OverlaySceneOptions): SceneContext` — Create a scene that composites over `baseScene` on the base scene's surface.
- `createSceneContext(surface: SurfaceContext, options?: SceneContextOptions): SceneContext` — Create an empty scene context bound to the given `surface`.
- `createSceneNodeFromMatrix(name: string, matrix: Mat4, translation?: Vec3, rotation?: Quat, scale?: Vec3): SceneNode`
- `createTransformNode(name: string, px?: number, py?: number, pz?: number, qx?: number, qy?: number, qz?: number, qw?: number, sx?: number, sy?: number, sz?: number): TransformNode` — Create a TransformNode (SceneNode) with TRS values and lazy world matrix.
- `disposeScene(scene: SceneContext): void` — Release all GPU resources owned by this scene.
- `getFrameGraph(scene: SceneContext): FrameGraph` — Get the scene's frame graph.
- `markMeshRenderableDirty(mesh: Mesh): void` — Queue a mesh's renderable for rebuild in every scene that owns it.
- `onBeforeRender(scene: SceneContext, cb: (deltaMs: number) => void): void` — Register a callback to run before each rendered frame.
- `onSceneChange(scene: SceneContext, listener: SceneChangeListener): () => void` — Subscribe to committed scene-membership changes.
- `onSceneDispose(scene: SceneContext, callback: () => void): () => void` — Register a callback to run when `disposeScene` is called.
- `rebuildScenePbrPipelines(scene: SceneContext, force?: boolean): Promise<void>` — Rebuild the PBR material group(s) of a scene in place, recompiling their pipelines.
- `rebuildSceneRenderables(scene: SceneContext): Promise<void>` — Rebuild EVERY material group of a built scene in place so renderables pick up the scene's current light/shadow topology.
- `registerScene(scene: SceneContext): Promise<void>` — Register a scene with the engine.
- `registerSceneWithShadowSupport(scene: SceneContext): Promise<void>` — Register a scene with the engine and install the scene-owned shadow frame-graph task.
- `removeFromScene(scene: SceneContext, entity: SceneEntity): void` — Remove an entity from the scene, undoing what `addToScene` did.
- `setClipPlane(scene: SceneContext, plane: ClipPlane): void` — Set the scene clip plane and register its scene-uniform contributor.
- `setEnvironmentBlur(scene: SceneContext, blur: number): void` — Set continuous visible-environment blur using fractional cubemap LOD sampling.
- `setEnvironmentLightingRotation(scene: SceneContext, rotation: number): void` — Rotate only the image-based lighting around the Y axis, in radians.
- `setEnvironmentRotation(scene: SceneContext, rotation: number): void` — Set environment rotation around the Y axis, in radians.
- `setEnvironmentSkyboxRotation(scene: SceneContext, rotation: number): void` — Give the visible environment skybox a fixed rotation around the Y axis, in radians, independent of the lighting rotation.
- `setFog(scene: SceneContext, config: FogConfig): void` — Enable scene fog and register its scene-uniform contributor.
- `setMeshVisible(node: SceneNode, v: boolean): void` — Set `visible` on `node` and all descendants (via `node.children`). glTF KHR_node_visibility specifies that children inherit their parent's invisibility — we materialize this at set-time so the render hot-path only has t… Alias of `setSubtreeVisible`.
- `setParent(child: Mesh, parent: IWorldMatrixProvider | null): void` — Reparents `child` while preserving its current world-space transform, mirroring Babylon.js `TransformNode.setParent()`.
  - `setParent(child: SceneNode, parent: IWorldMatrixProvider | null): void`
- `setSceneImageProcessing(scene: SceneContext, update: ImageProcessingUpdate): Promise<void>` — Update a scene's image-processing configuration after registration, rebuilding the pipelines that bake image-processing state into their shaders only when necessary.
- `setSubtreeVisible(node: SceneNode, v: boolean): void` — Set `visible` on `node` and all descendants (via `node.children`). glTF KHR_node_visibility specifies that children inherit their parent's invisibility — we materialize this at set-time so the render hot-path only has t…
- `unregisterScene(scene: SceneContext): void` — Remove a previously-registered scene.
- `whenSceneBuildsComplete(scene: SceneContext): Promise<void>` — Resolves once the meshes added to the scene, or given a new material, after `registerScene()` have been built, together with the billboards, depth-hosted sprite layers, text and particle systems added after it.

## Interfaces

- `interface FogConfig` — Fog configuration — plain data.
- `interface IWorldMatrixProvider` — Any object that provides a world-space transformation matrix.
- `interface OverlaySceneOptions` — Explicit color destinations borrowed by an overlay scene.
- `interface SceneContext extends RenderingContext_2` — Top-level scene context — pure state, no attached methods.
- `interface SceneContextOptions` — Options passed to the scene-context factory.

## Types

- `type ClipPlane = readonly [number, number, number, number]` — A clipping plane expressed as the coefficients `[a, b, c, d]` of `a·x + b·y + c·z + d`.
- `type ImageProcessingUpdate = Partial<ImageProcessingConfig>` — Fields of `ImageProcessingConfig` that may be updated at runtime via `setSceneImageProcessing`.
- `type SceneChangeListener = (event: SceneChangeEvent) => void` — Receives committed scene-membership changes.
- `type SceneEntity = Mesh | LightBase | Camera | ShadowGenerator | TransformNode | AssetContainer` — Values accepted by `addToScene` and `removeFromScene`.
- `type TransformNode = SceneNode` — TransformNode is a SceneNode — pure type alias, no extra fields.

