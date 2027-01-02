# Babylon Lite feature status

<!-- Generated from @babylonjs/lite@1.48.0 and config/feature-probes.json by tools/gen-api-index.ts. Do not edit. -->

Checked against the public exports of `@babylonjs/lite@1.48.0`. "Available" means the listed export exists; read its signature in the `lite-api-reference` skill before relying on it. "No Lite API found" means none of the probed export names exist in this version, so search the installed package before concluding the feature is missing.

| Feature | Lite status | Lite exports | Babylon.js equivalent |
|---|---|---|---|
| WebGPU rendering | Available | `createEngine` | `WebGPUEngine` from `@babylonjs/core/Engines/webgpuEngine` |
| WebGL / WebGL2 rendering (no-WebGPU fallback) | Not planned (by design) | — | `Engine` from `@babylonjs/core/Engines/engine` |
| Headless simulation without a GPU | Available | `createNullEngine`, `stepScene` | `NullEngine` |
| glTF / GLB loading | Available | `loadGltf` | `@babylonjs/loaders/glTF` + `ImportMeshAsync` |
| OpenUSD (.usd/.usda/.usdc/.usdz) loading | Available | `loadUsd` | USD loader in `@babylonjs/loaders` |
| Gaussian splats | Available | `loadSplat`, `loadGaussianSplatStream`, `enableGaussianPointSplatting` | `GaussianSplattingMesh` |
| .babylon scene files | Available | `loadBabylon` | `ImportMeshAsync` / `LoadSceneAsync` |
| OBJ / STL / FBX loading | No Lite API found | — | `@babylonjs/loaders` (OBJ, STL, FBX) |
| PBR materials | Available | `createPbrMaterial` | `PBRMaterial` |
| Node Material (NME snippets) | Available | `parseNodeMaterialFromSnippet` | `NodeMaterial` |
| Custom WGSL shader material | Available | `createShaderMaterial` | `ShaderMaterial` with `shaderLanguage: ShaderLanguage.WGSL` |
| Material plugins (inject WGSL into PBR/Standard) | Available | `enableMaterialPlugins` | `MaterialPluginBase` |
| Compute shaders | Available | `createComputeShader` | `ComputeShader` |
| Thin instances | Available | `setThinInstances` | `mesh.thinInstanceSetBuffer` |
| GPU culling of thin instances | Available | `enableThinInstanceGpuCulling` | CPU culling only |
| Classic InstancedMesh API | Not planned (by design) | — | `mesh.createInstance()`; in Lite use thin instances |
| Directional and spot light shadows | Available | `createPcfDirectionalShadowGenerator`, `createCsmDirectionalShadowGenerator`, `createPcfSpotlightShadowGenerator` | `ShadowGenerator`, `CascadedShadowGenerator` |
| Point light shadows | Available | `createPcfPointLightShadowGenerator` | `ShadowGenerator` with a `PointLight` |
| Rectangular area lights | Available | `createRectAreaLight` | `RectAreaLight` |
| Post-processing (bloom, depth of field, TAA) | Available | `createBloomPostProcessTask`, `createDepthOfFieldPostProcessTask`, `createTaaPostProcessTask` | `DefaultRenderingPipeline` |
| Glow | Available | `createGlowPostProcessTask` | `GlowLayer` |
| SSAO | Available | `createSsaoTask` | `SSAO2RenderingPipeline` |
| Frame graph | Available | `createFrameGraphContext` | `FrameGraph` |
| Physics (Havok) | Available | `createHavokWorld` | `HavokPlugin` (Physics V2) |
| Navigation mesh and crowds | Available | `createNavigationPluginAsync`, `createNavcatManager` | `RecastJSPlugin` |
| Particles | Available | `startParticleSystem`, `buildNodeParticleSet` | `ParticleSystem`, `GPUParticleSystem`, Node Particle Editor |
| WebXR (VR/AR) | Available | `enterXr`, `createXrCamera` | `WebXRDefaultExperience` (WebGL). Lite XR needs the draft `XRGPUBinding`, which browsers don't ship yet; use Babylon.js when headsets must work today (see `lite-xr`) |
| GPU picking | Available | `createGpuPicker`, `pickAsync` | `GPUPicker`, `scene.pick` |
| Skeletal / glTF animation groups | Available | `createAnimationGroups` | `AnimationGroup` |
| Spatial audio | Available | `createAudioEngineAsync` | `CreateAudioEngineAsync` (Audio V2) |
| CSG (constructive solid geometry) | Available | `createCsgFromMesh`, `initializeCsg2Async` | `CSG2` |
| Dynamic (canvas) textures | Available | `createDynamicTexture` | `DynamicTexture` |
| Video textures | No Lite API found | — | `VideoTexture` |
| Vector text rendering | Available | `createTextRenderable`, `createTextRenderer` | `@babylonjs/gui` `TextBlock`, or a `DynamicTexture` |
| 2D sprites and billboards | Available | `createSprite2DLayer`, `createFacingBillboardSystem` | `SpriteManager`, `Sprite` |
| Transform gizmos | Available | `createPositionGizmo`, `createUtilityLayer` | `GizmoManager`, `UtilityLayerRenderer` |
| Babylon.js GUI widgets (@babylonjs/gui AdvancedDynamicTexture) | No Lite API found | — | `@babylonjs/gui` (for Babylon Lite, use HTML/CSS overlays, `createHtmlTexture`, or Underglass `@underglass/react` instead) |
| Decals | No Lite API found | — | `CreateDecal`, `DecalMapConfiguration` |
| Follow / Universal cameras | No Lite API found | — | `FollowCamera`, `UniversalCamera` (Lite has `createFreeCamera` and `createArcRotateCamera`) |
| Mesh LOD | Available | `setThinInstanceLodPartner` | `mesh.addLODLevel` |
| Streamed clustered mesh LOD (.mlod) | Available | `loadMeshLoD` | No streamed clustered LOD; use discrete `mesh.addLODLevel` levels |
| Flow graphs (visual scripting) | Available | `addFlowGraph`, `addFlowGraphEditorJson` | `FlowGraphCoordinator`, `ParseFlowGraphAsync` |
| glTF KHR_interactivity | Available | `runFlowGraphs`, `enableFlowGraphPointerPicking` | `KHR_interactivity` extension in `@babylonjs/loaders` |
| Scene serialization | No Lite API found | — | `SceneSerializer` |
| Accessibility tree for 3D content | Available | `createSceneAccessibility` | HTML twin / accessibility in `@babylonjs/accessibility` |
| Volumetric fog and lit dust motes | Available | `enableVolumetricFog`, `createVolumetricFogDustTask` | Custom post-process / volumetric light scattering |
| Screen-space reflections (SSR), SSGI, and contact shadows | Available | `createScreenSpaceReflectionTask`, `createScreenSpaceGlobalIlluminationPostProcessTask`, `createScreenSpaceContactShadowsPostProcessTask` | `SSRRenderingPipeline` |
| Zero-copy WebGPU video external textures (WGSL) | Available | `createExternalTexture` | `VideoTexture` (copies frame to texture) |
| HTML-in-Canvas live DOM / CSS dashboard textures on 3D surfaces | Available | `createHtmlTexture` | `DynamicTexture` / `@babylonjs/gui` |
| GPU-presented React / Vue / DOM UI with 3D tilt, shaders, and plain-DOM fallback (Underglass) | Available | `createHtmlTexture` | Use Underglass (`@underglass/react`, `@underglass/vue`, `@underglass/core` — powered by Babylon Lite with automatic plain-DOM fallback; see `web-3d-underglass-ui`) |
| KTX2 / Basis GPU-compressed textures | Available | `loadKtx2Texture2D`, `enableKtx2WorkerDecoding` | `KhronosTextureContainer2` / `Texture` |
| Unified keyboard, pointer, and gamepad input | Available | `createKeyboardInput`, `createPointerInput`, `readGamepad` | `DeviceSourceManager`, `GamepadManager` |
| Baked Vertex Animation Textures (VAT) for crowds | Available | `bakeVat`, `attachVat` | `VertexAnimationBaker`, `BakedVertexAnimationManager` |
| Geospatial globe camera and flights | Available | `createGeospatialCamera`, `flyGeospatialCameraToAsync` | `GeospatialCamera` |
| Large-world floating origin | Available | `getFloatingOriginOffset`, `enableHavokFloatingOrigin` | Manual origin rebasing |
| Gaussian splat voxel collision | Available | `loadSplatVoxelCollision`, `moveSplatVoxelCamera` | Custom collision proxy geometry |
