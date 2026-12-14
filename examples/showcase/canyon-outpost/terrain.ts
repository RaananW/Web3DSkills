import {
    addToScene, createMeshFromData, createPbrMaterial, updateMeshGeometry, wgsl,
    type EngineContext, type Mesh, type SceneContext, type Vec3,
} from "@babylonjs/lite";

export const sites = [
    { name: "Alpha Ridge Base", x: 0, y: 0, z: 0 },
    { name: "Valles Relay Station", x: 4200, y: 58, z: 1800 },
    { name: "Olympus Solar Array", x: 8500, y: 96, z: -3100 },
];

export function smooth(a: number, b: number, x: number) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
}

export function hash(x: number, z: number) {
    let h = Math.imul(x, 374761393) + Math.imul(z, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, z: number) {
    const i = Math.floor(x), j = Math.floor(z);
    const u = smooth(0, 1, x - i), v = smooth(0, 1, z - j);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v)
        + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}

function terrace(t: number) {
    const level = Math.floor(t);
    return level + smooth(0.24, 0.8, t - level);
}

// The same world-space function drives the far rim, collision grid, wheels and prop placement.
export function elevation(x: number, z: number) {
    const { sin, cos, abs } = Math;
    const erosion = noise(x / 17, z / 17) - 0.5;
    const folds = noise(x / 93, z / 93);
    const channel = x + 58 * sin(z / 130) + 21 * sin(z / 58);
    const river = abs(sin(channel / 154)) * 154;
    const braid = Math.min(abs(river - 19 - 11 * sin(z / 27)), abs(river - 25 - 19 * cos(z / 52)));
    const bed = -2.8 * (1 - smooth(2, 12, braid));
    const floor = 28 * sin(x / 850) + 19 * sin(z / 417) + 7 * folds + 1.9 * erosion
        + 1.3 * sin(x / 17 + z / 21) + bed;
    const bank = smooth(46, 122, river + 39 * (folds - 0.5) + 9 * erosion);
    const relief = bank * (32 + 108 * noise(x / 310, z / 310)) + 155 * smooth(0.6, 0.95, noise(x / 630, z / 630));
    let height = floor + 0.24 * relief + 7.6 * terrace(relief / 10);
    for (const site of sites) {
        const u = x - site.x, v = z - site.z;
        const r = Math.sqrt(u * u + v * v);
        if (r > 420) continue;
        const apron = smooth(41, 108, r);
        const overlook = site === sites[1] ? smooth(32, 58, v + 4 * erosion) : 0;
        const plateau = site.y * (1 - smooth(105, 370, r));
        const valley = plateau - 43 * overlook + apron * (2.8 * erosion + 9 * folds + bed + 2 * sin(v / 12));
        const ridge = abs(u + 14 * sin(v / 47)) + 14 * erosion;
        const walls = smooth(48, 94, ridge) * (17 + 29 * folds);
        const butte = (cx: number, cz: number, width: number, top: number) => {
            const d = Math.hypot(u - cx, (v - cz) * 0.83) + erosion * 6 + 1.6 * sin(u * 0.71);
            return top * (1 - smooth(0.34, 0.72, d / width)) + 11 * (1 - smooth(0.6, 1.2, d / width));
        };
        const cliffs = site === sites[2]
            ? Math.max(walls * 0.47, butte(-119, 92, 72, 22), butte(86, 132, 34, 44), butte(57, 143, 21, 29))
            : Math.max(walls, butte(-78, 119, 44, 31), butte(71, 83, 43, 25),
                butte(-32, 169, 25, 31), butte(48, 206, 49, 48));
        const basin = valley + apron * (0.32 * cliffs + 5.44 * terrace(cliffs / 8));
        height = basin + (height - basin) * smooth(185, 420, r);
        if (site === sites[0]) {
            height += 2.4 * smooth(12, 24, v) * (1 - smooth(24, 28, v)) * (1 - smooth(2, 6, abs(u)));
        }
    }
    return height;
}

const step = 2;
const half = 112;
const side = 2 * half + 1;
export const radius = half * step;

// Interpolate on the very same diagonal as the indexed triangles, including at the launch ramp.
export function ground(x: number, z: number) {
    const a = Math.floor(x / step) * step, b = Math.floor(z / step) * step;
    const u = (x - a) / step, v = (z - b) / step;
    const east = elevation(a + step, b), north = elevation(a, b + step);
    return u + v <= 1 ? east * u + north * v + (1 - u - v) * elevation(a, b)
        : (1 - v) * east + (1 - u) * north + (u + v - 1) * elevation(a + step, b + step);
}

