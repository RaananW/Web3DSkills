---
name: web-3d-html-in-canvas
description: Map live, CSS-styled HTML and DOM elements onto arbitrary 3D world meshes (monitors, curved kiosks, signs, billboards) using Babylon Lite's `createHtmlTexture`, the WICG HTML-in-Canvas API (`content="drawable"`, `paint` events, `drawElementImageToTexture`), `@underglass/html-in-canvas-polyfill`, and safe SVG/Babylon.js fallbacks. For general HTML-in-Canvas UIs, GPU transitions, enter/exit animations, 3D tilt, or shader effects on HTML elements, default to Underglass (`web-3d-underglass-ui`). Use when putting a live HTML texture onto a 3D mesh inside a 3D scene, or when deciding between Underglass (default for HTML-in-Canvas), `createHtmlTexture`, and plain DOM overlays.
license: Apache-2.0
metadata:
  engine: both
  stability: "preview"
  babylon-lite: ">=1.44.0 <1.49.0"
  babylonjs: ">=9.39.0 <9.41.0"
  last-verified: "2026-12-13"
---

# HTML-in-Canvas: Live HTML on 3D Surfaces

> **Preview stability:** This skill tracks the evolving WICG HTML-in-Canvas browser API (alongside
> the stable `@underglass/html-in-canvas-polyfill` `1.0.x`). Its browser-level guidance may be
> updated in minor releases as the browser specification stabilizes.

The **WICG HTML-in-Canvas** standard lets the browser rasterize real, CSS-styled DOM subtrees
directly into a WebGPU texture—preserving Flexbox, Grid, complex typography, international text
shaping, SVG, and CSS variables without hand-drawing text on a 2D `<canvas>`.

**Use Underglass (`@underglass/*`, see `web-3d-underglass-ui`) by default for HTML-in-Canvas.**
Underglass is powered by Babylon Lite and gives you GPU transitions, enter/exit presence, 3D tilt,
built-in and custom WGSL effects (`ripple`, `chromatic`, `dissolve`, `defineEffect`),
contrast-protected materials, exact native hit-testing, accessibility, and automatic plain-DOM
fallback out of the box. Use raw Babylon Lite `createHtmlTexture` (this skill) only when painting a
non-interactive HTML texture onto arbitrary 3D world geometry (a monitor, curved screen, sign, or
lit prop) inside a larger 3D scene—and fall back to Babylon.js (`@babylonjs/core` +
`@babylonjs/gui`) when WebGL2 support is required.

## 1. Choose the right HTML + GPU technique

| Goal | Best tool | Why |
|---|---|---|
| **Default for HTML-in-Canvas:** interactive HTML/React/Vue UI, GPU transitions (`transition`, `transitionGroup`, `<Presence>`), 3D card/panel tilt, built-in or custom WGSL shader effects (`ripple`, `chromatic`, `dissolve`, `defineEffect`), or contrast-protected Strata materials with automatic DOM fallback | **`web-3d-underglass-ui` (`@underglass/*`)** | One live DOM tree with native hit-testing, focus, forms, accessibility, GPU transitions, shader effects, and automatic plain-DOM fallback. Do not hand-roll `createHtmlTexture` for this. |
| Non-interactive live HTML dashboard, monitor, sign, or curved display **mapped onto arbitrary 3D mesh geometry** inside a larger 3D scene (lit by scene lights, shadowed, bloomed) | **This skill (`createHtmlTexture`)** | Rasterizes any HTML subtree directly into a standard `Texture2D` usable in PBR, Standard, or WGSL shader materials on any 3D mesh. |
| Flat 2D HUD, menus, or pinned screen-space tooltips over a 3D viewport | **HTML/CSS overlay** (`lite-ui-and-overlays`) | Zero GPU texture upload cost, crisp native text, and instant accessibility. |
| In-world 3D UI that must work on **WebGL2 / older Safari** without HTML-in-Canvas | **Babylon.js `AdvancedDynamicTexture.CreateForMesh`** (Section 6) | Pure 2D canvas-backed mesh texture with built-in pointer picking on both WebGL2 and WebGPU. |

## 2. How HTML-in-Canvas works (and how Lite wraps it)

At the browser level (unflagged in Chrome/Edge 157+), HTML-in-Canvas works in four steps:

1. Mark the `<canvas>` with `content="drawable"` so the browser lays out its child elements without
   painting them on top of the page.
2. Put a `drawable` attribute on each top-level child element to capture.
3. Listen for the canvas `paint` event (`ev.changedElements`).
4. Inside the `paint` listener, call `device.queue.drawElementImageToTexture(...)` to copy the
   element directly into a `GPUTexture`.

You do **not** wire those raw WebGPU calls by hand. In Babylon Lite, `createHtmlTexture` manages
the entire lifecycle:

- Sets `canvas.content = "drawable"` (and legacy `canvas.layoutSubtree` on older Chromium builds).
- Marks the element `drawable` and `inert = true`, and moves it inside the engine's `<canvas>`
  (remembering its original parent/sibling so `disposeHtmlTexture` restores it cleanly).
- Subscribes to `paint` events and uploads the element via `drawElementImageToTexture` (with an
  automatic GPU V-flip when `invertY: true`, the default).
- When the browser lacks native HTML-in-Canvas, automatically falls back to an SVG
  `<foreignObject>` snapshot (`useSvgFallback: true` by default) so the 3D surface still renders.

## 3. Put a live HTML panel on a 3D mesh (Babylon Lite)

Pass the `HtmlTexture2D` to `baseColorTexture` and/or `emissiveTexture` on a PBR material, await
`whenHtmlTextureReady`, and update the DOM whenever data changes.

```ts
import {
    AcesToneMapping,
    addToScene,
    createArcRotateCamera,
    createDirectionalLight,
    createEngine,
    createHtmlTexture,
    createPbrMaterial,
    createPlane,
    createSceneContext,
    disposeEngine,
    disposeHtmlTexture,
    disposeScene,
    isHtmlInCanvasSupported,
    loadProceduralSkyEnvironment,
    registerScene,
    requestHtmlTextureUpdate,
    setPbrEmissive,
    startEngine,
    stopEngine,
    whenHtmlTextureReady,
} from "@babylonjs/lite";

export async function mountHtmlScreen(canvas: HTMLCanvasElement, panelEl: HTMLElement) {
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);
    scene.imageProcessing = {
        exposure: 1.0,
        contrast: 1.05,
        toneMappingEnabled: true,
        toneMapping: AcesToneMapping,
    };

    const camera = createArcRotateCamera(-Math.PI / 2, Math.PI / 2.2, 3.2, { x: 0, y: 0, z: 0 });
    const key = createDirectionalLight([-0.4, -0.8, 0.5], 2.0);
    await loadProceduralSkyEnvironment(scene, {
        sunDirection: [0.4, 0.8, -0.5],
        luminance: 0.9,
        turbidity: 4.0,
        rayleigh: 1.8,
        mieCoefficient: 0.005,
        mieDirectionalG: 0.8,
    });

    // Explicit width/height ensures crisp texels even before layout settles.
    const htmlTex = createHtmlTexture(engine, panelEl, {
        width: 768,
        height: 480,
        autoUpdate: true,
        useSvgFallback: true,
    });

    const screenMat = createPbrMaterial({
        baseColorFactor: [0.08, 0.1, 0.14, 1],
        baseColorTexture: htmlTex,
        emissiveTexture: htmlTex,
        roughnessFactor: 0.28,
        metallicFactor: 0.05,
    });
    setPbrEmissive(screenMat, [0.95, 0.95, 0.95]);

    const screen = createPlane(engine, { width: 2.4, height: 1.5 });
    screen.material = screenMat;

    addToScene(scene, camera);
    addToScene(scene, key);
    addToScene(scene, screen);
    await registerScene(scene);
    await whenHtmlTextureReady(htmlTex);
    startEngine(engine);

    const native = isHtmlInCanvasSupported(engine);

    function setReadout(text: string): void {
        const valueEl = panelEl.querySelector("[data-readout]");
        if (valueEl) valueEl.textContent = text;
        // Native autoUpdate re-paints automatically; call requestHtmlTextureUpdate so
        // manual mode and the SVG fallback also refresh promptly.
        if (!native) requestHtmlTextureUpdate(engine, htmlTex);
    }

    function dispose(): void {
        stopEngine(engine);
        disposeHtmlTexture(htmlTex);
        disposeScene(scene);
        disposeEngine(engine);
    }

    return { native, setReadout, dispose };
}
```

