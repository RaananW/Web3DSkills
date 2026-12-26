# @babylonjs/lite API: gizmo

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `attachAxisDragGizmoToNode(gizmo: AxisDragGizmo, node: SceneNode | null): void` — Bind the gizmo to a node — the gizmo follows the node's world translation and applies drag deltas to its `position`.
- `attachAxisScaleGizmoToNode(gizmo: AxisScaleGizmo, node: SceneNode | null): void` — Attach the axis scale gizmo to a scene node, or detach it with `null`.
- `attachBoundingBoxGizmoToNode(gizmo: BoundingBoxGizmo, node: SceneNode | null): void` — Attach the bounding-box gizmo to a node, or detach it with `null`.
- `attachCameraGizmoToCamera(gizmo: CameraGizmo, camera: Camera | null): void` — Attach the camera gizmo to a camera, or detach it with `null`.
- `attachLightGizmoToLight(gizmo: LightGizmo, light: LightBase | null): void` — Attach the light gizmo to a light, or detach it with `null`.
- `attachPlaneDragGizmoToNode(gizmo: PlaneDragGizmo, node: SceneNode | null): void` — Attach the plane drag gizmo to a scene node, or detach it with `null`.
- `attachPlaneRotationGizmoToNode(gizmo: PlaneRotationGizmo, node: SceneNode | null): void` — Attach the rotation gizmo to a scene node, or detach it with `null`.
- `attachPositionGizmoToNode(gizmo: PositionGizmo, node: SceneNode | null): void` — Attach all position sub-gizmos to a node, or detach them with `null`.
- `attachRotationGizmoToNode(gizmo: RotationGizmo, node: SceneNode | null): void` — Attach all rotation sub-gizmos to a node, or detach them with `null`.
- `attachScaleGizmoToNode(gizmo: ScaleGizmo, node: SceneNode | null): void` — Attach all scale sub-gizmos to a node, or detach them with `null`.
- `createAxisDragGizmo(engine: EngineContext, layer: UtilityLayer, options: AxisDragGizmoOptions): AxisDragGizmo` — Build an axis-drag gizmo and attach it to the given utility layer.
- `createAxisScaleGizmo(engine: EngineContext, layer: UtilityLayer, options: AxisScaleGizmoOptions): AxisScaleGizmo` — Create an axis scale gizmo in the utility layer.
- `createBoundingBoxGizmo(engine: EngineContext, layer: UtilityLayer, options?: BoundingBoxGizmoOptions): BoundingBoxGizmo` — Create an interactive bounding-box gizmo in the utility layer.
- `createCameraGizmo(engine: EngineContext, layer: UtilityLayer, options?: CameraGizmoOptions): CameraGizmo` — Build a display-only camera gizmo and attach it to the given utility layer.
- `createLightGizmo(engine: EngineContext, layer: UtilityLayer, options?: LightGizmoOptions): LightGizmo` — Build a display-only light gizmo and attach it to the utility layer.
- `createPlaneDragGizmo(engine: EngineContext, layer: UtilityLayer, options: PlaneDragGizmoOptions): PlaneDragGizmo` — Create a planar drag gizmo in the utility layer.
- `createPlaneRotationGizmo(engine: EngineContext, layer: UtilityLayer, options: PlaneRotationGizmoOptions): PlaneRotationGizmo` — Create a plane rotation gizmo in the utility layer.
- `createPointerDrag(options: PointerDragOptions): PointerDrag` — Build a PointerDrag descriptor.
- `createPositionGizmo(engine: EngineContext, layer: UtilityLayer, options?: PositionGizmoOptions): PositionGizmo` — Build a composite position gizmo.
- `createRotationGizmo(engine: EngineContext, layer: UtilityLayer, options?: RotationGizmoOptions): RotationGizmo` — Create a composite rotation gizmo with one ring for each principal axis.
- `createScaleGizmo(engine: EngineContext, layer: UtilityLayer, options?: ScaleGizmoOptions): ScaleGizmo` — Create a composite scale gizmo with per-axis handles and a uniform centre handle.
- `createUtilityLayer(mainScene: SceneContext, options: UtilityLayerOptions): UtilityLayer` — Create a utility layer attached to the main scene's surface and the supplied color targets.
- `disposeAxisDragGizmo(gizmo: AxisDragGizmo, layer: UtilityLayer): void` — Dispose the gizmo: remove meshes, unregister pointer-drag, drop materials.
- `disposeAxisScaleGizmo(gizmo: AxisScaleGizmo, layer: UtilityLayer): void` — Dispose the axis scale gizmo meshes, observers, and pointer-drag registration.
- `disposeBoundingBoxGizmo(gizmo: BoundingBoxGizmo, layer: UtilityLayer): void` — Dispose all meshes, observers, and pointer-drag registrations owned by the bounding-box gizmo.
- `disposeCameraGizmo(gizmo: CameraGizmo, layer: UtilityLayer): void` — Dispose all meshes and follow callbacks owned by the camera gizmo.
- `disposeLightGizmo(gizmo: LightGizmo, layer: UtilityLayer): void` — Dispose all meshes and frame callbacks owned by the light gizmo.
- `disposePlaneDragGizmo(gizmo: PlaneDragGizmo, layer: UtilityLayer): void` — Dispose the plane drag gizmo meshes and pointer-drag registration.
- `disposePlaneRotationGizmo(gizmo: PlaneRotationGizmo, layer: UtilityLayer): void` — Dispose the rotation gizmo meshes, observers, and pointer-drag registration.
- `disposePositionGizmo(gizmo: PositionGizmo, layer: UtilityLayer): void` — Dispose all sub-gizmos owned by the composite position gizmo.
- `disposeRotationGizmo(gizmo: RotationGizmo, layer: UtilityLayer): void` — Dispose all sub-gizmos owned by the composite rotation gizmo.
- `disposeScaleGizmo(gizmo: ScaleGizmo, layer: UtilityLayer): void` — Dispose all sub-gizmos owned by the composite scale gizmo.
- `disposeUtilityLayer(utility: UtilityLayer): void` — Dispose the utility layer's underlying scene.
- `isGizmoDragging(canvas: HTMLCanvasElement): boolean` — Returns true when the gizmo dispatcher for `canvas` has an ACTIVE drag in progress (a collider was pressed and is being dragged).
- `isGizmoInteracting(canvas: HTMLCanvasElement): boolean` — Returns true when the gizmo dispatcher for `canvas` currently has a pointer hovering one of its colliders or an active drag in progress.
- `isGizmoPickPending(canvas: HTMLCanvasElement): boolean` — Returns true while the gizmo dispatcher for `canvas` has a pointer-down GPU pick still in flight.
- `registerPointerDrag(layer: UtilityLayer, canvas: HTMLCanvasElement, drag: PointerDrag): () => void` — Register the drag's colliders + handlers with the per-canvas dispatcher for this utility layer.
- `registerUtilityLayer(utility: UtilityLayer): Promise<void>` — Register the utility layer immediately after its main scene and earlier layers.
- `setPositionGizmoLocalCoordinates(gizmo: PositionGizmo, useLocal: boolean): void` — Toggle whether the position gizmo axes follow the attached node's rotation.
- `setRotationGizmoLocalCoordinates(gizmo: RotationGizmo, useLocal: boolean): void` — Toggle whether the rotation rings follow the attached node's rotation.
- `setScaleGizmoLocalCoordinates(gizmo: ScaleGizmo, useLocal: boolean): void` — Toggle local-coord mode on the per-axis scale arrows.

