import { addToScene, createMeshFromData, createPbrMaterial, type EngineContext, type SceneContext } from "@babylonjs/lite";

export type RGB = [number, number, number];
export const seed = 0x51ea17;
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function smooth(a: number, b: number, v: number) {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
}
export function tint(a: RGB, b: RGB, t: number): RGB {
    return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

function hash(x: number, z: number) {
    let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ seed;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) / 2147483648;
}

export function noise(x: number, z: number) {
    const i = Math.floor(x), j = Math.floor(z);
    const u = smooth(0, 1, x - i), v = smooth(0, 1, z - j);
    return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}

function fbm(x: number, z: number, ridged = false) {
    let sum = 0, gain = 0.54;
    for (let octave = 0; octave < 5; octave++) {
        const n = noise(x, z);
        sum += gain * (ridged ? 1 - 2 * Math.abs(n) : n);
        const nextX = 1.62 * x + 1.23 * z + 17;
        z = 1.62 * z - 1.23 * x;
        x = nextX;
        gain *= 0.49;
    }
    return sum;
}

// Centre, footprint radii, relief, and flank steepness. The southern pair are eroded sea stacks.
const islands = [
    [39, -56, 23, 23, 18, 3.6], [52, -31, 27, 20, 10, 1.5],
    [-46, -55, 8, 9, 32, 4.4], [-64, -48, 6.8, 7, 23, 3.6],
    [-99, -16, 25, 34, 24, 2.1], [-93, 75, 30, 22, 16, 1.3],
    [78, 58, 34, 39, 25, 1.8], [101, 20, 16, 24, 12, 2.6],
    [100, -79, 24, 17, 9, 1.3], [-41, -100, 17, 11, 6, 1.6],
    [14, 111, 33, 14, 14, 2], [-112, -86, 11, 15, 13, 3],
];

function elevation(x: number, z: number) {
    const warp = fbm(x / 17, z / 17);
    const u = x + 4.2 * warp, v = z + 4.2 * fbm(z / 19, -x / 19);
    const r = Math.hypot(u + 14, (v - 23) * 1.09);
    const ridge = fbm(u / 12, v / 12, true);
    const rim = 19 + warp * 3.6;
    const flank = Math.max(0, 1 - Math.abs(r - rim) / (r < rim ? 14 : 54));
    const breach = smooth(0.64, 1, -(v - 23) / Math.max(1, r));
    let h = 50 * flank ** 1.65 * (1 - 0.55 * breach) + 7 * smooth(78, 25, r) - 4;
    h += (8 * ridge + 7 * warp) * flank;
    h -= 8 * smooth(26, 5, Math.hypot(u + 7, v + 33));
    for (const [cx, cz, rx, rz, relief, power] of islands) {
        const d = Math.hypot((u - cx) / rx, (v - cz) / rz);
        if (d < 1.3) h = Math.max(h, relief * (1 - d ** power) - 3 + 2 * ridge);
    }
    const cliff = smooth(2, 10, h);
    const layer = h + warp * 1.8;
    const step = layer / 3.2 - Math.floor(layer / 3.2);
    h += cliff * (2.25 * (smooth(0.26, 0.74, step) - step) + 1.28 * ridge);
    const beach = smooth(-4, 0, h) * (1 - smooth(2, 7, h));
    return mix(h, 0.7 + 0.42 * h, beach) + (0.18 + cliff * 0.45) * noise(x * 0.84, z * 0.84) + 0.75 * warp;
}

function biome(x: number, h: number, z: number, up: number): RGB {
    const patch = noise(x / 6, z / 6), grain = noise(3 * x, 3 * z);
    const sand = tint([0.19, 0.105, 0.063], [0.88, 0.62, 0.32], smooth(0.24, 1.18, h));
    const moss = tint([0.023, 0.12, 0.064], [0.29, 0.49, 0.09], clamp(0.46 + patch * 0.55 + grain * 0.15));
    const strata = Math.sin(h * 4.3 + patch * 2) * 0.19 + grain * 0.15;
    const rock = tint([0.034, 0.037, 0.055], [0.23, 0.176, 0.145], clamp(0.36 + strata + patch * 0.25));
    const ground = tint(sand, moss, smooth(1.4, 3.3, h + patch));
    const grass = smooth(0.46, 0.85, up + grain * 0.09) * (1 - smooth(23, 38, h + patch * 6));
    const snow = smooth(33, 46, h + 10 * patch + 4 * grain) * smooth(0.17, 0.59, up);
    return tint(tint(rock, ground, grass), [0.84, 0.9, 0.96], snow);
}

