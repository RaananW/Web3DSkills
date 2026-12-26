---
name: lite-materials
description: Build Babylon Lite materials and textures with PBR metallic-roughness, Standard lighting, image textures, UV transforms, transparency, alpha cutouts, emissive surfaces, and PBR extensions such as clearcoat, sheen, anisotropy, iridescence, transmission, subsurface, dispersion and unlit. Use when styling Lite meshes, loading or generating textures, matching glTF materials, adding glass or coated surfaces, or changing material state at runtime.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Materials and textures

Use `createPbrMaterial` for physically based surfaces and glTF-style metallic-roughness
workflows. Use `createStandardMaterial` for the simpler diffuse/specular model. Assign the returned
plain object to `mesh.material` before adding the mesh and registering the scene.

See [assets/main.ts](assets/main.ts) for a procedural PBR and Standard material scene.

## Choose the material family

### PBR metallic-roughness

```ts
import { createPbrMaterial } from "@babylonjs/lite";

export const paintedMetal = createPbrMaterial({
    baseColorFactor: [0.65, 0.04, 0.02, 1],
    metallicFactor: 0.85,
    roughnessFactor: 0.22,
    doubleSided: false,
});
```

Important PBR fields:

- `baseColorFactor`: linear RGBA, default `[1, 1, 1, 1]`.
- `baseColorTexture`: color texture multiplied by the factor.
- `metallicFactor` and `roughnessFactor`: default to `1`.
- `ormTexture`: packed occlusion/roughness/metallic texture, with R/G/B channels respectively.
- `normalTexture` and `normalTextureScale`.
- `emissiveTexture`; set its linear RGB multiplier with `setPbrEmissive`.
- `alpha`, `alphaBlend`, and `doubleSided`.
- `environmentIntensity` and `directIntensity`.

PBR looks best with image-based lighting. Load it before `registerScene` using the appropriate
environment function from `lite-asset-loading`.

### Standard diffuse/specular

`createStandardMaterial()` returns Babylon defaults, including white diffuse/specular,
`specularPower: 64`, `alpha: 1`, back-face culling, and lighting enabled.

```ts
import { createStandardMaterial } from "@babylonjs/lite";

export const blueGloss = createStandardMaterial();
blueGloss.diffuseColor = [0.12, 0.45, 0.9];
blueGloss.specularColor = [0.2, 0.2, 0.2];
blueGloss.specularPower = 32;
blueGloss.emissiveColor = [0.01, 0.02, 0.04];
blueGloss.backFaceCulling = true;
```

Assign the diffuse image directly to `diffuseTexture`. Use the dedicated setters for optional
Standard slots because they install the corresponding tree-shakeable shader feature:

- `setStandardBumpTexture`
- `setStandardSpecularTexture`
- `setStandardAmbientTexture`
- `setStandardEmissiveTexture`
- `setStandardLightmapTexture`
- `setStandardOpacityTexture`
- `setStandardReflectionTexture` or `setStandardReflectionCubeTexture`

Set those slots before `registerScene`.

## Load textures correctly

`loadTexture2D(engine, url, options)` caches by device, URL and options. It generates mipmaps by
default, uses repeat addressing, linear filtering, flips Y on upload, and treats texels as linear
unless `srgb: true`.

```ts
import { createPbrMaterial, loadTexture2D, type EngineContext, type PbrMaterialProps } from "@babylonjs/lite";

export async function buildTexturedMaterial(engine: EngineContext): Promise<PbrMaterialProps> {
    const albedo = await loadTexture2D(engine, "/textures/base-color.png", { srgb: true });
    const orm = await loadTexture2D(engine, "/textures/orm.png", { srgb: false });
    const normal = await loadTexture2D(engine, "/textures/normal.png", { srgb: false });
    return createPbrMaterial({
        baseColorTexture: albedo,
        ormTexture: orm,
        normalTexture: normal,
    });
}
```

Use sRGB only for color-authored data such as base color. Keep normal, ORM, height, lightmap and
other data textures linear.

For generated content, use `createTexture2DFromPixels`, `createSolidTexture2D` or
`createDynamicTexture`. Update a dynamic texture with `updateDynamicTexture`.

## UV transforms

Texture wrappers carry `uScale`, `vScale`, `uOffset`, `vOffset` and `uAng`. Enable the material
path before registration, then change a wrapper through `setTextureTransform`.