const sandstone = wgsl`
fn sandstone(p: vec3f, uv: vec2f, n: vec3f) -> vec3f {
    let h = uv.y + 0.48*sin(uv.x*0.073) + 0.12*sin(uv.x*0.37);
    let seam = smoothstep(0.64, 0.99, sin(h*1.35 + 0.4*sin(h*3.0)));
    let iron = vec3f(0.78,0.60,0.48) + 0.14*sin(h*4.3) + seam*vec3f(0.55,0.61,0.54);
    let sand = smoothstep(0.56,0.96,n.y);
    let cell = fract(floor(p*64.0)*vec3f(0.1031,0.1030,0.0973));
    let k = cell + dot(cell, cell.yzx + 33.33);
    let grit = fract((k.x+k.y)*k.z) - 0.5;
    let detail = 1.0 - smoothstep(0.015,0.07,length(fwidth(p)));
    let ripple = 0.055*sin(uv.x*13.0 + 2.0*sin(uv.x*2.0) + uv.y*3.0);
    return mix(iron,vec3f(1.0+ripple),sand)*(1.0 + 0.32*grit*detail);
}`;

export function createTerrain(engine: EngineContext, scene: SceneContext) {
    // PBR keeps the engine's CSM receiver and linear fog pass; only the albedo is customized.
    const material = createPbrMaterial({
        metallicFactor: 0.015, roughnessFactor: 0.79, environmentIntensity: 0.45,
        plugins: [{
            name: "wind-scoured sandstone",
            getCustomCode: stage => stage === "fragment" ? {
                CUSTOM_FRAGMENT_DEFINITIONS: sandstone,
                CUSTOM_FRAGMENT_UPDATE_DIFFUSE: "baseColor *= sandstone(input.worldPos, input.uv, N);",
            } : null,
        }],
    });

    function grid(name: string, rows: number, point: (i: number, j: number) => [number, number]) {
        const count = rows * side;
        const positions = new Float32Array(count * 3);
        const normals = new Float32Array(count * 3);
        const colors = new Float32Array(count * 4);
        const uv = new Float32Array(count * 2);
        const indices = new Uint32Array((rows - 1) * (side - 1) * 6);
        let k = 0;
        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < side; i++) {
                const n = j * side + i;
                const [x, z] = point(i, j);
                positions[n * 3] = x;
                positions[n * 3 + 2] = z;
                if (i === 0 || j === 0) continue;
                indices.set([n - side, n, n - 1, n - side - 1, n - side, n - 1], k);
                k += 6;
            }
        }
        let mesh: Mesh;
        function sample(center: Vec3, origin: Vec3) {
            for (let i = 0; i < count; i++) {
                const x = center.x + positions[i * 3], z = center.z + positions[i * 3 + 2];
                const y = elevation(x, z);
                positions[i * 3 + 1] = y - center.y;
                uv[i * 2] = x + 0.54 * z;
                uv[i * 2 + 1] = y;
            }
            for (let i = 0; i < count; i++) {
                const a = (i % side === 0 ? i : i - 1) * 3, b = (i % side === side - 1 ? i : i + 1) * 3;
                const c = (i < side ? i : i - side) * 3, d = (i >= count - side ? i : i + side) * 3;
                const dx = positions[b] - positions[a], dy = positions[b + 1] - positions[a + 1], dz = positions[b + 2] - positions[a + 2];
                const ex = positions[d] - positions[c], ey = positions[d + 1] - positions[c + 1], ez = positions[d + 2] - positions[c + 2];
                const nx = ey * dz - ez * dy, ny = ez * dx - ex * dz, nz = ex * dy - ey * dx;
                const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
                normals[i * 3] = nx / length;
                normals[i * 3 + 1] = ny / length;
                normals[i * 3 + 2] = nz / length;
                const dust = smooth(0.45, 0.98, ny / length);
                const band = 0.9 + 0.11 * Math.sin(uv[i * 2 + 1] * 0.49) + 0.07 * Math.sin(uv[i * 2] * 0.33);
                colors[i * 4] = (0.48 + dust * 0.18) * band;
                colors[i * 4 + 1] = (0.095 + dust * 0.13) * band;
                colors[i * 4 + 2] = (0.052 + dust * 0.046) * band;
                colors[i * 4 + 3] = 1;
            }
            if (!mesh) {
                mesh = createMeshFromData(engine, name, positions, normals, indices, uv, undefined, undefined, colors);
                mesh.material = material;
                mesh.receiveShadows = true;
                addToScene(scene, mesh);
            } else {
                updateMeshGeometry(engine, mesh, positions, normals, indices, uv, undefined, undefined, colors);
            }
            mesh.position.set(center.x - origin.x, center.y - origin.y, center.z - origin.z);
            return mesh;
        }
        return sample;
    }

    const local = grid("Basin", side, (i, j) => [(i - half) * step, (j - half) * step]);
    // Four flared strips share every boundary sample and grow coarser out to the skyline.
    const rim = [0, 1, 2, 3].map(face => grid("Escarpment", 73, (i, j) => {
        const r = radius + step * j + 0.009 * j ** 3;
        const t = (i - half) * r / half;
        if (face === 0) return [t, r];
        if (face === 1) return [r, -t];
        if (face === 2) return [-t, -r];
        return [-r, t];
    }));
    return (center: Vec3, origin: Vec3) => {
        for (const sample of rim) sample(center, origin);
        return local(center, origin);
    };
}