const half = 140, cells = 448, pitch = 2 * half / cells, row = cells + 1;

function grid(size: number) {
    const indices = new Uint32Array(size * size * 6);
    let i = 0;
    for (let z = 0; z < size; z++) {
        for (let x = 0; x < size; x++) {
            const a = z * (size + 1) + x, c = a + size + 1;
            indices[i++] = a; indices[i++] = a + 1; indices[i++] = c;
            indices[i++] = c; indices[i++] = a + 1; indices[i++] = c + 1;
        }
    }
    return indices;
}

export function terrain(engine: EngineContext, scene: SceneContext) {
    const heights = new Float32Array(row * row);
    const positions = new Float32Array(heights.length * 3);
    const normals = new Float32Array(positions.length);
    const colors = new Float32Array(heights.length * 4);
    for (let i = 0; i < heights.length; i++) {
        const x = (i % row) * pitch - half, z = Math.floor(i / row) * pitch - half;
        heights[i] = elevation(x, z);
        positions.set([x, heights[i], z], i * 3);
    }
    for (let i = 0; i < heights.length; i++) {
        const dx = i % row === 0 || i % row === cells ? 0 : heights[i - 1] - heights[i + 1];
        const dz = (heights[i - row] ?? heights[i]) - (heights[i + row] ?? heights[i]);
        const length = Math.hypot(dx, 2 * pitch, dz), up = 2 * pitch / length;
        normals.set([dx / length, up, dz / length], i * 3);
        const rgb = biome(positions[3 * i], heights[i], positions[3 * i + 2], up);
        colors.set([...rgb, 1], i * 4);
    }
    const land = createMeshFromData(engine, "Caldera", positions, normals, grid(cells), undefined, undefined, undefined, colors);
    land.material = createPbrMaterial({ metallicFactor: 0, roughnessFactor: 0.92 });
    land.receiveShadows = true;
    addToScene(scene, land);

    // Match the exact triangle diagonal, not a bilinear approximation across cliff edges.
    function sample(x: number, z: number) {
        if (Math.abs(x) >= half || Math.abs(z) >= half) return { h: -5, slope: 0 };
        const u = (x + half) / pitch, v = (z + half) / pitch;
        const i = Math.floor(v) * row + Math.floor(u);
        const a = u % 1, b = v % 1, lower = a + b <= 1;
        const base = heights[lower ? i : i + row + 1];
        const dx = heights[i + 1] - base, dz = heights[i + row] - base;
        const h = base + dx * (lower ? a : 1 - b) + dz * (lower ? b : 1 - a);
        return { h, slope: Math.hypot(dx, dz) / pitch };
    }

    // Preserve the same grid over land, then stretch only the outer ocean out to the horizon.
    const margin = 32, size = cells + 2 * margin, count = (size + 1) ** 2;
    const sea = new Float32Array(count * 3), up = new Float32Array(count * 3), bed = new Float32Array(count * 2);
    function axis(n: number) {
        const outside = Math.max(0, Math.abs(n - cells / 2) - cells / 2);
        return n * pitch - half + Math.sign(n - cells / 2) * outside ** 2 * 0.8;
    }
    for (let i = 0; i < count; i++) {
        const x = i % (size + 1) - margin, z = Math.floor(i / (size + 1)) - margin;
        sea.set([axis(x), 0, axis(z)], 3 * i);
        up[3 * i + 1] = 1;
        bed[2 * i] = x < 0 || z < 0 || x > cells || z > cells ? -5 : heights[z * row + x];
        bed[2 * i + 1] = smooth(-1, 12, Math.min(x, z, cells - x, cells - z));
    }
    const ocean = createMeshFromData(engine, "Shelf sea", sea, up, grid(size), bed);
    return { land, ocean, sample };
}

export type Sample = ReturnType<typeof terrain>["sample"];
