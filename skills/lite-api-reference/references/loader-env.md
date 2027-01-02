# @babylonjs/lite API: loader-env

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `computeProceduralSkySunColor(options: ProceduralSkyEnvironmentOptions): [number, number, number]` — Compute the linear RGB sun color produced by the procedural atmosphere parameters.
- `loadDdsEnvironment(scene: SceneContext, url: string, options?: { /** Override the bundled pre-baked BRDF lookup PNG. */ brdfUrl?: string; skipSkybox?: boolean; skipGround?: boolean; }): Promise<EnvironmentTextures>` — Load a DDS cubemap environment for PBR IBL.
- `loadEnvironment(scene: SceneContext, url: string, options?: { groundTextureUrl?: string; skipSkybox?: boolean; skipGround?: boolean; /** * URL for the skybox texture. Extension determines loading strategy: * - '.dds': loads a DDS cube skybox (e.g. BJS CDN backgroundSkybox.dds). Tree-shaken when unused. * - '.env': reuses the already-loaded specular cubemap as an HDR skybox (like BJS 'createDefaultSkybox'). * Omit for the default flat-color background. Use 'skipSkybox' to disable skybox entirely. */ skyboxUrl?: string; /** Skybox size matching BJS createDefaultEnvironment skyboxSize option (default 20). */ skyboxSize?: number; /** Override the bundled pre-baked BRDF lookup PNG. */ brdfUrl?: string; }): Promise<EnvironmentTextures>` — Load a Babylon.js .env environment file and upload cubemap + BRDF LUT to GPU.
- `loadProceduralSkyEnvironment(scene: SceneContext, options: Omit<ProceduralSkyEnvironmentLoadOptions, "brdfUrl"> & { readonly brdfUrl?: string; }): Promise<ProceduralSkyEnvironment>` — Create, publish, and own a procedural PBR environment for an unregistered scene without an existing environment.
  - `loadProceduralSkyEnvironment(scene: SceneContext, options: ProceduralSkyEnvironmentLoadOptions): Promise<ProceduralSkyEnvironment>`
- `updateProceduralSkyEnvironment(environment: ProceduralSkyEnvironment, options: ProceduralSkyEnvironmentOptions): Promise<boolean>` — Regenerate an active procedural environment.

## Interfaces

- `interface EnvironmentTextures` — GPU-resident environment textures.
- `interface ProceduralSkyEnvironment` — Opaque handle for an environment created by `loadProceduralSkyEnvironment`.
- `interface ProceduralSkyEnvironmentLoadOptions extends ProceduralSkyEnvironmentOptions` — Initial procedural-sky parameters plus a BRDF lookup texture override.
- `interface ProceduralSkyEnvironmentOptions` — Atmospheric parameters used to generate and update a procedural sky environment.

