---
name: lite-debugging
description: "Diagnose Babylon Lite startup and rendering failures - numeric error decoding, uncaptured WebGPU validation errors, device loss and recovery, blank-canvas checks, scene-state inspection, draw-call diagnostics and subsystem debug geometry. Use when a Lite scene renders nothing, throws a #code, loses the GPU device, fails pipeline validation, or needs development diagnostics."
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Debugging Babylon Lite

Debug in layers: startup, scene ownership, registration, GPU validation, then device loss. Use
Inspector Lite for interactive exploration, and use Lite's focused diagnostic functions for errors,
recovery and subsystem-specific debug geometry.

## 1. Decode Lite errors

Lite normally throws compact numeric messages such as `#70`. In production, decode only the caught
error so the message table stays out of the initial bundle:

```ts
import { createEngine } from "@babylonjs/lite";

async function main(): Promise<void> {
    try {
        const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
        await createEngine(canvas);
    } catch (error) {
        const { decodeError } = await import("@babylonjs/lite");
        console.error(decodeError(error));
    }
}

main().catch(console.error);
```

In development, call `enableErrorDecoding()` once before operations that may throw. It installs a
global decoder, so later Lite errors already contain full messages. Statically importing either
`enableErrorDecoding` or `decodeError` pulls the message table into that bundle; prefer the dynamic
pattern for lean production entry points.

## 2. Capture WebGPU errors

WebGPU may report a bad pipeline or resource use as an uncaptured validation error instead of
throwing from the call that caused it. Subscribe immediately after engine creation:

```ts
import { onEngineDeviceLost, onEngineGpuError, type EngineContext } from "@babylonjs/lite";

export function installGpuDiagnostics(engine: EngineContext): () => void {
    const stopErrors = onEngineGpuError(engine, (error) => {
        console.error("WebGPU error:", error.message, error);
    });
    const stopLoss = onEngineDeviceLost(engine, (info) => {
        console.error("WebGPU device lost:", info.reason, info.message);
    });
    return () => {
        stopErrors();
        stopLoss();
    };
}
```

`onEngineGpuError` listens for validation, out-of-memory and internal errors that no error scope
caught. It follows replacement devices installed by device-loss recovery.

## 3. Recover from device loss

Enable scene recovery early and retain the returned handle:

```ts
import {
    enableDeviceLostSceneRecovery,
    type DeviceLostRecoveryHandle,
    type EngineContext,
} from "@babylonjs/lite";

export function enableRecovery(engine: EngineContext): DeviceLostRecoveryHandle {
    return enableDeviceLostSceneRecovery(engine, {
        onLost: (info) => console.warn("Device lost", info.reason),
        onRecovered: () => console.info("Rendering recovered"),
        onRecoveryFailed: (error) => console.error("Recovery failed", error),
    });
}
```

Recovery is best-effort. Every rendering-context kind registered at loss time needs its matching
strategy: use `enableDeviceLostSceneRecovery` for scenes,
`enableDeviceLostSpriteRecovery` for sprite renderers and
`enableDeviceLostTextRecovery` for text renderers. Call `handle.disable()` during teardown.

`onEngineDeviceLost` observes losses whether or not recovery is enabled. A normal
`disposeEngine` destroys the device; unsubscribe diagnostics before teardown if that event is not
useful to your application.

## 4. Diagnose a blank canvas

Check these in order:

1. Confirm `"gpu" in navigator`, then catch and decode `createEngine` failures.
2. Give the canvas nonzero CSS width and height. Lite sizes its backing store from the CSS size.
3. Create a camera and pass it to `addToScene`; this makes it `scene.camera`.
4. Assign a material to every procedural mesh, then pass each mesh to `addToScene`.
5. Add lights for lit PBR or Standard materials.
6. Add everything possible before `registerScene`, await it, then await `startEngine`.
7. Subscribe with `onEngineGpuError`; pipeline validation failures can otherwise look like a
   silent blank frame.
8. Inspect plain state: `scene.camera`, `scene.meshes`, `scene.lights`, object `name` fields, and
   `engine.drawCallCount` after frames begin.

Start from one camera, one hemispheric light and one opaque PBR box. Add loading, shadows,
post-processing and custom WGSL back one feature at a time.

The complete browser setup in [assets/main.ts](assets/main.ts) installs error, loss and recovery
diagnostics around a visible procedural scene.

## 5. Use subsystem diagnostics

- Physics: `createPhysicsViewer` plus `showPhysicsBody` / `showPhysicsConstraint`.
- Recast navigation: `createDebugNavMeshGeometry`.
- Navcat: `createNavcatDebugGeometry`.
- Picking: enable `enableDetailedPicking` only when primitive and interpolated surface details are
  needed.
