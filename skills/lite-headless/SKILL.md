---
name: lite-headless
description: Run Babylon Lite simulation without WebGPU or a canvas using the null engine - fixed stepping, scene callbacks, deterministic tests, server and worker execution, headless Havok physics, CI assertions and cleanup. Use when simulating in Node, Deno, workers or CI, testing scene logic deterministically, or running physics without rendering.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Headless simulation with the null engine

Use `createNullEngine` for the simulation half of Babylon Lite without a GPU device, surface or
canvas. It supports scene updates, `onBeforeRender` callbacks, animation evaluation and Havok
physics stepping. It does not emulate rendering.

## 1. Create a headless scene

Always disable the default render task:

```ts
import {
    createNullEngine,
    createSceneContext,
    disposeScene,
    onBeforeRender,
    runHeadlessSteps,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const engine = createNullEngine();
    const scene = createSceneContext(engine, { defaultRenderTask: false });
    let elapsedMs = 0;

    onBeforeRender(scene, (deltaMs) => {
        elapsedMs += deltaMs;
    });

    runHeadlessSteps(engine, scene, 120, 1000 / 60);
    console.log({ elapsedMs });
    disposeScene(scene);
}

main().catch(console.error);
```

[assets/main.ts](assets/main.ts) is a deterministic assertion-friendly version.

Do not call `registerScene` or `startEngine`. `stepScene` directly runs `scene._update()` after
setting the engine's current delta; it submits no GPU work.

## 2. Step deterministically

- Use `stepScene(engine, scene, deltaMs)` for one step.
- Use `runHeadlessSteps(engine, scene, count, deltaMs)` for repeated fixed steps.
- `deltaMs` is milliseconds. `runHeadlessSteps` defaults to `1000 / 60`.
- `scene.fixedDeltaMs` overrides the supplied engine delta when it is greater than zero, just as it
  does in a rendered scene.
- `onBeforeRender` callbacks receive the effective delta in milliseconds.

Keep test inputs fixed and assert state after an exact number of steps. Avoid wall-clock timers,
`requestAnimationFrame` and frame-rate-dependent increments.

## 3. Run headless Havok

Initialize `@babylonjs/havok`, create the world with `createHavokWorld`, then step the scene. Havok
registers its world step as an `onBeforeRender` callback, so `stepScene` advances it naturally.

```ts no-check
import HavokPhysics from "@babylonjs/havok";
import {
    createHavokWorld,
    createNullEngine,
    createPhysicsBody,
    createPhysicsShape,
    createSceneContext,
    createTransformNode,
    disposePhysics,
    disposeScene,
    PhysicsMotionType,
    PhysicsShapeType,
    runHeadlessSteps,
    setPhysicsBodyMass,
    setPhysicsBodyShape,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const engine = createNullEngine();
    const scene = createSceneContext(engine, { defaultRenderTask: false });
    const world = createHavokWorld(scene, await HavokPhysics());

    const bodyNode = createTransformNode("falling-box");
    bodyNode.position.y = 10;
    const body = createPhysicsBody(world, bodyNode, PhysicsMotionType.DYNAMIC);
    const shape = createPhysicsShape(world, {
        type: PhysicsShapeType.BOX,
        parameters: { extents: { x: 1, y: 1, z: 1 } },
    });
    setPhysicsBodyShape(world, body, shape);
    setPhysicsBodyMass(world, body, 1);

    runHeadlessSteps(engine, scene, 60, 1000 / 60);
    console.log(bodyNode.position.y);

    disposePhysics(world);
    disposeScene(scene);
}

main().catch(console.error);
```

Use transform nodes with explicit primitive box, sphere, capsule or cylinder shape parameters.
Mesh and convex-hull colliders require the render-side world-matrix pass and are unsupported by the
null engine. Procedural mesh factories upload geometry immediately and therefore also require a
real engine; do not use them to create headless physics nodes.

## 4. Server, worker and CI patterns

- Keep the simulation module free of DOM types and canvas access.
- Accept serialized inputs, create a fresh engine and scene per isolated test or job, step a known
  number of times, and return plain data.
- In a worker, post snapshots only at chosen boundaries rather than on every internal step.
- For lockstep simulation, use the same `deltaMs`, initial state and deterministic inputs on every
  participant.
- When using navigation without rendering, prefer `createNavMeshFromSources`; see
  `lite-navigation`.

## 5. Cleanup

Call `disposePhysics(world)` for every Havok world before `disposeScene(scene)`. Scene disposal
clears callbacks and scene-owned state, but does not release Havok native worlds.

Do not call `disposeEngine` on a null engine in this version. Its implementation is for real WebGPU
engines and destroys a GPU device and unconfigures surfaces that a null engine does not have. A
null engine owns no GPU resources; dispose its scenes and optional systems instead.

## Don't

- Don't create a canvas, call `createEngine`, or request a WebGPU adapter for simulation-only work.
- Don't leave `defaultRenderTask` enabled. The default task needs surface and GPU state.
- Don't call `registerScene`, `startEngine`, `renderFrame`, `captureScreenshot` or
  `disposeEngine` on a null engine.
- Don't attach materials or expect pixels, draw calls, screenshots or GPU picking.
- Don't use mesh or convex-hull Havok colliders headlessly.
- Don't pass seconds to `stepScene`; its delta is milliseconds.
