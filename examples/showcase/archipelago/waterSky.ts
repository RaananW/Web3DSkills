import {
    addMeshToTask, createBox, createCylinder, createShaderMaterial, setShaderFloat, setShaderVector3, wgsl,
    type BankedFreeCamera, type EngineContext, type Mesh, type PointLight, type RenderTask,
} from "@babylonjs/lite";
import type { RGB } from "./terrain.js";

const uniforms = [
    "worldViewProjection", "cameraPosition",
    { name: "sun", type: "vec3<f32>" }, { name: "light", type: "vec3<f32>" },
    { name: "horizon", type: "vec3<f32>" }, { name: "zenith", type: "vec3<f32>" },
    { name: "time", type: "f32" }, { name: "night", type: "f32" },
] as const;

const atmosphere = wgsl`
fn sky(ray: vec3f) -> vec3f {
    let mu = max(dot(ray, shaderUniforms.sun), 0.0);
    let gradient = mix(shaderUniforms.horizon, shaderUniforms.zenith, pow(clamp(ray.y * 1.5, 0.0, 1.0), 0.58));
    return gradient + shaderUniforms.light * (0.35 * pow(mu, 8.0) + 1.8 * pow(mu, 180.0));
}
fn hash(p: vec2f) -> f32 {
    var q = fract(p.xyx * vec3f(0.1031, 0.103, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
fn noise(p: vec2f) -> f32 {
    let a = floor(p);
    let f = fract(p);
    let w = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(a), hash(a + vec2f(1,0)), w.x), mix(hash(a + vec2f(0,1)), hash(a + 1.0), w.x), w.y);
}`;

const skyIO = `struct Sky { @builtin(position) clip: vec4f, @location(0) ray: vec3f }`;
const seaIO = `struct Sea { @builtin(position) clip: vec4f, @location(0) pos: vec3f, @location(1) slope: vec2f, @location(2) depth: f32 }`;

