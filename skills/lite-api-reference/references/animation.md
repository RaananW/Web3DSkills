# @babylonjs/lite API: animation

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addAnimationGroup(manager: AnimationManager, group: AnimationGroup): void` — Attaches `group` to `manager` so it is ticked each update, creating its backing animation task on first use.
- `addAnimationGroups(manager: AnimationManager, groups: readonly AnimationGroup[]): void` — Attaches each group in `groups` to `manager` via `addAnimationGroup`.
- `addAnimationTask(manager: AnimationManager, task: AnimationTask): void` — Attaches `task` to `manager` and marks it active.
- `animationGroupMaskRetainsTarget(mask: AnimationGroupMask, name: string): boolean` — Whether the mask retains (keeps animating) the given target name.
- `backEase(gradient: number, amplitude?: number): number` — Back ease-in.
- `bezierCurveEase(gradient: number, x1?: number, y1?: number, x2?: number, y2?: number): number` — Cubic Bezier ease-in from (0, 0) to (1, 1).
- `bounceEase(gradient: number, bounces?: number, bounciness?: number): number` — Bounce ease-in.
- `circleEase(gradient: number): number` — Circular ease-in.
- `clearAnimationManager(manager: AnimationManager): void` — Removes and disposes every task attached to `manager`.
- `createAnimationGroupMask(names?: string[], mode?: AnimationGroupMaskMode): AnimationGroupMask` — Create an `AnimationGroupMask`.
- `createAnimationGroups(animData: GltfAnimationData): AnimationGroup[]` — Create AnimationGroup(s) from parsed glTF animation data.
- `createAnimationManager(options?: AnimationManagerOptions): AnimationManager` — Creates an animation manager with no tasks attached.
- `createAnimationTask(update: AnimationTaskUpdate, options?: AnimationTaskOptions): AnimationTask` — Creates an animation task that invokes `update` each tick.
- `createBackEase(amplitude?: number): AnimationEasing` — Create a callback using a fixed back amplitude.
- `createBezierCurveEase(x1?: number, y1?: number, x2?: number, y2?: number): AnimationEasing` — Create a callback using fixed cubic Bezier control points.
- `createBounceEase(bounces?: number, bounciness?: number): AnimationEasing` — Create a callback using fixed bounce parameters.
- `createElasticEase(oscillations?: number, springiness?: number): AnimationEasing` — Create a callback using fixed elastic parameters.
- `createExponentialEase(exponent?: number): AnimationEasing` — Create a callback using a fixed exponential exponent.
- `createPowerEase(power?: number): AnimationEasing` — Create a callback using a fixed power.
- `createPropertyAnimationClip(name: string, tracks: readonly PropertyAnimationTrackOptions[], options?: PropertyAnimationClipOptions): PropertyAnimationClip` — Compiles a set of track definitions into a reusable `PropertyAnimationClip`.
- `createPropertyAnimationGroup(manager: AnimationManager, target: object, clip: PropertyAnimationClip, options?: CreatePropertyAnimationGroupOptions): AnimationGroup` — Binds `clip` to `target`'s properties, creates a playing animation group, and attaches it to `manager`.
- `crossFadeAnimationGroups(manager: AnimationManager, fromGroup: AnimationGroup, toGroup: AnimationGroup, options: CrossFadeAnimationGroupsOptions): void` — Cross-fades from `fromGroup` to `toGroup`, fading the first to weight 0 and the second to `options.toWeight` (default 1).
- `cubicEase(gradient: number): number` — Cubic ease-in.
- `elasticEase(gradient: number, oscillations?: number, springiness?: number): number` — Elastic ease-in.
- `enableAnimationBlending(manager: AnimationManager): void` — Enable advanced animation blending for a manager.
- `enablePropertyAnimationBlending(manager: AnimationManager): void` — Enables weighted property-animation blending on `manager` by registering its category handler.
- `evaluateAnimationTrack(group: AnimationGroup, trackIndex: number, time: number): readonly number[]` — Evaluate one editable group track using the same sampler path as Lite playback.
- `exponentialEase(gradient: number, exponent?: number): number` — Exponential ease-in.
- `fadeAnimationWeight(manager: AnimationManager, group: AnimationGroup, options: FadeAnimationWeightOptions): void` — Animates `group`'s blend weight toward `options.to` over `options.durationMs`.
- `getAnimationGroups(manager: AnimationManager): readonly AnimationGroup[]` — Returns the animation groups currently attached to `manager`, or an empty array if none.
- `getAnimationGroupTracks(group: AnimationGroup): readonly AnimationCurveTrack[]` — Read detached keyframe snapshots from a glTF or property animation group.
- `goToFrame(group: AnimationGroup, frame: number, engine?: EngineContext): void` — Seek to a specific frame, apply the pose, and pause.
- `pauseAnimation(group: AnimationGroup): void` — Pause playback of an animation group.
- `playAnimation(group: AnimationGroup): void` — Start playing an animation group.
- `powerEase(gradient: number, power?: number): number` — Power ease-in.
- `quadraticEase(gradient: number): number` — Quadratic ease-in.
- `quarticEase(gradient: number): number` — Quartic ease-in.
- `quinticEase(gradient: number): number` — Quintic ease-in.
- `removeAnimationGroup(manager: AnimationManager, group: AnimationGroup): void` — Detaches `group` from `manager`, removing its animation task so it is no longer ticked.
- `removeAnimationTask(manager: AnimationManager, task: AnimationTask): void` — Detaches `task` from `manager`, marking it inactive and running its dispose hook if it was attached.
- `runFrameInterpolation(scene: SceneContext, step: FrameInterpolationStep, signal?: AbortSignal): Promise<void>` — Drive a per-frame interpolation from a scene's render loop until it completes, is canceled via the abort signal, or the step throws.
- `setAnimationAdditive(group: AnimationGroup, options?: AnimationAdditiveOptions): void` — Mark an animation group as additive.
- `setAnimationTaskCategoryHandler(manager: AnimationManager, category: string, handler: AnimationTaskCategoryHandler): void` — Registers a single category `handler` on `manager` that drives every task tagged with `category` in one pass.
- `setAnimationTrackKeys(group: AnimationGroup, trackIndex: number, keys: readonly AnimationCurveKey[], options?: SetAnimationTrackKeysOptions): void` — Replace a track's keys without changing the clip duration or playback range.
- `setAnimationWeight(group: AnimationGroup, weight: number): void` — Set the weighted contribution for an animation group.
- `sineEase(gradient: number): number` — Sinusoidal ease-in.
- `startAnimationManager(manager: AnimationManager): void` — Starts the manager's autonomous requestAnimationFrame loop.
- `stopAnimation(group: AnimationGroup): void` — Stop playback and reset to the first authored frame.
- `stopAnimationManager(manager: AnimationManager): void` — Stops the manager's autonomous requestAnimationFrame loop.
- `updateAnimationManager(manager: AnimationManager, deltaMs: number): void` — Advances every active task by `deltaMs` (or by `fixedDeltaMs` when set), running the category handler first.

## Enums

- `enum AnimationGroupMaskMode { Include, Exclude }` — Mode controlling how an `AnimationGroupMask` filters targets.

## Interfaces

- `interface AnimationAdditiveOptions` — Options for `setAnimationAdditive`, selecting the reference pose subtracted from an additive animation.
- `interface AnimationCurveKey` — Sampler-space components at a time in seconds.
- `interface AnimationCurveTrack` — A detached keyframe snapshot, aligned with an entry in `targetedAnimations`.
- `interface AnimationGroup` — User-facing animation group — one per animation clip.
- `interface AnimationGroupMask` — Filter applied to an `AnimationGroup` (via `group.mask`) that restricts which targets the group animates, matched by target name.
- `interface AnimationManager` — Owns a set of `AnimationTask`s and ticks them, either manually or via its own requestAnimationFrame loop.
- `interface AnimationManagerOptions` — Options for `createAnimationManager`.
- `interface AnimationTask` — A unit of per-frame animation work owned by an `AnimationManager`.
- `interface AnimationTaskOptions` — Options for `createAnimationTask`.
- `interface CreatePropertyAnimationGroupOptions` — Options for `createPropertyAnimationGroup`, controlling looping, speed, and play range.
- `interface CrossFadeAnimationGroupsOptions` — Options for `crossFadeAnimationGroups`.
- `interface FadeAnimationWeightOptions` — Options for `fadeAnimationWeight`.
- `interface GltfAnimationData` — Everything the animation system needs, parsed from a glTF file.
- `interface PropertyAnimationClip` — A reusable, target-independent set of compiled property tracks with a total duration.
- `interface PropertyAnimationClipOptions` — Options for `createPropertyAnimationClip`.
- `interface PropertyAnimationTrackOptions` — Options describing one animated property track passed to `createPropertyAnimationClip`.
- `interface SetAnimationTrackKeysOptions`

## Types

- `type AnimationEasing = (gradient: number) => number` — A segment-local animation progress transform.
- `type AnimationTaskCategoryHandler = (manager: AnimationManager, deltaMs: number) => boolean` — Handler that drives all tasks of a given category in one pass; returns true if it handled that category this tick.
- `type AnimationTaskUpdate = (manager: AnimationManager, deltaMs: number, task: AnimationTask) => void` — Callback invoked each tick to advance a single `AnimationTask` by `deltaMs` milliseconds.
- `type FrameInterpolationStep = (deltaSeconds: number) => boolean` — Per-frame update callback driven by `runFrameInterpolation`.

