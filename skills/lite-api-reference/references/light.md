# @babylonjs/lite API: light

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addClusteredLightContainer(scene: SceneContext, container: ClusteredLightContainer): void` — Register a clustered light container on a scene, building its GPU state and wiring it into the PBR materials already present in the scene.
- `createClusteredLightContainer(options?: ClusteredLightContainerOptions): ClusteredLightContainer` — Create an empty `ClusteredLightContainer`.
- `createClusteredPointLight(container: ClusteredLightContainer, options: ClusteredPointLightOptions): ClusteredPointLight` — Add a point light to a clustered light container.
- `createClusteredSpotLight(container: ClusteredLightContainer, options: ClusteredSpotLightOptions): ClusteredSpotLight` — Add a spot light to a clustered light container.
- `createDirectionalLight(direction: [number, number, number], intensity?: number): DirectionalLight` — Creates a directional light shining along `direction` (a parallel light source, like the sun).
- `createHemisphericLight(direction?: [number, number, number], intensity?: number): HemisphericLight` — Create a hemispheric light.
- `createPointLight(position: [number, number, number], intensity?: number): PointLight` — Creates a point light that emits in all directions from `position` with distance falloff.
- `createRectAreaLight(position: [number, number, number], width: number, height: number, intensity?: number): RectAreaLight` — Create scene-free rectangular light data.
- `createSpotLight(position: [number, number, number], direction: [number, number, number], angle: number, exponent: number, intensity?: number): SpotLight` — Creates a spot light: a cone of light from `position` aimed along `direction`.
- `disableLightCookie(scene: SceneContext, cookie: LightCookie): void` — Remove a cookie previously returned by `enableLightCookie` for this scene.
- `enableLightCookie(scene: SceneContext, light: LightCookieLight, options: LightCookieOptions): LightCookie` — Add a cookie to `light`: the light crossing the rectangle described by `options` is tinted by the texture.
- `enableRectAreaLights(scene: SceneContext): Promise<void>` — Prepare Babylon LTC tables and any assigned preprocessed emission images before scene registration/rebuild.
- `markClusteredLightContainerDirty(container: ClusteredLightContainer): void` — Force the container's GPU light state to re-upload next frame.
- `processAreaLightTexture(engine: EngineContext, source: Texture2D): Promise<Texture2D>` — Preprocess an ordinary color texture for RectAreaLight emission.
- `setLightDiffuseColor(light: LightBase & { diffuse: [number, number, number]; }, color: readonly [number, number, number]): void` — Update a light's diffuse RGB color and invalidate its shared lights UBO entry.
- `setLightIntensity(light: LightBase & { intensity: number; }, intensity: number): void` — Update a light's intensity and invalidate its shared lights UBO entry.
- `setMaxLights(n: number): void` — Raise (or lower) the maximum number of scene lights in the shared lights UBO.

## Constants

- `const MAX_LIGHTS: number` — Maximum number of scene lights packed into the shared lights UBO.

## Interfaces

- `interface ClusteredLightContainer` — Holds a large set of point and spot lights that are binned into screen-space clusters on the GPU, so PBR materials can shade hundreds of lights efficiently.
- `interface ClusteredLightContainerOptions` — Options for `createClusteredLightContainer`.
- `interface ClusteredPointLight` — A single point light stored inside a `ClusteredLightContainer`.
- `interface ClusteredPointLightOptions` — Options for `createClusteredPointLight`.
- `interface ClusteredSpotLight extends ClusteredPointLight` — A single spot light stored inside a `ClusteredLightContainer`.
- `interface ClusteredSpotLightOptions extends ClusteredPointLightOptions` — Options for `createClusteredSpotLight`.
- `interface HemisphericLight extends LightBase`
- `interface LightBase extends SceneNode` — Shared base for all light types.
- `interface LightCookie` — A light cookie: a textured rectangle that filters the light crossing it.
- `interface LightCookieOptions` — Options for `enableLightCookie`.
- `interface PointLight extends LightBase`
- `interface RectAreaLight extends LightBase` — A single-sided rectangular emitter, shining along its SceneNode's local -Z axis.
- `interface SpotLight extends LightBase`

## Types

- `type LightCookieLight = DirectionalLight | PointLight | SpotLight` — Lights that accept cookies.

