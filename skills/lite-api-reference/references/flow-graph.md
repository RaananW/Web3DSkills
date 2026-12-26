# @babylonjs/lite API: flow-graph

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `activateSignal(ctx: FgContext, env: FgEnv, block: FgBlock, socket: string): void` — PUSH a signal: for each wired target of `socket`, dispatch into the target block's `def.execute`, passing the target's incoming signal name.
- `addFlowGraph(scene: SceneContext, graph: FgGraph, wiring?: FgWiring, opts?: { rightHanded?: boolean; }): Promise<FgRuntime>` — Imperatively build, attach, and drive a flow graph on a scene WITHOUT a glTF asset (BJS `FlowGraphCoordinator.addFlowGraph` + run).
- `addFlowGraphEditorJson(scene: SceneContext, serialized: unknown, wiring?: FgWiring, options?: EditorValueParseOptions): Promise<FgRuntime[]>` — Parse and attach editor JSON to a scene, sharing the scene event bus across every graph/context just like a Babylon.js FlowGraphCoordinator.
- `addPending(ctx: FgContext, block: FgBlock, state?: Record<string, unknown>): FgPendingTask` — Register a new async task owned by `block`.
- `animationTypeForFgType(type: FgType): FgAnimationValueType` — The animation value category for a type.
- `attachFlowGraph(scene: SceneContext, rt: FgRuntime): void` — Attach a flow-graph runtime to a scene.
- `buildFgGraph(specs: readonly FgNodeSpec[], opts?: { variables?: Record<string, FgVariableSpec>; defs?: Record<string, FgBlockDef>; }): Promise<FgGraph>` — Build a runnable `FgGraph` from node specs.
- `cancelPendingForBlock(ctx: FgContext, block: FgBlock): void` — Cancel every outstanding task owned by `block` (marks them; compacted later).
- `clearFgEventBus(bus: FgEventBus): void` — Remove every listener from the bus.
- `coerceValue(value: FgValue, target: FgType): FgValue` — Coerce `value` to `target`.
- `compactPending(ctx: FgContext): void` — Drop canceled/done tasks from `ctx.pending` in place (preserves order).
- `createFgContext(graph: FgGraph, opts?: { rightHanded?: boolean; }): FgContext` — Instantiate runtime state for a parsed graph (variables seeded live).
- `createFgEnv(graph: FgGraph, wiring?: FgWiring): Promise<FgEnv>` — Build the resolved env: await every block def the graph needs (registry or wiring override), then attach accessors/animations/caps/bus.
- `createFgEventBus(): FgEventBus` — Create an empty event bus.
- `createFgRuntime(graph: FgGraph, wiring?: FgWiring, opts?: { rightHanded?: boolean; }): Promise<FgRuntime>` — Assemble a runtime from a graph + wiring (creates context + env).
- `defaultForType(type: FgType): FgValue` — The default value for a type.
- `detachFlowGraph(scene: SceneContext, rt: FgRuntime): void` — Detach and dispose a flow-graph runtime previously attached to `scene`.
- `dispatchFlowGraphEvent(scene: SceneContext, eventId: string, values?: Record<string, FgValue>): void` — Dispatch a custom event into every graph attached to `scene` (delivered to matching `ReceiveCustomEvent` blocks on the shared scene bus).
- `dispatchFlowGraphPointerPick(scene: SceneContext, pick: PickingInfo): void` — Dispatch one successful scene pick to the Flow Graph runtimes owned by its asset.
- `disposeFlowGraph(rt: FgRuntime): void` — Tear down: cancel pending tasks (invoking `cancelPending` once per block), detach bus listeners, clear caches.
- `enableFlowGraphPointerPicking(scene: SceneContext): Promise<void> | undefined` — Enable canvas pointer selection for Flow Graph pointer-event blocks on a scene.
- `fgInt(n: number): FgInteger` — Construct an `FgInteger`, normalizing to a 32-bit signed integer.
- `fgMatrix2D(elements?: ArrayLike<number>): FgMatrix2D` — Construct an `FgMatrix2D` from 4 column-major elements (defaults to identity).
- `fgMatrix3D(elements?: ArrayLike<number>): FgMatrix3D` — Construct an `FgMatrix3D` from 9 column-major elements (defaults to identity).
- `flowGraphBus(scene: SceneContext): FgEventBus` — Get (or lazily create) the scene-scoped event bus shared by every flow graph attached to `scene`.
- `flowGraphRuntimes(scene: SceneContext): readonly FgRuntime[]` — The flow-graph runtimes currently attached to `scene` (read-only snapshot).
- `flushFgEvents(bus: FgEventBus): void` — Deliver all events currently queued.
- `getBlockDef(type: string): (() => Promise<FgBlockDef>) | null`
- `getDataValue(ctx: FgContext, env: FgEnv, block: FgBlock, socket: string): FgValue` — PULL a data input: resolve the wired source, run its producer's `updateOutputs` (every time — `connectionValues` is a transport slot, not a validity cache), read the produced value, then coerce to the consumer type.
- `isFgInt(v: unknown): v is FgInteger` — Type guard for `FgInteger`.
- `isFgMatrix2D(v: unknown): v is FgMatrix2D` — Type guard for `FgMatrix2D`.
- `isFgMatrix3D(v: unknown): v is FgMatrix3D` — Type guard for `FgMatrix3D`.
- `parseFlowGraphEditorJson(serialized: unknown, options?: EditorValueParseOptions): Promise<ParsedEditorFlowGraphs>` — Parse coordinator JSON or legacy single-graph JSON saved by Babylon.js's Flow Graph Editor.
- `pumpFgEvent(bus: FgEventBus, channel: string, payload: FgEventPayload): void` — Dispatch `payload` to every handler subscribed to `channel`.
- `queueFgEvent(bus: FgEventBus, channel: string, payload: FgEventPayload): void` — Queue an event for delivery at the start of the next flow-graph tick.
- `runFlowGraphs(scene: SceneContext, loaded: readonly LoadedFlowGraph[], animations?: readonly AnimationGroup[]): Promise<FgRuntime[]>` — Build + attach a runtime for every flow graph loaded onto a container.
- `setDataValue(ctx: FgContext, block: FgBlock, socket: string, value: FgValue): void` — Write a data output into the transport slot (called from `updateOutputs`).
- `startFlowGraph(rt: FgRuntime): void` — Subscribe every non-start event block to the bus, in init-priority order, then fire the `Start` blocks once.
- `stillPending(ctx: FgContext, task: FgPendingTask): boolean` — True while `task` is still live (present, not canceled, not done).
- `stopFgEventPropagation(bus: FgEventBus, reference: string, stopImmediate: boolean): void` — Stop transitive signal propagation for the most recent matching in-flight event.
- `subscribeFgEvent(bus: FgEventBus, channel: string, handler: FgEventHandler, owner?: object): () => void` — Subscribe `handler` to a channel.
- `tickFlowGraph(rt: FgRuntime, deltaMs: number): void` — Per-frame drive: pump the tick event, then advance pending async tasks in a cancellation-safe loop (a task may be canceled / a new one added mid-loop).

