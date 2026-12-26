---
name: lite-ui-and-overlays
description: Add UI, text, labels, HUDs and editor overlays to Babylon Lite scenes - HTML/CSS overlays and DOM labels pinned to 3D positions, vector text in 3D or as a 2D layer, camera-facing billboard sprites and canvas-drawn labels, 2D sprite layers and pure 2D games, HUDs drawn over the scene, transform gizmos in a utility layer, and screen-reader support through the scene accessibility tree and HTML twin. Use when building menus, buttons, health bars, name tags, tooltips, score text, 2D sprite games, move/rotate/scale handles, or accessible descriptions for a Lite scene, or when porting Babylon.js GUI, SpriteManager or GizmoManager code.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# UI, text, sprites, gizmos and accessibility in Babylon Lite

Babylon Lite has **no GUI control library**: there is no `AdvancedDynamicTexture`, `Button`,
`TextBlock`, `StackPanel` or 3D GUI. Use the platform for application UI and Lite's rendering
primitives for what must live in the 3D frame.

| Need | Use |
|---|---|
| Menus, buttons, forms, settings, dialogs, inventory | HTML/CSS over the canvas |
| A DOM label or tooltip that follows a 3D object | HTML element moved with `projectWorldToScreenToRef` |
| Name tags or icons in the 3D world (occluded, many of them) | Billboard sprites (`createFacingBillboardSystem`) |
| Crisp vector text in 3D | `createTextRenderable` with a loaded font |
| Score or HUD text over the scene | `createTextRenderer` layer with `clear: false` |
| HUD bars, icons, crosshairs, 2D games | `Sprite2DLayer` in a `SpriteRenderer` |
| Move/rotate/scale handles for an editor | Gizmos in a utility layer |
| Screen readers | `setAccessibilityTag` + `createSceneHtmlTwin` |

If a project needs Babylon.js GUI controls rendered inside WebGL/WebGPU (for example GUI on meshes
in XR), that is Babylon.js territory; see `babylonjs-gui` and `choose-babylon-engine`. Don't mix the
engines in one scene.

[assets/main.ts](assets/main.ts) combines billboard labels drawn from canvas text, a sprite HUD, a
position gizmo on the picked mesh, an HTML status panel and the HTML twin, with procedural content
only.

## HTML/CSS overlays (default for app UI)

Put a positioned container over the canvas. HTML gives you focus, keyboard input, text selection,
IME, localization and screen readers for free. Keep `touch-action: none` on the canvas and
`pointer-events: none` on overlay areas that shouldn't block camera input.

To pin a DOM element to a 3D point, project it every frame:

```ts
import {
    getEffectiveAspectRatio,
    getViewMatrix,
    getViewProjectionMatrix,
    onBeforeRender,
    projectWorldToScreenToRef,
    resolveCameraViewport,
    type Camera,
    type SceneContext,
    type ScreenProjectionResult,
    type Vec3,
} from "@babylonjs/lite";

/** `element` must be absolutely positioned in a container aligned with the canvas's top-left corner. */
export function pinToWorld(scene: SceneContext, camera: Camera, canvas: HTMLCanvasElement, point: Vec3, element: HTMLElement): void {
    const result: ScreenProjectionResult = { x: 0, y: 0, z: 0, cssX: 0, cssY: 0, clipW: 0, behindCamera: false, clipped: false, offscreen: false };
    onBeforeRender(scene, () => {
        const width = canvas.width;
        const height = canvas.height;
        const viewProjection = getViewProjectionMatrix(camera, getEffectiveAspectRatio(camera, width, height));
        projectWorldToScreenToRef(point, getViewMatrix(camera), viewProjection, {
            viewport: resolveCameraViewport(camera, width, height),
            backingWidth: width,
            backingHeight: height,
            cssWidth: canvas.clientWidth,
            cssHeight: canvas.clientHeight,
        }, result);
        element.hidden = result.offscreen;
        element.style.transform = `translate(${result.cssX}px, ${result.cssY}px)`;
    });
}
```

`x`/`y` are canvas backing-store pixels and `cssX`/`cssY` are CSS pixels relative to the canvas.
Pass a world position; for a parented mesh, read the translation from `mesh.worldMatrix` (indices 12,
13, 14). DOM labels are never occluded by geometry; use billboards when they should be.

## Pixel units for 2D layers

Sprite and text layers position in **canvas backing-store pixels** (`canvas.width` ×
`canvas.height`), which is CSS pixels × the engine's device-pixel ratio. Convert pointer or layout
coordinates with `canvas.width / canvas.clientWidth`, and re-place screen-anchored items when the
canvas resizes. `y` grows downward.

## Billboards and canvas-drawn labels

```ts no-check
const atlas = createSpriteAtlasFromFrames(engine, [{ pixels, width, height }], { sampling: "linear" });
const tags = createFacingBillboardSystem(atlas, { capacity: 64 }); // or createAxisLockedBillboardSystem(atlas, [0, 1, 0])
const tag = addBillboardSprite(tags, { position: [0, 2, 0], sizeWorld: [1.5, 0.4], frame: 0 });
addBillboardSystemToScene(scene, tags);
updateBillboardSprite(tag, { position: [x, y, z] }); // move it later
```

Draw label text with a 2D canvas (`ctx.fillText`, then `getImageData`) and pack the pixels as atlas
frames; frames keep input order. Billboards are depth-tested against meshes. Details, blend modes,
animation and picking are in [references/sprites.md](references/sprites.md).

