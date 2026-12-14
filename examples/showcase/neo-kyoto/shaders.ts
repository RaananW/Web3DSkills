import { createShaderMaterial, type ShaderMaterialOptions } from "@babylonjs/lite";

const uniforms = [
    "viewProjection", "cameraPosition",
    { name: "time", type: "f32" },
    { name: "pink", type: "vec3<f32>" },
    { name: "ice", type: "vec3<f32>" },
] as const;

export const pavement = {
    name: "Rain / reflected arcade",
    attributes: ["position"],
    uniforms,
    vertexSource: `
struct V { @builtin(position) clip: vec4f, @location(0) p: vec2f }
@vertex fn mainVertex(v: VertexInput) -> V {
    return V(shaderSystem.viewProjection * vec4f(v.position, 1), v.position.xz);
}`,
    fragmentSource: `
struct V { @builtin(position) clip: vec4f, @location(0) p: vec2f }
fn hash(p: vec2f) -> f32 {
    var a = fract(p.xyx * vec3f(0.1031, 0.1030, 0.0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
}
fn noise(p: vec2f) -> f32 {
    let i = floor(p);
    let f = smoothstep(vec2f(0), vec2f(1), fract(p));
    return mix(mix(hash(i), hash(i + vec2f(1,0)), f.x),
               mix(hash(i + vec2f(0,1)), hash(i + 1), f.x), f.y);
}
fn rings(p: vec2f, t: f32) -> f32 {
    let id = floor(p);
    let phase = hash(id);
    let age = fract(t + phase);
    let r = length(fract(p) - 0.3 - 0.4 * vec2f(phase, hash(id + 13)));
    let d = r - age * 0.32;
    return cos(145 * d) * exp(-1050 * d * d) * (1 - age);
}
@fragment fn mainFragment(v: V) -> @location(0) vec4f {
    let p = v.p;
    let eye = shaderSystem.cameraPosition.xyz;
    let ray = vec3f(p.x, 0, p.y) - eye;
    let t = shaderUniforms.time;
    let x = abs(p.x);
    let z = abs(fract(p.y / 52) - 0.5) * 52;
    let sidewalk = step(9.6, x) * step(5.8, z) * step(x, 14.1);
    let grit = hash(floor(p * 135));
    let cracks = noise(p * 3.5);
    let water = smoothstep(0.36, 0.66, noise(p * vec2f(0.67, 1.2)) + 0.21 * cracks);
    let ripple = (rings(p * 1.75, t * 1.4) + rings(p * 2.2 + 5.4, t * 1.9))
                 * (1 - smoothstep(7, 30, length(ray)));
    let jitter = (noise(p * vec2f(3, 46)) - 0.5) * 0.55 + 0.27 * ripple + (grit - 0.5) * 0.17;
    // Reflect the eye ray into three tiers of shop fronts and hanging light boxes.
    var light = vec3f(0);
    for (var i = 0; i < 3; i++) {
        let h = 3.6 + f32(i) * 4.5;
        let hit = p + ray.xz * h / max(eye.y, 0.1);
        let side = abs(hit.x) - (12.0 - f32(i) * 1.6) + jitter * h;
        let panel = fract(hit.y / 10.4 + 0.18 * f32(i) + jitter * 0.25);
        let tint = mix(shaderUniforms.pink, shaderUniforms.ice, step(0, hit.x));
        let broken = 0.14 + 0.86 * smoothstep(0.14, 0.35, abs(panel - 0.5));
        light += tint * broken * (0.88 / (1 + side * side * 0.65));
    }
    let lane = max(1 - smoothstep(0.035, 0.075, abs(x - 0.15)),
                   (1 - smoothstep(0.04, 0.09, abs(x - 4.7))) * step(0.58, fract(p.y / 6)));
    let zebra = step(6.4, z) * step(z, 9.5) * step(0.36, fract(p.x * 0.87));
    let edge = step(9.12, x) * step(x, 9.27) * step(5.8, z);
    let paint = max(zebra, lane * step(10, z)) * step(x, 8.95) + edge;
    let joint = step(0.03, min(fract(x * 0.85), fract(p.y * 0.85)));
    let tile = sidewalk * joint;
    let street = vec3f(0.018, 0.031, 0.061) * (0.45 + grit + 1.3 * tile) * (1 - 0.66 * water);
    let sky = vec3f(0.07, 0.12, 0.26) / (1 + 0.25 * x * x);
    let gloss = (0.14 + water * 0.83) * (0.58 + cracks * 0.38 + jitter) * (1 - 0.62 * sidewalk);
    let color = street + (light + sky) * gloss + vec3f(0.28,0.33,0.39) * paint * (0.25 + grit * cracks)
                + abs(ripple) * (light + 0.18) * 0.51;
    return vec4f(color, 1);
}`,
} satisfies ShaderMaterialOptions;

