---
name: web-3d-large-worlds-and-crowds
description: Build large-scale web 3D experiences without floating-point jitter or frame-rate collapse - floating-origin precision for kilometer- and planet-scale worlds, geospatial globe cameras with smooth great-circle flights, baked Vertex Animation Texture (VAT) crowds with thousands of instanced animated characters, streamed huge meshes, and collision inside Gaussian splat captures. Use when building a 3D map, globe, digital twin, open world, stadium or city crowd, or walkthrough of a real-world 3D scan, or when objects jitter far from the origin or many animated characters tank FPS.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.44.0 <1.49.0"
  babylonjs: ">=9.39.0 <9.41.0"
  last-verified: "2026-12-09"
---

# Large worlds, geospatial globes, and animated crowds

Once a web 3D experience grows beyond a single room or a few dozen characters, standard 32-bit
coordinates and CPU skeletal skinning break down: vertices jitter kilometers from `(0, 0, 0)`,
orbital cameras get stuck at the poles of a planet, and 200 animated characters saturate the main
thread. Each scaling wall has a dedicated solution.

Use Babylon Lite (`@babylonjs/lite`) by default for WebGPU apps; fall back to Babylon.js
(`@babylonjs/core`) when WebGL2 support is required.

## 1. Choose the right scaling tool

| Scaling problem | Technique | Babylon Lite API |
|---|---|---|
| Meshes jitter > 5–10 km from origin | Double-precision matrices + floating origin | `createEngine(canvas, { useHighPrecisionMatrix: true, useFloatingOrigin: true })` |
| Physics jitter far from origin | Floating-origin Havok physics | `enableHavokFloatingOrigin(world, radius)` |
| Orbiting & flying across a globe/planet | Geospatial camera + great-circle flight | `createGeospatialCamera`, `attachGeospatialControls`, `flyGeospatialCameraToAsync` |
| Hundreds or thousands of animated characters | Baked Vertex Animation Textures (VAT) + thin instances | `bakeVat`, `attachVat`, `vat.setInstances` |
| Multi-million-triangle static city / terrain | Streamed clustered MeshLoD (`.mlod`) | `loadMeshLoD` (see `lite-asset-loading`) |
| Navigating inside a 3D Gaussian splat scan | Voxelized splat collision | `loadSplatVoxelCollision`, `moveSplatVoxelCamera` |

## 2. Large-world precision (floating origin)

32-bit floats only have ~7 decimal digits of precision. At 10,000 meters from the origin, step size
approaches a millimeter; at Earth radius (`6,378,137` m), vertices jump by half a meter per frame.

Enable **both** `useHighPrecisionMatrix: true` and `useFloatingOrigin: true` when creating the
engine. Positions stay in double precision on the CPU while the renderer subtracts the camera's
origin before uploading 32-bit GPU matrices.

```ts engine=lite
import {
    createEngine,
    createSceneContext,
    enableHavokFloatingOrigin,
    getFloatingOriginOffset,
    type PhysicsWorld,
} from "@babylonjs/lite";

export async function createLargeWorldEngine(canvas: HTMLCanvasElement) {
    // useFloatingOrigin requires useHighPrecisionMatrix: true (throws otherwise).
    const engine = await createEngine(canvas, {
        useHighPrecisionMatrix: true,
        useFloatingOrigin: true,
        msaaSamples: 4,
    });
    const scene = createSceneContext(engine);

    // Read the current camera-centered shift when integrating custom shaders or external data.
    const offset = getFloatingOriginOffset(scene);
    return { engine, scene, offset };
}

export async function enableLargeWorldPhysics(world: PhysicsWorld): Promise<void> {
    // Re-bases Havok bodies whenever the camera leaves the local physics radius.
    await enableHavokFloatingOrigin(world, 2000);
}
```

Do not enable `useFloatingOrigin` without `useHighPrecisionMatrix: true`—Lite throws synchronously.

## 3. Geospatial globe cameras and great-circle flights

A standard arc-rotate camera assumes a flat ground plane and a single global `+Y` up axis. On a
planet or globe, "up" changes with latitude and longitude, zoom sensitivity must scale with
altitude, and flying between cities should follow a great-circle arc with a parabolic hop instead
of cutting through the planet.

