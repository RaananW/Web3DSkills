# @babylonjs/lite API: compat

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `clampGaussianSplattingGpuSortKeyBits(keyBits: number): number`
- `computeGaussianSplattingGpuSortDepthCoefficients(world: ArrayLike<number>, view: ArrayLike<number>, depthSign: number, cameraPosition: ArrayLike<number> | null, out: Float32Array, offset: number, worldOffset?: number): void`
- `computeGaussianSplattingGpuSortDepthRange(coefficients: ArrayLike<number>, setCount: number, boundsMin: ArrayLike<number>, boundsMax: ArrayLike<number>, result?: { min: number; max: number; }): { min: number; max: number; }`
- `computeGaussianSplattingGpuSortKeyScale(depthMin: number, depthMax: number, keyBits: number): number`
- `decodeGaussianSplattingGpuSortSogMean(value: number): number`
- `divideTextureProcessConstants(a: CompatColor4, b: CompatColor4): CompatColor4`
- `getGaussianSplattingGpuSorterMaxSplatCount(maxStorageBufferBindingSize?: number, maxBufferSize?: number): number`
- `getGaussianSplattingGpuSortPaddedCount(activeCount: number): number`
- `getGaussianSplattingGpuSortPassCount(keyBits: number): number`
- `multiScatterToSingleScatterAlbedoConstants(multiScatter: CompatColor4, anisotropy?: number): CompatColor4`
- `packGaussianSplattingGpuSortIntervals(intervals: ArrayLike<number>, vertexCount: number): { data: Uint32Array; count: number; total: number; }`
- `singleScatterToMultiScatterAlbedoConstants(singleScatter: CompatColor4, anisotropy?: number): CompatColor4`
- `thinWalledScatterWeightConstants(transmission: number, scatter: number): { transmission: number; subsurface: number; }`
- `transmissionFractionConstants(a: CompatColor4, b: CompatColor4): CompatColor4`
- `transmissionScatterToSingleScatterAlbedoConstants(transmissionColor: CompatColor4, transmissionScatter: CompatColor4): CompatColor4`

## Types

- `type CompatColor4 = readonly [r: number, g: number, b: number, a: number]`

