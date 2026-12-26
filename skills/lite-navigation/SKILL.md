---
name: lite-navigation
description: Build and query navigation in Babylon Lite with Recast or Navcat - procedural navmeshes, paths, snapping, crowds, dynamic obstacles, off-mesh connections, deterministic random points, offline Navcat generation and cleanup. Use when adding AI pathfinding, walkable surfaces, crowd agents, obstacle avoidance, server-side route queries, or baked navigation assets.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-26"
---

# Navigation with Recast and Navcat

Choose one backend per navigation dataset:

- **Recast** builds a navmesh at runtime, supports crowds and tile-cache obstacles, and lazily loads
  its bundled WASM through `createNavigationPluginAsync`.
- **Navcat** loads an owned, versioned JSON navmesh for query-only runtime use. Generate the JSON
  ahead of time with `generateNavcatMesh`; ordinary query bundles do not load its generator.

## 1. Build a Recast navmesh

Build from visible Lite meshes with `createNavMesh`, or from caller-owned CPU geometry with
`createNavMeshFromSources`. The latter works without a render scene and avoids creating hidden GPU
meshes. [assets/main.ts](assets/main.ts) demonstrates a procedural square.

```ts
import {
    computePath,
    createNavigationPluginAsync,
    createNavMeshFromSources,
    disposeNavigationPlugin,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const nav = await createNavigationPluginAsync();
    try {
        createNavMeshFromSources(
            nav,
            [{
                positions: [-5, 0, -5, 5, 0, -5, 5, 0, 5, -5, 0, 5],
                indices: [0, 1, 2, 0, 2, 3],
            }],
            {
                cs: 0.2,
                ch: 0.1,
                walkableSlopeAngle: 45,
                walkableHeight: 1.8,
                walkableClimb: 0.4,
                walkableRadius: 0.3,
            },
        );
        console.log(computePath(nav, { x: -4, y: 0, z: -4 }, { x: 4, y: 0, z: 4 }));
    } finally {
        disposeNavigationPlugin(nav);
    }
}

main().catch(console.error);
```

By default, mesh and source index winding is reversed for Lite's left-handed coordinates. Set
`doNotReverseIndices: true` only when the input is already right-handed with the required winding.
For visible meshes, `createNavMesh` uses their CPU positions, indices and current `worldMatrix`.

Use `tileSize` for a tiled navmesh. Set `maxObstacles > 0` to build a tile cache; the implementation
defaults its tile size to `32` and expected layers per tile to `1` when those are omitted.

## 2. Query Recast safely

Every query takes the navigation plugin first; positions are `Vec3` objects (`{ x, y, z }`).

- `findClosestPointWithin(nav, position, halfExtents)` snaps a point and returns `null` when it can't.
- `computePath(nav, start, end)` returns a snapped path, or an empty array when path computation fails.
- `raycast(nav, start, end)` matches Babylon.js Addons: `hit` is true only for a wall strictly
  between the endpoints.
- `navRayBlocked(nav, start, end)` fails closed. It returns true for an unresolved start, a wall at
  the origin, or any result that does not prove the whole segment is clear.
- `findRandomPoint(nav)` and `findRandomPointAroundCircle(nav, position, radius)` pick random
  points. Call `setNavigationRandomSeed(nav, seed)` first when the sequence must be reproducible.

`getClosestPoint(nav, position)` uses a fixed one-unit search box and does not expose query failure. Prefer
`findClosestPointWithin` when the input may be far from the navmesh.

## 3. Crowds and obstacles

Crowds are explicit and deterministic; they are not connected to the scene render loop.

```ts
import {
    addAgent,
    agentGoto,
    createNavCrowd,
    getAgentPosition,
    updateNavCrowd,
    type NavigationPlugin,
} from "@babylonjs/lite";

export function createWalker(nav: NavigationPlugin) {
    const crowd = createNavCrowd(nav, 32, 0.6);
    const index = addAgent(crowd, { x: 0, y: 0, z: 0 }, {
        radius: 0.3,
        height: 1.8,
        maxAcceleration: 8,
        maxSpeed: 3,
        collisionQueryRange: 1.2,
        pathOptimizationRange: 3,
        separationWeight: 1,
    });
    agentGoto(crowd, index, { x: 8, y: 0, z: 2 });
    updateNavCrowd(crowd, 1 / 60);
    return getAgentPosition(crowd, index);
}
```

Call `updateNavCrowd(crowd, dt)` with **seconds**, then copy `getAgentPosition` into the visible
character node. For runtime obstacles, build with `maxObstacles > 0`, then use `addBoxObstacle` or
`addCylinderObstacle`. Remove the returned handle with `removeObstacle`. These calls fully update
the tile cache before returning.

Supply `offMeshConnections` in `NavMeshParameters` to bake jump, teleport or ladder links.

## 4. Generate and query Navcat

Navcat generation expects right-handed, counter-clockwise geometry. For Lite meshes,
`extractNavcatGeometry` transforms supported static triangle meshes into that representation.

```ts
import {
    createNavcatManager,
    disposeNavcatManager,
    findNavcatNearestPoly,
    findNavcatPath,
    generateNavcatMesh,
    type NavcatGeometry,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const geometry: NavcatGeometry = {
        positions: new Float64Array([-5, 0, 5, 5, 0, 5, 5, 0, -5, -5, 0, -5]),
        indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
    };
    const json = await generateNavcatMesh(geometry);
    const manager = await createNavcatManager(json);
    try {
        const start = findNavcatNearestPoly(manager, { x: -4, y: 0, z: -4 });
        if (!start.success) return;
        const path = findNavcatPath(manager, start.location.position, { x: 4, y: 0, z: 4 });
        if (path.success) console.log(path.complete, path.points);
    } finally {
        disposeNavcatManager(manager);
    }
}

main().catch(console.error);
```

A Navcat path may be partial: require both `success` and `complete` before treating the destination
as reachable. Locations are owned by their manager and graph revision; reacquire them after
`replaceNavcatMesh`. Use `moveAlongNavcatSurface` for constrained movement and `raycastNavcat` for
surface traversal. Add explicit links with `addNavcatConnection`.

## 5. Debug and dispose

- Recast: call `createDebugNavMeshGeometry`; render the returned positions, normals and indices
  yourself.
- Navcat: call `createNavcatDebugGeometry`; its CPU arrays are caller-owned.
- Always call `disposeNavigationPlugin` before rebuilding or dropping Recast; its native query,
  navmesh and tile-cache objects are not reclaimed by JavaScript garbage collection.
- Call `disposeNavcatManager` for Navcat. It is idempotent; later queries throw.

## Don't

- Don't use Babylon.js `RecastJSPlugin`, `NavigationPlugin`, `Crowd` classes or `scene.navigation`.
- Don't call crowd updates with milliseconds; `updateNavCrowd` takes seconds.
- Don't add dynamic obstacles to a solo or plain tiled navmesh. Build with `maxObstacles > 0`.
- Don't assume `getClosestPoint` signals a miss; use `findClosestPointWithin`.
- Don't treat `findNavcatPath(...).success` as proof that the whole destination was reached; check
  `complete`.
- Don't mix Recast obstacle/crowd handles with a Navcat manager.
