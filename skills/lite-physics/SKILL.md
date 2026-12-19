---
name: lite-physics
description: Add Havok rigid-body physics to Babylon Lite - worlds, primitive colliders, aggregates, motion types, impulses, collisions, triggers, raycasts, constraints, character controllers, debug viewing and cleanup. Use when adding gravity, falling or bouncing objects, collision queries, trigger volumes, physical characters, joints, or deterministic physics to a Babylon Lite scene.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Physics with Havok

Use Babylon Lite's standalone Physics V2 functions with the optional `@babylonjs/havok` peer.
Keep rendering and physics objects separate: a mesh is the visible scene node, while a
`PhysicsBody` and `PhysicsShape` are handles owned by a `PhysicsWorld`.

## 1. Install and initialize Havok

Install the peer beside the pinned Lite package:

```bash
npm install --save-exact @babylonjs/lite @babylonjs/havok
```

Load the WASM module yourself, then pass it to `createHavokWorld`. The world registers its physics
step in the scene's `onBeforeRender` update list. Gravity defaults to `{ x: 0, y: -9.81, z: 0 }`.

```ts no-check
import HavokPhysics from "@babylonjs/havok";
import {
    addToScene,
    createBox,
    createEngine,
    createHavokWorld,
    createPbrMaterial,
    createPhysicsAggregate,
    createSceneContext,
    createSphere,
    PhysicsShapeType,
    registerScene,
    startEngine,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);
    const hknp = await HavokPhysics({ locateFile: () => "/HavokPhysics.wasm" });
    const world = createHavokWorld(scene, hknp);

    const floor = createBox(engine, { width: 8, height: 0.5, depth: 8 });
    floor.position.y = -0.25;
    floor.material = createPbrMaterial({ baseColorFactor: [0.25, 0.3, 0.35, 1] });
    addToScene(scene, floor);
    createPhysicsAggregate(world, floor, PhysicsShapeType.BOX, { mass: 0, friction: 0.8 });

    const ball = createSphere(engine, { diameter: 1, segments: 24 });
    ball.position.y = 4;
    ball.material = createPbrMaterial({ baseColorFactor: [0.9, 0.2, 0.1, 1] });
    addToScene(scene, ball);
    createPhysicsAggregate(world, ball, PhysicsShapeType.SPHERE, {
        mass: 1,
        friction: 0.4,
        restitution: 0.7,
    });

    // Add a camera and light as described by `lite-getting-started`.
    await registerScene(scene);
    await startEngine(engine);
}

main().catch(console.error);
```

The complete reusable scene builder in [assets/main.ts](assets/main.ts) avoids importing the
optional peer by accepting the initialized Havok module as a parameter.

## 2. Choose bodies and shapes

Use `createPhysicsAggregate` for the common mesh case. It creates the body, shape, material and mass:

- `mass: 0` creates a `PhysicsMotionType.STATIC` body.
- `mass > 0` creates a `PhysicsMotionType.DYNAMIC` body.
- `PhysicsShapeType.SPHERE`, `BOX`, `CAPSULE` and `CYLINDER` can derive dimensions from the mesh
  bounds and scaling. Override with `radius`, `extents`, `pointA`, `pointB`, `center` or `rotation`.
- `friction` and `restitution` both default to `0.2`.
- Set `startAsleep` to create a sleeping body.

For explicit control, create and connect the parts yourself:

```ts
import {
    createPhysicsBody,
    createPhysicsShape,
    PhysicsMotionType,
    PhysicsShapeType,
    setPhysicsBodyMass,
    setPhysicsBodyShape,
    setPhysicsShapeMaterial,
    type Mesh,
    type PhysicsWorld,
} from "@babylonjs/lite";

export function createDynamicBox(world: PhysicsWorld, mesh: Mesh) {
    const body = createPhysicsBody(world, mesh, PhysicsMotionType.DYNAMIC);
    const shape = createPhysicsShape(world, {
        type: PhysicsShapeType.BOX,
        parameters: { extents: { x: 1, y: 1, z: 1 } },
    });
    setPhysicsBodyShape(world, body, shape);
    setPhysicsShapeMaterial(world, shape, 0.5, 0.1);
    setPhysicsBodyMass(world, body, 2);
    return { body, shape };
}
```

