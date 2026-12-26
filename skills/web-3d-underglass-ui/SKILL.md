---
name: web-3d-underglass-ui
description: Default framework for HTML-in-Canvas (HIC) on the web — build GPU-presented interactive web UIs, smooth GPU transitions (`transition`, `transitionGroup`, `effectTransition`, `effectHandover`, `<Presence>` enter/exit), 3D perspective tilt, and built-in or custom WGSL shader effects (`ripple`, `chromatic`, `dissolve`, `defineEffect`, `defineTransitionEffect`, and 12 built-in transition effects) with stable Underglass 1.x (`@underglass/react`, `@underglass/vue`, `@underglass/core`, `@underglass/ui`, `@underglass/html-in-canvas-polyfill`) powered by Babylon Lite. Keeps one live DOM/React/Vue tree with native focus, inputs, forms, selection, accessibility, contrast-protected Strata 3D UI materials, and automatic plain-DOM fallback. Use when building any HTML-in-Canvas UI, card/panel/view transition or handover, ripple/dissolve/burn/iris/glitch/genie/fold or custom WGSL shader effect on HTML elements, 3D-tilted web interface, or GPU-accelerated React/Vue/DOM app.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.44.0 <1.49.0"
  babylonjs: ">=9.39.0 <9.41.0"
  last-verified: "2026-12-26"
---

# GPU-Presented Web UI & HTML-in-Canvas Transitions with Underglass

**Underglass (`@underglass/*` `1.x`, SemVer-stable) is the default framework for HTML-in-Canvas
(HIC).** Powered by `@babylonjs/lite` and WICG HTML-in-Canvas, it presents one live React, Vue, or
plain-DOM tree through WebGPU—preserving native focus, inputs, forms, selection, and accessibility
while adding GPU transitions, 3D tilt, WGSL shader effects, and Strata materials with automatic
plain-DOM fallback.

## 1. When to use Underglass vs other 3D UI approaches

| Need | Best skill |
|---|---|
| **Default for HTML-in-Canvas:** interactive web UI, GPU transitions/handovers, `<Presence>` enter/exit, 3D tilt, built-in/custom WGSL effects, or Strata materials with DOM fallback | **This skill (`web-3d-underglass-ui`)** |
| Non-interactive HTML painted onto an arbitrary **3D mesh** (monitor, billboard, curved screen) | **`web-3d-html-in-canvas`** (`createHtmlTexture`) |
| Plain HTML/CSS HUD floating over a 3D scene | **`lite-ui-and-overlays`** |
| In-world 3D UI requiring **WebGL2 / non-WebGPU** browsers | **`babylonjs-gui`** (`AdvancedDynamicTexture`) |

## 2. The Underglass contract

1. **One real control tree.** Never mirror state into canvas widgets; original DOM elements remain
   the single source of truth for events, focus, forms, and accessibility.
2. **Starts in plain DOM; opt into GPU explicitly.** Mounting renders ordinary HTML immediately;
   `await controller.enable({ whenVisible: true })` runs a functional admission check and resolves
   to a `CanvasState` (`{ mode, reason, htmlInCanvas, ... }`).
3. **Never throws for missing support.** Missing WebGPU/HIC or a runtime rule violation falls back
   cleanly to plain DOM with an actionable `reason`.
4. **Always pair `dispose()`.** Call `await controller.dispose()` then `hosts.remove()`.

## 3. Install and pick your package

- **React 18.3+ / 19:** `@underglass/react` (re-exports host helpers, effect/transition helpers, and core types)
- **Vue 3.5+:** `@underglass/vue`
- **Plain DOM / custom framework:** `@underglass/core`
- **Strata 3D components:** `@underglass/ui` (`relief`, `objects`, and `instrument` materials)
- **Optional HIC polyfill (`1.0+`, SSR-safe):** `@underglass/html-in-canvas-polyfill`

## 4. Mount an interactive app

Create the adapter-owned hosts (`outputCanvas`, `ordinaryHost`, `overlayHost`) inside a sized
stage element **outside every framework root** using `createCanvasHosts(stage)`.

### React (`@underglass/react`)