## Constants

- `const FgAnimationValueType: { readonly Float: 0; readonly Vector2: 1; readonly Vector3: 2; readonly Vector4: 3; readonly Quaternion: 4; readonly Color3: 5; readonly Color4: 6; readonly Matrix: 7; }` — Keyframe value categories an interpolation/animation block must distinguish.
  - `type FgAnimationValueType = (typeof FgAnimationValueType)[keyof typeof FgAnimationValueType]`
- `const FgBlockType: { readonly NoOp: "NoOp"; readonly SceneStart: "SceneReadyEvent"; readonly SceneTick: "SceneTickEvent"; readonly OnSelect: "OnSelect"; readonly SendCustomEvent: "SendCustomEvent"; readonly ReceiveCustomEvent: "ReceiveCustomEvent"; readonly StopEventPropagation: "StopEventPropagation"; readonly Branch: "Branch"; readonly Sequence: "Sequence"; readonly Switch: "Switch"; readonly ForLoop: "ForLoop"; readonly WhileLoop: "WhileLoop"; readonly DoN: "DoN"; readonly MultiGate: "MultiGate"; readonly WaitAll: "WaitAll"; readonly Throttle: "Throttle"; readonly SetDelay: "SetDelay"; readonly CancelDelay: "CancelDelay"; readonly Constant: "Constant"; readonly Add: "Add"; readonly Subtract: "Subtract"; readonly Multiply: "Multiply"; readonly Divide: "Divide"; readonly Modulo: "Modulo"; readonly Min: "Min"; readonly Max: "Max"; readonly Power: "Power"; readonly Negation: "Negation"; readonly Abs: "Abs"; readonly Sign: "Sign"; readonly Floor: "Floor"; readonly Ceil: "Ceil"; readonly Round: "Round"; readonly Trunc: "Trunc"; readonly Fraction: "Fraction"; readonly Saturate: "Saturate"; readonly Clamp: "Clamp"; readonly Exponential: "Exponential"; readonly Log: "Log"; readonly Log2: "Log2"; readonly Log10: "Log10"; readonly SquareRoot: "SquareRoot"; readonly CubeRoot: "CubeRoot"; readonly DegToRad: "DegToRad"; readonly RadToDeg: "RadToDeg"; readonly Sin: "Sin"; readonly Cos: "Cos"; readonly Tan: "Tan"; readonly Asin: "Asin"; readonly Acos: "Acos"; readonly Atan: "Atan"; readonly Atan2: "Atan2"; readonly Sinh: "Sinh"; readonly Cosh: "Cosh"; readonly Tanh: "Tanh"; readonly Asinh: "Asinh"; readonly Acosh: "Acosh"; readonly Atanh: "Atanh"; readonly Equality: "Equality"; readonly LessThan: "LessThan"; readonly LessThanOrEqual: "LessThanOrEqual"; readonly GreaterThan: "GreaterThan"; readonly GreaterThanOrEqual: "GreaterThanOrEqual"; readonly IsNaN: "IsNaN"; readonly IsInfinity: "IsInfinity"; readonly E: "E"; readonly PI: "PI"; readonly Tau: "Tau"; readonly Inf: "Inf"; readonly NaN: "NaN"; readonly Random: "Random"; readonly Conditional: "Conditional"; readonly DataSwitch: "DataSwitch"; readonly BitwiseAnd: "BitwiseAnd"; readonly BitwiseOr: "BitwiseOr"; readonly BitwiseXor: "BitwiseXor"; readonly BitwiseNot: "BitwiseNot"; readonly BitwiseLeftShift: "BitwiseLeftShift"; readonly BitwiseRightShift: "BitwiseRightShift"; readonly LeadingZeros: "LeadingZeros"; readonly TrailingZeros: "TrailingZeros"; readonly OneBitsCounter: "OneBitsCounter"; readonly Length: "Length"; readonly Normalize: "Normalize"; readonly Dot: "Dot"; readonly Cross: "Cross"; readonly MathInterpolation: "MathInterpolation"; readonly MathSlerp: "MathSlerp"; readonly SmoothStep: "SmoothStep"; readonly RGBToOkLCh: "RGBToOkLCh"; readonly RGBFromOkLCh: "RGBFromOkLCh"; readonly VectorSlerp: "VectorSlerp"; readonly Rotate2D: "Rotate2D"; readonly Rotate3D: "Rotate3D"; readonly TransformVector: "TransformVector"; readonly CombineVector2: "CombineVector2"; readonly CombineVector3: "CombineVector3"; readonly CombineVector4: "CombineVector4"; readonly CombineMatrix2D: "CombineMatrix2D"; readonly CombineMatrix3D: "CombineMatrix3D"; readonly CombineMatrix: "CombineMatrix"; readonly ExtractVector2: "ExtractVector2"; readonly ExtractVector3: "ExtractVector3"; readonly ExtractVector4: "ExtractVector4"; readonly ExtractMatrix2D: "ExtractMatrix2D"; readonly ExtractMatrix3D: "ExtractMatrix3D"; readonly ExtractMatrix: "ExtractMatrix"; readonly Transpose: "Transpose"; readonly Determinant: "Determinant"; readonly InvertMatrix: "InvertMatrix"; readonly MatrixMultiplication: "MatrixMultiplication"; readonly MatrixCompose: "MatrixCompose"; readonly MatrixDecompose: "MatrixDecompose"; readonly Conjugate: "Conjugate"; readonly AngleBetween: "AngleBetween"; readonly QuaternionFromAxisAngle: "QuaternionFromAxisAngle"; readonly AxisAngleFromQuaternion: "AxisAngleFromQuaternion"; readonly QuaternionFromDirections: "QuaternionFromDirections"; readonly QuaternionFromUpForward: "QuaternionFromUpForward"; readonly QuaternionFromAngles: "QuaternionFromAngles"; readonly QuaternionMultiplication: "QuaternionMultiplication"; readonly BooleanToFloat: "BooleanToFloat"; readonly BooleanToInt: "BooleanToInt"; readonly FloatToBoolean: "FloatToBoolean"; readonly IntToBoolean: "IntToBoolean"; readonly IntToFloat: "IntToFloat"; readonly FloatToInt: "FloatToInt"; readonly GetProperty: "GetProperty"; readonly SetProperty: "SetProperty"; readonly JsonPointerParser: "JsonPointerParser"; readonly GetVariable: "GetVariable"; readonly SetVariable: "SetVariable"; readonly ValueInterpolation: "ValueInterpolation"; readonly PlayAnimation: "PlayAnimation"; readonly StopAnimation: "StopAnimation"; readonly ConsoleLog: "ConsoleLog"; }`
  - `type FgBlockType = (typeof FgBlockType)[keyof typeof FgBlockType]`
