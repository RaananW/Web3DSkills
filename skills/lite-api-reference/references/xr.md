# @babylonjs/lite API: xr

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `attachXrFeature(ctx: XrSessionContext, spec: XrFeatureSpec): XrFeatureHandle` — Enable a feature on an already-running session at runtime (mirrors Babylon.js `enableFeature`).
- `computePointerVisual(origin: readonly [number, number, number], forward: readonly [number, number, number], hitDistance: number, maxLength: number): PointerVisual` — Pure geometry for the laser + cursor given a ray and a hit distance.
- `controllerModels(options?: XrControllerModelOptions): XrFeatureSpec` — Controller model visuals as an opt-in `XrFeatureSpec` (Babylon.js `CONTROLLER_MODEL_LOADING`).
- `createXrCamera(eye: XrEye): XrCamera` — Create an XR camera for one eye.
- `createXrControllerModels(engine: EngineContext, scene: SceneContext, options?: XrControllerModelOptions): XrControllerModels` — Create a controller-model manager bound to a scene.
- `createXrHandTracking(engine: EngineContext, scene: SceneContext, options?: XrHandTrackingOptions): XrHandTracking` — Create a hand-tracking manager bound to a scene.
- `createXrInputManager(session: XRSession, callbacks: XrInputCallbacks): XrInputManager` — Create an input manager for an active XR session.
- `createXrPointer(engine: EngineContext, scene: SceneContext, options?: XrPointerOptions): XrPointer` — Create a controller pointer manager (laser + cursor visuals) bound to a scene.
- `createXrTeleportation(engine: EngineContext, scene: SceneContext, options?: XrTeleportationOptions): XrTeleportation` — Create a teleportation manager bound to a scene.
- `disposeXrControllerModels(models: XrControllerModels): void` — Dispose all controller models and detach them from the scene.
- `disposeXrHandTracking(handTracking: XrHandTracking): void` — Dispose all hand visuals and detach them from the scene.
- `disposeXrInputManager(mgr: XrInputManager): void` — Detach all session listeners and clear tracked sources.
- `disposeXrPointer(pointer: XrPointer): void` — Dispose all pointer visuals and detach them from the scene.
- `disposeXrTeleportation(tp: XrTeleportation): void` — Dispose all teleport visuals and detach them from the scene.
- `enableXrCompatibleAdapter(): void` — Request an **XR-compatible** GPU adapter for engines created after this call.
- `enterXr(scene: SceneContext, options?: XrSessionOptions): Promise<XrSessionContext>` — Enter an immersive WebGPU XR session that renders `scene` stereoscopically.
- `exitXr(ctx: XrSessionContext): Promise<void>` — End an active XR session.
- `handTracking(options?: XrHandTrackingOptions): XrFeatureSpec` — Hand-tracking visuals as an opt-in `XrFeatureSpec` (Babylon.js `HAND_TRACKING`).
- `isWebGpuXrSupported(): boolean` — Whether the **draft** WebXR/WebGPU binding is implemented by this UA — i.e. the global `XRGPUBinding` constructor exists.
- `isWebXrPresent(): boolean` — Whether the WebXR Device API is present at all (`navigator.xr`).
- `isXrSessionSupported(mode: XrSessionMode): Promise<boolean>` — Resolve whether a given immersive session mode is supported, combining the WebXR device check, the draft WebGPU-binding check, and the UA's `isSessionSupported` answer.
- `loadMotionController(engine: EngineContext, source: XRInputSource, handedness: XrHandedness, options?: XrMotionControllerProfileOptions): Promise<MotionController | null>` — Resolve, fetch, and load the real motion-controller model for an input source.
- `pointerSelection(options?: XrPointerOptions): XrFeatureSpec` — Controller pointer-selection as an opt-in `XrFeatureSpec` (Babylon.js `POINTER_SELECTION`).
- `readXrController(input: XrInputSource): XrControllerComponents | null` — Decode an input source's `xr-standard` gamepad into structured button/axis state for the current frame.
- `teleportation(options?: XrTeleportationOptions): XrFeatureSpec` — Controller teleportation as an opt-in `XrFeatureSpec` (Babylon.js `TELEPORTATION`).
- `updateMotionController(mc: MotionController, gamepad: Gamepad | null): void` — Update a controller's animatable nodes from its live gamepad — press a trigger and the trigger geometry depresses, push a thumbstick and it tilts.
- `updateXrCameraForView(cam: XrCamera, view: XRView, rtWidth: number, rtHeight: number, viewport: NormalizedViewport): void` — Update an XR camera from an `XRView` for the current frame.
- `updateXrControllerModels(models: XrControllerModels, input: XrInputManager): void` — Place every controller model at its source's grip pose for the current frame, hiding it while the grip is untracked or the source has no grip space.
- `updateXrHandTracking(handTracking: XrHandTracking, input: XrInputManager, frame: XRFrame, referenceSpace: XRReferenceSpace): void` — Update every tracked hand for the current frame.
- `updateXrInputPoses(mgr: XrInputManager, frame: XRFrame, referenceSpace: XRReferenceSpace): void` — Refresh every tracked source's target-ray and grip pose for the current frame.
- `updateXrPointer(pointer: XrPointer, input: XrInputManager, eyePosition?: readonly [number, number, number] | null): void` — Update every controller pointer for the current frame: cast each tracked target ray, stretch the laser to the hit, place the cursor, and fire hover/select callbacks.
- `updateXrTeleportation(tp: XrTeleportation, input: XrInputManager, frame: XRFrame, referenceSpace: XRReferenceSpace): XRReferenceSpace` — Drive teleportation for the current frame: read each controller's thumbstick, aim a parabolic arc + floor reticle while it's pushed forward, teleport (and rotate to the chosen heading) on release, and snap-turn on sidew…

