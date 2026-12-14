import {
    addToScene, composeMat4, createMeshFromData, createPbrMaterial, createPointLight,
    enableThinInstanceGpuCulling, flushThinInstances, setLightIntensity, setPbrEmissive,
    setThinInstanceLodPartner, setThinInstances, type EngineContext, type SceneContext,
} from "@babylonjs/lite";
import { noise, seed, tint, type RGB, type Sample } from "./terrain.js";

type Point = [number, number, number];
const tau = Math.PI * 2;
const ivory: RGB = [0.9, 0.79, 0.6], red: RGB = [0.7, 0.048, 0.021], iron: RGB = [0.036, 0.044, 0.059];

// Keep all the differently coloured parts of each prototype in one flat-shaded draw.
class Model {
    private positions: number[] = [];
    private normals: number[] = [];
    private colors: number[] = [];
    private indices: number[] = [];

    face(color: RGB, a: Point, b: Point, c: Point, d?: Point) {
        const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2];
        const u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2];
        const nx = v * z - w * y, ny = w * x - u * z, nz = u * y - v * x;
        const length = Math.hypot(nx, ny, nz);
        if (length < 1e-7) return;
        const i = this.positions.length / 3;
        this.indices.push(i, i + 1, i + 2);
        if (d) this.indices.push(i, i + 2, i + 3);
        for (const p of d ? [a, b, c, d] : [a, b, c]) {
            this.positions.push(...p);
            this.normals.push(nx / length, ny / length, nz / length);
            this.colors.push(...color, 1);
        }
    }

    tier(color: RGB, bottom: number, top: number, r: number, end: number, sides: number,
         x = 0, z = 0, stretch = 1, twist = 0) {
        const ring = (i: number, radius: number, y: number): Point => {
            const angle = twist + i * tau / sides;
            return [x + radius * Math.cos(angle), y, z + stretch * radius * Math.sin(angle)];
        };
        for (let i = 0; i < sides; i++) {
            const a = ring(i, r, bottom), b = ring(i + 1, r, bottom);
            const c = ring(i + 1, end, top), d = ring(i, end, top);
            this.face(color, a, b, c, end ? d : undefined);
            this.face(color, [x, bottom, z], b, a);
            if (end) this.face(color, [x, top, z], d, c);
        }
    }

    mesh(engine: EngineContext, name: string) {
        const mesh = createMeshFromData(engine, name, new Float32Array(this.positions), new Float32Array(this.normals),
            new Uint32Array(this.indices), undefined, undefined, undefined, new Float32Array(this.colors));
        mesh.material = createPbrMaterial({ metallicFactor: 0, roughnessFactor: 0.84 });
        mesh.receiveShadows = true;
        return mesh;
    }
}

function pine(distant: boolean) {
    const tree = new Model();
    if (distant) {
        tree.tier([0.026, 0.155, 0.075], -0.2, 4.9, 1.05, 0, 4);
    } else {
        tree.tier([0.13, 0.066, 0.035], -0.65, 2.1, 0.19, 0.11, 5);
        tree.tier([0.012, 0.078, 0.051], 0.53, 3.04, 1.15, 0, 8);
        tree.tier([0.024, 0.155, 0.072], 1.48, 3.96, 0.95, 0, 7, 0, 0, 1, 0.33);
        tree.tier([0.066, 0.235, 0.096], 2.56, 4.9, 0.7, 0, 6);
    }
    return tree;
}

function rock(moss: boolean) {
    const stone = new Model();
    stone.tier([0.064, 0.061, 0.082], -0.9, 0.35, 1.07, 0.91, 6, 0, 0, 0.78);
    stone.tier(moss ? [0.144, 0.235, 0.062] : [0.134, 0.122, 0.128], 0.35, 0.8, 0.91, 0.53, 6, 0, 0, 0.78);
    return stone;
}

function archway() {
    const model = new Model();
    const stone: RGB = [0.4, 0.335, 0.23];
    for (const side of [-1, 1]) {
        for (let j = -2; j < 4; j++) {
            const r = j === 3 || j === 0 ? 0.82 : 0.64;
            model.tier(stone, j * 0.8, j * 0.8 + 0.78, r, r, 4, side * 1.85, 0, 1, Math.PI / 4);
        }
    }
    for (let i = 0; i < 11; i++) {
        const block = (angle: number, radius: number, z: number): Point =>
            [radius * Math.cos(angle), 3.2 + radius * Math.sin(angle), z];
        const a = i * Math.PI / 11, b = (i + 0.987) * Math.PI / 11;
        const outer = i === 5 ? 2.54 : 2.3;
        const front = [block(a, 1.4, -0.43), block(a, outer, -0.43), block(b, outer, -0.43), block(b, 1.4, -0.43)];
        const back = front.map(([x, y]): Point => [x, y, 0.43]);
        const color = tint(stone, [0.17, 0.22, 0.074], i % 3 * 0.22);
        model.face(color, front[0], front[1], front[2], front[3]);
        model.face(color, back[3], back[2], back[1], back[0]);
        for (let k = 0; k < 4; k++) {
            const j = (k + 1) % 4;
            model.face(color, front[k], back[k], back[j], front[j]);
        }
    }
    return model;
}

