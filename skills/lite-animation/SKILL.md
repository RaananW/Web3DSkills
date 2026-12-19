---
name: lite-animation
description: Animate Babylon Lite scenes with glTF animation groups, playback and seeking, animation managers and custom tasks, property clips, blending and cross-fades, skeleton bone control, and morph-target weights. Use when playing imported clips, animating object properties, synchronizing animation to the scene loop, blending character motion, posing bones, or driving facial and shape-key morphs.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Animate Babylon Lite scenes

Use animation groups for authored clips, an `AnimationManager` for property clips and tasks, and the
scene's frame delta for deterministic integration with rendering.

## Play animation groups loaded from glTF

`loadGltf` returns `container.animationGroups`. Adding the whole container with `addToScene` also
adds its entities and installs scene-loop ticking for its groups. The first glTF clip starts playing;
other clips start stopped.

```ts no-check
const character = await loadGltf(engine, "/character.glb");
addToScene(scene, character);

const [idle, walk] = character.animationGroups ?? [];
if (idle) {
    idle.loopAnimation = true;
    idle.speedRatio = 1;
    playAnimation(idle);
}
if (walk) pauseAnimation(walk);
```

Use:

- `playAnimation(group)` to play or resume.
- `pauseAnimation(group)` to preserve the current time.
- `stopAnimation(group)` to stop and reset to the first authored frame.
- `goToFrame(group, frame, engine?)` to apply and pause at an exact frame.
- `group.speedRatio` for playback speed.
- `group.loopAnimation` to control looping.

`group.targetedAnimations` is a lightweight list of affected targets and paths. Use
`createAnimationGroupMask(names, mode)` and assign `group.mask` to include or exclude exact,
case-sensitive glTF node or bone names.

## Animate ordinary object properties

Compile reusable tracks with `createPropertyAnimationClip`, bind them to an object with
`createPropertyAnimationGroup`, and update their manager from `onBeforeRender`.

```ts
import {
    addAnimationTask,
    createAnimationManager,
    createAnimationTask,
    createPropertyAnimationClip,
    createPropertyAnimationGroup,
    onBeforeRender,
    updateAnimationManager,
} from "@babylonjs/lite";
import type { Mesh, SceneContext } from "@babylonjs/lite";

function animateMesh(scene: SceneContext, mesh: Mesh): void {
    const manager = createAnimationManager();
    const clip = createPropertyAnimationClip("bounce", [
        {
            path: "position.y",
            keys: [
                { time: 0, value: 0 },
                { time: 0.5, value: 2 },
                { time: 1, value: 0 },
            ],
        },
    ]);
    createPropertyAnimationGroup(manager, mesh, clip, { loop: true });

    // A custom per-frame task driven by the same manager.
    addAnimationTask(
        manager,
        createAnimationTask((_owner, deltaMs) => {
            mesh.rotation.y += deltaMs * 0.001;
        }),
    );
    onBeforeRender(scene, (deltaMs) => updateAnimationManager(manager, deltaMs));
}
```

Each key supplies exactly one of `time` in seconds or `frame`. Frame keys use the track or clip
`frameRate` (60 by default). Scalar paths use numbers; vector and quaternion paths use arrays of two
to four components. Use dotted paths such as `position.y` or `ortho.halfHeight`. Interpolation is
`"linear"` by default or `"step"` for held values. Optional easing transforms progress inside each
non-step segment.

`createPropertyAnimationGroup` starts the group, attaches it to the manager, and loops by default.
Its options can set `speedRatio`, frame/time ranges, and looping.

## Use animation tasks

`createAnimationTask(update, options)` creates active custom work. Attach it with
`addAnimationTask(manager, task)`. `updateAnimationManager` ignores negative or non-finite deltas and
uses `manager.fixedDeltaMs` when it is positive. Remove tasks with `removeAnimationTask`; the
optional `dispose` callback then runs. Use `clearAnimationManager` to remove all tasks.

Prefer `onBeforeRender(scene, deltaMs => updateAnimationManager(manager, deltaMs))` for render-linked
animation. `startAnimationManager` owns a separate `requestAnimationFrame` loop; do not run both
drivers for the same manager.

## Blend and cross-fade groups

Attach glTF groups to a manager with `addAnimationGroup` or `addAnimationGroups`. Once a manager owns
a loaded group, the scene auto-tick path skips it, avoiding a double advance.

- Call `enableAnimationBlending(manager)` before weighted skeletal/glTF blending.
- Call `enablePropertyAnimationBlending(manager)` before blending property groups.
- Set contributions in the inclusive 0..1 range with `setAnimationWeight`.
- Use `fadeAnimationWeight` for one weight tween or `crossFadeAnimationGroups` for a paired fade.
- Use `setAnimationAdditive(group, options)` before mixing an additive clip.

Weight fades only change weights; they do not enable a mixer. Keep groups attached to the same
manager and update that manager every frame.

## Control a loaded skeleton

Call `enableBoneControl()` once **before** loading a skinned glTF. The returned container then exposes
`skeletons`; each skeleton exposes bones in glTF joint order.

```ts no-check
enableBoneControl();
const character = await loadGltf(engine, "/character.glb");
addToScene(scene, character);

const skeleton = character.skeletons?.[0];
const head = skeleton && getBoneByName(skeleton, "Head");
if (skeleton && head) setBoneVisible(skeleton, head, false);
```

Use `setBonePosition`, `setBoneRotationQuaternion`, and `setBoneScaling` for immediate local
overrides. A playing clip wins for a transform channel it animates. `setBoneVisible` is different:
it collapses the bone subtree after channel evaluation, so the hidden state survives animation.

For many per-frame edits, call `setBonePoseDeferred` or `setBoneWorldPoseDeferred` for each bone,
then call `bakeSkeleton(skeleton)` once. Use `clearBoneOverride` or
`resetSkeletonToRest` to remove authored overrides.

Call `enableSkeletonShadows(generator)` when a skinned mesh casts shadows so shadow bounds follow
the animation.

## Drive morph targets

Loaded meshes with morph targets expose `mesh.morphTargets`. Imported glTF weight channels are
driven automatically by their animation groups. For manual control, update one weight without
allocating a new array:

```ts no-check
if (mesh.morphTargets) {
    setMorphTargetWeight(engine, mesh.morphTargets, 0, 0.75);
}
```

Use `setMorphTargetWeights` to replace all weights; missing entries reset to zero. For procedural
targets, call `createMorphTargets`, then transfer initial ownership to one mesh with
`adoptMeshMorphTargets`, or share an existing resource with `shareMeshMorphTargets`.

Call `enableMorphTargetShadows(generator)` when morphed geometry casts shadows.

A complete procedural property-animation and custom-task example is in
[assets/main.ts](assets/main.ts).

## Don't

- Don't use Babylon.js `Animation`, `AnimationGroup`, `beginAnimation`, `Skeleton`, or
  `MorphTargetManager` constructors.
- Don't start an animation manager's own RAF loop and also update it from `onBeforeRender`.
- Don't tick a loaded group manually after attaching it to a manager.
- Don't call `enableBoneControl` after loading and expect existing containers to gain skeletons.
- Don't update dozens of bones with immediate setters every frame; defer the edits and bake once.
- Don't expect weight fades to blend poses unless the matching blending mode is enabled.
