# @babylonjs/lite API: physics

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addPhysicsShapeChild(world: PhysicsWorld, container: PhysicsShape, child: PhysicsShape, translation?: Vec3, rotation?: Quat, scale?: Vec3): void` — Adds a child shape to a container shape with an explicit local transform.
- `addPhysicsShapeChildFromParent(world: PhysicsWorld, container: PhysicsShape, parentNode: SceneNode, child: PhysicsShape, childNode: SceneNode): void` — Adds a child shape to a container, deriving its local transform from two scene nodes.
- `applyPhysicsBodyForce(world: PhysicsWorld, body: PhysicsBody, force: Vec3, location: Vec3): void` — Applies a force for one fixed physics timestep, matching Babylon.js PhysicsBody.applyForce.
- `applyPhysicsBodyImpulse(body: PhysicsBody, impulse: Vec3, location: Vec3): void` — Applies a world-space impulse to a physics body.
- `applyPhysicsImpulse(world: PhysicsWorld, body: PhysicsBody, impulse: Vec3, point?: Vec3): void` — Apply a one-shot linear impulse (kg·m/s) to a body at a world `point` (defaults to the body's current position / centre of mass), waking it if asleep.
- `calculatePhysicsCharacterMovementToRef(controller: PhysicsCharacterController, deltaTime: number, forwardWorld: Vec3, surfaceNormal: Vec3, currentVelocity: Vec3, surfaceVelocity: Vec3, desiredVelocity: Vec3, upWorld: Vec3, result: Vec3): boolean` — Compute character movement into an existing vector.
- `createHavokWorld(scene: SceneContext, hknp: any, gravity?: Vec3): PhysicsWorld` — Create a Havok physics world and register per-frame stepping on the scene.
- `createHeightFieldShape(world: PhysicsWorld, options: HeightFieldShapeOptions): PhysicsShape` — Create a Havok heightfield collision shape.
- `createPhysicsAggregate(world: PhysicsWorld, node: Mesh, type: PhysicsShapeType, options: PhysicsAggregateOptions): PhysicsAggregate` — Create a physics aggregate: body + shape + material wired together.
- `createPhysicsBody(world: PhysicsWorld, node: SceneNode, motionType: PhysicsMotionType, startsAsleep?: boolean): PhysicsBody` — Creates a rigid body bound to a scene node, adds it to the world, and seeds it with the node's transform.
- `createPhysicsCharacterController(world: PhysicsWorld, position: Vec3, options: PhysicsCharacterControllerOptions): PhysicsCharacterController` — Create a Havok physics character controller.
- `createPhysicsConstraint(world: PhysicsWorld, bodyA: PhysicsBody, bodyB: PhysicsBody, type: PhysicsConstraintType, options?: PhysicsConstraintOptions, limits?: readonly PhysicsConstraintLimit[]): PhysicsConstraint` — Creates and enables a Havok constraint between two physics bodies.
- `createPhysicsShape(world: PhysicsWorld, options: PhysicsShapeOptions): PhysicsShape` — Creates a collision shape from the given options.
- `createPhysicsViewer(scene: SceneContext, world: PhysicsWorld, options?: PhysicsViewerOptions): PhysicsViewer` — Creates a tree-shakable Physics V2 debug viewer for a scene/world pair.
- `disposePhysics(world: PhysicsWorld): void` — Releases tracked constraints and all bodies, unregisters discovery, then releases the native world.
- `disposePhysicsViewer(viewer: PhysicsViewer): void` — Disposes all physics debug meshes and unregisters the viewer update hook.
- `enableHavokFloatingOrigin(world: PhysicsWorld, floatingOriginWorldRadius?: number): Promise<void>` — Opt a Havok world into multi-region floating-origin simulation (Large World Rendering).
- `enableHavokParentedPhysics(world: PhysicsWorld): Promise<void>` — Enable Havok bodies on parented scene nodes and on raw-matrix nodes (`createSceneNodeFromMatrix`).
- `enableHavokThinInstanceAdvancedPhysics(world: PhysicsWorld): void`
- `enableHavokThinInstancePhysics(world: PhysicsWorld, options?: HavokThinInstancePhysicsOptions): Promise<void>` — Enable lazily loaded Havok rigid bodies for meshes with thin-instance matrices.
- `enableHavokThinInstancePhysicsSync(world: PhysicsWorld, options?: HavokThinInstancePhysicsOptions): void` — Enable Havok rigid bodies for meshes with thin-instance matrices synchronously.
- `getPhysicsBodies(world: PhysicsWorld): readonly PhysicsBody[]` — Bodies currently simulated by the world, in creation order.
- `getPhysicsBodyAngularDamping(world: PhysicsWorld, body: PhysicsBody, instanceIndex?: number): number` — Read angular damping from a live body; instance 0 by default.
- `getPhysicsBodyAngularVelocity(world: PhysicsWorld, body: PhysicsBody): Vec3` — Get a body's current angular velocity (rad/s).
- `getPhysicsBodyAngularVelocityToRef(world: PhysicsWorld, body: PhysicsBody, out: Vec3, instanceIndex?: number): Vec3` — Read angular velocity (rad/s) into out and return it.
- `getPhysicsBodyGravityFactor(world: PhysicsWorld, body: PhysicsBody, instanceIndex?: number): number` — Read gravity factor from a live body; instance 0 by default.
- `getPhysicsBodyInstanceCount(body: PhysicsBody): number` — Return the number of native rigid bodies represented by a Lite physics body.
- `getPhysicsBodyLinearDamping(world: PhysicsWorld, body: PhysicsBody, instanceIndex?: number): number` — Read linear damping from a live body; instance 0 by default.
- `getPhysicsBodyLinearVelocity(world: PhysicsWorld, body: PhysicsBody): Vec3` — Get a body's current linear velocity (m/s).
- `getPhysicsBodyLinearVelocityToRef(world: PhysicsWorld, body: PhysicsBody, out: Vec3, instanceIndex?: number): Vec3` — Read linear velocity (m/s) into out and return it.
- `getPhysicsBodyMassPropertiesToRef(world: PhysicsWorld, body: PhysicsBody, out: Required<PhysicsMassProperties>, instanceIndex?: number): Required<PhysicsMassProperties>` — Read native body-local mass properties into existing caller storage, returning out.
- `getPhysicsBodyPrestepType(body: PhysicsBody): PhysicsPrestepType` — JS prestep behavior used when syncing this body's node before simulation.
- `getPhysicsBodyShape(body: PhysicsBody): PhysicsShape | null` — Base shape shared by this body's instances, or null; advanced per-instance shapes are not reported.
- `getPhysicsBodyWorld(body: PhysicsBody): PhysicsWorld` — Original owning world, including after body removal or world disposal.
- `getPhysicsCharacterControllerBody(controller: PhysicsCharacterController): PhysicsBody` — Return the Havok body backing a character controller.
- `getPhysicsConstraintDebug(constraint: PhysicsConstraint): PhysicsConstraintDebug` — Cached viewer data for a constraint.
- `getPhysicsConstraints(world: PhysicsWorld): readonly PhysicsConstraint[]` — Constraints created in this world and not released, in creation order.
- `getPhysicsGravity(world: PhysicsWorld, worldPosition?: Vec3): Vec3` — Returns the world's current gravity vector, or a specific region's when `worldPosition` is given.
- `getPhysicsShapeChildCount(world: PhysicsWorld, shape: PhysicsShape): number` — Read a live container shape's child count; zero for other shape types.
- `getPhysicsShapeDensity(world: PhysicsWorld, shape: PhysicsShape): number` — Read the region-independent density of a live shape.
- `getPhysicsShapeFilterCollideMask(world: PhysicsWorld, shape: PhysicsShape): number` — Read a live shape's collide mask.
- `getPhysicsShapeFilterMembershipMask(world: PhysicsWorld, shape: PhysicsShape): number` — Read a live shape's membership mask.
- `getPhysicsShapeMaterialToRef(world: PhysicsWorld, shape: PhysicsShape, out: PhysicsShapeMaterial): PhysicsShapeMaterial` — Read material into out and return it.
- `getPhysicsShapeParameters(shape: PhysicsShape): Readonly<PhysicsShapeParameters> | null` — Cached primitive parameters by reference; caller mutation does not change native geometry.
- `getPhysicsShapeType(shape: PhysicsShape): PhysicsShapeType` — Cached collision geometry type.
- `getPhysicsTimestep(world: PhysicsWorld): number` — Returns the world's fixed simulation timestep in **seconds** (`0` means the real per-frame delta is used).
- `getPhysicsTimestepMs(world: PhysicsWorld): number` — Returns the world's fixed simulation timestep in **milliseconds** (`0` means the real per-frame delta is used).
- `getPhysicsVelocityLimits(world: PhysicsWorld): { maxLinear: number; maxAngular: number; }` — Returns the world's current maximum linear and angular speed limits.
- `getPhysicsWorlds(scene: SceneContext): readonly PhysicsWorld[]` — Worlds created for this scene and not yet disposed, in creation order.
- `hidePhysicsBody(viewer: PhysicsViewer, body: PhysicsBody): boolean` — Hides a body that was previously shown with `showPhysicsBody`.
- `hidePhysicsConstraint(viewer: PhysicsViewer, constraint: PhysicsConstraintDebug): boolean` — Hide a previously shown constraint by its stable debug object, returning whether it was shown.
- `isPhysicsConstraintEnabled(world: PhysicsWorld, constraint: PhysicsConstraint): boolean` — Read native enabled state; requires membership in the live world's constraint list.
- `lockPhysicsBodyRotationAxes(world: PhysicsWorld, body: PhysicsBody, axes: readonly PhysicsRotationAxis[]): void` — Lock angular motion around selected body-local axes.
- `onPhysicsAfterStep(world: PhysicsWorld, cb: (timestep: number) => void): void` — Registers a callback to run after each physics step, once dynamic body transforms have been synced back to their nodes and before the frame is rendered.
- `onPhysicsCollision(world: PhysicsWorld, cb: (info: PhysicsCollisionInfo) => void): void` — Register a callback invoked once per collision event after each physics step.
- `onPhysicsTrigger(world: PhysicsWorld, cb: (info: PhysicsTriggerInfo) => void): () => void` — Register a callback invoked once per trigger event after each physics step.
- `onPhysicsTriggerBodies(world: PhysicsWorld, cb: (info: PhysicsTriggerBodyInfo) => void): () => void` — Register a trigger callback that also resolves both participating Havok bodies.
- `physicsRaycast(world: PhysicsWorld, from: Vec3, to: Vec3, query?: RaycastQuery): RaycastResult` — Cast a ray from `from` to `to` and return the first body it hits.
- `releasePhysicsConstraint(world: PhysicsWorld, constraint: PhysicsConstraint): void` — Disable and release a constraint's native handle.
- `releasePhysicsShape(world: PhysicsWorld, shape: PhysicsShape): void` — Release a collision shape's native handle, freeing its WASM memory.
- `removePhysicsBody(world: PhysicsWorld, body: PhysicsBody): void` — Remove a single body from the world and release its native handle (the per-frame step skips it from now on).
- `setPhysicsBodyAngularDamping(world: PhysicsWorld, body: PhysicsBody, value: number): void` — Set region-independent angular damping on all instances of a live body.
- `setPhysicsBodyAngularVelocity(world: PhysicsWorld, body: PhysicsBody, velocity: Vec3): void` — Set a body's angular velocity (rad/s).
- `setPhysicsBodyCollisionEventsEnabled(world: PhysicsWorld, body: PhysicsBody, enabled: boolean): void` — Enable or disable collision-event reporting for a single body by setting its Havok event mask.
- `setPhysicsBodyGravityFactor(world: PhysicsWorld, body: PhysicsBody, value: number): void` — Set the multiplier of regional gravity on all instances of a live body.
- `setPhysicsBodyLinearDamping(world: PhysicsWorld, body: PhysicsBody, value: number): void` — Set region-independent linear damping on all instances of a live body.
- `setPhysicsBodyLinearVelocity(world: PhysicsWorld, body: PhysicsBody, velocity: Vec3): void` — Set a body's linear velocity (m/s) directly — e.g. to impart a throw velocity on release.
- `setPhysicsBodyMass(world: PhysicsWorld, body: PhysicsBody, mass: number, centerOfMass?: Vec3): void` — Sets a body's mass, preserving the shape-derived inertia tensor, centre of mass, inertia orientation, and active rotation-axis locks (matching Babylon.js `HavokPlugin` — only the mass scalar is overridden).
- `setPhysicsBodyMassProperties(world: PhysicsWorld, body: PhysicsBody, properties: PhysicsMassProperties): void` — Sets a body's mass properties, preserving Havok's shape-derived values for omitted fields and reapplying active rotation-axis locks.
- `setPhysicsBodyMotionType(world: PhysicsWorld, body: PhysicsBody, motionType: PhysicsMotionType): void` — Switch a body's motion type at runtime (e.g.
- `setPhysicsBodyPreStep(body: PhysicsBody, enabled: boolean): void` — Enable or disable pre-step synchronization from a node transform to its Havok body.
- `setPhysicsBodyPrestepType(body: PhysicsBody, type: PhysicsPrestepType): void` — Sets how a moved transform node is propagated to its physics body before each step.
- `setPhysicsBodyShape(world: PhysicsWorld, body: PhysicsBody, shape: PhysicsShape): void` — Assigns a collision shape to a body.
- `setPhysicsBodyTransform(world: PhysicsWorld, body: PhysicsBody, position: Vec3, rotation: Quat): void` — Teleport a body to a world position + orientation (a pure transform set — velocities are left unchanged).
- `setPhysicsConstraintEnabled(world: PhysicsWorld, constraint: PhysicsConstraint, enabled: boolean): void` — Set native enabled state; requires membership in the live world's constraint list.
- `setPhysicsGravity(world: PhysicsWorld, gravity: Vec3, worldPosition?: Vec3): void` — Sets gravity for the world, or for a single region when `worldPosition` is given.
- `setPhysicsShapeFilterCollideMask(world: PhysicsWorld, shape: PhysicsShape, collideMask: number): void` — Sets the Havok filter collide mask for a collision shape.
- `setPhysicsShapeFilterMembershipMask(world: PhysicsWorld, shape: PhysicsShape, membershipMask: number): void` — Sets the Havok filter membership mask for a collision shape.
- `setPhysicsShapeIsTrigger(world: PhysicsWorld, shape: PhysicsShape, isTrigger: boolean): void` — Flag a collision shape as a trigger volume (or clear the flag).
- `setPhysicsShapeMaterial(world: PhysicsWorld, shape: PhysicsShape, friction: number, restitution: number, staticFriction?: number): void` — Sets a shape's surface material properties.
- `setPhysicsTimestep(world: PhysicsWorld, dt: number): void` — Sets the fixed simulation timestep used by each world step, in **seconds**.
- `setPhysicsTimestepMs(world: PhysicsWorld, fixedDeltaMs: number): void` — Sets the fixed simulation timestep used by each world step, in **milliseconds** (matching `SceneContext.fixedDeltaMs`).
- `setPhysicsVelocityLimits(world: PhysicsWorld, maxLinear: number, maxAngular: number): void` — Clamps the maximum linear and angular speeds of bodies in the world.
- `shapeCast(world: PhysicsWorld, query: ShapeCastQuery): ShapeCastResult` — Sweep a shape from `startPosition` to `endPosition` (orientation fixed) and return the first body it hits.
- `shapeProximity(world: PhysicsWorld, query: ShapeProximityQuery): ShapeProximityResult` — Find the closest point between a query shape and the nearest body in the world.
- `showPhysicsBody(viewer: PhysicsViewer, body: PhysicsBody): Mesh | null` — Shows a Havok Physics V2 body as a wireframe debug mesh.
- `showPhysicsConstraint(viewer: PhysicsViewer, constraint: PhysicsConstraintDebug): Mesh[]` — Shows a simplified Physics V2 constraint overlay: local axes (with arrowheads) plus angular-limit disks.
- `unlockPhysicsBodyRotationAxes(world: PhysicsWorld, body: PhysicsBody, axes: readonly PhysicsRotationAxis[]): void` — Unlock angular motion around selected body-local axes.

## Constants

- `const CharacterSupportedState: { /** No surface within reach. */ readonly UNSUPPORTED: 0; /** Touching a surface too steep to stand on; the character slides. */ readonly SLIDING: 1; /** Standing on a walkable surface. */ readonly SUPPORTED: 2; }` — Contact state of the character against the geometry beneath it.
  - `type CharacterSupportedState = (typeof CharacterSupportedState)[keyof typeof CharacterSupportedState]`
- `const PhysicsConstraintAxis: { readonly LINEAR_X: 0; readonly LINEAR_Y: 1; readonly LINEAR_Z: 2; readonly ANGULAR_X: 3; readonly ANGULAR_Y: 4; readonly ANGULAR_Z: 5; readonly LINEAR_DISTANCE: 6; }` — Axis addressed by a Physics V2 constraint limit.
  - `type PhysicsConstraintAxis = (typeof PhysicsConstraintAxis)[keyof typeof PhysicsConstraintAxis]`
- `const PhysicsConstraintType: { readonly BALL_AND_SOCKET: 1; readonly DISTANCE: 2; readonly HINGE: 3; readonly SLIDER: 4; readonly LOCK: 5; readonly PRISMATIC: 6; readonly SIX_DOF: 7; }` — Type of Havok Physics V2 constraint.
  - `type PhysicsConstraintType = (typeof PhysicsConstraintType)[keyof typeof PhysicsConstraintType]`
- `const PhysicsMotionType: { readonly STATIC: 0; readonly ANIMATED: 1; readonly DYNAMIC: 2; }` — How a body moves: `STATIC` (immovable), `ANIMATED` (driven by the node transform), or `DYNAMIC` (simulated).
  - `type PhysicsMotionType = (typeof PhysicsMotionType)[keyof typeof PhysicsMotionType]`
- `const PhysicsPrestepType: { readonly DISABLED: 0; readonly TELEPORT: 1; readonly ACTION: 2; }` — How a moved transform node is propagated to its physics body before each step.
  - `type PhysicsPrestepType = (typeof PhysicsPrestepType)[keyof typeof PhysicsPrestepType]`
- `const PhysicsShapeType: { readonly SPHERE: 0; readonly CAPSULE: 1; readonly CYLINDER: 2; readonly BOX: 3; readonly CONVEX_HULL: 4; readonly CONTAINER: 5; readonly MESH: 6; readonly HEIGHTFIELD: 7; }` — Geometry type of a physics collision shape.
  - `type PhysicsShapeType = (typeof PhysicsShapeType)[keyof typeof PhysicsShapeType]`

## Classes

- `class CharacterCollisionObservable` — Minimal single-event observable used by `PhysicsCharacterController` for collision callbacks.
- `class PhysicsCharacterController` — A physics-driven character controller.

## Interfaces

- `interface HavokThinInstancePhysicsOptions` — Options for enabling Havok thin-instance rigid bodies.
- `interface HeightFieldShapeOptions` — Options for `createHeightFieldShape`.
- `interface PhysicsAggregate` — A body and its shape wired together, as produced by `createPhysicsAggregate`.
- `interface PhysicsAggregateOptions` — Options for `createPhysicsAggregate`: mass, material (friction/restitution), and optional shape geometry overrides.
- `interface PhysicsBody` — Opaque handle to a Havok rigid body, bound to a scene node and a motion type.
- `interface PhysicsCharacterControllerOptions` — Options describing the character's collision capsule.
- `interface PhysicsCollisionInfo` — A single collision event reported by Havok after a physics step.
- `interface PhysicsConstraint` — Opaque handle to a Havok constraint between two bodies.
- `interface PhysicsConstraintDebug` — Minimal constraint debug data consumed by the Lite PhysicsViewer.
- `interface PhysicsConstraintLimit` — Limit options used by 6DoF constraints.
- `interface PhysicsConstraintOptions` — Pivot/axis options used to create a physics constraint.
- `interface PhysicsMassProperties` — Mass properties applied to a physics body.
- `interface PhysicsShape` — Opaque handle to a Havok collision shape.
- `interface PhysicsShapeMaterial` — Readback of a shape's dynamic friction, static friction, and restitution.
- `interface PhysicsShapeOptions` — Options for `createPhysicsShape`: the shape type plus its geometry parameters.
- `interface PhysicsShapeParameters` — Geometry parameters describing a collision shape; which fields apply depends on the shape type.
- `interface PhysicsTriggerBodyInfo extends PhysicsTriggerInfo` — Trigger event including the two participating bodies.
- `interface PhysicsTriggerInfo` — A single trigger-volume event reported by Havok after a physics step.
- `interface PhysicsViewer` — Pure-state handle for Havok Physics V2 debug rendering.
- `interface PhysicsViewerOptions` — Options used when creating a physics debug viewer.
- `interface PhysicsWorld` — Pure-state handle to a Havok physics world: the WASM module, the native world, its bodies, and the timestep.
- `interface RaycastQuery` — Query parameters for `physicsRaycast`.
- `interface RaycastResult` — Result of a `physicsRaycast` query.
- `interface ShapeCastQuery` — Query parameters for `shapeCast`.
- `interface ShapeCastResult` — Result of a `shapeCast` query.
- `interface ShapeProximityQuery` — Query parameters for `shapeProximity`.
- `interface ShapeProximityResult` — Result of a `shapeProximity` query.

## Types

- `type PhysicsRotationAxis = "x" | "y" | "z"` — Body-local axis whose angular motion may be locked.

