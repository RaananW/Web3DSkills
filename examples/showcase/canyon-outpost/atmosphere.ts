import {
    addTaskAfter, addToScene, createCsmDirectionalShadowGenerator, createDirectionalLight,
    createPbrMaterial, createSphere, createVolumetricFogDustTask, disposeVolumetricFog,
    enableMaterialPlugins, enableVolumetricFog, enableVolumetricFogFarField, enableVolumetricFogSunAttenuation,
    getFrameGraph, getFrameGraphTasks, loadProceduralSkyEnvironment, setShadowTaskCasterMeshes,
    StandardToneMapping, wgsl, type EngineContext, type Mesh, type SceneContext,
} from "@babylonjs/lite";

const sky = wgsl`
fn martianSky(d: vec3f) -> vec3f {
    let r = distance(d, normalize(vec3f(-0.36, 0.28, 0.89)));
    let veil = sin(67.0*d.y + 3.0*sin(7.0*d.x + d.z)) + 0.5*sin(145.0*d.y + 8.0*d.x);
    let t = pow(clamp(d.y + 0.006*veil, 0.0, 1.0), 0.65);
    let sky = mix(vec3f(2.3, 0.87, 0.39), vec3f(0.145, 0.17, 0.26), smoothstep(0.0, 0.93, t));
    let halo = 0.18*exp(-3.0*r) + 0.95*exp(-10.0*r) + 1.6*exp(-42.0*r);
    let disk = 1.0 - smoothstep(0.033, 0.035, r);
    return sky + vec3f(2.8, 1.6, 0.72)*halo + vec3f(14.0, 10.0, 6.0)*disk;
}`;

export function lightSky(scene: SceneContext) {
    scene.imageProcessing = {
        exposure: 1.07, contrast: 1.08, toneMappingEnabled: true, toneMapping: StandardToneMapping,
    };
    return loadProceduralSkyEnvironment(scene, {
        sunDirection: [-0.36, 0.28, 0.89], luminance: 0.58, turbidity: 9, rayleigh: 0.75,
        mieCoefficient: 0.014, mieDirectionalG: 0.76,
    });
}

export function atmosphere(engine: EngineContext, scene: SceneContext, casters: Mesh[], reduced: boolean) {
    const dome = createSphere(engine, { diameter: 12400, segments: 24 });
    dome.material = createPbrMaterial({
        doubleSided: true,
        plugins: [{
            name: "Martian daylight",
            getCustomCode: stage => stage === "fragment" ? {
                CUSTOM_FRAGMENT_DEFINITIONS: sky,
                CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: "color = martianSky(-V);",
            } : null,
        }],
    });
    addToScene(scene, dome);
    enableMaterialPlugins(scene);
    const sun = createDirectionalLight([0.36, -0.28, -0.89], 4.3);
    sun.diffuse = [1, 0.74, 0.48];
    sun.specular = [1, 0.85, 0.63];
    sun.position.set(-72, 56, 178);
    addToScene(scene, sun);
    const shadow = createCsmDirectionalShadowGenerator(engine, sun, {
        mapSize: 1024, numCascades: 3, shadowMaxZ: 140, lambda: 0.74, worldSpaceBias: 0.018,
        cascadeBlendPercentage: 0.15, stabilizeCascades: true, frustumEdgeFalloff: 0.08,
    });
    sun.shadowGenerator = shadow;
    setShadowTaskCasterMeshes(shadow, casters);
    const fog = enableVolumetricFog(scene, engine, {
        density: 0.0016, heightFalloff: 0.012, maxDensity: 0.004,
        albedo: [1, 0.65, 0.4], ambientRadiance: [0.61, 0.37, 0.27],
        sun, sunRadianceScale: 0.48, shadowsEnabled: true, anisotropy: 0.43, maxDistance: 210,
        tileSize: 16, depthSlices: 48,
    });
    enableVolumetricFogFarField(fog, { maxOpacity: 0.86 });
    enableVolumetricFogSunAttenuation(fog);
    const task = getFrameGraphTasks(getFrameGraph(scene)).find(t => t.name === "scene");
    if (!task) throw new Error("Scene render task missing");
    addTaskAfter(scene, createVolumetricFogDustTask(fog, {
        count: 2400, radius: 14, size: 0.007, intensity: 4, drift: [0.65, 0.05, 0.09],
        timeScale: reduced ? 0 : 0.7,
    }), task);
    return { dome, fog, dispose: () => disposeVolumetricFog(fog) };
}