export const hologram = {
    name: "Arcade / phosphor",
    attributes: ["position", "uv", "color"],
    uniforms,
    backFaceCulling: false,
    vertexSource: `
struct V { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) data: vec4f }
@vertex fn mainVertex(v: VertexInput) -> V {
    let dir = normalize(shaderSystem.cameraPosition.xyz - v.position);
    let facing = abs(mix(dir.z, dir.x, v.color.w));
    return V(shaderSystem.viewProjection * vec4f(v.position, 1), v.uv, vec4f(v.color.xyz, facing));
}`,
    fragmentSource: `
struct V { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) data: vec4f }
// Seven rows, one byte per row, read from the low end of each word.
fn glyph(p: vec2f, id: u32) -> f32 {
    let tiles = array<vec2u, 8>(
        vec2u(0x7f087f08, 0x00492a1c), vec2u(0x3e083e08, 0x00492a08),
        vec2u(0x497f087f, 0x00495d49), vec2u(0x3e22223e, 0x003e2222),
        vec2u(0x7f1c2a08, 0x00422214), vec2u(0x7f08087f, 0x00080808),
        vec2u(0x3e223e3e, 0x00211222), vec2u(0x7f143e14, 0x0014147f));
    let cell = vec2u(clamp(floor(p * 7), vec2f(0), vec2f(6)));
    let row = tiles[id % 8u][cell.y / 4u] >> ((cell.y % 4u) * 8u);
    return f32((row >> cell.x) & 1u) * step(0, min(p.x,p.y)) * step(max(p.x,p.y),1);
}
@fragment fn mainFragment(v: V) -> @location(0) vec4f {
    let t = shaderUniforms.time;
    let vertical = v.data.x > 0;
    let count = abs(v.data.x);
    let uv = select(v.uv.yx, v.uv, vertical);
    let strip = uv.y * count;
    let cell = vec2f(uv.x, fract(strip));
    let id = u32(v.data.z + floor(strip) + 0.5);
    let q = (cell - 0.5) * 1.52 + 0.5;
    let radius = length(cell - 0.5);
    let sun = (1 - smoothstep(0.29, 0.305, radius)) * step(0.14, fract(cell.y * 11));
    let ink = select(glyph(select(q.yx, q, vertical), id), sun, id % 6u == 0u);
    let d = min(uv, 1 - uv) * vec2f(1, count);
    let edge = min(d.x, d.y);
    let rim = 1 - smoothstep(0.008, 0.021, abs(edge - 0.046));
    let pulse = fract(strip * 0.33 - t * 0.45 + v.data.z * 0.23);
    let bar = step(0.78, pulse) * step(uv.x, 0.104) * step(0.078, uv.x);
    let glow = pow(1 - clamp(v.data.w, 0, 1), 3);
    let neon = mix(shaderUniforms.pink, shaderUniforms.ice, v.data.y);
    let scan = 0.92 + 0.08 * sin(strip * 240 + 9 * t);
    let back = (0.044 + 0.16 * glow + 0.12 * pow(pulse, 8)) * neon;
    let hot = (neon + 0.065) * (ink * 4.8 + rim * 2.2 + bar * 6);
    return vec4f((hot * scan + back) * (1 + 0.5 * glow), 1);
}`,
} satisfies ShaderMaterialOptions;

export const rain = {
    name: "Wind-driven rain",
    attributes: ["position", "uv"],
    uniforms: ["viewProjection", "cameraPosition", { name: "time", type: "f32" }],
    backFaceCulling: false,
    needAlphaBlending: true,
    blendMode: "additive",
    vertexSource: `
struct V { @builtin(position) clip: vec4f, @location(0) opacity: f32 }
@vertex fn mainVertex(v: VertexInput) -> V {
    let eye = shaderSystem.cameraPosition.xyz;
    let velocity = vec3f(1.7, -13.0 - v.position.x * 6, 0.5);
    let box = vec3f(36, 23, 36);
    let offset = (fract(v.position + (velocity * shaderUniforms.time - eye) / box) - 0.5) * box;
    let side = normalize(vec3f(offset.z, 0, -offset.x) + vec3f(0.00001));
    let p = eye + offset + side * (v.uv.x - 0.5) * 0.016 + v.uv.y * velocity * 0.021;
    let alpha = (1 - v.uv.y) * smoothstep(0.5, 3, length(offset)) * (1 - smoothstep(10,18,length(offset)));
    return V(shaderSystem.viewProjection * vec4f(p, 1), alpha);
}`,
    fragmentSource: `
@fragment fn mainFragment(@location(0) opacity: f32) -> @location(0) vec4f {
    return vec4f(0.28,0.48,0.7,opacity * 0.46);
}`,
} satisfies ShaderMaterialOptions;

export function createSurfaces() {
    return {
        street: createShaderMaterial(pavement),
        signs: createShaderMaterial(hologram),
        drops: createShaderMaterial(rain),
    };
}