```ts engine=lite
import {
    addToScene,
    attachGeospatialControls,
    createGeospatialCamera,
    flyGeospatialCameraToAsync,
    setGeospatialOrientation,
    type GeospatialCamera,
    type SceneContext,
    type Vec3,
} from "@babylonjs/lite";

export function latLonToEcef(latDeg: number, lonDeg: number, radius: number): Vec3 {
    const lat = (latDeg * Math.PI) / 180;
    const lon = (lonDeg * Math.PI) / 180;
    const cosLat = Math.cos(lat);
    return {
        x: radius * cosLat * Math.cos(lon),
        y: radius * Math.sin(lat),
        z: radius * cosLat * Math.sin(lon),
    };
}

export function setupGlobeCamera(
    scene: SceneContext,
    canvas: HTMLCanvasElement,
    planetRadius: number,
): { camera: GeospatialCamera; dispose: () => void } {
    const camera = createGeospatialCamera({ planetRadius });
    setGeospatialOrientation(camera, {
        center: latLonToEcef(47.6, -122.3, planetRadius),
        radius: planetRadius * 2.1,
        pitch: 0.45,
        yaw: 0,
    });

    addToScene(scene, camera);

    const dispose = attachGeospatialControls(camera, canvas, scene, {
        zoomToCursor: true,
        doubleTapAnimationDurationMs: 650,
    });
    return { camera, dispose };
}

export async function flyToCity(
    camera: GeospatialCamera,
    scene: SceneContext,
    latDeg: number,
    lonDeg: number,
    planetRadius: number,
): Promise<void> {
    await flyGeospatialCameraToAsync(camera, scene, {
        center: latLonToEcef(latDeg, lonDeg, planetRadius),
        radius: planetRadius * 0.45,
        pitch: 0.72,
        yaw: 0.25,
        durationMs: 1400,
        centerHopScale: 0.35,
    });
}
```

Pair real Earth-scale globes (`planetRadius = 6_378_137`) with `useHighPrecisionMatrix: true` and
`useFloatingOrigin: true`.

**Babylon.js fallback:** import `GeospatialCamera` from
`@babylonjs/core/Cameras/geospatialCamera`, pass `{ planetRadius }`, and call `camera.flyToAsync`.

```ts engine=babylonjs
import { GeospatialCamera } from "@babylonjs/core/Cameras/geospatialCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";

export async function createBabylonGlobeCamera(
    scene: Scene,
    canvas: HTMLCanvasElement,
    planetRadius: number,
): Promise<GeospatialCamera> {
    const camera = new GeospatialCamera("globe", scene, { planetRadius });
    camera.attachControl(true);
    void canvas;
    await camera.flyToAsync(0, 0.6, planetRadius * 0.6, new Vector3(0, 0, planetRadius), 1200);
    return camera;
}
```

## 4. Animated crowds with Vertex Animation Textures (VAT)

Live skeletal skinning updates bone matrices on the CPU every frame and prevents sharing one draw
call across independently animated instances. **Vertex Animation Textures (VAT)** bake every
animation frame's bone matrices into a GPU texture once; each thin instance then passes a 4-float
playback vector `(fromRow, toRow, timeOffset, fps)` so thousands of characters play different clips
and phases in a **single draw call**.

Call `vat.setInstances(...)` **before** `registerScene(scene)` so the instanced VAT pipeline
compiles with per-instance attributes enabled.

