# @babylonjs/lite API: skeleton

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `bakeSkeleton(skeleton: Skeleton): void` — Recompute a skeleton's node hierarchy from rest + overrides and upload its bone matrices.
- `clearBoneOverride(skeleton: Skeleton, bone: Bone): void` — Remove all overrides for a bone, reverting it to animation / rest pose, then re-bake.
- `createAnimationController(clip: AnimationClip, nodes: readonly NodeRest[], skeletons: readonly SkeletonBinding[], morphBindings: readonly MorphBinding[], nodeTargets?: readonly (AnimatedNodeTarget | undefined)[], excludedNodeIndices?: ReadonlySet<number>): AnimationController` — Create a skeleton animation controller from parsed glTF animation data.
  - `createAnimationController(clip: AnimationClip, nodes: readonly NodeRest[], skeletons: readonly SkeletonBinding[], morphBindings: readonly MorphBinding[], nodeTargets: readonly (AnimatedNodeTarget | undefined)[] | undefined, excludedNodeIndices: ReadonlySet<number> | undefined, boneOverrides: ReadonlyMap<number, unknown> | undefined): AnimationController`
  - `createAnimationController(clip: AnimationClip, nodes: readonly NodeRest[], skeletons: readonly SkeletonBinding[], morphBindings: readonly MorphBinding[], nodeTargets: readonly (AnimatedNodeTarget | undefined)[] | undefined, excludedNodeIndices: ReadonlySet<number> | undefined, boneOverrides: ReadonlyMap<number, unknown> | undefined, nodeNames?: readonly (string | undefined)[]): AnimationController`
- `enableBoneControl(): void` — Enable bone control for skinned glTF models.
- `enableBoneControlForSkinnedAssets(): void` — Opt in to loading bone control only when a glTF skin is encountered.
- `getBoneByName(skeleton: Skeleton, name: string): Bone | undefined` — Find a bone by its (glTF joint node) name.
- `getMeshSkeleton(mesh: Mesh): Skeleton | undefined` — Public skeleton driving this mesh, if glTF bone control was enabled before loading.
- `resetSkeletonToRest(skeleton: Skeleton): void` — Clear all authored bone overrides and upload the skeleton's rest pose once.
- `setBonePoseDeferred(skeleton: Skeleton, bone: Bone, px: number, py: number, pz: number, rx: number, ry: number, rz: number, rw: number): void` — Override a bone's local translation + rotation together **without** re-baking.
- `setBonePosition(skeleton: Skeleton, bone: Bone, x: number, y: number, z: number): void` — Override a bone's local translation, then re-bake.
- `setBoneRotationQuaternion(skeleton: Skeleton, bone: Bone, x: number, y: number, z: number, w: number): void` — Override a bone's local rotation (quaternion), then re-bake.
- `setBoneScaling(skeleton: Skeleton, bone: Bone, x: number, y: number, z: number): void` — Override a bone's local scale, then re-bake.
- `setBoneVisible(skeleton: Skeleton, bone: Bone, visible: boolean): void` — Show or hide the sub-tree driven by a bone, the Babylon.js way: hiding scales the bone to zero (collapsing it and its descendant bones to a point so the skinned triangles degenerate and disappear).
- `setBoneWorldPoseDeferred(skeleton: Skeleton, bone: Bone, px: number, py: number, pz: number, rx: number, ry: number, rz: number, rw: number): void` — Override a glTF bone from an absolute Lite world-space position and rotation without re-baking.

## Interfaces

- `interface AnimationClip` — One animation clip (may animate many nodes).
- `interface AnimationController` — Drives playback of a skeletal/morph animation clip, advancing time and uploading bone matrices each tick.
- `interface Bone` — A single bone of a `Skeleton`.
- `interface Skeleton` — A skinned model's skeleton — one per glTF skin, surfaced on `AssetContainer.skeletons` once `enableBoneControl` is called.

