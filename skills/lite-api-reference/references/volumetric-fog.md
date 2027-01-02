# @babylonjs/lite API: volumetric-fog

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `createFogVolume(options: FogVolumeOptions): FogVolume` — Create a fog medium without registering a scene or allocating GPU resources.
- `createFogVolumeDensityTexture(engine: EngineContext, options: { width: number; height: number; depth: number; data: Uint8Array; label?: string; }): Texture3D` — Upload single-channel 3D density data (row-major x, then y, then z) as an r8unorm mask texture for `FogVolumeOptions.densityMask`, with a repeating trilinear sampler.
- `createFogVolumeNoiseData(options: { size: number; frequency?: number; octaves?: number; contrast?: number; seed?: number; }): Uint8Array` — Tileable fractal value noise in [0, 1] (cube of `size` voxels), a ready-made cloudy density mask.
- `createVolumetricFogDustTask(fog: VolumetricFog, options?: VolumetricFogDustOptions): VolumetricFogDustTask` — Create a task that draws procedural dust motes lit by the fog: each mote scatters the light that the fog scatters at its position, scaled by `intensity`, so motes glint in lit shafts, take the colour of the light and va…
- `disposeVolumetricFog(fog: VolumetricFog): void` — Release fog-owned GPU state and detach the post-opaque phase.
- `enableVolumetricFog(scene: SceneContext, engine: EngineContext, options: VolumetricFogOptions): VolumetricFog` — Enable volume fog for a scene's default render task before registering the scene.
- `enableVolumetricFogClusteredLights(fog: VolumetricFog, container: ClusteredLightContainer, options?: VolumetricFogClusteredLightOptions): void` — Add a registered container's point/spot lights to volumetric scattering.
- `enableVolumetricFogColorField(fog: VolumetricFog, field: VolumetricFogColorField): void` — Give the medium a colour at every point before scene registration.
- `enableVolumetricFogEmissionField(fog: VolumetricFog, field: VolumetricFogEmissionField): void` — Make the medium emit light at every point before scene registration.
- `enableVolumetricFogEnvironmentAmbient(fog: VolumetricFog, options?: { readonly intensity?: number; }): VolumetricFogEnvironmentAmbient` — Light the medium with the scene environment (its irradiance spherical harmonics) instead of only the uniform `ambientRadiance`, before scene registration.
- `enableVolumetricFogFarField(fog: VolumetricFog, options?: { readonly maxOpacity?: number; readonly skyDistance?: number; }): VolumetricFogFarField` — Continue the global height fog analytically beyond `maxDistance`, up to every surface and, for sky pixels, up to `skyDistance` (Unreal's exponential height fog beyond its volumetric range).
- `enableVolumetricFogLights(fog: VolumetricFog, lights: readonly VolumetricFogLight[]): void` — Install an explicit list of ordinary fog lights before scene registration.
- `enableVolumetricFogSelfShadowing(fog: VolumetricFog, options?: { readonly resolution?: number; readonly extent?: number; readonly surfaces?: boolean; readonly strength?: number; }): VolumetricFogSelfShadowing` — Let the medium shadow the fog sun: a sun-aligned transmittance volume (`resolution`³ cells, a cube of `2 * extent` metres centred on the camera, snapped to its cells) is rebuilt by marching the actual fog density toward…
- `enableVolumetricFogShadowControls(fog: VolumetricFog, options?: Partial<VolumetricFogShadowControls>): VolumetricFogShadowControls` — Install fog-only artistic shadows for the existing directional sun before registration.
- `enableVolumetricFogSunAttenuation(fog: VolumetricFog): void` — Attenuate the scene's sole directional sun through the fog's global height atmosphere.
- `enableVolumetricFogTransparency(fog: VolumetricFog): void` — Enable sorted alpha-blended PBR fog sampling before registering the fog's scene.
- `enableVolumetricFogVolumes(fog: VolumetricFog, volumes: readonly FogVolume[]): void` — Select independent media for the existing shared fog integration before registration.

## Interfaces

- `interface FogVolume extends SceneNode` — Independent medium data.
- `interface FogVolumeOptions`
- `interface VolumetricFog` — Editable fog medium, lighting and froxel resolution; the depth mapping and sampling profile are fixed at installation.
- `interface VolumetricFogClusteredLightOptions` — Fog-only controls for a scene's existing unshadowed clustered lights.
- `interface VolumetricFogColorField extends VolumetricFogField` — A per-point linear RGB colour of the medium.
- `interface VolumetricFogDustOptions` — Options for `createVolumetricFogDustTask`; every option is also an editable task field.
- `interface VolumetricFogDustTask extends Task` — Procedural dust motes lit by a volumetric fog; draws into the fog's scene target.
- `interface VolumetricFogEmissionField extends VolumetricFogField` — Light emitted by the medium itself (glowing gas, lava haze, neon mist).
- `interface VolumetricFogEnvironmentAmbient` — Editable environment lighting of the medium.
- `interface VolumetricFogFarField` — Editable analytic fog beyond the froxel volume.
- `interface VolumetricFogLight` — One explicitly selected source; light/flags are fixed before registration.
- `interface VolumetricFogOptions` — Configuration for Wronski-style frustum-aligned participating-media fog.
- `interface VolumetricFogSelfShadowing` — Editable fog self-shadowing.
- `interface VolumetricFogShadowControls` — Mutable, nonphysical controls affecting only the fog's directional shadows.