- `const FgEventType: { /** Fired once when the graph starts (scene ready). */ readonly Start: "start"; /** Fired every frame with '{ deltaMs, deltaTime }'. */ readonly Tick: "tick"; /** Custom events sent between graphs; payload carries 'eventName' + values. */ readonly CustomEvent: "customEvent"; /** Pointer events forwarded by the picking/input layer. */ readonly Pointer: "pointer"; /** Keyboard events forwarded by the input layer. */ readonly Key: "key"; }` — Event channels an event block can subscribe to.
  - `type FgEventType = (typeof FgEventType)[keyof typeof FgEventType]`
- `const FgType: { readonly Any: "any"; readonly Number: "number"; readonly Boolean: "boolean"; readonly String: "string"; readonly Integer: "FlowGraphInteger"; readonly Vector2: "Vector2"; readonly Vector3: "Vector3"; readonly Vector4: "Vector4"; readonly Quaternion: "Quaternion"; readonly Matrix: "Matrix"; readonly Matrix2D: "Matrix2D"; readonly Matrix3D: "Matrix3D"; readonly Color3: "Color3"; readonly Color4: "Color4"; /** Opaque host reference. KHR uses canonical JSON Pointer strings; "" is null. */ readonly Reference: "ref"; }` — Type tags.
  - `type FgType = (typeof FgType)[keyof typeof FgType]`

