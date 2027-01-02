# @babylonjs/lite API: navigation

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addAgent(crowd: NavCrowd, position: Vec3, params: AgentParameters): number` — Add an agent to the crowd.
- `addBoxObstacle(plugin: NavigationPlugin, position: Vec3, halfExtents: Vec3, angle: number): ObstacleHandle | null` — Add a box obstacle to a tile-cache navmesh.
- `addCylinderObstacle(plugin: NavigationPlugin, position: Vec3, radius: number, height: number): ObstacleHandle | null` — Add a cylinder obstacle to a tile-cache navmesh.
- `addNavcatConnection(manager: NavcatManager, options: NavcatConnectionOptions): Promise<NavcatConnection>` — Add a connection.
- `agentGoto(crowd: NavCrowd, index: number, destination: Vec3): void` — Request the agent to move toward a world target (constrained by navmesh).
- `computePath(plugin: NavigationPlugin, start: Vec3, end: Vec3): Vec3[]` — Compute a path between two world positions, snapped to the navmesh.
- `createDebugNavMeshGeometry(plugin: NavigationPlugin): { positions: Float32Array; normals: Float32Array; indices: Uint32Array; positionsHash: number; }` — Extract debug visualization geometry from the generated navmesh.
- `createNavcatDebugGeometry(manager: NavcatManager, options?: NavcatDebugOptions): Promise<NavcatDebugGeometry[]>` — Create owned CPU debug arrays; caller owns rendering and GPU cleanup.
- `createNavcatManager(json: string, options?: NavcatOptions): Promise<NavcatManager>` — Load an exclusively owned versioned Navcat 0.4.1 asset.
- `createNavCrowd(plugin: NavigationPlugin, maxAgents: number, maxAgentRadius: number): NavCrowd` — Create a crowd attached to the navmesh.
- `createNavigationPluginAsync(options?: { locateFile?: (url: string) => string; }): Promise<NavigationPlugin>` — Create a navigation plugin.
- `createNavMesh(plugin: NavigationPlugin, meshes: Mesh[], params: NavMeshParameters): void` — Build a navmesh from one or more meshes.
- `createNavMeshFromSources(plugin: NavigationPlugin, sources: NavMeshSource[], params: NavMeshParameters): void` — Build a navmesh from raw CPU geometry sources.
- `disposeNavcatManager(manager: NavcatManager): void` — Idempotently release owned mesh data and callback references.
- `disposeNavigationPlugin(plugin: NavigationPlugin): void` — Release the native navmesh resources a plugin holds: the navmesh query, the navmesh, and the tile cache (if one was built).
- `exportNavcatMesh(manager: NavcatManager): string` — Export a fresh versioned asset string, including current connections.
- `extractNavcatGeometry(meshes: readonly Mesh[]): NavcatGeometry` — Extract selected static CPU triangles, transformed to RH/CCW world geometry for Navcat.
- `findClosestPointWithin(plugin: NavigationPlugin, position: Vec3, halfExtents: Vec3): Vec3 | null` — Snap a position to the closest point on the navmesh within a search box, or null when no part of the mesh lies inside it.
- `findClosestPointWithinInto(plugin: NavigationPlugin, position: Vec3, halfExtents: Vec3, out: Vec3): boolean` — `findClosestPointWithin` without per-call result-wrapper allocation: writes the snapped point into `out` and returns whether the query succeeded.
- `findNavcatNearestPoly(manager: NavcatManager, point: Vec3, halfExtents?: Vec3): NavcatNearestResult` — Find a passing polygon within axis-aligned half extents in Lite coordinates.
- `findNavcatPath(manager: NavcatManager, start: Vec3, end: Vec3, halfExtents?: Vec3, options?: NavcatPathOptions): NavcatPathResult` — Find a complete or partial straight path.
- `findRandomPoint(plugin: NavigationPlugin): Vec3` — Return any random point on the navmesh.
- `findRandomPointAroundCircle(plugin: NavigationPlugin, position: Vec3, radius: number): Vec3` — Return a random point on the navmesh inside a circle of `radius` around `position`.
- `generateNavcatMesh(geometry: NavcatGeometry, options?: NavcatBuildOptions): Promise<string>` — Generate a versioned RH Navcat JSON asset.
- `getAgentPosition(crowd: NavCrowd, index: number): Vec3` — Get the current world position of an agent.
- `getAgentVelocity(crowd: NavCrowd, index: number): Vec3` — Get the current world-space velocity of an agent.
- `getClosestPoint(plugin: NavigationPlugin, position: Vec3): Vec3` — Snap a position to the closest point on the navmesh.
- `getNavigationRandomSeed(plugin: NavigationPlugin): number` — Get the current seed used by Recast's randomized queries.
- `isNavcatConnectionConnected(manager: NavcatManager, connection: NavcatConnection): Promise<boolean>` — Whether a current owned connection has attached to both surface polygons.
- `moveAlongNavcatSurface(manager: NavcatManager, start: NavcatLocation, end: Vec3): NavcatMoveResult` — Constrain movement to the surface and return a new location.
- `navRayBlocked(plugin: NavigationPlugin, start: Vec3, end: Vec3): boolean` — Strict walkability ray: `true` when the straight segment from `start` to `end` is NOT provably clear on the navmesh.
- `navRayBlockedFast(plugin: NavigationPlugin, start: Vec3, end: Vec3): boolean` — `navRayBlocked` without per-call wrapper allocation.
- `raycast(plugin: NavigationPlugin, start: Vec3, end: Vec3): { hit: boolean; hitPoint?: Vec3; }` — Cast a 'walkability' ray on the navmesh from `start` to `end`.
- `raycastNavcat(manager: NavcatManager, start: NavcatLocation, end: Vec3): NavcatRaycastResult` — Cast across the polygon surface.
- `removeNavcatConnection(manager: NavcatManager, connection: NavcatConnection): Promise<boolean>` — Remove a current owned connection; stale/foreign/already removed handles return false.
- `removeObstacle(plugin: NavigationPlugin, obstacle: ObstacleHandle): void` — Remove an obstacle previously added by `addBoxObstacle` / `addCylinderObstacle`.
- `replaceNavcatMesh(manager: NavcatManager, json: string): void` — Atomically replace the owned mesh; invalid JSON leaves the previous graph intact.
- `setNavcatFilter(manager: NavcatManager, filter: NavcatFilter | null): void` — Copy filter options, preserving callback identity.
- `setNavigationRandomSeed(plugin: NavigationPlugin, seed: number): void` — Set the seed used by Recast's randomized queries (e.g.
- `updateNavCrowd(crowd: NavCrowd, dt: number): void` — Advance the crowd simulation by `dt` seconds.
- `updateNavMeshObstacles(plugin: NavigationPlugin): void` — Run `tileCache.update()` until all pending obstacle requests are resolved.

## Interfaces

- `interface AgentParameters` — Crowd agent parameters.
- `interface NavcatBuildOptions` — Physical solo-mesh settings; radius/height/climb are converted to voxel counts.
- `interface NavcatConnection` — Owned connection identity; SDK pool ID 0 is valid.
- `interface NavcatConnectionOptions` — Explicit connection between two surface positions in Lite coordinates.
- `interface NavcatDebugGeometry` — Caller-owned CPU debug primitive in Lite coordinates.
- `interface NavcatDebugOptions` — Optional mesh/link/search overlays.
- `interface NavcatFilter` — Synchronous query callbacks receive borrowed views; copy retained values and do not reenter navigation.
- `interface NavcatGeometry` — Caller-owned RH/CCW triangles ready for Navcat generation.
- `interface NavcatLocation` — A polygon location, valid only for its creating manager and graph revision.
- `interface NavcatManager` — Optional, exclusively owned Navcat backend.
- `interface NavcatOptions` — Creation-time defaults; values are copied by the factory.
- `interface NavcatPathOptions` — Optional search-debugging retention; ordinary paths release the SDK search graph.
- `interface NavcatPathResult` — A successful path may be partial; check complete before treating the destination as reachable.
- `interface NavcatRaycastResult` — Surface raycast snapshot; fraction is 1 and normal is zero on a miss.
- `interface NavCrowd` — Pure-state handle for a crowd.
- `interface NavigationPlugin` — Pure-state handle for the navigation plugin.
- `interface NavMeshParameters` — NavMesh build parameters (Recast solo / tiled / tile-cache navmesh config).
- `interface NavMeshSource` — A single mesh source for navmesh construction.
- `interface ObstacleHandle` — Opaque handle returned by `addBoxObstacle` / `addCylinderObstacle`.

## Types

- `type NavcatMoveResult = { success: false; } | { success: true; location: NavcatLocation; visited: number[]; }` — Surface-constrained movement snapshot.
- `type NavcatNearestResult = { success: false; } | { success: true; location: NavcatLocation; }` — Nearest-polygon lookup can fail when no passing polygon is within the extents.