```ts
import { createPbrMaterial, enableMaterialUvTransform, setTextureTransform } from "@babylonjs/lite";

async function main(): Promise<void> {
    const material = createPbrMaterial();
    enableMaterialUvTransform(material);
    if (material.baseColorTexture) {
        setTextureTransform(material.baseColorTexture, {
            uScale: 4,
            vScale: 4,
            uOffset: 0,
            vOffset: 0,
            uAng: 0,
        });
    }
}

main().catch(console.error);
```

`loadTexture2D` may return a cached wrapper. When the same image needs different transforms at
different use sites, create a separate wrapper with `cloneTexture2D`.

## Alpha and transparency

- **PBR blend:** set `alphaBlend: true`; use `alpha` and base-color alpha to control opacity.
- **PBR cutout:** call `setPbrAlphaCutoff(material, cutoff)` before registration.
- **Standard blend:** set `material.alpha < 1`, or assign an opacity texture with
  `setStandardOpacityTexture`.
- **Standard cutout:** set `material.alphaCutOff > 0`.
- Use `setAlphaToCoverage(material, true)` for MSAA cutout foliage when sample coverage is
  preferable to hard edges.

Transparent draws are sorted and issued directly. Opaque draws can use cached render bundles, so do
not make an opaque material transparent accidentally.

## Add PBR extensions before registration

Every setter below installs only the feature it needs. Call it before the scene is built.

```ts
import {
    createPbrMaterial,
    setPbrAnisotropy,
    setPbrClearCoat,
    setPbrIridescence,
    setPbrSheen,
    setPbrSubsurface,
    setPbrTransmission,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const material = createPbrMaterial({
        baseColorFactor: [0.25, 0.35, 0.8, 1],
        metallicFactor: 0,
        roughnessFactor: 0.25,
    });

    setPbrClearCoat(material, { isEnabled: true, intensity: 1, roughness: 0.08 });
    setPbrSheen(material, { isEnabled: true, color: [0.8, 0.15, 0.1], roughness: 0.4 });
    setPbrAnisotropy(material, { isEnabled: true, intensity: 0.7, direction: [1, 0] });
    setPbrIridescence(material, {
        isEnabled: true,
        intensity: 0.6,
        minimumThickness: 100,
        maximumThickness: 400,
    });

    // Set volume data first: setPbrTransmission augments the same subsurface object.
    setPbrSubsurface(material, {
        thickness: { min: 0, max: 0.4 },
        tint: { color: [0.85, 0.95, 1], atDistance: 1.5 },
    });
    setPbrTransmission(material, { intensity: 0.85, indexOfRefraction: 1.5 });
}

main().catch(console.error);
```

Other opt-in setters include `setPbrMetallicReflectance`, `setPbrDispersion`,
`setPbrParallaxOcclusion`, `setPbrLightmap`, `setPbrEnvironment`, `setPbrSkybox`,
`setPbrUnlit` and `setShadowOnly`. Transmission engages only when its intensity is greater than
zero and causes the renderer to capture opaque scene color for refraction.

## Change a live material

- For scalar or vector values that do not change pipeline or bindings, mutate the value and call
  `markMaterialUboDirty(material)`.
- After texture, sampler, culling, bind-group-layout or shader-feature changes, call
  `await rebuildMaterial(scene, material)`.
- For a custom plugin signature change, call `await reconcileMaterialPlugins(scene, material)`.

Use `enableMaterialPlugins(scene)` before `registerScene` when attaching `material.plugins`.
For plugin WGSL and node materials, use `lite-wgsl-shaders`.

## Don't

- Don't use `new PBRMaterial`, `new StandardMaterial`, `Texture`, `Color3` or the `BABYLON` global.
- Don't pass glTF or Babylon.js field names such as `emissiveFactor` or `emissiveColor` to
  `createPbrMaterial`. Set the PBR emissive color with `setPbrEmissive(material, [r, g, b])`.
- Don't assign an ORM or normal map with `srgb: true`.
- Don't set PBR extension internals such as `_clearCoat` or `_subsurface`; use the public setters.
- Don't call an extension setter after registration without rebuilding the affected material.
- Don't overwrite subsurface data by calling `setPbrSubsurface` after `setPbrTransmission`; set the
  thickness/tint first, then transmission.
- Don't mutate one cached texture wrapper to give different meshes different UV transforms; clone
  the wrapper.

