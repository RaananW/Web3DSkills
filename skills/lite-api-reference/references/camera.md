# @babylonjs/lite API: camera

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `attachConfigurableFreeControl(camera: FreeCamera, canvas: HTMLCanvasElement, scene?: SceneContext, options?: FreeCameraControlOptions): () => void` — Attach opt-in configurable keyboard and mouse controls to a free camera.
- `attachControl(camera: ArcRotateCamera, canvas: HTMLCanvasElement, scene?: SceneContext, options?: AttachControlOptions): () => void` — Attach orbit/zoom/pan controls to an ArcRotateCamera.
- `attachFreeControl(camera: FreeCamera, canvas: HTMLCanvasElement, scene?: SceneContext): () => void` — Attach keyboard + mouse controls to a FreeCamera.
- `attachGeospatialControls(camera: GeospatialCamera, canvas: HTMLCanvasElement, scene: SceneContext, options?: GeospatialControlOptions): () => void` — Attach orbit / pan / zoom controls to a `GeospatialCamera`, matching Babylon.js `GeospatialCamera` interactions: - Left-drag: pan (the cursor stays anchored to the globe surface). - Middle/right-drag: rotate (yaw + pitc…
- `clampCenterFromPoles(center: Vec3): Vec3` — Clamp the camera centre away from the geographic poles (in place), so the tangent basis stays well-defined.
- `clampZoomDistance(limits: GeospatialLimits, zoomDistance: number, currentRadius: number, distanceToTarget?: number): number` — Clamps a requested zoom distance so it respects the radius limits.
- `computeLocalBasis(worldPos: Vec3, refEast: Vec3, refNorth: Vec3, refUp: Vec3): void` — Build the east/north/up orthonormal basis at a point on the globe.
- `computeLookAtFromYawPitch(yaw: number, pitch: number, center: Vec3, result: Vec3): Vec3` — Compute the lookAt direction from yaw/pitch at a centre point (forward formula).
- `computeYawPitchFromLookAt(lookAt: Vec3, center: Vec3, currentYaw: number, result: { x: number; y: number; }): { x: number; y: number; }` — Inverse of `computeLookAtFromYawPitch`: given a lookAt direction and centre, recover the yaw/pitch that would produce it.
- `createArcRotateCamera(alpha: number, beta: number, radius: number, target: Vec3): ArcRotateCamera` — Create a bare ArcRotateCamera with given params.
- `createBankedFreeCamera(position: Vec3, target: Vec3, up?: Vec3): BankedFreeCamera` — Creates a free camera whose look-at up vector is explicit and mutable, so the camera can roll.
- `createFreeCamera(position: Vec3, target: Vec3): FreeCamera` — Create a FreeCamera at the given position looking at target.
- `createGeospatialCamera(options: GeospatialCameraOptions): GeospatialCamera` — Create a `GeospatialCamera` for a planet of the given radius.
- `createGeospatialLimits(planetRadius: number): GeospatialLimits` — Create geospatial limits for a planet of the given radius, matching Babylon.js defaults.
- `disableOrthographicCamera(camera: Camera): void` — Switch a camera back to its perspective projection (driven by `camera.fov`).
- `enableArcRotateKeyboardControls(): void` — Install arc-rotate keyboard input support.
- `enableOrthographicCamera(camera: Camera, bounds?: OrthographicBoundsOptions): OrthographicBounds` — Switch a camera to an orthographic projection, and return its live `ortho` bounds.
- `flyGeospatialCameraToAsync(camera: GeospatialCamera, scene: SceneContext, options: GeospatialFlyOptions): Promise<void>` — Smoothly animate a `GeospatialCamera` to new yaw/pitch/radius/centre over `durationMs`, driven by the scene's render loop.
- `getCameraPosition(camera: Camera): Vec3` — Get the world-space position of a camera.
- `getEffectiveAspectRatio(camera: Camera | null | undefined, targetWidth: number, targetHeight: number): number` — Returns the render-target aspect ratio adjusted for the camera's normalized viewport, or the raw ratio if none.
- `getEffectivePitchMax(limits: GeospatialLimits, currentRadius: number): number` — Computes the effective maximum pitch for a given camera radius.
- `getProjectionMatrix(camera: Camera, aspectRatio: number): Mat4` — Compute the projection matrix for a camera.
- `getViewMatrix(camera: Camera): Mat4` — Compute the view matrix for a camera.
- `getViewProjectionMatrix(camera: Camera, aspectRatio: number): Mat4` — Compute the view-projection matrix for a camera.
- `interpolateArcRotateCamera(camera: ArcRotateCamera, scene: SceneContext, goal: ArcRotateInterpolationGoal, signal?: AbortSignal, options?: ArcRotateInterpolationOptions): Promise<void>` — Smoothly interpolate an `ArcRotateCamera` toward a goal pose, mirroring core `ArcRotateCamera.interpolateTo`.
- `normalizeRadians(angle: number): number` — Wrap an angle to [-π, π), matching Babylon.js `Scalar.NormalizeRadians`.
- `projectPointToViewportToRef<T extends Vec3>(point: Vec3, world: Mat4, transform: Mat4, viewport: PixelViewport, result: T): T` — Project a point through an explicit world and view-projection transform into viewport pixels.
- `projectWorldToScreen(point: Vec3, view: Mat4, viewProjection: Mat4, options: ScreenProjectionOptions): ScreenProjectionResult` — Allocating convenience wrapper for `projectWorldToScreenToRef`.
- `projectWorldToScreenToRef<T extends ScreenProjectionResult>(point: Vec3, view: Mat4, viewProjection: Mat4, options: ScreenProjectionOptions, result: T): T` — Project a world-space point into canvas backing pixels and canvas-relative CSS pixels, writing every output field into `result`.
- `resolveCameraViewport(camera: Camera | null | undefined, targetWidth: number, targetHeight: number): PixelViewport` — Resolve a Babylon-style normalized viewport to integer render-target pixels.
- `setCameraLimits(camera: ArcRotateCamera, limits: ArcRotateCameraLimits, scene?: SceneContext): () => void` — Configure orbit/zoom limits on an ArcRotateCamera.
- `setGeospatialOrientation(camera: GeospatialCamera, orientation: GeospatialOrientation): void` — Set one or more orientation fields at once (single recompute).

## Interfaces

- `interface ArcRotateCamera extends Camera, IWorldMatrixProvider, IParentable` — ArcRotateCamera — orbits around a target point.
- `interface ArcRotateCameraLimits` — Orbit limits for an `ArcRotateCamera`.
- `interface ArcRotateInterpolationGoal` — Destination pose for `interpolateArcRotateCamera`.
- `interface ArcRotateInterpolationOptions` — Tuning for `interpolateArcRotateCamera`.
- `interface AttachControlOptions` — Optional hooks that let an `attachControl` caller defer pointer gestures to an external interactor (typically a gizmo pointer-drag dispatcher) so the camera doesn't orbit when the user is interacting with something else…
- `interface BankedFreeCamera extends FreeCamera` — A `FreeCamera` with an explicit, mutable world-space up vector.
- `interface Camera` — Minimal camera contract — any camera that can provide view/projection matrices.
- `interface FreeCamera extends Camera, IWorldMatrixProvider, IParentable` — FreeCamera — positioned in world space, looking at a target point.
- `interface FreeCameraControlOptions` — Keyboard customization for `attachConfigurableFreeControl`.
- `interface GeospatialCamera extends Camera, IWorldMatrixProvider, IParentable` — Camera that orbits a spherical planet centred at the world origin (Babylon.js `GeospatialCamera`).
- `interface GeospatialCameraOptions` — Options for `createGeospatialCamera`.
- `interface GeospatialControlOptions` — Options for `attachGeospatialControls`.
- `interface GeospatialFlyOptions` — Options for `flyGeospatialCameraToAsync`.
- `interface GeospatialLimits` — Pitch/yaw/radius bounds for a `GeospatialCamera`.
- `interface GeospatialOrientation` — A delta to apply via `setGeospatialOrientation`; omitted fields keep their current value.
- `interface OrthographicBounds` — Live orthographic view-volume extents, in world units.
- `interface OrthographicBoundsOptions` — Initial extents accepted by `enableOrthographicCamera`.
- `interface PixelViewport` — A viewport expressed in integer render-target pixels, with `y` measured from the top (WebGPU convention).
- `interface ScreenProjectionOptions` — Dimensions and active backing-pixel viewport used by world-to-screen projection.
- `interface ScreenProjectionResult extends Vec3` — Projected world point.

