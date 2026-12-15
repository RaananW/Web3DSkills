# Underglass Rules, Budgets, and Troubleshooting

Violating an Underglass enrollment or layout rule never breaks user functionality—the runtime
returns to plain DOM and explains why in `controller.state().reason` and `onStatusChange`. Use
this checklist to keep GPU presentation admitted and stable.

## 1. Enrollment and DOM structure rules

- **Direct children only:** Every enrolled layer (`<Surface>`, `useSurfaceRef`, or `enroll`) must
  be a direct child of the adapter-owned root container. Nested layers are refused with an
  `EnrollmentError` or trigger fallback.
- **`drawable` attribute for plain DOM:** `<Surface>` and `useSurfaceRef` set `drawable=""` on
  the layer root automatically, but `mountApplicationModule`'s `enroll()` calls `register()`
  directly—so plain-DOM layers must set `el.setAttribute("drawable", "")` before enrollment (and
  `aria-hidden="true"` plus `inert` for `decorative: true` layers).
- **Sized, unoccluded external stage:** Pass `createCanvasHosts(stage)` a connected element with
  non-zero CSS width and height located **outside** every React or Vue root, and never cover it
  (especially its top-left corner) with a `position: fixed` header, toolbar, or button. Admission
  and projective-tilt probes call `document.elementFromPoint()` inside the stage; any occluding
  element outside the stage causes admission or tilted-layer fallback.
- **`decorative: true` requires `inert` and `aria-hidden="true"`:** `<Surface decorative>` sets
  these automatically, but both plain-DOM `enroll({ decorative: true })` and React
  `useSurfaceRef({ id, decorative: true })` require you to put `inert` and `aria-hidden="true"`
  (with no focusable descendants) on the element yourself, or enrollment throws
  `EnrollmentError("decorative-element")`.
- **Apply `setMaterial` / `setEffects` after mount & admission:** Inside React components mounted
  by `mountCanvasApp`, calling `gpu.state()`, `gpu.setTransform()`, `gpu.setMaterial()`, or
  `gpu.setEffects()` synchronously in an initial mount `useEffect` throws
  `"Runtime mount has not completed"`, and calling `setMaterial` / `setEffects` while
  `controller.enable()` is mid-admission throws a lifecycle error. Configure initial transforms via
  `<Surface transform={...}>` and apply materials/effects after `await controller.enable(...)`
  resolves or inside `onStatusChange` when `status.mode === "gpu"`.
- **No `z-index` on layers:** Paint order and pointer hit order follow DOM tree order. Reorder
  siblings instead of setting `z-index`.
- **Runtime-owned presentation properties:** Never write `transform`, `opacity`, or
  `transform-origin` inline on a layer root while GPU presentation is active. Pass them through
  `Surface` props, `setTransform`, `setOrigin`, `transition`, or animation ownership
  (`ownAnimation` / `ownCSSAnimation`).
- **Keep shadows inside the layer box:** Box shadows or child elements that paint outside the
  layer's border box clip against the captured layer texture. Add padding on the layer or keep
  shadows inside the bounds.
- **Avoid `backdrop-filter: blur(...)` on captured layers:** In native Chrome HTML-in-Canvas
  (`drawElementImageToTexture`), applying `backdrop-filter: blur(...)` to an enrolled `drawable`
  layer can blur the layer's own captured texture instead of sampling the GPU backdrop behind it.
  Use translucent gradients, subtle borders, or a custom WGSL material instead.
- **No clipping ancestors on tilted or rotated layers:** A layer with `rotation`, `tiltX`, or
  `tiltY` must not sit inside an `overflow: hidden` or scrolling ancestor, must not clip its own
  overflow while tilted, and must remain inside the stage bounds even in hidden or exit poses.
- **Fully opaque backgrounds on overlapping cards:** When tilted or stacked cards overlap (such as
  fanned or cascaded decks), give card bodies fully opaque backgrounds (`#...`) rather than
  near-opaque `rgba(..., 0.97)` so text from lower cards never bleeds through.

## 2. Native overlays and third-party UI libraries

Elements that paint in the browser's top layer or rely on OS text/IME popups must live outside
the captured canvas tree:

- `<dialog>` and `popover` attributes
- `contenteditable` editors
- Portal-based dropdowns, tooltips, command palettes, and modals (Radix UI, Fluent UI, MUI,
  Headless UI)

Render them inside `<NativeOverlay>` (React/Vue) or pass `useNativeOverlayHost()` /
`hosts.overlayHost` as the library's portal container prop.

## 3. Budgets

