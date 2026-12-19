# @babylonjs/lite API: loader-gltf

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `createKhrInteractivityRuntimeValueSnapshot(value: unknown): KhrInteractivityRuntimeValueSnapshot`
- `enableGltfCameras(): void` — Enable glTF camera import for subsequent `loadGltf` calls.
- `enableGltfCpuTangents(): void` — Retain authored glTF tangents on the CPU for subsequent `getMeshGeometry` calls.
- `enableGltfSpzCompression(options?: GltfSpzCompressionOptions): void` — Enable both draft names of SPZ-compressed glTF splats before calling loadGltf.
- `enableUnsupportedGltfMaterialExtension(extensionName: string, fail: () => never): void` — Register an opt-in material-extension guard that fails only when an asset uses the named extension.
- `getVariantNames(container: AssetContainer): readonly string[]` — Get available variant names from a loaded glTF asset.
- `hasDefaultInteractivityFlowInput(operation: string): boolean`
- `loadGltf(engine: EngineContext, source: string | ArrayBuffer | Blob): Promise<AssetContainer>` — Load a glTF/GLB asset, parse it, and upload mesh + material data to GPU.
- `normalizeInteractivityEventDataConfiguration(value: unknown): unknown`
- `normalizeKhrInteractivityRuntimeValue(value: unknown): unknown[] | undefined`
- `resetVariant(container: AssetContainer): void` — Reset all variant-participating meshes to their original (default) materials.
- `selectVariant(container: AssetContainer, variantName: string): void` — Select a material variant by name on a loaded glTF asset.
- `setDracoBaseUrl(url: string): void` — Override the base URL where draco_decoder.js and draco_decoder.wasm are hosted.
- `setGltfNeuralTextureOptions(engine: EngineContext, options: NeuralTextureOptions): void` — Configure neural texture decoding for subsequent glTF loads on this engine.
- `setMeshoptBaseUrl(url: string): void` — Override the base URL where meshopt_decoder.js is hosted.

## Interfaces

- `interface AssetContainer` — Result returned by loadGltf / loadBabylon.
- `interface GltfSpzCompressionOptions` — Decoder options for opt-in SPZ-compressed glTF Gaussian splats.
- `interface KhrInteractivityRuntimeValueSnapshot`
- `interface NeuralTextureOptions` — Options for the experimental glTF neural material texture codec.