### Key options on `createHtmlTexture`

- `width`, `height`: texture dimensions in texels (defaults to `element.offsetWidth || 256` and
  `element.offsetHeight || 256`). Always set explicit sizes when passing a detached or newly
  created element, and match the mesh's aspect ratio (`width / height`) so text is never stretched.
- `autoUpdate` (default `true`): on the native path, listens for `paint` events and re-uploads
  whenever the browser repaints the hosted element. Set `autoUpdate: false` for static signs or
  cards you refresh only on demand with `requestHtmlTextureUpdate(engine, tex)`.
- `invertY` (default `true`): keeps HTML text upright under Babylon Lite's Y-up UV convention.
  Only set `false` if your custom WGSL shader expects top-row-first UVs.
- `useSvgFallback` (default `true`): renders a static SVG `<foreignObject>` snapshot when the
  browser lacks native HTML-in-Canvas. Set `false` if you want to fail fast and show a plain DOM
  fallback instead.
- `srgb` (default `true`): keep `true` for UI color accuracy; Lite samples sRGB textures linearly
  for physically based lighting and tone mapping.

## 4. Polyfill support for browsers without native HTML-in-Canvas

For live, continuously updated HTML textures on WebGPU browsers that do not yet expose native
HTML-in-Canvas, install `@underglass/html-in-canvas-polyfill` (`1.0+`) **before** calling
`createHtmlTexture`:

```ts
import { getStatus, hasNativeSupport, install, uninstall } from "@underglass/html-in-canvas-polyfill";

export function ensureHtmlInCanvas(): { native: boolean; polyfilled: boolean; cleanup: () => void } {
    if (hasNativeSupport()) {
        return { native: true, polyfilled: false, cleanup: () => {} };
    }
    const status = install();
    const current = getStatus();
    return {
        native: status.native,
        polyfilled: current.polyfilled,
        cleanup: () => {
            if (current.polyfilled) uninstall();
        },
    };
}
```

- `install()` is idempotent and a complete no-op when native HTML-in-Canvas is already available
  (returning `{ native: true, polyfilled: false }`), so calling it directly never overrides the
  browser's native path. Avoid calling `getStatus()` without first calling `install()` — an
  uninitialized `getStatus()` returns `{ native: false, polyfilled: false }` even on native Chrome.
- `@underglass/html-in-canvas-polyfill` (`1.0+`) is SSR-safe to import in Node and works across
  Chromium, WebKit (Safari), and Firefox (using `Element.moveBefore` where available to preserve
  focus and animations). It supports SVG drawables, open shadow roots (`adoptedStyleSheets`),
  incremental snapshots, and optional worker transfer via
  `@underglass/html-in-canvas-polyfill/messaging` + `/worker`. Without the polyfill on a
  non-native browser, `createHtmlTexture` falls back to its built-in SVG snapshot (or branch on
  `isHtmlInCanvasSupported(engine)`).
- On the polyfill path, prefer compact, flat DOM subtrees and call `requestHtmlTextureUpdate`
  only when visible state changes, because CSS snapshot capture is more expensive than native
  compositor rasterization.

## 5. Spec limits, styling rules, and accessibility

### Read-back-allowed rendering (native spec & security)

Because a GPU texture can be sampled by shaders, the WICG HTML-in-Canvas specification restricts
capture to **read-back-allowed rendering** to prevent cross-origin leaks:

