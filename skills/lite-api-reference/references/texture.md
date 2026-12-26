# @babylonjs/lite API: texture

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `cloneTexture2D(base: Texture2D, transform: Partial<Pick<Texture2D, "uScale" | "vScale" | "uOffset" | "vOffset" | "uAng">> & { _texCoord?: 0 | 1; _hasTx?: true; }): Texture2D` — Create a fresh Texture2D wrapper that shares GPU resources with `base` but carries its own UV transform.
- `createDynamicTexture(engine: EngineContext, width: number, height: number, options?: DynamicTexture2DOptions): DynamicTexture2D` — Create a blank, immediately-sampleable `DynamicTexture2D` of `width × height` whose pixels are pushed on demand with `updateDynamicTexture`.
- `createExternalTexture(video: HTMLVideoElement): ExternalTexture` — Wrap a caller-owned video for ShaderMaterial external-texture bindings.
- `createHtmlTexture(engine: EngineContext, element: HTMLElement, options?: HtmlTexture2DOptions): HtmlTexture2D` — Create an HTML texture from a live `element`.
- `createRenderTargetTexture(engine: EngineContext, descriptor: RenderTargetDescriptor, sampleDepth?: RenderTargetDepthSampler): RenderTargetTextureResult` — Eagerly allocate a fixed-size render target and expose sampled attachment facades.
- `createRenderTexture2D(engine: EngineContext, width: number, height: number, options?: RenderTexture2DOptions): Texture2D` — Create an empty `Texture2D` usable as **both a render target and a sampled texture** (`RENDER_ATTACHMENT | TEXTURE_BINDING`).
- `createSolidTexture2D(engine: EngineContext, r: number, g: number, b: number, a?: number): Texture2D` — Create a 1×1 solid-color `Texture2D` from straight RGBA components in [0, 1].
- `createSurfaceRenderTargetTexture(engine: EngineContext, descriptor: RenderTargetDescriptor & { size: SurfaceContext; }, sampleDepth?: RenderTargetDepthSampler): RenderTargetTextureResult` — Eagerly allocate a surface-sized render target whose sampled facades follow resize replacements.
  - `createSurfaceRenderTargetTexture(engine: EngineContext, descriptor: RenderTargetDescriptor & { size: SurfaceContext | RenderTargetSurfaceSize; }, sampleDepth?: RenderTargetDepthSampler): RenderTargetTextureResult`
