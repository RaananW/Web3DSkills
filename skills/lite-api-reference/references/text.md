# @babylonjs/lite API: text

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addTextRenderableToScene(scene: SceneContext, renderable: TextRenderable): void` — Adds a `TextRenderable` to the scene.
- `addTextRendererLayer(tr: TextRenderer, layer: TextLayer): void` — Add a text layer to an existing renderer if it is not already present.
- `createDefaultTextData(font: Font, fontSizePx: number, text: string, textColor?: readonly [number, number, number, number], options?: TextLayoutOptions): DefaultTextData` — Shape `text` with the default layout, extract glyph curves, and bundle into a `DefaultTextData`.
- `createFontFromBuffer(data: ArrayBuffer): Font` — Build a `Font` from an in-memory TTF/OTF buffer.
- `createGlyphStorage(initial?: Map<CurveSetId, Map<number, GlyphCurves>>): GlyphStorage` — Build a `GlyphStorage`.
- `createTextData(storage: GlyphStorage, runs?: readonly GlyphRun[]): TextData` — Create a TextData bound to `storage`.
- `createTextLayer(data: TextData, options?: TextLayerOptions): TextLayer` — Create a 2D text layer that places a `TextData` block in canvas pixel space.
- `createTextRenderable(data: TextData, options?: TextRenderableOptions): TextRenderable` — Create a scene renderable that draws the supplied `TextData` through the normal renderable pipeline.
- `createTextRenderer(surface: SurfaceContext, opts: TextRendererOptions): TextRenderer` — Create a standalone text renderer for one surface.
- `cubicToQuadratics(p0x: number, p0y: number, c1x: number, c1y: number, c2x: number, c2y: number, p1x: number, p1y: number): [QuadCurve, QuadCurve]` — Approximate a cubic Bézier with two quadratics using the "3/4 rule" (matches Slug reference).
- `disposeDefaultTextData(data: DefaultTextData): void` — Release the per-block GPU resources AND the underlying `GlyphStorage` owned by `data`.
- `disposeGlyphStorage(storage: GlyphStorage): void` — Release every GPU atlas owned by `storage`.
- `disposeTextData(data: TextData): void` — Release per-block GPU resources owned by `data`.
- `disposeTextRenderable(renderable: TextRenderable): void` — Release GPU buffers owned by a text renderable.
- `disposeTextRenderer(tr: TextRenderer): void` — Dispose a text renderer and all per-layer GPU resources it owns.
- `extractGlyphCurves(font: Font, glyphIds: ReadonlySet<number>, target: Map<number, GlyphCurves>): void` — Extract outlines for the requested glyph ids and add them to `target`.
- `getSceneTextRenderables(scene: SceneContext): readonly TextRenderable[]` — Returns a snapshot of the scene's text renderables, in add order.
- `loadFont(url: string): Promise<Font>` — Load a TTF or OTF font from a URL.
- `loadFontWeightOffset(): Promise<typeof setFontWeightOffset>` — Load the synthetic font-weight setter without dynamically importing the package barrel.
- `onSceneTextRenderablesChanged(scene: SceneContext, listener: SceneRenderableChangeListener<TextRenderable>): () => void` — Subscribes to the scene's text-renderable membership changes.
- `prepareTextPipeline(surface: SurfaceContext): Promise<void>` — Compile the text pipeline a `TextRenderer` drawing to `surface` uses, ahead of its first draw and without blocking.
- `registerTextRenderer(tr: TextRenderer): void` — Register a text renderer with its surface so the engine updates and records it each frame.
- `removeTextRenderableFromScene(scene: SceneContext, renderable: TextRenderable): boolean` — Removes a `TextRenderable` from the scene.
- `removeTextRendererLayer(tr: TextRenderer, layer: TextLayer): boolean` — Remove a text layer and release its per-layer GPU buffers.
- `setFontWeightOffset(data: TextData, run: GlyphRun | number, offset: number): void` — Set the synthetic font-weight contour offset (in font design units) of one run of `data`.
- `setTextLayerPosition(layer: TextLayer, x: number, y: number): void` — Update the layer's pixel position.
- `unregisterTextRenderer(tr: TextRenderer): void` — Unregister a text renderer from its surface without disposing its layer data.
- `updateDefaultTextData(data: DefaultTextData, text: string, textColor?: readonly [number, number, number, number]): void` — Re-shape `text` and apply the new run via `updateTextData(replaceRun)`.
- `updateGlyphStorage(storage: GlyphStorage, curveSetId: CurveSetId, curves: ReadonlyMap<number, GlyphCurves>): void` — Add glyphs to the named curve-set, creating it if it doesn't exist yet.
- `updateTextData(data: TextData, update: TextDataUpdate): void` — Apply an incremental edit to a `TextData`, such as adding, removing, replacing, or compacting runs.

## Interfaces

- `interface DefaultTextData extends TextData` — Convenience text-data variant that owns its `GlyphStorage` and exposes the laid-out pixel-space `width` / `height` of the text block.
- `interface Font` — Opaque handle for a loaded TrueType/OpenType font used by the default text layout and glyph extraction helpers.
- `interface GlyphStorage` — Opaque bundle of glyph outlines (organized by curve-set) and the GPU atlases packed from them.
- `interface TextData` — Mutable text block data containing glyph runs and the packed per-glyph instance buffer consumed by text renderers.
- `interface TextLayer` — Pure-data 2D text layer.
- `interface TextLayerOptions` — Initial placement and compositing options for a 2D text layer in a standalone text renderer.
- `interface TextRenderable extends Renderable` — Scene renderable that draws a `TextData` block with mesh-like transform controls.
- `interface TextRenderableOptions` — Initial transform and draw options for a scene-attached text renderable.
- `interface TextRenderer extends RenderingContext_2` — Standalone rendering context that draws sorted 2D text layers directly to the swapchain.
- `interface TextRendererOptions` — Options for creating a standalone text renderer that draws directly to a surface.

## Types

- `type CurveSetId = string` — Identifier for a curve set (a font's glyph-curves map).
- `type GlyphCurves = { readonly glyphId: number; readonly curves: readonly QuadCurve[]; readonly bounds: GlyphBounds; }` — Complete outline data for one glyph id, ready to be packed into a `GlyphStorage` atlas.
- `type GlyphRun = { /** Which curve set this run's glyph ids index into. */ readonly curveSet: CurveSetId; readonly glyphs: readonly PlacedGlyph[]; /** Font-unit…` — Batch of placed glyphs that all use the same curve set and font-unit-to-pixel scale.
- `type QuadCurve = { readonly p0x: number; readonly p0y: number; readonly p1x: number; readonly p1y: number; readonly p2x: number; readonly p2y: number; }` — Quadratic Bézier curve describing one segment of a glyph outline in font units.
- `type TextDataUpdate = { /** Rebuild runs and/or swap to a different storage. Both 'runs' and 'storage' * are optional; missing fields default to the TextData's…` — Discriminated union driving `updateTextData`.
- `type TextLayoutOptions = { /** Max line width in pixels before word-wrap. Default: Infinity. */ readonly maxWidth?: number; /** Line-height multiplier. Default…` — Options for the default text layout helper, expressed in output pixels with simple LTR word wrapping.