- **Omitted or distorted in capture:** cross-origin `<img>`, `<iframe>`, cross-origin CSS `url()`
  assets, tainted `<canvas>` elements, system colors/themes, `:visited` link styling, spellcheck
  squiggles, autofill previews, subpixel antialiasing, video controls/captions, OS IME popups, and
  `backdrop-filter: blur(...)` on the captured `drawable` element (which can blur the captured
  element's own pixels in native Chrome capture).
- **Keep assets same-origin or CORS-enabled:** bundle UI icons as inline `<svg>`, data URIs, or
  same-origin images with `crossOrigin = "anonymous"`.
- **SVG fallback styling rule:** when relying on `useSvgFallback: true`, put critical layout and
  visual styles inline on the panel (or inside a `<style>` element inside the captured subtree).
  External `<link>` stylesheets and cross-origin images are not serialized by `<foreignObject>`.

### Accessibility and interaction

- `createHtmlTexture` marks the hosted element `inert = true` by default because a texture mapped
  onto an arbitrary 3D mesh does not automatically project browser hit-testing onto the 3D surface.
- If the panel conveys important information to users, mirror key state into an accessible DOM
  summary (or a Babylon Lite `createSceneHtmlTwin` region; see `lite-ui-and-overlays`).
- If you need **GPU transitions, enter/exit presence animations, built-in or custom shader effects
  (`ripple`, `chromatic`, `dissolve`, `defineEffect`), 3D tilt, or live clickable/focusable HTML
  controls** presented through WebGPU with exact native hit-testing and full keyboard/screen-reader
  accessibility, do not hand-roll a raycast DOM forwarder or custom animation loop around
  `createHtmlTexture`—use **Underglass** (`web-3d-underglass-ui`), the default framework for
  HTML-in-Canvas.

## 6. WebGL2 / Babylon.js fallback

When an app must support browsers without WebGPU (or cannot rely on HTML-in-Canvas / SVG
`foreignObject` serialization), use `@babylonjs/gui`'s `AdvancedDynamicTexture.CreateForMesh` in
Babylon.js (`@babylonjs/core`):

```ts engine="babylonjs"
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import type { Scene } from "@babylonjs/core/scene";
import { AdvancedDynamicTexture } from "@babylonjs/gui/2D/advancedDynamicTexture";
import { TextBlock } from "@babylonjs/gui/2D/controls/textBlock";

export function createFallbackScreen(scene: Scene, headline: string) {
    const plane = MeshBuilder.CreatePlane("screen", { width: 2.4, height: 1.5 }, scene);
    const adt = AdvancedDynamicTexture.CreateForMesh(plane, 768, 480, true);
    adt.background = "#0f172a";

    const label = new TextBlock("headline", headline);
    label.color = "#f8fafc";
    label.fontSize = 44;
    adt.addControl(label);

    return { plane, adt, label };
}
```

## 7. Pitfalls to avoid

- **Calling `updateHtmlTexture` in `requestAnimationFrame`.** On the native HTML-in-Canvas path,
  `drawElementImageToTexture` is only valid inside a canvas `paint` event. Application code must
  call `requestHtmlTextureUpdate(engine, tex)` (which schedules `canvas.requestPaint()`), not
  `updateHtmlTexture` directly.
- **Sharing one DOM element across two canvases.** `createHtmlTexture` throws error `#1005` if an
  element is already hosted by a different `<canvas>`. Clone the markup or create a separate
  element per canvas.
- **Passing an `OffscreenCanvas` engine.** `createHtmlTexture` requires a DOM `<canvas>` and throws
  `#1004` on an `OffscreenCanvas`.
- **Nested `drawable` descendants.** Per the HTML-in-Canvas spec, a `drawable` descendant inside
  another `drawable` element is skipped when drawing the ancestor. Keep each captured panel flat.
- **Forgetting `disposeHtmlTexture`.** Disposing only the scene leaves the element inside the
  canvas with `inert = true` and `drawable` set. Call `disposeHtmlTexture(tex)` during teardown to
  restore the element to its original DOM position and attributes.
- **Aspect-ratio mismatch.** If the texture is `768×480` (16:10) and the 3D plane is `1×1`, text
  will look squashed. Match `plane.width / plane.height` to `tex.width / tex.height`.

## 8. Runnable example

See `assets/index.html` and `assets/main.ts` for a complete WebGPU studio kiosk displaying a live
CSS-styled HTML telemetry panel on an angled 3D screen with procedural sky lighting, shadows, and
live updates.

## 9. Where to go next

- `web-3d-underglass-ui`: full interactive React/Vue/DOM apps presented through WebGPU with native
  focus, hit-testing, 3D tilt, WGSL effects, and contrast-protected materials.
- `lite-ui-and-overlays`: HTML/CSS HUD overlays, 3D vector text, sprites, gizmos, and screen-reader
  HTML twins.
- `web-3d-visual-polish`: IBL lighting, tone mapping, shadows, and material contrast for 3D scenes.
- `babylonjs-gui`: `@babylonjs/gui` fullscreen and mesh-projected UI for Babylon.js apps.
