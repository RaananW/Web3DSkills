# @babylonjs/lite 1.48.0 API index

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

2244 public exports, grouped by the module folder that defines them. Types are grouped with the functions that use them.

| Category | Exports | Examples |
|---|---|---|
| [accessibility](accessibility.md) | 30 | `addAccessibilityNode`, `batchAccessibilityUpdates`, `createAccessibilityTree`, `createHtmlTwin` |
| [animation](animation.md) | 72 | `addAnimationGroup`, `addAnimationGroups`, `addAnimationTask`, `animationGroupMaskRetainsTarget` |
| [audio](audio.md) | 87 | `attachSpatialTarget`, `createAudioBusAsync`, `createAudioEngineAsync`, `createAudioEngineMediaStream` |
| [camera](camera.md) | 52 | `attachConfigurableFreeControl`, `attachControl`, `attachFreeControl`, `attachGeospatialControls` |
| [collision](collision.md) | 4 | `loadSplatVoxelCollision`, `moveSplatVoxelCamera`, `parseSplatVoxelCollision` |
| [compat](compat.md) | 16 | `clampGaussianSplattingGpuSortKeyBits`, `computeGaussianSplattingGpuSortDepthCoefficients`, `computeGaussianSplattingGpuSortDepthRange`, `computeGaussianSplattingGpuSortKeyScale` |
| [compute](compute.md) | 99 | `addComputeDispatch`, `armComputeOneShot`, `computeSamplerBinding`, `computeStorageBufferBinding` |
| [core](core.md) | 3 | `decodeError`, `enableErrorDecoding`, `getContainerMeshes` |
| [effect](effect.md) | 23 | `createEffectRenderer`, `createEffectRenderTask`, `createEffectWrapper`, `createUniformEffectRenderTask` |
| [engine](engine.md) | 61 | `captureEngineGpuErrors`, `captureScreenshot`, `createDevice`, `createEngine` |
| [export-gltf](export-gltf.md) | 1 | `exportSceneAsGlb` |
| [flow-graph](flow-graph.md) | 67 | `activateSignal`, `addFlowGraph`, `addFlowGraphEditorJson`, `addPending` |
| [frame-graph](frame-graph.md) | 64 | `addMeshesToTask`, `addMeshToTask`, `addPassDependencies`, `addRenderPass` |
| [gaussian-point-splatting](gaussian-point-splatting.md) | 4 | `disableGaussianPointSplatting`, `enableGaussianPointSplatting` |
| [gizmo](gizmo.md) | 66 | `attachAxisDragGizmoToNode`, `attachAxisScaleGizmoToNode`, `attachBoundingBoxGizmoToNode`, `attachCameraGizmoToCamera` |
| [input](input.md) | 10 | `createKeyboardInput`, `createPointerInput`, `disposeKeyboardInput`, `disposePointerInput` |
| [large-world](large-world.md) | 1 | `getFloatingOriginOffset` |
| [light](light.md) | 32 | `addClusteredLightContainer`, `createClusteredLightContainer`, `createClusteredPointLight`, `createClusteredSpotLight` |
| [loader-babylon](loader-babylon.md) | 1 | `loadBabylon` |
| [loader-env](loader-env.md) | 9 | `computeProceduralSkySunColor`, `loadDdsEnvironment`, `loadEnvironment`, `loadProceduralSkyEnvironment` |
| [loader-gltf](loader-gltf.md) | 19 | `createKhrInteractivityRuntimeValueSnapshot`, `enableGltfCameras`, `enableGltfCpuTangents`, `enableGltfSpzCompression` |
| [loader-hdr](loader-hdr.md) | 1 | `loadHdrEnvironment` |
| [loader-skybox](loader-skybox.md) | 1 | `loadSkybox` |
| [loader-splat](loader-splat.md) | 4 | `loadSOG`, `loadSplat`, `loadSPZ` |
| [loader-splat-stream](loader-splat-stream.md) | 5 | `attachGaussianSplatStream`, `disposeGaussianSplatStream`, `loadGaussianSplatStream` |
| [loader-usd](loader-usd.md) | 5 | `disposeUsd`, `loadUsd` |
| [material](material.md) | 268 | `bakeStdPluginMaterial`, `buildDdsSkyboxRenderable`, `clearPbrLocalEnvironment`, `createGridMaterial` |
| [math](math.md) | 98 | `addPolarToRef`, `addSphericalToRef`, `addVec3`, `addVec3InPlace` |
| [mesh](mesh.md) | 139 | `addHierarchyInstance`, `addThinInstance`, `bakeCurrentTransformIntoVertices`, `bakeTransformIntoVertices` |
| [mesh-lod](mesh-lod.md) | 21 | `addMeshLoDToScene`, `createMeshLoDInstance`, `disposeMeshLoDAsset`, `getMeshLoDDiagnostics` |
| [morph](morph.md) | 8 | `adoptMeshMorphTargets`, `createMorphTargets`, `releaseMorphTargets`, `retainMorphTargets` |
| [navigation](navigation.md) | 62 | `addAgent`, `addBoxObstacle`, `addCylinderObstacle`, `addNavcatConnection` |
| [particle](particle.md) | 40 | `animateParticleSystem`, `buildNodeParticleSet`, `buildNodeParticleSetWithBlendModes`, `buildNodeParticleSetWithEmitterProvider` |
| [physics](physics.md) | 124 | `addPhysicsShapeChild`, `addPhysicsShapeChildFromParent`, `applyPhysicsBodyForce`, `applyPhysicsBodyImpulse` |
| [picking](picking.md) | 18 | `computeDeformedPositionToRef`, `createGpuPicker`, `createPickingRay`, `disposePicker` |
| [post-process](post-process.md) | 82 | `attachSceneSsaoPipeline`, `createAnaglyphPostProcessTask`, `createBlackAndWhitePostProcessTask`, `createBloomPostProcessTask` |
| [render](render.md) | 5 | `createLinearDepthMaterial`, `getAlphaToCoverage`, `setAlphaToCoverage` |
| [render-shader](render-shader.md) | 20 | `addRenderDraw`, `createRenderBindingSet`, `createRenderDraw`, `createRenderDrawTask` |
| [resource](resource.md) | 23 | `acquireTexture`, `clearSamplerCache`, `clearStorageBuffer`, `cloneComputeStorageTexture2D` |
| [scene](scene.md) | 40 | `addToScene`, `cloneTransformNode`, `createDefaultCamera`, `createOverlayScene` |
| [shader](shader.md) | 1 | `wgsl` |
| [shadow](shadow.md) | 26 | `createCsmDirectionalShadowGenerator`, `createCsmRefitGate`, `createEsmDirectionalShadowGenerator`, `createPcfDirectionalShadowGenerator` |
| [skeleton](skeleton.md) | 18 | `bakeSkeleton`, `clearBoneOverride`, `createAnimationController`, `enableBoneControl` |
| [sprite](sprite.md) | 129 | `addBillboardSprite`, `addBillboardSpriteIndex`, `addBillboardSystemToScene`, `addDepthHostedSpriteLayerToScene` |
| [text](text.md) | 46 | `addTextRenderableToScene`, `addTextRendererLayer`, `createDefaultTextData`, `createFontFromBuffer` |
| [texture](texture.md) | 83 | `cloneTexture2D`, `createDynamicTexture`, `createExternalTexture`, `createHtmlTexture` |
| [types](types.md) | 154 |  |
| [vat](vat.md) | 14 | `attachVat`, `bakeVat`, `bakeVatMany`, `createVatBakeResult` |
| [volumetric-fog](volumetric-fog.md) | 31 | `createFogVolume`, `createFogVolumeDensityTexture`, `createFogVolumeNoiseData`, `createVolumetricFogDustTask` |
| [xr](xr.md) | 57 | `attachXrFeature`, `computePointerVisual`, `controllerModels`, `createXrCamera` |