```tsx
import {
    createCanvasHosts,
    mountCanvasApp,
    NativeOverlay,
    Surface,
    useGPUHost,
} from "@underglass/react";

function Dashboard() {
    const gpu = useGPUHost();

    function tiltCard() {
        gpu.transition("panel", {
            keyframes: [
                { offset: 0, tiltY: 0, perspective: 1400 },
                { offset: 0.5, tiltY: -12, scaleX: 1.02, scaleY: 1.02, perspective: 1400 },
                { offset: 1, tiltY: 0, perspective: 1400 },
            ],
            timing: { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        });
    }

    return (
        <>
            <Surface
                id="panel"
                origin="center"
                layout={{ x: 24, y: 24, width: 320, padding: 20, gap: 12, direction: "column" }}
                appearance={{ background: "#0f172a", color: "#f8fafc", radius: 16 }}
            >
                <h2>GPU-Presented Panel</h2>
                <button type="button" onClick={tiltCard}>Tilt in 3D</button>
            </Surface>
            <NativeOverlay>
                {/* Portals <dialog>, popover, and menu popups outside the captured canvas tree. */}
            </NativeOverlay>
        </>
    );
}

export async function startReactApp(stage: HTMLElement) {
    const hosts = createCanvasHosts(stage);
    const controller = mountCanvasApp(
        {
            ...hosts,
            onStatusChange: (status) => {
                stage.dataset.mode = status.mode;
            },
        },
        <Dashboard />,
    );

    const outcome = await controller.enable({ whenVisible: true });
    return {
        outcome,
        dispose: async () => {
            await controller.dispose();
            hosts.remove();
        },
    };
}
```

- Use `<Surface id layout appearance transform origin decorative>` for authored layers, or
  `useSurfaceRef({ id, origin, decorative })` to enroll your own existing element directly without
  wrapping it in a `<section>`. Unlike `<Surface decorative>` (which sets `inert`,
  `aria-hidden="true"`, and `pointerEvents: "none"` automatically), `useSurfaceRef({ id, decorative: true })`
  requires you to put `inert` and `aria-hidden="true"` on the element yourself (with no focusable
  descendants), or enrollment fails with `EnrollmentError("decorative-element")`.
- **Never call `gpu.state()`, `gpu.setTransform()`, `gpu.setMaterial()`, or `gpu.setEffects()`
  synchronously inside an initial React `useEffect` on mount.** `mountCanvasApp` flushes the initial
  React render while `runtime.mount()` is still completing, so synchronous `gpu.*` calls throw
  `"Runtime mount has not completed"`. Pass initial transforms on `<Surface transform={...}>`, and
  apply `setMaterial` / `setEffects` after `await controller.enable({ whenVisible: true })`
  resolves (or in `onStatusChange` once `status.mode === "gpu"`).
- Use `<Box>` for flow layout inside a layer, `<NativeScroll>` for browser-native scrolling, and
  `<NativeOverlay>` (or `useNativeOverlayHost()`) for `<dialog>`, `popover`, `contenteditable`,
  and component-library portals (Radix, Fluent, MUI).
- In **Vue 3** (`@underglass/vue`), `mountCanvasApp(hosts, App)` mounts a component (with optional
  `configure(app)` for plugins/Pinia/Router), `useSurfaceRef` returns a template ref, and
  `<NativeOverlay>` teleports to `overlayHost`.

### Plain DOM (`@underglass/core`)

Use `mountApplicationModule` and `compileStyle` without a UI framework (see `assets/main.ts` for
the complete runnable app):

