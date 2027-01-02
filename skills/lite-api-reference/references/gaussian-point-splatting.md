# @babylonjs/lite API: gaussian-point-splatting

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `disableGaussianPointSplatting(scene: SceneContext, gps: GaussianPointSplatting): void` — Disable and release a point renderer, restoring the classic draw and mesh data updater.
- `enableGaussianPointSplatting(scene: SceneContext, target: GaussianSplattingMesh | GaussianSplatStream, options?: GaussianPointSplattingOptions): GaussianPointSplatting` — Enable stochastic Gaussian rendering, before registration or while the scene is running.

## Interfaces

- `interface GaussianPointSplatting` — Mutable options for the opt-in WebGPU stochastic Gaussian renderer.

## Types

- `type GaussianPointSplattingOptions = Partial<Pick<GaussianPointSplatting, "colorRenderMode" | "depthRenderMode" | "depthVisualization" | "pointScale" | "render…` — Initial mutable options; changing the returned handle takes effect on the next frame.