## Interfaces

- `interface AxisDragGizmo` — A single arrow-shaped gizmo that translates its attached node along one axis.
- `interface AxisDragGizmoOptions` — Options for building a single-axis position drag gizmo.
- `interface AxisScaleGizmo` — A cube or octahedron handle that scales its attached node from pointer drag distance.
- `interface AxisScaleGizmoOptions` — Options for building a single-axis or uniform scale gizmo handle.
- `interface BoundingBoxGizmo` — Interactive bounding-box gizmo that can translate, rotate, and scale an attached node.
- `interface BoundingBoxGizmoOptions` — Options for the interactive bounding-box gizmo.
- `interface CameraGizmo` — Display-only gizmo that visualizes an attached camera body and optional frustum.
- `interface CameraGizmoOptions` — Options for the display-only camera gizmo.
- `interface LightGizmo` — Display-only gizmo that visualizes an attached light using type-specific geometry.
- `interface LightGizmoOptions` — Options for the display-only light gizmo.
- `interface PlaneDragGizmo` — A square planar gizmo that translates its attached node within a drag plane.
- `interface PlaneDragGizmoOptions` — Options for building a planar position drag gizmo.
- `interface PlaneRotationGizmo` — A torus-shaped gizmo that rotates its attached node around a plane normal.
- `interface PlaneRotationGizmoOptions` — Options for building a rotation ring constrained to a single plane.
- `interface PointerDrag` — Pointer-drag behavior shared by gizmos and driven by the per-canvas dispatcher.
- `interface PointerDragOptions` — Configuration for converting pointer movement into world-space drag deltas.
- `interface PositionGizmo` — Composite translation gizmo made from X/Y/Z axis arrows and optional planar handles.
- `interface PositionGizmoOptions` — Options for the composite position gizmo.
- `interface RotationGizmo` — Composite rotation gizmo made from X/Y/Z plane rotation rings.
- `interface RotationGizmoOptions` — Options for the composite rotation gizmo.
- `interface ScaleGizmo` — Composite scale gizmo made from X/Y/Z axis handles and a central uniform handle.
- `interface ScaleGizmoOptions` — Options for the composite scale gizmo.
- `interface SceneNode` — Common base for all scene entities: TRS transform, parent/children hierarchy, and a cached world matrix.
- `interface UtilityLayer` — UtilityLayer handle.
- `interface UtilityLayerOptions extends OverlaySceneOptions` — Options used when creating a utility layer for gizmos and overlays.

