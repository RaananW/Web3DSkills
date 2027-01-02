---
name: lite-particles
description: Add particle effects to Babylon Lite with Node Particle Editor (NPE) graphs - parsing snippets or inline graph JSON, building particle sets, textures, start/stop and draining, emitters that follow meshes, blend modes, update speed and emit rate, manual stepping, and 2D sprite-renderer particles. Use when adding fire, smoke, sparks, fountains, trails, explosions or other particle systems to a Lite scene, porting a Babylon.js ParticleSystem or Node Particle snippet, or rendering particles in a pure 2D Lite renderer.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Particles with Node Particle graphs

Babylon Lite runs CPU particle systems described by **Node Particle Editor (NPE) graphs**. There is
no `new ParticleSystem`, `GPUParticleSystem` or `ParticleHelper`, and no function that builds a system
from emitter options. Every system comes from a graph:

1. Get a graph: a Node Particle Editor snippet ID, saved NPE JSON, or a graph object you write.
2. Build it into a `NodeParticleSet` (one `ParticleSystem` per `SystemBlock`).
3. Make sure each system has a texture.
4. Register the set with the scene, then `registerScene` and `startEngine` as usual.

[assets/main.ts](assets/main.ts) is a complete procedural example (a fountain plus an emitter that
follows a moving mesh). [assets/fountain-graph.ts](assets/fountain-graph.ts) is a small hand-written
graph you can copy. [references/graph-format.md](references/graph-format.md) lists the supported
blocks, contextual inputs and serialized fields.

## Load a graph from the Node Particle Editor

```ts
import {
    addToScene,
    createArcRotateCamera,
    createEngine,
    createSceneContext,
    parseNodeParticleSetFromSnippet,
    registerNodeParticleSet,
    registerScene,
    startEngine,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);
    addToScene(scene, createArcRotateCamera(-Math.PI / 2, 1.2, 6, { x: 0, y: 1, z: 0 }));

    // "#ABC123#4" style IDs come from the Node Particle Editor's "Save to snippet server".
    const set = await parseNodeParticleSetFromSnippet(engine, scene, "#ABC123#4", {
        emitter: { x: 0, y: 0, z: 0 },
        textureBaseUrl: "https://playground.babylonjs.com/",
    });
    for (const system of set.systems) {
        if (!system.texture) throw new Error(`Particle system ${system.name ?? ""} has no texture`);
    }
    registerNodeParticleSet(scene, set);

    await registerScene(scene);
    await startEngine(engine);
}

main().catch(console.error);
```

- To avoid the network, pass the saved graph as `json` (a string or object). The snippet ID is then
  ignored: `parseNodeParticleSetFromSnippet(engine, scene, "", { json: savedGraph })`.
- `json` is the inner `nodeParticle` payload (the object with a `blocks` array), not the snippet
  server's envelope.
- Relative texture URLs inside the graph resolve against `textureBaseUrl`. Graphs converted from the
  Babylon.js playground usually reference `textures/flare.png`, so use
  `https://playground.babylonjs.com/` or host the texture yourself.
- `parseNodeParticleSetFromSnippet` also normalizes graph plumbing (Teleport, Elbow, Debug and
  LocalVariable blocks). When you parse a graph yourself, call
  `await normalizeNodeParticleGraph(parseNodeParticleSource(json))` before building if it might contain
  those blocks.

## Build a graph you wrote

```ts
import {
    buildNodeParticleSet,
    createTexture2DFromPixels,
    parseNodeParticleSource,
    registerNodeParticleSet,
    type EngineContext,
    type SceneContext,
} from "@babylonjs/lite";

export async function addSparks(engine: EngineContext, scene: SceneContext, graphJson: unknown): Promise<void> {
    const graph = parseNodeParticleSource(graphJson);
    const set = await buildNodeParticleSet(engine, scene, graph, { emitter: { x: 0, y: 0.5, z: 0 } });
    const white = createTexture2DFromPixels(engine, new Uint8Array([255, 255, 255, 255]), 1, 1);
    for (const system of set.systems) system.texture ??= white;
    registerNodeParticleSet(scene, set);
}
```

`buildNodeParticleSet` waits for every texture in the graph before it resolves. A texture that fails
to load is swallowed and leaves `system.texture` as `null`; registration then throws `#785`
("the particle system has no texture"). Assign a fallback texture, as above, or fail loudly.

Graph options:

- `emitter`: a static world position.
- `emitterWorldMatrix`: a static world matrix, which takes precedence over `emitter`.
- A moving emitter: use `buildNodeParticleSetWithEmitterProvider(engine, scene, graph, () =>
  mesh.worldMatrix)`, or `withNodeParticleEmitterProvider(provider, options)` with any builder. The
  provider is sampled before every simulation step. Its type is `() => Mat4`: return Lite's `Mat4`,
  such as the `worldMatrix` of a `Mesh` or any other `SceneNode`, not an `ArrayLike<number>`.

## Simulation time, rate and lifetime

`registerNodeParticleSet` starts each system (unless `autoStart: false`) and, every frame, calls
`animateParticleSystem(system, deltaMs / (1000 / 60))`, then uploads the live particles to a
camera-facing billboard system.

Graph values use the Babylon.js particle time unit, not seconds:

- Each 60 Hz frame advances simulation time by `system.updateSpeed` (the `SystemBlock.updateSpeed`).
- `emitRate` is particles per time unit. Real particles per second is roughly
  `emitRate * updateSpeed * 60`.
- `lifeTime`, directions (world units per time unit) and other per-particle values use the same unit.
- Change `system.emitRate` or `system.updateSpeed` at runtime to change the rate or slow the whole
  effect. Capacity is fixed at build time (`SystemBlock.capacity`, default 1000).

## Start, stop and burst

```ts no-check
startParticleSystem(system); // resume emission; resets simulated time, keeps live particles
stopParticleSystem(system); // stop emitting; live particles keep animating until they expire
isParticleSystemStarted(system); // false once stopped, even while particles drain
```

- `SystemBlock.targetStopDuration` stops emission automatically after that much simulated time.
- For a one-shot burst, register with `{ autoStart: false }`, then call `startParticleSystem` and stop
  it a moment later, or build the graph with a short `targetStopDuration`.
- There is no unregister function. To hide an effect, stop it and let it drain. `disposeScene` cleans
  up registered systems.

## Blend modes

`SystemBlock.blendMode` uses the Babylon.js constants: `0` OneOne, `1` Standard (alpha), `2` Add
(default), `3` Multiply, `4` MultiplyAdd.

- `registerNodeParticleSet` renders `1` with alpha blending, `0` with one-one, and every other value
  (including `3` and `4`) additively.
- For exact Babylon.js blending, including Multiply and MultiplyAdd, build with
  `buildNodeParticleSetWithBlendModes` or call `enableNodeParticleBlendModes(set)` before
  `registerNodeParticleSet`.

## Deterministic or manual stepping

For screenshots, tests or frozen frames, drive the simulation yourself instead of registering:

```ts no-check
startParticleSystem(system);
for (let i = 0; i < 120; i++) animateParticleSystem(system, 1); // 120 frames at 60 Hz
const billboard = createParticleBillboard(system);
syncParticleBillboard(system, billboard); // call again after every manual step
addBillboardSystemToScene(scene, billboard);
```

Particle randomness uses `Math.random`. Seed it yourself when results must repeat. The simulation
also runs on a null engine (see `lite-headless`) because building and stepping need no GPU.

## Particles in a pure 2D renderer

For a 2D game drawn with a `SpriteRenderer` (see `lite-ui-and-overlays`), register the set with the
renderer instead of a scene:

```ts no-check
const binding = registerNodeParticleSet2D(spriteRenderer, set, {
    pixelsPerUnit: 40, // sprite pixels per graph unit
    originPx: [400, 300], // where the graph origin lands on screen
});
// ...
disposeNodeParticleSet2DBinding(binding); // removes the layers; the systems stay yours
```

The bridge flips graph +Y (up) to screen +Y (down) unless `invertY: false`. Use
`registerNodeParticleSet2DWithBlendModes` for exact blend modes. Each system still needs a texture.

## Don't

- Don't write `new ParticleSystem(...)`, `GPUParticleSystem`, `ParticleHelper` or set
  `particleSystem.emitter = mesh`. Lite has none of them; use a graph and an emitter option.
- Don't register a set whose systems have `texture === null`; it throws `#785`.
- Don't treat `emitRate` as particles per second or `lifeTime` as seconds; both scale with
  `updateSpeed`.
- Don't expect Multiply/MultiplyAdd blending from plain `buildNodeParticleSet`; enable blend modes.
- Don't call `animateParticleSystem` on a registered system as well; it would advance twice per frame.
- Don't pass the snippet server response (`{ jsonPayload }`) as `json`; pass the `nodeParticle` graph.
- Don't build a graph containing Teleport, Elbow, Debug or LocalVariable blocks without
  `normalizeNodeParticleGraph`.