export function waterSky(engine: EngineContext, camera: BankedFreeCamera, ocean: Mesh, lantern: Mesh) {
    const dome = createBox(engine, { size: 1800 });
    const sky = createShaderMaterial({
        name: "Trade winds", attributes: ["position"], uniforms, backFaceCulling: false, depthWrite: false,
        vertexSource: wgsl`${skyIO}
@vertex fn mainVertex(v: VertexInput) -> Sky {
    return Sky(shaderSystem.worldViewProjection * vec4f(v.position, 1), v.position);
}`,
        fragmentSource: wgsl`${skyIO}
${atmosphere}
@fragment fn mainFragment(v: Sky) -> @location(0) vec4f {
    let ray = normalize(v.ray);
    let s = shaderUniforms.sun;
    let p = ray.xz / max(0.035, ray.y + 0.06) * vec2f(1.3, 3.1) + shaderUniforms.time * 0.012;
    let field = noise(p) * 0.52 + noise(2.13 * p) * 0.27 + noise(4.51 * p) * 0.14 + noise(9.3 * p) * 0.07;
    let cloud = smoothstep(0.51, 0.74, field) * smoothstep(0.02, 0.18, ray.y);
    let sun = 1.0 - smoothstep(0.016, 0.019, length(ray - s));
    let cell = ray.xz / (ray.y + 1.1) * 420.0;
    let stars = step(0.995, hash(floor(cell))) * (1.0 - smoothstep(0.02, 0.22, length(fract(cell) - 0.5)));
    let glow = sky(ray) + sun * shaderUniforms.light * 24.0 + stars * shaderUniforms.night * smoothstep(0.05, 0.4, ray.y);
    let edge = 0.28 + 0.8 * (1.0 - cloud) + pow(max(dot(s,ray), 0.0), 6.0);
    return vec4f(mix(glow, shaderUniforms.horizon * 0.66 + shaderUniforms.light * edge, cloud * 0.82), 1);
}`,
    });
    dome.material = sky;
    const water = createShaderMaterial({
        name: "Tidal shelf", attributes: ["position", "uv"], uniforms,
        vertexSource: wgsl`${seaIO}
fn wave(p: vec2f, k: vec2f, speed: f32, amplitude: f32) -> vec3f {
    let phase = dot(p, k) + speed * shaderUniforms.time;
    return amplitude * vec3f(sin(phase), k * cos(phase));
}
@vertex fn mainVertex(v: VertexInput) -> Sea {
    let p = v.position.xz;
    let w = wave(p, vec2f(0.49,0.31), 1.7, 0.18) + wave(p, vec2f(-0.37,0.86), 2.1, 0.105)
          + wave(p, vec2f(1.49,-0.53), 2.83, 0.044) + wave(p, vec2f(0.42,2.2), 3.2, 0.023);
    let pos = vec3f(p.x, w.x * v.uv.y, p.y);
    return Sea(shaderSystem.worldViewProjection * vec4f(pos, 1), pos, w.yz * v.uv.y, pos.y - v.uv.x);
}`,
        fragmentSource: wgsl`${seaIO}
${atmosphere}
@fragment fn mainFragment(v: Sea) -> @location(0) vec4f {
    let t = shaderUniforms.time;
    let p = v.pos.xz;
    let eye = shaderSystem.cameraPosition.xyz - v.pos;
    let view = normalize(eye);
    let detail = sin(vec2f(dot(p, vec2f(4.6,2.3)), dot(p, vec2f(-2.8,5.1))) + t * 3.4);
    let slope = v.slope + detail * 0.042 * (1.0 - smoothstep(50.0, 160.0, length(eye)));
    let n = normalize(vec3f(-slope.x, 1, -slope.y));
    let r = reflect(-view, n);
    let f = 0.045 + 0.955 * pow(1.0 - clamp(dot(n,view), 0.0, 1.0), 5.0);
    let spec = max(dot(r, shaderUniforms.sun), 0.0);
    let glint = 16.0 * pow(spec, 740.0) + 0.72 * pow(spec, 46.0);
    let bank = 1.0 - smoothstep(0.0, 3.95, v.depth);
    let body = mix(vec3f(0.006,0.082,0.146), vec3f(0.027,0.58,0.47), bank);
    let lighting = shaderUniforms.light * (0.48 + max(dot(n,shaderUniforms.sun), 0.0)) + shaderUniforms.zenith * 0.44;
    let chop = noise(p * 2.4 - t * 0.68) * 0.62 + noise(p * 5.6 + t * 0.4) * 0.38;
    let wash = sin(8.0 * v.depth - t * 2.8 + 5.0 * chop);
    let foam = (1.0 - smoothstep(0.09, 1.07, v.depth)) * smoothstep(0.28, 0.72, chop + 0.24 * wash + 0.25 - v.depth * 0.3);
    let surface = mix(body * lighting, sky(r), f) + shaderUniforms.light * glint;
    let color = mix(surface, lighting * 1.7, foam);
    return vec4f(mix(color, sky(normalize(vec3f(-view.x, 0.00001, -view.z))), smoothstep(255.0, 640.0, length(eye))), 1);
}`,
    });
    ocean.material = water;
    const beam = createBeam(engine, lantern);
    function illuminate({ sun, light, horizon, zenith, night, beacon }: {
        sun: RGB; light: RGB; horizon: RGB; zenith: RGB; night: number; beacon: number;
    }) {
        setShaderFloat(beam.material, "power", beacon);
        for (const mat of [sky, water]) {
            setShaderFloat(mat, "night", night);
            setShaderVector3(mat, "sun", sun);
            setShaderVector3(mat, "light", light);
            setShaderVector3(mat, "horizon", horizon);
            setShaderVector3(mat, "zenith", zenith);
        }
    }
    function animate(time: number) {
        beam.update(time);
        dome.position.copyFrom(camera.position);
        setShaderFloat(sky, "time", time);
        setShaderFloat(water, "time", time);
    }
    return { meshes: [dome, ocean, beam.cone], animate, illuminate };
}