function sailboat() {
    const model = new Model();
    model.tier([0.24, 0.068, 0.029], -0.35, 0.44, 0.44, 0.76, 8, 0, 0, 2.9);
    model.tier(ivory, 0.44, 0.54, 0.76, 0.76, 8, 0, 0, 2.9);
    model.tier(iron, 0.54, 4.8, 0.06, 0.038, 5);
    for (const side of [-1, 1]) {
        const a: Point = [0, 0.9, side * 0.09], b: Point = [0, 0.9, side * 1.86];
        const c: Point = [0, side === 1 ? 4.58 : 3.86, side * 0.09], belly: Point = [0.32, 1.94, side * 0.63];
        for (const [p, q] of [[a, b], [b, c], [c, a]]) {
            model.face(ivory, p, q, belly);
            model.face(ivory, q, p, belly);
        }
    }
    model.face(red, [0, 4.79, 0], [0, 4.62, 0.94], [0, 4.44, 0]);
    model.face(red, [0, 4.44, 0], [0, 4.62, 0.94], [0, 4.79, 0]);
    return model;
}

const capeX = 30, capeZ = -60;

function lighthouse(engine: EngineContext, scene: SceneContext, sample: Sample) {
    const base = sample(capeX, capeZ).h + 1.4;
    const tower = new Model();
    tower.tier([0.23, 0.2, 0.19], -5, 0, 4.1, 3.6, 16);
    tower.tier(iron, 0, 0.62, 2.76, 2.64, 20);
    tower.tier(ivory, 0.62, 6, 2.5, 2.12, 24);
    tower.tier(red, 6, 9.8, 2.12, 1.85, 24);
    tower.tier(ivory, 9.8, 14.6, 1.85, 1.5, 24);
    tower.tier(iron, 14.6, 15.4, 1.55, 2.51, 24);
    tower.tier(red, 15.4, 15.68, 2.54, 2.54, 24);
    tower.tier(iron, 15.68, 16.24, 1.42, 1.42, 16);
    tower.tier(iron, 18.46, 18.72, 1.75, 1.75, 20);
    tower.tier(red, 18.72, 20, 1.76, 0.24, 20);
    tower.tier(iron, 20, 21.13, 0.14, 0.03, 8);
    for (let j = 0; j < 16; j++) {
        const x = Math.cos(j * tau / 16), z = Math.sin(j * tau / 16);
        tower.tier(iron, 15.68, 16.64, 0.048, 0.048, 5, x * 2.34, z * 2.34);
        if (j % 2 === 0) tower.tier(iron, 16.24, 18.46, 0.087, 0.087, 6, x * 1.26, z * 1.26);
        if (j % 4 === 0) {
            for (const y of [3, 7.4, 11.8]) {
                const r = 2.47 - 0.07 * y;
                tower.tier(iron, y, y + 1.16, 0.35, 0.32, 6, x * r, z * r);
            }
        }
        const rail = (i: number, y: number): Point => [2.36 * Math.cos(i * tau / 16), y, 2.36 * Math.sin(i * tau / 16)];
        tower.face(iron, rail(j, 16.58), rail(j + 1, 16.58), rail(j + 1, 16.69), rail(j, 16.69));
    }
    const building = tower.mesh(engine, "Northwatch Light");
    building.position.set(capeX, base, capeZ);
    addToScene(scene, building);
    const lamp = new Model();
    lamp.tier(ivory, -1.11, 1.11, 1.19, 1.19, 16);
    const lantern = lamp.mesh(engine, "Fresnel lantern");
    lantern.position.set(capeX, base + 17.35, capeZ);
    const glass = createPbrMaterial({ metallicFactor: 0, roughnessFactor: 0.24 });
    setPbrEmissive(glass, [5, 2, 0.5]);
    lantern.material = glass;
    addToScene(scene, lantern);
    const light = createPointLight([capeX, base + 17.35, capeZ], 70);
    light.range = 32;
    light.diffuse = light.specular = [1, 0.46, 0.12];
    return { building, lantern, light };
}