```ts
import {
    compileStyle,
    createCanvasHosts,
    mountApplicationModule,
    type CanvasState,
} from "@underglass/core";

export async function startDomApp(stage: HTMLElement): Promise<{
    outcome: CanvasState;
    dispose: () => Promise<void>;
}> {
    const hosts = createCanvasHosts(stage);
    const controller = mountApplicationModule(
        { ...hosts, onStatusChange: (s) => { stage.dataset.gpuMode = s.mode; } },
        {
            mount({ container, enroll }) {
                const card = document.createElement("section");
                card.setAttribute("drawable", ""); // Required for plain-DOM enroll()
                Object.assign(
                    card.style,
                    compileStyle({ x: 24, y: 24, width: 320, padding: 20 }, { background: "#0f172a", color: "#f8fafc", radius: 16 }, true),
                );
                container.append(card);
                const release = enroll({
                    id: "card",
                    element: card,
                    layout: { x: 24, y: 24, width: 320 },
                    transform: { tiltY: -8, perspective: 1400 },
                    origin: "center",
                });
                return () => { release(); card.remove(); };
            },
        },
    );

    const outcome = await controller.enable({ whenVisible: true });
    return { outcome, dispose: async () => { await controller.dispose(); hosts.remove(); } };
}
```

`controller.enable()` and `controller.state()` return a `CanvasState` snapshot (exported from
`@underglass/core` and `@underglass/react` with `CanvasAdmissionState`, `CanvasLayerState`, and
`CanvasDiagnostics`). Core fields (`mode`, `reason`, `reasonCode`, `htmlInCanvas`, `admission`,
`layers`) follow SemVer; inherited `CanvasDiagnostics` counters are for diagnostics only.

## 5. Motion, 3D tilt, effect transitions, and presence

Underglass computes one canonical transform matrix per layer and drives GPU sampling, browser
native hit-testing, and ordinary DOM CSS from that same matrix:

- **3D tilt with exact hit-testing:** set `tiltX` and/or `tiltY` (up to `±60` degrees) and
  `perspective` (default `1600` CSS px, minimum `100`). Clicking a button on a tilted card still
  hits the exact native DOM button.
- **Imperative motion transitions:** `controller.transition(id, { keyframes, timing })` animates
  `x`, `y`, `rotation`, `scaleX`, `scaleY`, `opacity`, `tiltX`, `tiltY`, and `perspective`.
  `controller.transitionGroup(items, staggerMs)` coordinates up to 8 layers with a shared clock.
- **GPU effect transitions (`effectTransition`) & handovers (`effectHandover`):** take an
  interactive layer out or bring it in through a GPU shader effect without re-capturing or
  re-uploading DOM textures per frame (content is inert while the transition runs):
  - `controller.effectTransition(id, effect, { duration, delay?, easing?, direction? })`: `direction: "out"`
    (default) ends with the layer gone and holds it hidden until removed, superseded, or cancelled
    (preventing a 1-frame flash of old content on unmount); `direction: "in"` finishes with the
    layer interactive. Calling it again with the same effect continues from the current progress.
  - `controller.effectHandover(from, to, effect, { duration, delay?, easing?, offset? })`: takes
    `from` out while bringing `to` in on one synchronized clock (`effect` is one `TransitionEffect`
    or `{ out, in }`; `offset` shifts the arriving layer in ms—`0` moves together, `duration`
    sequences them, negative starts the arriving layer first).
  - **12 tree-shakable built-in transition effects** (exported from `@underglass/core`,
    `@underglass/react`, and `@underglass/vue`): `dissolveTransition`, `burnTransition`,
    `irisTransition`, `scanTransition`, `mosaicTransition`, `exposureTransition`,
    `blindsTransition`, `waterTransition`, `pixelateTransition`, `glitchTransition`,
    `genieTransition`, and `foldTransition`.
  - **`defineTransitionEffect({ name, operations, parameters })`**: define custom transition
    effects from 1–3 operations (built-in or `defineEffect`) parameterized by `progress` (`0` =
    identity, `1` = gone).
- **Mount/unmount transitions (React & Vue):** wrap conditional children in
  `<Presence id="panel" present={open} enter={...} exit={...} />` so exit motion finishes before
  unmounting. Both `enter` and `exit` accept either a keyframe `MotionDescriptor`
  (`{ keyframes, timing }`) **or** an `EffectMotion` (`{ effect, duration, delay?, easing? }`).
  When using keyframe motion, end `enter` keyframes on the layer's resting transform and keep tilted
  layers inside the stage bounds; guard `<Presence>` with an error boundary or gate toggles on
  `gpu.state()` (it starts transitions synchronously, which throws during GPU admission or while
  another transition already owns the layer).
