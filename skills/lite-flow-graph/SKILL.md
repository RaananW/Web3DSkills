---
name: lite-flow-graph
description: Run Babylon Lite flow graphs (node-based behavior and visual scripting) - interactive glTF assets with KHR_interactivity, JSON saved by the Babylon.js Flow Graph Editor, graphs built in code with block specs, accessors onto scene objects, custom events between app code and graphs, pointer selection, and starting, ticking, detaching and disposing graphs in the scene loop. Use when loading an interactive glTF or GLB, running an editor-authored graph, driving scene behavior from a data-defined node graph, sending events into or out of a graph, or porting Babylon.js FlowGraph and FlowGraphCoordinator code to Lite.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Flow graphs in Babylon Lite

A flow graph is a node graph of event, control-flow, math, variable, property and animation
blocks. Lite runs three kinds of source on one runtime:

| Source | How it reaches the scene |
|---|---|
| glTF/GLB with `KHR_interactivity` (or the `BABYLON_flow_graph` extension) | `loadGltf` parses it, `addToScene` runs it |
| JSON saved by the Babylon.js Flow Graph Editor | `addFlowGraphEditorJson(scene, json, wiring?, options?)` |
| Blocks described in code | `buildFgGraph(specs, opts?)`, then `addFlowGraph(scene, graph, wiring?)` |

There are no classes, no `FlowGraphCoordinator` and no `scene.getFlowGraph`. A graph never sees the
scene: it reads and writes scene objects through accessors, plays animations through the
container's animation groups, and exchanges events on one bus shared by every graph on the scene.

## How graphs ride the scene loop

Adding a graph puts a driver at the front of the scene's before-render callbacks. Each frame it:

1. delivers queued events;
2. on the graph's first frame, subscribes every event block, then fires start blocks once;
3. fires tick blocks with `deltaTime` in seconds;
4. advances pending tasks such as delays and interpolations.

So graphs run only while the engine renders frames (or while `stepScene` drives a null-engine
scene). Graph blocks run before your `onBeforeRender` callbacks in the same frame. Disposing the
scene disposes its graphs.

## 1. Interactive glTF

```ts
import {
    addToScene,
    attachControl,
    createDefaultCamera,
    createEngine,
    createSceneContext,
    enableFlowGraphPointerPicking,
    loadGltf,
    registerScene,
    startEngine,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);

    const asset = await loadGltf(engine, "/models/interactive.glb");
    addToScene(scene, asset); // binds and runs every graph in the file
    attachControl(createDefaultCamera(scene), canvas, scene);

    const runtimes = (await asset.flowGraphRuntimes) ?? [];
    console.log(`running ${runtimes.length} graph(s)`);
    await enableFlowGraphPointerPicking(scene); // only needed for select events

    await registerScene(scene);
    await startEngine(engine);
}

main().catch(console.error);
```

- The interactivity loader feature loads lazily when the file declares the extension. There is
  nothing to enable before loading.
- `asset.flowGraphs` holds the parsed graphs after loading. `asset.flowGraphRuntimes` is set by
  `addToScene` and resolves once every runtime is attached.
- `removeFromScene(scene, asset)` detaches and disposes that asset's runtimes.
- Select events (`KHR_node_selectability`) need `enableFlowGraphPointerPicking(scene)`. It adds a
  GPU picker and treats a left-button press and release within 5 px as a select. It respects each
  node's `selectable` flag and only routes picks to the graphs of the asset that owns the mesh.
- If the app already picks, skip that call and forward its results with
  `dispatchFlowGraphPointerPick(scene, pickingInfo)`.
- An invalid graph is rejected with a console warning while the asset's other graphs still load.
  Unsupported operations become no-op blocks. Hover events (`KHR_node_hoverability`) have no Lite
  support.
- `KHR_interactivity` is a Khronos release candidate. Test real assets in the target version.

## 2. Flow Graph Editor JSON

`addFlowGraphEditorJson` accepts coordinator JSON (with `_flowGraphs`) or a single saved graph. It
creates one runtime per graph execution context, attaches them all to the scene bus and returns them.

```ts
import { addFlowGraphEditorJson, type Mesh, type SceneContext } from "@babylonjs/lite";

export async function runEditorGraph(scene: SceneContext, url: string, meshes: readonly Mesh[]) {
    const json: unknown = await (await fetch(url)).json();
    return addFlowGraphEditorJson(scene, json, {}, {
        // Babylon.js saves scene references as { id, name, className, uniqueId }; fields are `unknown`.
        resolveReference: (ref) => meshes.find((mesh) => mesh.name === String(ref.name ?? ref.id)),
    });
}
```

- Lite can't look up Babylon.js scene objects itself. Without `resolveReference`, a reference stays a
  plain descriptor object and property blocks silently change nothing.
- Editor get/set property blocks walk dot paths on the resolved object. Use component paths such as
  `position.y` or `rotation.x`. Replacing a whole Lite `position` object doesn't move the mesh.
- An editor block class without a Lite block throws `Flow Graph Editor: unsupported block class`
  (numeric Lite error `#88` unless decoded). Use `parseFlowGraphEditorJson` to validate JSON without
  attaching it.