- GPU timing: check `isGpuTimingSupported`, then use `setGpuTimingEnabled` and read
  `engine.gpuFrameTimeMs`.

Render returned debug geometry yourself and dispose the owning viewer or backend.

## 6. Use Inspector Lite in development

Inspector Lite ships from the separate `@babylonjs/inspector/lite` entry point. For the versions
verified here, install the exact matching packages:

```bash
npm install --save-exact @babylonjs/lite@1.43.0 @babylonjs/inspector@9.38.0
```

Inspector Lite requires `@babylonjs/inspector` 9.37.0 or later and a compatible Lite version
(`^1.39.3` in the package peer declaration). The Inspector package also declares React,
React DOM, Fluent UI, Babylon.js utility/editor packages and other UI packages as peers. npm 7+
installs required peers automatically; with a package manager that does not, install every peer it
reports and keep all `@babylonjs/*` 9.x peers on compatible versions. If TypeScript reports duplicate
WebXR declarations from Lite and the Inspector's `@babylonjs/core` peer, use `"skipLibCheck": true`;
application code is still checked.

Pass the **engine**, not a scene, to `ShowInspector`. Register scenes or other rendering contexts
before opening it so they appear under the Engine root. The returned `LiteInspectorToken` is the
handle for its lifetime:

- `dispose(): Promise<void>` hides the Inspector and completes asynchronous UI cleanup;
- `isDisposed` reports whether cleanup has completed;
- `onDisposed.add(...)` observes disposal;
- `setAudioEngine(audioEngine)` attaches an existing Lite audio engine; pass `null` to detach it.

Calling `ShowInspector` again for the same engine disposes the previous instance. To show the
Inspector again after hiding it, call `ShowInspector` again and retain the new token.

Keep the Inspector and its React/Fluent UI dependencies out of production output by guarding the
dynamic import with a compile-time development constant. Configure the bundler to replace
`__DEV__` with `false` in production so dead-code elimination removes the import:

```ts
import type { EngineContext } from "@babylonjs/lite";

declare const __DEV__: boolean;

export async function showLiteInspector(
    engine: EngineContext,
    containerElement?: HTMLElement,
): Promise<() => Promise<void>> {
    if (!__DEV__) {
        return async () => {};
    }

    const { ShowInspector } = await import("@babylonjs/inspector/lite");
    const inspector = ShowInspector(engine, {
        layoutMode: "overlay",
        themeMode: "system",
        autoResizeEngine: true,
        ...(containerElement ? { containerElement } : {}),
    });

    return async () => {
        if (!inspector.isDisposed) {
            await inspector.dispose();
        }
    };
}
```

Useful shared options include:

- `layoutMode: "overlay" | "inline"`; overlay is the default, while inline re-hosts the canvas in
  the Inspector layout;
- `containerElement` to choose the host instead of the canvas parent or `document.body`;
- `autoResizeEngine`, which defaults to `true`;
- `themeMode: "system" | "light" | "dark"` and `showThemeSelector`;
- `serviceDefinitions`, `extensionFeeds` and `disableTeachingMoments` for advanced extensions.

Inspector Lite can explore and edit registered scenes, meshes, cameras, lights, materials and
textures; pick meshes; manipulate supported transforms with gizmos; preview sampleable textures;
show draw/resource statistics and supported GPU task timings; visualize bounds and physics; and
capture the presented canvas.

It is not the full Babylon.js Inspector. The Lite entry point has no V1 compatibility APIs, Project
Authoring, Override Manager, editor handoffs or Inspector CLI integration. It also has no animation
curve editor, GPU-particle inspection/editor, FPS or CPU frame-step timings, and no full-Inspector
scene-specific extensibility contracts. Gizmos work only on the engine's primary HTML canvas, bones
are read-only, and shadow generators currently expose identity information only. Continue to use the
focused APIs above when those limits matter.

## Don't

- Don't search only for thrown JavaScript exceptions; subscribe to `onEngineGpuError`.
- Don't ship static error-message imports unintentionally; dynamically import `decodeError` in
  production error paths.
- Don't statically import `@babylonjs/inspector/lite` in an application entry point. Gate a dynamic
  import with a compile-time development flag.
- Don't import the full `@babylonjs/inspector` entry point for Lite, pass a Lite scene to
  `ShowInspector`, or call Babylon.js `scene.debugLayer`.
- Don't assume device recovery covers sprites or text when only scene recovery was enabled.
- Don't call `forceWebGpuDeviceLossForTesting` outside controlled recovery tests.
- Don't use `Inspector.Show`, `Engine.LastCreatedScene`, or the `BABYLON` global.
- Don't debug a complex blank scene all at once. Reduce it to one procedural lit mesh first.