## Constants

- `const DEFAULT_PROFILES_BASE_URL` — Default WebXR Input Profiles registry — the jsDelivr-hosted `@webxr-input-profiles/assets` package, the same default Babylon.js uses.

## Interfaces

- `interface MotionController` — A loaded, node-bound motion controller.
- `interface NormalizedViewport` — Babylon-compatible normalized camera viewport. x/y/width/height are fractions of the render target.
- `interface PointerVisual` — Pure result of `computePointerVisual`: where the beam and cursor go.
- `interface XrCamera extends Camera` — XrCamera — a `Camera` whose view and projection matrices come from an `XRView` (one camera per eye) rather than from `fov`/position.
- `interface XrControllerComponents` — Decoded `xr-standard` controller state for one input source.
- `interface XrControllerModelOptions` — Options for `controllerModels` / `createXrControllerModels`.
- `interface XrControllerModels` — A controller-model manager.
- `interface XrFeatureHandle` — A live feature instance bound to an active session.
- `interface XrFeatureSpec` — An opt-in XR feature.
- `interface XrHandTracking` — A hand-tracking manager.
- `interface XrHandTrackingOptions` — Options for `handTracking` / `createXrHandTracking`.
- `interface XrInputCallbacks` — Optional callbacks fired by the input manager during a session.
- `interface XrInputManager` — Tracks XR input sources for a session and surfaces their poses + events.
- `interface XrInputSource` — Per-frame state for a single XR input source (controller, gaze, transient pointer).
- `interface XrMotionControllerProfileOptions` — Options controlling where motion-controller profiles + models are fetched from.
- `interface XrPointer` — A controller pointer manager.
- `interface XrPointerOptions` — Options for `createXrPointer`.
- `interface XrSessionContext` — Handle to an active WebGPU XR session.
- `interface XrSessionOptions` — Options for `enterXr`.
- `interface XrTeleportation` — A teleportation manager.
- `interface XrTeleportationOptions` — Options for `teleportation` / `createXrTeleportation`.

## Types

- `type XrEye = "none" | "left" | "right"` — Which eye a view renders.
- `type XrHandedness = "none" | "left" | "right"` — Handedness of an XR input source.
- `type XrSessionMode = "immersive-vr" | "immersive-ar"` — WebXR session modes Babylon Lite supports.