## Interfaces

- `interface Color3` — RGB color
- `interface Color4` — RGBA color
- `interface EditorValueParseOptions`
- `interface FgBlock` — A node instance — PURE DATA describing topology + config only.
- `interface FgBlockDef` — Pure behaviour record for one block type.
- `interface FgContext` — Per-execution-instance MUTABLE state — plain data.
- `interface FgEnv` — Per-graph RESOLVED capabilities, wired by the loader.
- `interface FgEventBus` — Pure-data event bus.
- `interface FgEventPayload` — Payload carried by a pumped event.
- `interface FgGraph` — A parsed graph — pure data.
- `interface FgInteger` — A tagged 32-bit integer value. glTF `int` maps to this.
- `interface FgMatrix2D` — A 2x2 matrix (glTF `float2x2`), column-major, 4 elements.
- `interface FgMatrix3D` — A 3x3 matrix (glTF `float3x3`), column-major, 9 elements.
- `interface FgNodeSpec` — One node in a graph spec.
- `interface FgPendingTask` — One outstanding async task (a delay, an animation).
- `interface FgRuntime` — One graph runtime = graph + context + env, owned by the scene.
- `interface FgVariableSpec` — Declared graph variable: initial value + rich type.
- `interface FgWiring` — Pre-resolved inputs to `createFgEnv`.
- `interface ParsedEditorFlowGraphs`

## Types

- `type FgEventHandler = (payload: FgEventPayload) => void`
- `type FgValue = number | boolean | string | Vec2 | Vec3 | Vec4 | Quat | Mat4 | FgInteger | FgMatrix2D | FgMatrix3D | Color3 | Color4 | null | undefined` — A value that can flow along a data edge.