Use `PhysicsMotionType.ANIMATED` for a kinematic body driven by its scene node. Dynamic bodies copy
their simulated transform back to their node after each step. For a moved static or dynamic node,
use `setPhysicsBodyTransform`, or explicitly configure pre-step synchronization with
`setPhysicsBodyPrestepType`.

## 3. Drive and query the simulation

- Apply one-shot momentum with `applyPhysicsImpulse`, or set velocity with
  `setPhysicsBodyLinearVelocity` / `setPhysicsBodyAngularVelocity`.
- Apply a force for one effective physics step with `applyPhysicsBodyForce`.
- Fix the world timestep with `setPhysicsTimestep(world, 1 / 60)` in seconds, or
  `setPhysicsTimestepMs(world, 1000 / 60)` in milliseconds. Pass `0` to use frame delta.
- Run post-integration logic with `onPhysicsAfterStep`; its timestep argument is seconds.
- Call `physicsRaycast` only after at least one physics step so the broadphase exists.
- Use `shapeCast` for swept-volume hits and `shapeProximity` for closest-body queries.

## 4. Collision and trigger events

Collision reporting is opt-in per body:

```ts
import {
    onPhysicsCollision,
    setPhysicsBodyCollisionEventsEnabled,
    type PhysicsBody,
    type PhysicsWorld,
} from "@babylonjs/lite";

export function logCollisions(world: PhysicsWorld, body: PhysicsBody): void {
    setPhysicsBodyCollisionEventsEnabled(world, body, true);
    onPhysicsCollision(world, (event) => {
        if (event.collider === body || event.collidedAgainst === body) {
            console.log(event.type, event.point, event.normal, event.impulse);
        }
    });
}
```

For a trigger volume, call `setPhysicsShapeIsTrigger(world, shape, true)` and subscribe with
`onPhysicsTrigger` or `onPhysicsTriggerBodies`. Both trigger functions return an unsubscribe
function. Collision phases are `STARTED`, `CONTINUED`, `FINISHED`; trigger phases are `ENTERED`,
`EXITED`.

## 5. Constraints and characters

Create joints with `createPhysicsConstraint`. Choose a `PhysicsConstraintType` and provide pivots
and axes in each body's local space. Release a joint with `releasePhysicsConstraint`.

Create a capsule-based character with `createPhysicsCharacterController`. Per physics step:

1. Call `checkSupport`.
2. Choose a desired velocity, optionally with `calculateMovement`.
3. Call `integrate`, or call `moveWithCollisions` with a displacement.
4. Read `getPosition()` and update the visible character node.

Use `setShapeOptions` for crouching without recreating the controller. Call `dispose()` when done.

## 6. Debug and dispose

In a rendered scene, use `createPhysicsViewer`, then `showPhysicsBody` or
`showPhysicsConstraint`. Dispose the viewer with `disposePhysicsViewer`.

Call `disposePhysics(world)` before disposing the scene. Scene disposal only clears its world
discovery list; it does not release Havok worlds. If removing parts individually, call
`removePhysicsBody`, then `releasePhysicsShape` once no body references that shape.

## Don't

- Don't use Babylon.js `PhysicsAggregate`, `HavokPlugin`, `PhysicsImpostor` or `scene.enablePhysics`.
- Don't expect `@babylonjs/lite` to load Havok WASM; initialize `@babylonjs/havok` yourself.
- Don't use a mesh or convex-hull collider in a null-engine simulation; those require render-side
  world matrices. Use explicit primitive shapes.
- Don't expect collisions without `setPhysicsBodyCollisionEventsEnabled`, or triggers without
  `setPhysicsShapeIsTrigger`.
- Don't pass milliseconds to `setPhysicsTimestep`; use seconds there or call
  `setPhysicsTimestepMs`.
- Don't drop a world reference and assume WASM memory is reclaimed. Call `disposePhysics`.