- `createTexture2DArray(engine: EngineContext, width: number, height: number, layers: number, options?: TextureArrayOptions): Texture2DArray` — Create an empty 2D texture array of `layers` same-size layers (RGBA8 unless `options.format` says otherwise), ready to be filled with `uploadImageToArrayLayer()` / `loadImageToArrayLayer()`.
- `createTexture2DArrayFromKtx2(engine: EngineContext, buffer: ArrayBuffer | ArrayBufferView, options?: Ktx2TextureArrayOptions): Promise<Texture2DArray>` — Decode a single KTX2 file that stores several array layers (`layerCount` \> 1) and upload it as one `Texture2DArray`.
- `createTexture2DArrayFromPixels(engine: EngineContext, data: Uint8Array, width: number, height: number, layers: number, options?: TextureArrayOptions): Texture2DArray` — Create a 2D texture array from a tightly-packed RGBA8 byte buffer covering **every** layer — the array analog of `createTexture3DFromPixels`, and the raw-bytes counterpart to `createTexture2DArrayFromUrls`.
- `createTexture2DArrayFromUrls(engine: EngineContext, urls: readonly [string, ...string[]], options?: TextureArrayFromUrlsOptions): Promise<Texture2DArray>` — Create a 2D texture array and populate every layer from a list of image URLs — one URL per layer, in order.
- `createTexture2DFromExternalImage(engine: EngineContext, source: GPUCopyExternalImageSource, options?: ExternalImageTexture2DOptions): Promise<Texture2D>` — Create a fresh, normal `Texture2D` from an already-decoded external image.
- `createTexture2DFromPixels(engine: EngineContext, data: Uint8Array | null, width: number, height: number, options?: PixelsTexture2DOptions): Texture2D` — Create a `Texture2D` from a tightly-packed RGBA8 byte buffer.
- `createTexture3DFromPixels(engine: EngineContext, data: Uint8Array, width: number, height: number, depth: number, options?: PixelsTexture3DOptions): Texture3D` — Create a **3D** texture from a tightly-packed RGBA8 byte buffer — the volumetric analog of `createTexture2DFromPixels`.
- `createTextureRenderTarget(_engine: EngineContext, texture: Texture2D, options?: TextureRenderTargetOptions): RenderTarget` — Wrap one layer and mip level of an existing renderable texture as a `RenderTarget`, so a frame-graph task (a render-draw task, an effect task, a clear) can draw into it: a tile slot of a texture array, a mip of a pyrami…
- `disposeHtmlTexture(tex: HtmlTexture2D): void` — Detach the paint listener and release the GPU texture.
- `disposePrefilteredCubeTexture(cube: CubeTexture): void` — Release the GPU memory of a cube returned by `prefilterCubeTexture`, once nothing renders with it (e.g. after replacing an SSR task's `environment`).
- `disposeRenderTargetTexture(result: RenderTargetTextureResult): void` — Release the target's attachment ownership.
- `enableKtx2WorkerDecoding(options?: Ktx2WorkerDecodingOptions): void` — Transcode KTX2/Basis textures in a pool of Web Workers instead of on the main thread.
- `getTextureCoordinateIndex(texture: Texture2D): 0 | 1` — Return the texture wrapper's selected material UV set.
- `getTextureMetadata(texture: unknown): TextureMetadata | undefined` — Return a side-effect-free, handle-free metadata snapshot for a supported Lite texture.
- `getTextureReadbackInfo(texture: Texture2D | CubeTexture): TextureReadbackInfo` — Inspect allocation dimensions without exposing native GPU handles, including opaque cubes.
- `getTextureTransform(texture: Texture2D): TextureTransform | undefined` — Return the effective transform on a transform-capable 2D texture wrapper.
- `hasTextureTransform(texture: Texture2D): boolean` — Return whether the effective texture transform differs from identity.
- `isExternalTextureReady(texture: ExternalTexture): boolean` — Whether the wrapped video currently exposes frame data that WebGPU can import.
- `isHtmlInCanvasSupported(engine: EngineContext): boolean` — True if the engine's WebGPU device exposes the native HTML-in-Canvas upload.
- `loadBasisTexture2D(engine: EngineContext, url: string, opts?: Texture2DOptions): Promise<Texture2D>` — Load a Basis Universal (.basis) texture, transcode it to the best GPU-supported compressed format, and upload to a WebGPU texture.
- `loadCubeTexture(engine: EngineContext, baseUrl: string, ext?: string): Promise<CubeTexture>` — Load the six cube faces under `baseUrl` (`_px`/`_nx`/`_py`/`_ny`/`_pz`/`_nz` + `ext`) into a mipmapped GPU cube texture.
- `loadImageToArrayLayer(engine: EngineContext, tex: Texture2DArray, layer: number, url: string, opts?: ArrayLayerUploadOptions): Promise<void>` — Fetch an image from `url`, decode it to an `ImageBitmap`, and upload it into `layer` of a texture array.
- `loadKtx2Texture2D(engine: EngineContext, url: string, sRGB?: boolean): Promise<Texture2D>` — Fetch and decode a standalone KTX2 (Basis Universal) texture from a URL into a Texture2D, transcoded to the device's best GPU-compressed format (BC7/ETC2/ASTC) so it STAYS compressed in VRAM (a few times less than the u…
- `loadKtx2Texture2DArray(engine: EngineContext, url: string, sRGB?: boolean): Promise<Texture2DArray>` — Fetch and decode a KTX2 file holding array layers (`layerCount` \>= 1) into a `Texture2DArray` — the single-file, single-request counterpart to `createTexture2DArrayFromUrls`, which needs one image per layer.
- `loadKtx2Texture2DArrayFromUrls(engine: EngineContext, urls: readonly [string, ...string[]], sRGB?: boolean): Promise<Texture2DArray>` — Fetch separate single-layer KTX2 files and combine them into one `Texture2DArray`.
- `loadKtxTexture2D(engine: EngineContext, baseUrl: string, suffixes: string[], opts?: Texture2DOptions): Promise<Texture2D>` — Load a texture with KTX compressed format auto-selection and fallback.
- `loadTexture2D(engine: EngineContext, url: string, opts?: Texture2DOptions): Promise<Texture2D>` — Load an image from `url` into a GPU `Texture2D`, generating mipmaps by default.
- `onRenderTargetTextureResize(result: RenderTargetTextureResult, callback: () => void): () => void` — Invoke `callback` after a surface-sized render-target texture replaces its GPU attachments.
- `prefilterCubeTexture(engine: EngineContext, cube: CubeTexture, options?: PrefilterCubeTextureOptions): CubeTexture` — Convolve `cube` with the GGX lobe into a new linear rgba16float cube of the same size with a full mip chain: mip `m` holds GGX α = min(2^(m/0.8) / size, 1), Babylon.js's LOD mapping (scale 0.8), and mip 0 a copy (exact …
- `readTexturePixelsRGBA8(engine: EngineContext, texture: Texture2D | CubeTexture, options?: TextureReadbackOptions): Promise<TextureReadbackResult>` — Read a sampleable color texture without changing it or requiring COPY_SRC usage.
- `requestHtmlTextureUpdate(engine: EngineContext, tex: HtmlTexture2D): void` — Ask the texture to refresh from the current DOM state.
- `setKtx2DecoderUrl(url: string, wasmUrls?: Record<string, Record<string, string>>): void` — Override the URL of the KTX2/Basis decoder script (and, optionally, the URLs of the WASM/JS transcoder modules it pulls).
- `setTextureTransform(texture: Texture2D, transform: TextureTransform): boolean` — Write an effective transform to exactly the supplied wrapper.
- `updateDynamicTexture(engine: EngineContext, tex: DynamicTexture2D, source: GPUCopyExternalImageSource, opts?: DynamicTextureUpdateOptions): void` — Push pixels into a `createDynamicTexture` texture from an external-image source — a canvas (`HTMLCanvasElement` / `OffscreenCanvas`), `ImageBitmap`, `ImageData`, `HTMLImageElement`, `HTMLVideoElement`, or `VideoFrame`.
- `updateHtmlTexture(engine: EngineContext, tex: HtmlTexture2D, invertY?: boolean): void` — Upload the current pixels of the hosted element into the texture.
- `updateTexture2DArrayFromPixels(engine: EngineContext, tex: Texture2DArray, data: Uint8Array, mipLevel?: number): void` — Re-upload one mip level of every layer of a texture array from a tightly-packed RGBA8 byte buffer.
- `updateTexture2DFromPixels(engine: EngineContext, tex: Texture2D, data: Uint8Array, x?: number, y?: number, width?: number, height?: number): void` — Update a rectangular region of an existing `Texture2D` from a tightly-packed RGBA8 byte buffer.
- `updateTextureRegion(engine: EngineContext, texture: Texture2D, data: ArrayBufferView, region: TextureRegion): void` — Upload CPU bytes into a box of any texture Lite created with copy-destination usage, in the texture's own format (rgba16float tiles, r32uint tables, ...), into any mip level and array layers.
- `uploadImageToArrayLayer(engine: EngineContext, tex: Texture2DArray, layer: number, source: GPUCopyExternalImageSource, opts?: ArrayLayerUploadOptions): void` — Fill one layer of a texture array from an already-decoded external image source — an `ImageBitmap`, `ImageData`, canvas (`HTMLCanvasElement` / `OffscreenCanvas`), `HTMLImageElement`, `HTMLVideoElement`, or `VideoFrame`.
- `uploadKtx2Texture2DArray(engine: EngineContext, buffer: ArrayBuffer, sRGB?: boolean): Promise<Texture2DArray>` — Decode an in-memory multi-layer KTX2 container and upload every layer of its mip chain to a `Texture2DArray`.
- `uploadKtx2Texture2DArrayFromBuffers(engine: EngineContext, buffers: readonly [ArrayBuffer | ArrayBufferView, ...(ArrayBuffer | ArrayBufferView)[]], sRGB?: boolean): Promise<Texture2DArray>` — Decode separate single-layer KTX2 files and upload them as one `Texture2DArray`.
- `whenHtmlTextureReady(tex: HtmlTexture2D): Promise<void>` — Resolve when the texture's first native or SVG upload succeeds.
- `withSampledDepthTexture(engine: EngineContext, target: RenderTarget): Texture2D` — Opt in to a sampled depth facade by passing this helper to an RTT factory.

## Constants

- `const tentMipmapFilter: MipmapFilter` — Binomial [1 3 3 1] / 8 mip downsampling (`prepareTentMipmaps`) for `createGenerateMipMapsTask`'s `filter`: mip chains that stay stable under camera motion when coarse levels are read, e.g. by rough screen-space reflecti…

## Interfaces

- `interface ArrayLayerUploadOptions` — Per-layer upload options for `uploadImageToArrayLayer()` / `loadImageToArrayLayer()`.
- `interface CubeTexture` — A loaded cube texture, exposed without leaking its WebGPU handles.
- `interface DynamicTexture2D extends Texture2D` — A `Texture2D` created by `createDynamicTexture`: allocated blank with `COPY_DST | RENDER_ATTACHMENT` usage so it can be written repeatedly from an external-image source.
- `interface DynamicTexture2DOptions` — Sampler, format, and mipmap overrides for `createDynamicTexture`.
- `interface DynamicTextureUpdateOptions` — Flip-Y / premultiply overrides for `updateDynamicTexture`.
- `interface ExternalImageTexture2DOptions extends Texture2DOptions` — Sampler, format, upload, and downscaling options for `createTexture2DFromExternalImage`.
- `interface HtmlTexture2D extends DynamicTexture2D` — A `DynamicTexture2D` whose pixels are rasterised from a live `HTMLElement` by `createHtmlTexture`.
- `interface HtmlTexture2DOptions extends DynamicTexture2DOptions` — Options for `createHtmlTexture`.
- `interface Ktx2TextureArrayOptions` — Options for `createTexture2DArrayFromKtx2`.
- `interface Ktx2WorkerDecodingOptions` — Options for `enableKtx2WorkerDecoding`.
- `interface MipmapFilter` — Downsampling kernel of a generated mip chain.
- `interface PixelsTexture2DOptions` — Sampler and format overrides for `createTexture2DFromPixels()`.
- `interface PixelsTexture3DOptions` — Sampler / format overrides for `createTexture3DFromPixels()`.
- `interface PrefilterCubeTextureOptions` — Options of `prefilterCubeTexture`.
- `interface RenderTargetSurfaceSize` — Surface-relative render-target dimensions.
- `interface RenderTargetTextureResult` — Eager render-target allocation and sampled attachment facades.
- `interface RenderTexture2DOptions` — Sampler / format overrides for `createRenderTexture2D()`.
- `interface Texture2D` — A loaded 2D texture: the GPU texture, its default view and sampler, pixel dimensions, and an optional per-texture UV transform.
- `interface Texture2DArray extends Texture2D` — A 2D texture array handle.
- `interface Texture2DOptions` — Sampler, format, and decode options for `loadTexture2D()`.
- `interface TextureArrayFromUrlsOptions extends TextureArrayOptions, ArrayLayerUploadOptions` — Sampler, format and per-layer upload options for `createTexture2DArrayFromUrls()`.
- `interface TextureArrayOptions` — Sampler and format options for `createTexture2DArray()`.
- `interface TextureMetadata`
- `interface TextureReadbackInfo` — Allocation metadata for texture preview controls.
- `interface TextureReadbackOptions` — Select exactly one subresource.
- `interface TextureReadbackResult` — Tightly packed RGBA8 pixels, storage row zero first unless flipY was requested.
- `interface TextureRegion` — Destination box and source layout of `updateTextureRegion`.
- `interface TextureRenderTargetOptions` — Subresource selected by `createTextureRenderTarget`.
- `interface TextureTransform`

## Types

- `type RenderTargetDepthSampler = (engine: EngineContext, target: RenderTarget) => Texture2D` — Optional RTT depth-facade provider, such as `withSampledDepthTexture`.
- `type Texture3D = Texture2D & { depth: number; }` — A `Texture2D` handle whose underlying GPU texture is `dimension:"3d"`, plus its depth.

