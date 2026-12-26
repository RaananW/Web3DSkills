---
name: lite-asset-loading
description: Load, attach and export Babylon Lite assets - glTF/GLB from URLs or bytes, decoder-backed glTF features, .env/DDS/HDR/procedural image-based lighting, cube skyboxes, USD/USDZ, Gaussian splats and streams, streamed clustered mesh LOD (.mlod), .babylon scenes, and GLB export. Use when importing models, drag-and-drop files, configuring Draco or meshopt, adding an environment, streaming splats or huge static meshes, disposing USD resources, or downloading a Lite scene as GLB.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Asset loading and export

Load assets before `registerScene` whenever possible. Most model loaders return an
`AssetContainer`; pass that container to `addToScene`. Environment and classic splat loaders take a
scene because they publish scene-owned rendering state directly.

[assets/main.ts](assets/main.ts) builds a procedural scene, exports it to GLB, reloads the resulting
`Blob`, and renders the imported container without network assets.

## Load glTF and GLB

`loadGltf(engine, source)` accepts:

- a URL string for `.gltf` or `.glb`;
- an `ArrayBuffer`; or
- a `Blob` or `File`.

Raw bytes must be self-contained: use GLB, or glTF JSON whose buffers and images are `data:` URIs.
Only a URL has a base path for relative `.bin` and image references.

```ts
import { addToScene, createDefaultCamera, loadGltf, type EngineContext, type SceneContext } from "@babylonjs/lite";

export async function loadModel(engine: EngineContext, scene: SceneContext, source: string | ArrayBuffer | Blob): Promise<void> {
    const container = await loadGltf(engine, source);
    addToScene(scene, container);
    createDefaultCamera(scene);
}
```

Adding the container establishes parent links, registers animation ticking and applies scene-level
settings carried by the asset. Create the default camera after adding the container so it can frame
the imported meshes.

### Decoder and feature controls

Call these before the first relevant load:

- `setDracoBaseUrl(url)` for `draco_decoder.js` and its WASM.
- `setMeshoptBaseUrl(url)` for `meshopt_decoder.js`.
- `setKtx2DecoderUrl(url, wasmUrls?)` for KTX2/Basis texture decoding.
- `enableKtx2WorkerDecoding(options?)` to transcode KTX2 in workers.
- `enableGltfCameras()` to import authored cameras.
- `enableGltfCpuTangents()` to retain authored tangents for CPU geometry reads.
- `enableUnsupportedGltfMaterialExtension(name, fail)` to reject an extension only when an asset
  actually uses it.

Draco, meshopt and optional glTF feature modules are loaded lazily when the asset declares them.
`loadGltf` has no general options object in this version; use the explicit enable/set functions.

For `KHR_materials_variants`, use `getVariantNames`, `selectVariant` and `resetVariant` on the
container.

## Load image-based lighting

Load the environment before registration so its deferred skybox and ground renderables join the
initial build.

### Babylon `.env`

```ts
import { addToScene, attachControl, createDefaultCamera, createEngine, createSceneContext, loadEnvironment, loadGltf, registerScene, startEngine } from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);

    addToScene(scene, await loadGltf(engine, "/models/product.glb"));
    // The BRDF lookup table is bundled with Lite and loaded on demand; pass brdfUrl only to override it.
    await loadEnvironment(scene, "/environment/studio.env", {
        skyboxUrl: "/environment/studio.env",
        skipGround: true,
    });
    attachControl(createDefaultCamera(scene), canvas, scene);

    await registerScene(scene);
    await startEngine(engine);
}

main().catch(console.error);
```

The options object is optional. Lite bundles the BRDF lookup table and imports it lazily the first time
an environment loads; set `brdfUrl` only to serve your own PNG (for example to keep the inlined image out
of a strict CSP). `skyboxUrl` may be `.env` to reuse the specular
cubemap or `.dds` for a separate DDS skybox. Omit it for the flat-color background, or set
`skipSkybox`.

### DDS cubemap

Use `loadDdsEnvironment(scene, ddsUrl, options?)` with optional `brdfUrl`, `skipSkybox` and `skipGround`.
It uploads all prefiltered mip levels and computes irradiance spherical harmonics from mip 0.

### Radiance HDR

Use `loadHdrEnvironment(scene, hdrUrl, options?)`. It converts the equirectangular image to a
prefiltered cubemap, generates its BRDF LUT on the GPU and computes irradiance. Useful options are
`faceSize`, `useCubemapSkybox`, `skipSkybox`, `skipGround`, `skyboxSize` and `skyboxPosition`.

### Procedural sky

`loadProceduralSkyEnvironment` works only on an unregistered scene that has no environment yet. It
requires `sunDirection`, `luminance`, `turbidity`, `rayleigh`, `mieCoefficient` and
`mieDirectionalG`; `brdfUrl` is optional. Change it later with `updateProceduralSkyEnvironment`; a superseded update
resolves to `false`.

### Six-face skybox only

`loadSkybox(scene, baseUrl, extension, size?)` loads
`_px/_nx/_py/_ny/_pz/_nz + extension`. It provides a visible background, not PBR IBL.

## Load other scene formats

### USD, USDA, USDC and USDZ