| Budget | Default | Notes |
|---|---|---|
| Enrolled layers | `32` (configurable up to `64` via `budgets.layers`) | Group related controls into one panel layer instead of enrolling every button. |
| Captured pixels | `2,000,000` CSS pixels (output bitmap capped at `4×` in device pixels) | Full-viewport backdrops or many large layers add up quickly; keep decorative layers sized tightly or raise `budgets.pixels`. |
| Effect chain length | `1..3` operations per layer | Each kind at most once; sampling/displacement (`ripple`, `chromatic`, custom displacement) must precede color (`dissolve`, custom color). |
| Custom material interior delta | `interior.max <= 0.1` | Recommended `0.04` to keep text contrast WCAG-safe. |
| 3D tilt | `tiltX` / `tiltY` within `±60°`, `perspective >= 100` | Default `perspective` is `1600` CSS px. |

## 4. Common fallback reasons and fixes

| Symptom / reason | Cause | Fix |
|---|---|---|
| `offscreen` | `enable()` was called while the stage had zero size or was scrolled outside the viewport. | Call `controller.enable({ whenVisible: true })` and give the stage explicit CSS dimensions. |
| `unsupported` / missing HTML-in-Canvas | Browser does not expose native `content="drawable"` / `drawElementImageToTexture` and no polyfill is installed. | Leave in plain DOM (recommended for Safari) or lazily install `@underglass/html-in-canvas-polyfill` on Chromium before `enable()`. |
| WGSL compile error fallback | Custom `defineEffect` WGSL failed WebGPU shader compilation. | Inspect `controller.state().reason` for the WGSL compiler message; verify parameter slots (`parameters.x..w`) and return type (`vec4f` for `color`, `vec2f` for `displacement`). |
| Controls feel unresponsive or lose focus during an effect | `setEffects` with `interaction: "inert"` intentionally makes the layer inert while pixels are displaced, which drops keyboard focus. | Use `setEffects` only on `decorative` layers or short pulses (saving and restoring `document.activeElement` when the pulse clears); use `setMaterial` for permanent shading on interactive layers. |
| `setTransform` or `<Presence>` throws during motion | Calling `setTransform` while a `transition()` owns the layer, or toggling `<Presence>` during GPU admission / an active transition, throws a lifecycle error. | Catch/skip pointer-driven `setTransform` updates while a transition owns the layer, gate `<Presence>` toggles on `gpu.state()`, and wrap `<Presence>` in an error boundary. |
| `Tilted layers require proven projective native hit testing` or `possibly occluded` | Fixed page chrome (a topbar, navbar, or floating button) sits over the Underglass stage and intercepts `document.elementFromPoint()` during the admission probe. | Offset the stage below fixed navigation bars (e.g. `top: 58px` or flex column layout) so the stage is completely unoccluded. |
| `Runtime mount has not completed` | `gpu.state()`, `gpu.setTransform()`, `gpu.setMaterial()`, or `gpu.setEffects()` was called synchronously inside a React mount `useEffect` during `mountCanvasApp`. | Pass initial transforms as `<Surface transform={...}>` props and apply `setMaterial`/`setEffects` after `await controller.enable(...)` resolves or in `onStatusChange` when `mode === "gpu"`. |
| `EnrollmentError` on mount | Layer is nested inside another layer, has a duplicate `id`, is not connected inside the Underglass container, or uses `useSurfaceRef({ decorative: true })` without `inert` and `aria-hidden="true"`. | Ensure unique `id`s, attach layers as direct children of the root, and add `inert` + `aria-hidden="true"` on custom decorative elements. |
| `GPU admission slow` | GPU admission or initial shader compilation took longer than 1.5 s on a busy or slower device. | Normal behavior in `1.x`—ordinary DOM stays presented and GPU promotion completes automatically once shaders finish (only timing out after 15 s). |
| Layer stays hidden after `effectTransition(..., { direction: "out" })` | Completed `"out"` effect transitions (and the leaving layer of `effectHandover`) intentionally hold the layer gone until removed, superseded, or cancelled so unmounting shows no 1-frame flash. | Remove the layer content when `finished` resolves (or use `<Presence>`), cancel the returned handle, or start an `"in"` transition to bring it back. |
| Pixel budget fallback on large or Retina displays | A full-viewport backdrop or several large layers exceed the default `2,000,000` CSS-pixel budget (or the `4×` device-pixel output-bitmap cap). | Keep decorative backdrops sized tightly, or raise `budgets: { pixels: 8_000_000 }` in `mountCanvasApp` / `mountApplicationModule` options. |