export function populate(engine: EngineContext, scene: SceneContext, sample: Sample) {
    const beacon = lighthouse(engine, scene, sample);
    const casters = [beacon.building];
    let state = seed, count = 0;
    const random = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296);
    const trees: number[] = [], rocks: number[] = [], moss: number[] = [], ruins: number[] = [];
    const boats: number[] = [];
    function place(pool: number[], x: number, y: number, z: number, scale: number, height = scale, yaw = random() * tau) {
        const matrix = composeMat4(x, y, z, 0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2), scale, height, scale);
        for (let i = 0; i < matrix.length; i++) pool.push(matrix[i]);
    }
    const arches: Point[] = [];
    for (let i = 0; i < 5000 && arches.length < 14; i++) {
        const x = random() * 208 - 104, z = random() * 146 - 58;
        const { h, slope } = sample(x, z);
        if (h < 2 || h > 13 || slope > 0.44 || Math.hypot(x - capeX, z - capeZ) < 14 ||
            arches.some(([ax, , az]) => Math.hypot(x - ax, z - az) < 22)) continue;
        const yaw = random() * Math.PI, dx = Math.cos(yaw) * 1.85, dz = -Math.sin(yaw) * 1.85;
        const left = sample(x - dx, z - dz).h, right = sample(x + dx, z + dz).h;
        if (Math.max(Math.abs(left - h), Math.abs(right - h)) > 1.2) continue;
        arches.push([x, h, z]);
        place(ruins, x, h, z, 1, 1, yaw);
    }
    // Jitter a lattice so groves have clearings but neighbouring trunks don't coincide.
    for (let u = -132; u < 132; u += 1.28) {
        for (let v = -132; v < 132; v += 1.28) {
            const x = u + random() * 0.94, z = v + random() * 0.94;
            const { h, slope } = sample(x, z);
            if (h < -0.45 || Math.hypot(x - capeX, z - capeZ) < 6 ||
                arches.some(([ax, , az]) => Math.hypot(x - ax, z - az) < 3.6)) continue;
            const patch = noise(x / 9, z / 9);
            if (h > 2.65 && h < 24 + 4 * patch && slope < 1.14 && random() < 0.64 + patch * 0.63) {
                const s = 0.45 + random() * 0.57;
                place(trees, x, h - 0.11, z, s, s * (0.85 + random() * 0.58));
            } else if (h < 2.2 && random() < 0.21 + patch * 0.36) {
                place(rocks, x, h, z, 0.28 + random() * 1.1, 0.42 + random() * 1.14);
            } else if (h > 3 && h < 34 && slope > 1.2 && random() < 0.12) {
                place(moss, x, h, z, 0.46 + random() * 0.92, 0.8 + random() * 1.22);
            }
        }
    }
    for (const [cx, cz] of [[0, -43], [-32, -49], [70, -51], [59, 2], [-73, 39], [15, 86]]) {
        for (let i = 0; i < 3; i++) {
            const x = cx + (i - 1) * 7, z = cz + random() * 12 - 6;
            if (sample(x, z).h < -1.6) place(boats, x, 0, z, 0.78 + random() * 0.5);
        }
    }
    function batch(name: string, model: Model, data: number[], lod?: Model) {
        const mesh = model.mesh(engine, name), matrices = new Float32Array(data);
        const n = matrices.length / 16;
        count += n;
        setThinInstances(mesh, matrices, n);
        enableThinInstanceGpuCulling(mesh);
        addToScene(scene, mesh);
        casters.push(mesh);
        if (lod) {
            const partner = lod.mesh(engine, `${name} distant`);
            setThinInstances(partner, matrices, n);
            setThinInstanceLodPartner(mesh, partner, { distance: 88, band: 16 });
            addToScene(scene, partner);
        }
        return { mesh, matrices };
    }
    batch("Mountain firs", pine(false), trees, pine(true));
    batch("Basalt", rock(false), rocks);
    batch("Lichen", rock(true), moss);
    batch("Temple gates", archway(), ruins);
    const fleet = batch("Cutters", sailboat(), boats);
    return {
        count, casters, lantern: beacon.lantern, light: beacon.light, tower: beacon.building,
        illuminate(strength: number) {
            setLightIntensity(beacon.light, 12 + 128 * strength);
        },
        sail(time: number) {
            for (let i = 0; i < fleet.matrices.length; i += 16) {
                const x = fleet.matrices[i + 12], z = fleet.matrices[i + 14];
                fleet.matrices[i + 13] = 0.18 * Math.sin(x * 0.49 + z * 0.31 + time * 1.7)
                    + 0.105 * Math.sin(z * 0.86 - x * 0.37 + time * 2.1);
            }
            flushThinInstances(fleet.mesh);
        },
    };
}