`loadUsd(engine, source, options?)` returns a scene-independent `UsdAssetContainer`. Add it with
`addToScene`. Supply external layers and textures through `options.files`; the loader does not crawl
referenced URLs. Options also include `rootFileName`, `runtimeBaseUrl`, `signal`, `onProgress` and
`onLog`.

Remove a USD container from every scene before calling `disposeUsd(container)`. Disposal is
idempotent and releases the container's resource claims.

### Gaussian splats

- `loadSplat(scene, url)` loads and attaches the general splat format.
- `loadSOG(scene, url)` and `loadSPZ(scene, url)` load and attach those formats.
- `loadGaussianSplatStream(engine, metadataUrl, options?)` creates a streamed hierarchy; attach it
  with `attachGaussianSplatStream(scene, stream)`.
- Await `stream.firstFrameReady` when application state must wait for the coarse first frame.
- Read `stream.stats` for phase, selected splats, resident files, byte counts and first-frame time.
- Detach and release a stream with `disposeGaussianSplatStream(scene, stream)`.

Classic splat loaders attach directly to the scene; do not pass their returned mesh to
`addToScene` again.

### Streamed clustered mesh LOD (`.mlod`)

For very large static meshes, such as scanned statues or terrain, MeshLoD streams a clustered LOD
hierarchy: a coarse version renders first, then finer clusters load as the camera gets closer, with
one indirect draw per asset and material. Convert each glTF primitive offline to `.mlod` with
`mesh-lod-tool` from MegameshCLI. Files store geometry only, so the app supplies the material and
transform.

```ts
import { addMeshLoDToScene, createMeshLoDInstance, createPbrMaterial, isMeshLoDError, loadMeshLoD, type EngineContext, type SceneContext } from "@babylonjs/lite";

export async function addStatue(engine: EngineContext, scene: SceneContext) {
    try {
        // Resolves once metadata and the coarse pages are on the GPU; finer pages stream later.
        const asset = await loadMeshLoD(engine, "/models/statue.mlod", { screenSpaceError: 2 });
        const material = createPbrMaterial({ baseColorFactor: [0.82, 0.8, 0.75, 1], roughnessFactor: 0.7 });
        const instance = createMeshLoDInstance(asset, material, { name: "statue" });
        instance.position.y = 1;
        addMeshLoDToScene(scene, instance); // before registerScene
        return asset;
    } catch (error) {
        if (isMeshLoDError(error)) console.error(error.code, error.url);
        throw error;
    }
}
```

- Serve `.mlod` with HTTP byte ranges and no `Content-Encoding` (gzip or brotli breaks it).
- Pages decode with the meshopt decoder, loaded from `setMeshoptBaseUrl` (the Babylon CDN by
  default).
- Only opaque PBR metallic-roughness materials work; anything else throws
  `MLOD_UNSUPPORTED_MATERIAL`.
- Add each new asset/material pair before `registerScene`. Remove instances with
  `removeMeshLoDFromScene`, then release the asset with `disposeMeshLoDAsset`.
- Tune with `setMeshLoDScreenSpaceError`, `setMeshLoDCacheBudget`, `setMeshLoDStreamingPaused` and
  `getMeshLoDDiagnostics`. Conversion, serving, options, materials and error codes are in
  [references/mesh-lod.md](references/mesh-lod.md).

### `.babylon`

`loadBabylon(engine, url, options?)` returns an `AssetContainer`. Options can limit `maxMeshes` or
disable `loadTextures` and `loadCamera`. The loader supports its documented Standard-material,
inline-geometry, point-light, clear-color, submesh/multi-material and parent hierarchy subset.

## Export a scene as GLB

```ts
import { exportSceneAsGlb, type SceneContext } from "@babylonjs/lite";

export async function downloadScene(scene: SceneContext): Promise<void> {
    const blob = await exportSceneAsGlb(scene);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "scene.glb";
    anchor.click();
    URL.revokeObjectURL(url);
}
```

Export after `addToScene` so parent links exist. It is valid before or after `registerScene`. The
exporter reads retained CPU geometry; GPU-only position/normal updates are not reflected unless the
CPU geometry was updated too. It embeds texture readbacks as PNG and returns a
`model/gltf-binary` `Blob`.

## Loading flow

1. Create the engine and scene.
2. Configure decoder URLs and opt-in glTF features.
3. Await model and environment loaders.
4. Add returned containers to the scene; do not re-add scene-attached splats or environments.
5. Add or create the camera after the model if it should frame the content.
6. Register the scene, then start the engine.

## Don't

- Don't use `SceneLoader`, `AssetsManager`, `ImportMeshAsync` or loader plugin registration.
- Don't pass an options object to `loadGltf`; this version has explicit feature functions instead.
- Don't expect raw `.gltf` bytes to resolve sibling files; use a URL or package them into GLB/data
  URIs.
- Don't use `loadSkybox` when the material needs image-based lighting.
- Don't call `loadProceduralSkyEnvironment` after registration or after another environment exists.
- Don't call `addToScene` on a mesh returned by `loadSplat`, `loadSOG` or `loadSPZ`; those loaders
  already attach it.
- Don't dispose a USD container while it is still attached to a scene.
- Don't serve `.mlod` files compressed, or add a new MeshLoD asset/material pair after
  `registerScene`.