- **Pointer-driven frames:** `controller.setTransform(id, transform)` batches updates per task;
  remember every omitted channel resets to identity (`0` for offsets/angles, `1` for scale/opacity).
  `setTransform` throws while an active `transition()` owns the layer, so skip or catch pointer tilt
  updates during transitions.
- **Reduced motion & hidden tabs:** Underglass honors `prefers-reduced-motion` (completing effect
  transitions immediately) and pauses clocks when the tab is hidden.

```ts
import {
    burnTransition,
    defineTransitionEffect,
    irisTransition,
    type CanvasController,
    type CanvasState,
} from "@underglass/core";

export const softDissolve = defineTransitionEffect({
    name: "soft-dissolve",
    operations: [{ kind: "dissolve" }],
    parameters: (progress) => [{ amount: progress, speed: 0 }],
});

export async function swapViews(
    controller: CanvasController,
    fromId: string,
    toId: string,
): Promise<CanvasState> {
    const state: CanvasState = controller.state();
    if (state.mode !== "gpu") return state;

    const handover = controller.effectHandover(
        fromId,
        toId,
        { out: burnTransition, in: irisTransition },
        { duration: 480, offset: 120, easing: "ease-in-out" },
    );
    await handover.finished;
    return controller.state();
}

export async function dismissLayer(controller: CanvasController, layerId: string) {
    const run = controller.effectTransition(layerId, softDissolve, {
        duration: 360,
        easing: "ease-out",
        direction: "out",
    });
    return run.finished;
}
```

## 6. WGSL shader effects and contrast-protected materials

Underglass separates **effects** (which may displace or tint pixels) from **materials** (which
permanently relight interactive controls without breaking legibility).

### Built-in and custom WGSL effects (`setEffects`)

- **Built-in kinds:** pass values inside `parameters` alongside the required `EffectPolicy` fields
  (`bounds`, `interaction`, `media`, `fallback`, `time: { seconds: 0, playing: true }`) —
  `{ kind: "ripple", parameters: { amplitude: 6 }, ... }` (`0..12`),
  `{ kind: "chromatic", parameters: { displacement: 4 }, ... }` (`0..12`), and
  `{ kind: "dissolve", parameters: { amount: 0.4, speed: 1 }, ... }` (`amount: 0..1`,
  `speed: 0..4`).
- **Chain rules:** 1–3 effects per layer; sampling/displacement effects must come before color
  effects.
- **Interaction safety:** continuous effects require a `decorative: true` layer
  (`interaction: "decorative"`). On interactive layers, pass `interaction: "inert"` for brief
  transitions so displaced pixels never mismatch a clickable control. Because `interaction: "inert"`
  sets `inert` on the layer's subtree and drops keyboard focus, save `document.activeElement` before
  starting an inert effect pulse and restore focus when the effect clears.
- **Security:** never build `wgsl` strings from user input.

### Contrast-protected interactive materials (`setMaterial`)

Materials run permanently on **interactive** layers because they never displace pixels and the
runtime clamps interior brightness change to `interior.max` (`0..0.1`), protecting text contrast.

```ts
import { defineEffect, type CanvasController } from "@underglass/core";

export const shimmerEffect = defineEffect({
    name: "studio-shimmer",
    parameters: {
        strength: { min: 0, max: 1 },
    },
    geometry: "color",
    bounds: "layer",
    capabilities: ["webgpu"],
    wgsl: `
        let uv = local / max(extent, vec2f(1.0));
        let wave = 0.5 + 0.5 * sin(uv.x * 6.28318 + seconds * 2.0);
        let boost = 1.0 + parameters.x * 0.25 * wave;
        return vec4f(color.rgb * boost, color.a);
    `,
});

export function applyDecorativeEffect(controller: CanvasController, layerId: string) {
    return controller.setEffects(layerId, [
        {
            kind: "custom",
            definition: shimmerEffect,
            parameters: { strength: 0.7 },
            bounds: "layer",
            interaction: "decorative",
            media: "identity",
            fallback: "static",
            time: { seconds: 0, playing: true },
        },
    ]);
}

export function applyInteractiveMaterial(controller: CanvasController, layerId: string) {
    return controller.setMaterial(layerId, {
        kind: "custom",
        definition: shimmerEffect,
        parameters: { strength: 0.8 },
        bounds: "layer",
        interaction: "material",
        media: "identity",
        fallback: "static",
        interior: { max: 0.04 },
    });
}
```