const beamIO = `struct Beam { @builtin(position) clip: vec4f, @location(0) pos: vec3f, @location(1) normal: vec3f, @location(2) reach: f32 }`;

// Sun attenuation requires a single scene light in Lite 1.44. Accumulate the point
// light on the tower in the same HDR target, with the tower's existing depth.
export function beaconLighting(task: RenderTask, tower: Mesh, light: PointLight) {
    const io = `struct Lit { @builtin(position) clip: vec4f, @location(0) pos: vec3f, @location(1) normal: vec3f, @location(2) color: vec3f }`;
    const material = createShaderMaterial({
        name: "Lantern spill", attributes: ["position", "normal", "color"],
        uniforms: ["worldViewProjection", "world", { name: "source", type: "vec3<f32>" },
            { name: "flux", type: "vec3<f32>" }, { name: "radius", type: "f32" }],
        needAlphaBlending: true, blendMode: "additive",
        vertexSource: wgsl`${io}
@vertex fn mainVertex(v: VertexInput) -> Lit {
    let p = vec4f(v.position, 1);
    return Lit(shaderSystem.worldViewProjection * p, (shaderSystem.world * p).xyz,
        (shaderSystem.world * vec4f(v.normal, 0)).xyz, v.color.rgb);
}`,
        fragmentSource: wgsl`${io}
@fragment fn mainFragment(v: Lit) -> @location(0) vec4f {
    let delta = shaderUniforms.source - v.pos;
    let attenuation = 1.0 - smoothstep(0.0, shaderUniforms.radius, length(delta));
    let cosine = max(dot(normalize(v.normal), normalize(delta)), 0.0);
    return vec4f(v.color * shaderUniforms.flux * cosine * attenuation / (3.14159 * max(dot(delta, delta), 1.0)), 1);
}`,
    });
    addMeshToTask(task, tower, { material });
    const { x, y, z } = light.position;
    setShaderVector3(material, "source", [x, y, z]);
    setShaderFloat(material, "radius", light.range);
    return () => {
        const [r, g, b] = light.diffuse;
        setShaderVector3(material, "flux", [r * light.intensity, g * light.intensity, b * light.intensity]);
    };
}

function createBeam(engine: EngineContext, lantern: Mesh) {
    const cone = createCylinder(engine, { height: 60, diameterBottom: 0.92, diameterTop: 12, tessellation: 36 });
    const material = createShaderMaterial({
        name: "Rotating light", attributes: ["position", "normal"],
        uniforms: ["worldViewProjection", "world", "cameraPosition", { name: "power", type: "f32" }],
        needAlphaBlending: true, blendMode: "additive", backFaceCulling: false,
        vertexSource: wgsl`${beamIO}
@vertex fn mainVertex(v: VertexInput) -> Beam {
    let p = vec4f(v.position, 1);
    return Beam(shaderSystem.worldViewProjection * p, (shaderSystem.world * p).xyz,
        (shaderSystem.world * vec4f(v.normal, 0)).xyz, v.position.y / 60.0 + 0.5);
}`,
        fragmentSource: wgsl`${beamIO}
@fragment fn mainFragment(v: Beam) -> @location(0) vec4f {
    let facing = abs(dot(normalize(shaderSystem.cameraPosition.xyz - v.pos), normalize(v.normal)));
    let glow = shaderUniforms.power * pow(max(1.0 - v.reach, 0.0), 2.4) * facing;
    return vec4f(1.0, 0.61, 0.24, glow * 0.39);
}`,
    });
    cone.material = material;
    function update(time: number) {
        const angle = time * 0.42 - 2.76;
        const k = Math.SQRT1_2;
        cone.rotationQuaternion.set(-k * Math.sin(angle), 0, -k * Math.cos(angle), k);
        const { x, y, z } = lantern.position;
        cone.position.set(x + 30 * Math.cos(angle), y, z - 30 * Math.sin(angle));
    }
    return { cone, material, update };
}