## Vector text

Lite renders font outlines on the GPU (no bitmap atlas). It needs a TTF or OTF font: `loadFont(url)`
or `createFontFromBuffer(arrayBuffer)`. There is no built-in font.

```ts
import { addTextRenderableToScene, createDefaultTextData, createTextRenderable, loadFont, type SceneContext } from "@babylonjs/lite";

export async function addSign(scene: SceneContext): Promise<void> {
    const font = await loadFont("/fonts/Inter.ttf");
    const data = createDefaultTextData(font, 64, "Welcome", [1, 0.9, 0.6, 1], { maxWidth: 800, align: "center" });
    const scale = 0.01; // 100 layout pixels per world unit
    const sign = createTextRenderable(data, { scaling: { x: scale, y: scale, z: scale } });
    sign.position.set(-data.width * scale * 0.5, 2, 0);
    addTextRenderableToScene(scene, sign);
}
```

For HUD text, put the same data in `createTextLayer(data, { positionPx: { x, y } })`, then
`createTextRenderer(engine, { layers: [layer], clear: false })` and `registerTextRenderer` after
`registerScene`. Update text with `updateDefaultTextData(data, "New text")`. See
[references/text.md](references/text.md) for layout, coordinates and disposal.

## HUD and 2D sprites

```ts no-check
const hud = createSprite2DLayer(atlas, { capacity: 32 });
const icon = addSprite2D(hud, { positionPx: [48, 48], sizePx: [64, 64], frame: 0 });
const hudRenderer = createSpriteRenderer(engine, { layers: [hud], clear: false });
await registerScene(scene);
registerSpriteRenderer(hudRenderer); // after the scene, so it draws on top
onSceneDispose(scene, () => disposeSpriteRenderer(hudRenderer));
```

- Handles returned by `addSprite2D` are opaque. Change a sprite with `updateSprite2D(handle, {
  positionPx, sizePx, color, frame })`, never by writing to the handle.
- Rendering contexts draw in registration order. Register HUD renderers after `registerScene`, with
  `clear: false`, or they clear the scene away.
- A pure 2D game needs no scene: create layers, `createSpriteRenderer` (with the default clear), and
  `registerSpriteRenderer`, then `startEngine`.
- Particles can draw into a sprite renderer with `registerNodeParticleSet2D` (see
  `lite-particles`).

## Gizmos

```ts no-check
await registerScene(scene);
const { rt, rst } = scene.defaultRenderTask!.config;
const utility = createUtilityLayer(scene, { rt, rst });
await registerUtilityLayer(utility);
// On the first selection (a new gizmo is visible immediately, at the origin):
const gizmo = createPositionGizmo(engine, utility); // createRotationGizmo, createScaleGizmo, createBoundingBoxGizmo
attachPositionGizmoToNode(gizmo, pickedMesh);
// On deselection: disposePositionGizmo(gizmo, utility); attaching null leaves the handles visible
attachControl(camera, canvas, scene, {
    shouldHandlePointerDown: () => !isGizmoInteracting(canvas),
    isExternalDragActive: () => isGizmoDragging(canvas),
    isExternalPickPending: () => isGizmoPickPending(canvas),
});
```

The utility layer is an overlay scene that shares the main camera and clears its own depth, so gizmos
draw on top. Gizmos handle their own pointer input on the engine's canvas; select meshes with
`createGpuPicker` + `pickAsync` (see `lite-scene-composition`). `pickedMesh` is typed
`Mesh | GaussianSplattingMesh | null`, so look it up in your own list of selectable meshes
(`meshes.find((m) => m === info.pickedMesh)`) before attaching a gizmo. Without the three `attachControl`
predicates, dragging a handle also orbits the camera. More in
[references/gizmos-and-accessibility.md](references/gizmos-and-accessibility.md).

## Accessibility

```ts no-check
setAccessibilityTag(door, { name: "Front door", description: "Opens the house", role: "img" });
const twin = createSceneHtmlTwin(scene, { label: "House viewer" });
```

`createSceneHtmlTwin` mounts a visually hidden `role="region"` next to the canvas (in the canvas's
parent element unless you pass `parent`) and keeps it in sync with the scene's meshes, lights and
camera, their names, visibility and parenting. It describes the scene to screen readers; it is not
focusable and handles no clicks, so keep interactive controls in real HTML. Only tagged objects get a
name: untagged meshes appear as empty structural nodes.

## Don't

- Don't use `AdvancedDynamicTexture`, `GUI.Button`, `TextBlock`, `SpriteManager`, `new Sprite`,
  `GizmoManager` or `UtilityLayerRenderer` in Lite code; they are Babylon.js classes.
- Don't build menus, forms or text input in WebGPU; use HTML.
- Don't register a HUD sprite or text renderer before the scene, or with the default `clear: true`
  over a 3D scene.
- Don't feed CSS pixels to `positionPx` without the device-pixel-ratio conversion.
- Don't import an `Engine` type; Lite's engine is an `EngineContext` from `createEngine`.
- Don't expect text without a font file; `loadFont` or `createFontFromBuffer` is required.
- Don't create a utility layer without the main scene's render targets
  (`scene.defaultRenderTask!.config`), and don't forget `registerUtilityLayer`.
- Don't rely on the HTML twin for interaction or keyboard focus.