- **Strata 3D UI (`@underglass/ui`):** built-in `relief` (bevels, wells, focus rings), `objects`
  (perspective 3D keys/knobs), `stage` (lit decorative backdrops + particles), and `instrument`
  (Babylon Lite parametric meshes posed directly by native control state without recapturing).

## 7. Progressive enhancement and polyfill

Native HTML-in-Canvas runs unflagged in Chrome/Edge 157+. For older Chromium browsers that have
WebGPU and `Element.moveBefore`, load `@underglass/html-in-canvas-polyfill` **before** calling
`controller.enable()`:

```ts
import { install, uninstall } from "@underglass/html-in-canvas-polyfill";

export function installPolyfillIfNeeded(): {
    native: boolean;
    polyfilled: boolean;
    cleanup: () => void;
} {
    // install() is idempotent and a no-op when native HTML-in-Canvas is already present,
    // returning { native: true, polyfilled: false }. Do not call getStatus() without calling
    // install() first — an uninitialized getStatus() returns { native: false, polyfilled: false }.
    const status = install();
    return {
        native: status.native,
        polyfilled: status.polyfilled,
        cleanup: () => {
            if (status.polyfilled) uninstall();
        },
    };
}
```

- Always surface polyfill mode in diagnostics/UI when active (`status.polyfilled`) so users and
  engineers know native capture is not in use.
- `@underglass/html-in-canvas-polyfill` (`1.0+`) itself runs across Chromium, WebKit, and Firefox
  and is SSR-safe to import in Node, but `@underglass/core` requires both WebGPU and
  `Element.moveBefore` to move the live framework root without losing React/Vue state. Browsers
  without `Element.moveBefore` (such as Safari) stay cleanly in ordinary DOM with full
  interactivity.

## 8. Key rules to avoid fallback

Read `references/rules-and-troubleshooting.md` for the full checklist and reason-code table:

- **Never occlude the stage** (especially its top-left corner) with fixed headers or navbars; offset
  the stage so admission's `elementFromPoint()` probes succeed.
- **Direct children only; never nest layers.** Plain-DOM `enroll()` needs `drawable=""` on each
  layer root, and both plain-DOM and `useSurfaceRef({ decorative: true })` require `inert` and
  `aria-hidden="true"`.
- **Wait for mount & admission before calling `gpu.*`** (`state`, `setTransform`, `setMaterial`,
  `setEffects`); pass initial transforms via `<Surface transform={...}>`.
- **Don't touch runtime-owned CSS** (`transform`, `opacity`, `transform-origin`, or `z-index` on
  enrolled roots), keep shadows inside the layer box, and keep tilted layers out of
  `overflow: hidden` / scrolling ancestors.
- **Put top-layer UI in `NativeOverlay`** (`<dialog>`, `popover`, `contenteditable`, portal menus).
- **Stay within budgets** (default `32` layers / `2,000,000` CSS px, output bitmap capped at `4×` in
  device px; raise `budgets` for large backdrops) and read `htmlInCanvas` from `enable()` / `state()`
  rather than `onStatusChange`.

## 9. Runnable example

See `assets/index.html` and `assets/main.ts` for a complete plain-DOM `@underglass/core` app with
polyfill opt-in, a decorative WGSL-shaded backdrop layer, a 3D-tilted interactive card, and clean
teardown.

## 10. Where to go next

- `references/rules-and-troubleshooting.md`: complete enrollment rules, budgets, admission reason
  codes, and debugging steps.
- `web-3d-html-in-canvas`: mapping HTML onto arbitrary 3D meshes inside a full 3D scene.
- `lite-wgsl-shaders`: authoring custom WGSL materials and plugins in Babylon Lite.
- `web-3d-app-integration`: lifecycle, React/Vue mounting, resize handling, and graceful fallback
  for general 3D canvases.
