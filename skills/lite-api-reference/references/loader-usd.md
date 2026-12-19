# @babylonjs/lite API: loader-usd

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `disposeUsd(container: UsdAssetContainer): void` — Release a USD container's resource claims once.
- `loadUsd(engine: EngineContext, source: string | UsdBinaryInput, options?: LoadUsdOptions): Promise<UsdAssetContainer>` — Load a USD/USDA/USDC/USDZ asset with the shared OpenUSD WASM worker.

## Interfaces

- `interface LoadUsdOptions` — Configuration for `loadUsd`.
- `interface UsdAssetContainer extends AssetContainer` — Scene-independent USD result.

## Types

- `type UsdBinaryInput = ArrayBuffer | ArrayBufferView | Blob` — Binary USD root or supporting-file input.