```ts engine=lite
import {
    addToScene,
    attachVat,
    bakeVat,
    onBeforeRender,
    setThinInstances,
    type AnimationGroup,
    type EngineContext,
    type Mesh,
    type SceneContext,
    type VatHandle,
} from "@babylonjs/lite";

export function buildAnimatedCrowd(
    engine: EngineContext,
    scene: SceneContext,
    skinnedMesh: Mesh,
    animationGroups: AnimationGroup[],
    count: number,
): VatHandle {
    // 1. Bake all skeletal animation groups into one GPU texture.
    const baked = bakeVat(engine, skinnedMesh, animationGroups);
    const clipNames = Object.keys(baked.clips);

    // 2. Attach VAT (drops live CPU skeleton skinning on skinnedMesh).
    const vat = attachVat(engine, skinnedMesh, baked, clipNames[0]);

    // 3. Populate thin-instance world transforms and per-instance clip/phase params.
    const matrices = new Float32Array(count * 16);
    const vatParams = new Float32Array(count * 4);
    const cols = Math.ceil(Math.sqrt(count));

    for (let i = 0; i < count; i++) {
        const base = i * 16;
        matrices[base] = 1;
        matrices[base + 5] = 1;
        matrices[base + 10] = 1;
        matrices[base + 12] = (i % cols - cols / 2) * 2.2;
        matrices[base + 14] = (Math.floor(i / cols) - cols / 2) * 2.2;
        matrices[base + 15] = 1;

        const clip = baked.clips[clipNames[i % clipNames.length]!]!;
        vatParams[i * 4 + 0] = clip.fromRow;
        vatParams[i * 4 + 1] = clip.fromRow + clip.frameCount - 1;
        vatParams[i * 4 + 2] = (i * 0.37) % 10; // per-instance phase offset (seconds)
        vatParams[i * 4 + 3] = clip.fps;
    }

    setThinInstances(skinnedMesh, matrices, count);
    vat.setInstances(vatParams); // Call before registerScene().
    addToScene(scene, skinnedMesh);

    onBeforeRender(scene, (deltaMs) => {
        vat.update(deltaMs / 1000);
    });

    return vat;
}
```

Use `vat.setInstancesBlend(Float32Array)` (8 floats per instance) when you need smooth per-instance
cross-fades between two clips (such as idle-to-walk transitions across a crowd). For offline baking
at build time or in a worker, call `prepareVat` and upload the payload with `createVatBakeResult`.
For multi-mesh characters sharing one skeleton, use `bakeVatMany` so identical payloads share one
ref-counted GPU texture.

**Babylon.js fallback:** bake with `VertexAnimationBaker`
(`@babylonjs/core/BakedVertexAnimation/vertexAnimationBaker`) and attach a
`BakedVertexAnimationManager` (`@babylonjs/core/BakedVertexAnimation/bakedVertexAnimationManager`)
to the mesh.

## 5. Walking through 3D Gaussian splat captures

Gaussian splat scans look photorealistic but have no triangle mesh for collision, so cameras fly
straight through walls. Pair a splat asset (see `lite-asset-loading`) with a precomputed voxel
collision grid to keep the camera smoothly sliding along scanned surfaces:

```ts engine=lite
import {
    loadSplatVoxelCollision,
    moveSplatVoxelCamera,
    type FreeCamera,
    type SplatVoxelCollision,
} from "@babylonjs/lite";

export async function loadScanCollision(
    metadataUrl: string,
    signal?: AbortSignal,
): Promise<SplatVoxelCollision> {
    return loadSplatVoxelCollision(metadataUrl, signal);
}

export function stepCameraInsideScan(
    collision: SplatVoxelCollision,
    camera: FreeCamera,
    desiredPosition: [number, number, number],
    cameraRadius = 0.35,
): void {
    const from: [number, number, number] = [camera.position.x, camera.position.y, camera.position.z];
    const resolved = moveSplatVoxelCamera(collision, from, desiredPosition, cameraRadius);
    camera.position.set(resolved[0], resolved[1], resolved[2]);
}
```

## Common mistakes

- Enabling `useFloatingOrigin: true` without `useHighPrecisionMatrix: true`—throws at engine
  creation.
- Calling `vat.setInstances(...)` after `registerScene(scene)`—the VAT shader compiles in
  single-mesh mode unless per-instance mode is enabled before registration.
- Using a standard `ArcRotateCamera` for a globe instead of `GeospatialCamera`, causing gimbal lock
  near the poles and awkward zoom speed near the surface.
- Running Havok physics far from the origin without `enableHavokFloatingOrigin(world, radius)`,
  causing rigid bodies to jitter or tunnel.
- Trying to render hundreds of skinned characters with ordinary glTF clones instead of baking a VAT
  and thin-instancing them.

## Runnable example

[assets/main.ts](assets/main.ts) renders an interactive 3D globe running with high-precision
floating origin, a geospatial camera with drag/zoom controls, thin-instanced landmark beacons
distributed over the sphere, and smooth great-circle flights between landmarks.

## Where to go next

- `lite-performance` / `babylonjs-performance`: GPU frustum culling, thin-instance LOD partners,
  and render-bundle optimization.
- `lite-asset-loading`: streamed clustered MeshLoD (`.mlod`) and Gaussian splat streaming.
- `lite-physics`: Havok rigid bodies, thin-instance physics, and character controllers.