## 3. Graphs built in code

[assets/main.ts](assets/main.ts) is a complete page: a code-built graph spins a box, takes speed
changes from page buttons, and tells the page when it has started.

```ts
import { addFlowGraph, buildFgGraph, FgBlockType, FgType, type Mesh, type SceneContext } from "@babylonjs/lite";

export async function bobMesh(scene: SceneContext, mesh: Mesh) {
    const graph = await buildFgGraph([
        { id: "tick", type: FgBlockType.SceneTick, signalTargets: { out: [{ blockId: "write", socket: "in" }] } },
        { id: "sin", type: FgBlockType.Sin, dataSources: { a: { blockId: "tick", socket: "timeSinceStart" } } },
        {
            id: "write",
            type: FgBlockType.SetProperty,
            config: { accessor: "/app/mesh/y", type: FgType.Number },
            dataSources: { value: { blockId: "sin", socket: "value" } },
        },
    ]);
    return addFlowGraph(scene, graph, {
        accessors: {
            "/app/mesh/y": { type: FgType.Number, get: () => mesh.position.y, set: (v) => void (mesh.position.y = v as number) },
        },
    });
}
```

- A spec has a unique `id` and a `type`; use `FgBlockType` constants. `signalTargets` wires output
  signals, `dataSources` wires data inputs, and `dataDefaults` supplies unwired input values.
- Event blocks fire both `out` and `done`. Wire one of them, or the downstream chain runs twice.
- `GetProperty`, `SetProperty` and `ValueInterpolation` use `config.accessor`, a key in
  `wiring.accessors`. Each accessor is `{ type, get, set? }`. A missing accessor, a read-only
  accessor or a type mismatch fires `error` instead of `out`.
- Declare variables with `buildFgGraph(specs, { variables: { name: { type, value } } })`. Read and
  write them with `GetVariable` or `SetVariable` and `config: { variable: "name" }`, or inspect
  `runtime.context.userVariables`.
- Durations are seconds (`SetDelay`, `Throttle`, `ValueInterpolation`). `SetDelay` fires `out`
  immediately and `done` when the delay ends.
- Block sockets and config keys are listed in [references/blocks.md](references/blocks.md).
- A custom block is an `FgBlockDef` (`type`, `build`, and `execute`, `updateOutputs` or `onTick`).
  Pass it in both `buildFgGraph(specs, { defs })` and `addFlowGraph(scene, graph, { defs })`.
- `buildFgGraph` rejects unknown block types (`#117`). Lite loads block code lazily, so an app
  without flow graphs pays nothing.

## 4. Events between the app and graphs

```ts
import { dispatchFlowGraphEvent, FgEventType, flowGraphBus, subscribeFgEvent, type SceneContext } from "@babylonjs/lite";

export function wireGameEvents(scene: SceneContext): () => void {
    // App -> graph: matched by ReceiveCustomEvent config { eventId: "open", valueNames: ["door"] }.
    document.getElementById("open")?.addEventListener("click", () => dispatchFlowGraphEvent(scene, "open", { door: 2 }));

    // Graph -> app: SendCustomEvent publishes { eventName, values } on the shared scene bus.
    return subscribeFgEvent(flowGraphBus(scene), FgEventType.CustomEvent, (payload) => {
        if (payload.eventName === "scored") console.log(payload.values);
    });
}
```

- `dispatchFlowGraphEvent` delivers immediately to receivers that are already subscribed. Receivers
  subscribe on the graph's first frame, so an event sent before that is lost. Send events from user
  input or after the first frame, or call `startFlowGraph(runtime)` first.
- Custom events reach every graph on the scene, so graphs can talk to each other.
- Detaching the last graph clears the scene bus and its app subscriptions. Subscribe again after
  adding a new graph.

## 5. Stop, restart and dispose

- `detachFlowGraph(scene, runtime)` removes and disposes one runtime: it cancels pending delays and
  interpolations and drops its subscriptions. A disposed runtime can't restart. To restart, call
  `addFlowGraph(scene, runtime.graph, wiring)` again; variables start from their initial values.
- `flowGraphRuntimes(scene)` lists the attached runtimes.
- `stopEngine` stops ticking every graph along with rendering. Disposing the scene disposes them.
- For a custom loop without a scene, use `createFgRuntime(graph, wiring)`, `startFlowGraph`,
  `tickFlowGraph(runtime, deltaMs)` and `disposeFlowGraph`.

## Don't

- Don't use Babylon.js `FlowGraph`, `FlowGraphCoordinator`, `ParseFlowGraphAsync` or block classes.
  Lite blocks are plain specs plus `FgBlockType` names.
- Don't call `runFlowGraphs` for a glTF container that you already passed to `addToScene`; that
  attaches its graphs twice.
- Don't dispatch custom events before graphs have started and expect them to arrive.
- Don't wire both `out` and `done` of an event block to the same chain.
- Don't expect select events without `enableFlowGraphPointerPicking` or your own
  `dispatchFlowGraphPointerPick`, or on meshes that didn't come from the interactive glTF.
- Don't load editor JSON that references scene objects without a `resolveReference` callback.
- Don't pass milliseconds to graph durations; they are seconds.
