import {
    addClusteredLightContainer, addToScene, createBox, createClusteredLightContainer, createClusteredPointLight,
    createClusteredSpotLight, createCylinder, createGround, createMeshFromData, createPbrMaterial,
    enableThinInstanceDynamicDrawCount, enableThinInstanceGpuCulling,
    flushThinInstances, markClusteredLightContainerDirty, markMaterialUboDirty, setPbrEmissive, setShaderFloat,
    setShaderVector3, setThinInstanceCount, setThinInstances, updateMeshColors, updateMeshPositions,
    type ClusteredPointLight, type EngineContext, type SceneContext,
} from "@babylonjs/lite";
import { createSurfaces } from "./shaders.js";

type Triple = [number, number, number];
type RGB = Triple;
const moods: [RGB, RGB][] = [
    [[1, 0.012, 0.23], [0.012, 0.66, 1]],
    [[1, 0.21, 0.012], [1, 0.66, 0.19]],
    [[0.04, 1, 0.35], [0.15, 0.28, 1]],
];

function randomStream(seed: number) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}

// Each batch keeps its prototype, material and matrix allocation for the lifetime of the scene.
function boxes(
    engine: EngineContext, scene: SceneContext, capacity: number, color: RGB, roughness: number,
    glow?: RGB, mesh = createBox(engine, { size: 1 }),
) {
    const material = createPbrMaterial({ baseColorFactor: [...color, 1], metallicFactor: 0.32, roughnessFactor: roughness });
    if (glow) setPbrEmissive(material, glow);
    mesh.material = material;
    const matrices = new Float32Array(capacity * 16);
    setThinInstances(mesh, matrices, capacity);
    enableThinInstanceGpuCulling(mesh);
    addToScene(scene, mesh);
    let count = 0;
    return {
        material, matrices, mesh,
        put(x: number, y: number, z: number, w: number, h: number, d: number, roll = 0) {
            if (count === capacity) throw new RangeError(`District batch exceeded ${capacity} boxes`);
            const k = count++ * 16;
            const c = Math.cos(roll), s = Math.sin(roll);
            matrices[k] = w * c;
            matrices[k + 1] = w * s;
            matrices[k + 4] = -h * s;
            matrices[k + 5] = h * c;
            matrices[k + 10] = d;
            matrices[k + 12] = x;
            matrices[k + 13] = y;
            matrices[k + 14] = z;
            matrices[k + 15] = 1;
        },
        upload() {
            setThinInstanceCount(mesh, count);
            count = 0;
        },
    };
}

function quads(engine: EngineContext, name: string, count: number, colored: boolean) {
    const positions = new Float32Array(count * 12);
    const uv = new Float32Array(count * 8);
    const indices = new Uint32Array(count * 6);
    const colors = new Float32Array(colored ? count * 16 : 0);
    for (let i = 0; i < count; i++) {
        const k = i * 4;
        uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
        indices.set([k, k + 1, k + 2, k, k + 2, k + 3], i * 6);
    }
    const mesh = createMeshFromData(engine, name, positions, new Float32Array(positions.length), indices, uv,
        undefined, undefined, colored ? colors : undefined);
    return { mesh, positions, colors };
}

function createTraffic(engine: EngineContext, scene: SceneContext) {
    const lanes = [0, -54, 54, -100, 100, -146, 146];
    const levels = [6.8, 14, 32, 47];
    const perLane = 28;
    const count = lanes.length * levels.length * 2 * perLane;
    const hull = boxes(engine, scene, count * 4, [0.12, 0.17, 0.27], 0.24);
    const front = boxes(engine, scene, count, [0.04, 0.1, 0.15], 0.3, [0.26, 3.8, 6]);
    const rear = boxes(engine, scene, count * 2, [0.12, 0.01, 0.02], 0.4, [5, 0.016, 0.059]);
    const vehicles: { x: number; y: number; origin: number; speed: number; direction: number }[] = [];
    for (const lane of lanes) for (const level of levels) for (const direction of [-1, 1]) {
        const x = lane + direction * (lane === 0 ? 3.9 : 2.4);
        const speed = direction * (9 + level * 0.21 + Math.abs(lane) * 0.029);
        for (let i = 0; i < perLane; i++) {
            const y = level + 0.36 * Math.sin(7 * i + lane);
            const origin = i * 13 + 2 * Math.sin(i * 36 + level) + direction * 4 + level * 0.6;
            vehicles.push({ x, y, origin, speed, direction });
            hull.put(x, y, 0, 1.48, 0.4, 3.15);
            hull.put(x, y + 0.31, 0, 1.18, 0.26, 1.65);
            for (const s of [-1, 1]) hull.put(x + s * 0.82, y - 0.03, 0, 0.27, 0.28, 2.4, s * 0.32);
            front.put(x, y, 0, 1.36, 0.116, 0.16);
            rear.put(x, y, 0, 1.38, 0.1, 0.13);
            rear.put(x, y - 0.09, 0, 0.16, 0.038, 1.9);
        }
    }
    for (const batch of [hull, front, rear]) batch.upload();
    return {
        count,
        tick(time: number, leaders: ClusteredPointLight[]) {
            for (let i = 0; i < count; i++) {
                const { x, y, origin, speed, direction } = vehicles[i];
                const z = origin + time * speed;
                const center = z - 364 * Math.floor(z / 364) - 182;
                const k = i * 32 + 14;
                const body = i * 64 + 14;
                hull.matrices[body] = center;
                hull.matrices[body + 16] = center - 0.24 * direction;
                hull.matrices[body + 32] = hull.matrices[body + 48] = center - 0.5 * direction;
                front.matrices[i * 16 + 14] = center + 1.56 * direction;
                rear.matrices[k] = center - 1.57 * direction;
                rear.matrices[k + 16] = center - 2.56 * direction;
                if (i < 2 * perLane && i % 7 === 0) {
                    const position = leaders[i / 7].position;
                    position[0] = x;
                    position[1] = y;
                    position[2] = center + direction * 1.86;
                }
            }
            flushThinInstances(hull.mesh);
            flushThinInstances(front.mesh);
            flushThinInstances(rear.mesh);
        },
    };
}

export function createDistrict(engine: EngineContext, scene: SceneContext) {
    const dark: RGB = [0.026, 0.04, 0.078];
    const concrete = boxes(engine, scene, 3800, [0.115, 0.14, 0.22], 0.69);
    const steel = boxes(engine, scene, 9200, dark, 0.32);
    const maxPanes = 112 * 24 * 12 + 640;
    const windows = [
        boxes(engine, scene, maxPanes, dark, 0.28, [0.068, 0.21, 0.49]),
        boxes(engine, scene, maxPanes, dark, 0.28, [0.65, 0.34, 0.14]),
    ];
    const neon = moods[0].map(() => boxes(engine, scene, 2600, dark, 0.35, [1, 1, 1]));
    const lanterns = boxes(engine, scene, 480, dark, 0.45, [3.3, 0.39, 0.072],
        createCylinder(engine, { diameter: 1, height: 1, tessellation: 10 }));
    const architecture = [concrete, steel, ...windows, ...neon, lanterns];
    for (const batch of architecture) enableThinInstanceDynamicDrawCount(batch.mesh);
    const traffic = createTraffic(engine, scene);
    const cluster = createClusteredLightContainer();
    const leaders = Array.from({ length: 8 }, () => createClusteredPointLight(cluster, {
        position: [0, 0, 0], diffuse: [0.1, 0.64, 1], range: 8, intensity: 12,
    }));
    const sources: { light: ClusteredPointLight; tone: number }[] = [];
    const surfaces = createSurfaces();
    const ground = createGround(engine, { width: 700, height: 700 });
    ground.material = surfaces.street;
    const boards = quads(engine, "Hanging light boxes", 28 * 4 + 8 + 2, true);
    boards.mesh.material = surfaces.signs;
    const drops = quads(engine, "Shower", 5600, false);
    drops.mesh.material = surfaces.drops;
    const random = randomStream(701);
    for (let i = 0; i < drops.positions.length; i += 12) {
        const point = [random(), random(), random()];
        for (let k = 0; k < 12; k += 3) drops.positions.set(point, i + k);
    }
    updateMeshPositions(engine, drops.mesh, drops.positions);

    function setMood(index: number) {
        const colors = moods[index];
        neon.forEach(({ material }, i) => {
            const [r, g, b] = colors[i];
            setPbrEmissive(material, [r * 3.6, g * 3.6, b * 3.6]);
            markMaterialUboDirty(material);
        });
        for (const { light, tone } of sources) light.diffuse = colors[tone];
        for (const material of [surfaces.street, surfaces.signs]) {
            setShaderVector3(material, "pink", colors[0]);
            setShaderVector3(material, "ice", colors[1]);
        }
        markClusteredLightContainerDirty(cluster);
    }

    function generate(seed: number, mood: number) {
        const rand = randomStream(seed);
        let board = 0, source = 0;
        function lamp(position: Triple, tone: number, direction?: Triple) {
            if (!sources[source]) {
                const opts = { position, diffuse: moods[mood][tone], range: 13, intensity: direction ? 110 : 39 };
                const light = direction
                    ? createClusteredSpotLight(cluster, { ...opts, direction, angle: 1.42 })
                    : createClusteredPointLight(cluster, opts);
                sources.push({ light, tone });
            }
            const slot = sources[source++];
            slot.light.position = position;
            slot.tone = tone;
        }
        function sign(x: number, y: number, z: number, width: number, height: number, tone: number, side = 0) {
            const n = Math.round(Math.max(width / height, height / width));
            const data = [height > width ? n : -n, tone, Math.floor(rand() * 48), Math.abs(side)];
            const dx = side ? 0 : width / 2, dz = side * width / 2;
            const top = y + height / 2, bottom = y - height / 2;
            boards.positions.set([
                x - dx, top, z - dz, x + dx, top, z + dz,
                x + dx, bottom, z + dz, x - dx, bottom, z - dz,
            ], board * 12);
            for (let k = 0; k < 4; k++) boards.colors.set(data, board * 16 + k * 4);
            board++;
        }

        for (let row = -3; row <= 3; row++) for (const side of [-1, 1]) for (let col = 0; col < 4; col++) {
            const block = row * 52, x = side * (31 + col * 46);
            steel.put(x, 1.9, block, 34, 3.8, 40);
            for (const half of [-1, 1]) {
                const z = block + half * 10;
                const tone = side < 0 ? 0 : 1;
                const trim = neon[rand() < 0.72 ? tone : 1 - tone];
                const floors = 8 + Math.floor(rand() * 17);
                const roof = 4 + floors * 3;
                let w = 33, d = 19;
                for (let f = 0; f < floors; f++) {
                    const base = 4 + f * 3;
                    if (f % 6 === 0) {
                        const height = Math.min(6, floors - f) * 3;
                        if (f) {
                            w -= 2 + rand() * 3;
                            d -= 1 + rand();
                        }
                        concrete.put(x, base + height / 2, z, w, height, d);
                        steel.put(x, base, z, w + 1.2, 0.52, d + 0.9);
                        trim.put(x, base + 0.31, z, w + 0.72, 0.12, d + 0.72);
                        for (const edge of [-1, 1]) {
                            steel.put(x + edge * w * 0.42, base + height / 2, z, 0.9, height, d + 0.44);
                            steel.put(x, base + height / 2, z + edge * d * 0.39, w + 0.43, height, 0.58);
                        }
                    }
                    for (const face of [-1, 1]) for (let pane = -1; pane <= 1; pane++) {
                        const glass = windows[rand() < 0.78 ? 0 : 1];
                        if (rand() < 0.7) glass.put(x + face * w / 2, base + 1.62, z + pane * d * 0.29,
                            0.13, 0.82, d * (0.09 + rand() * 0.18));
                        if (rand() < 0.65) glass.put(x + pane * w * 0.29, base + 1.62, z + face * d / 2,
                            w * (0.07 + rand() * 0.18), 0.82, 0.13);
                    }
                }
                steel.put(x, roof, z, w + 0.9, 0.65, d + 0.9);
                for (let i = -1; i <= 1; i++) {
                    concrete.put(x + i * 4, roof + 1, z, 3.2, 2, 4.2);
                    for (let fin = -1; fin <= 1; fin++) steel.put(x + i * 4, roof + 2, z + fin, 2.7, 0.22, 0.64);
                }
                const mast = 3 + rand() * 12;
                steel.put(x, roof + mast / 2, z, 0.31, mast, 0.31);
                lanterns.put(x, roof + mast, z, 0.42, 0.6, 0.42);
                if (col !== 0) continue;

                if (half === 1) lamp([x, roof + mast + 0.4, z], tone);
                // Street-level arcade: recessed glazing, slatted storefronts, lanterns and projecting blades.
                steel.put(side * 13, 3.96, z, 4.6, 0.38, 19.95);
                trim.put(side * 10.65, 3.91, z, 0.11, 0.15, 19.92);
                for (let i = -4; i <= 4; i++) {
                    const bay = z + i * 2.1;
                    windows[1].put(side * 13.93, 1.74, bay, 0.16, 2.64, 1.85);
                    steel.put(side * 13.67, 1.98, bay + 1, 0.54, 3.96, 0.21);
                    steel.put(side * 13.78, 1.22, bay, 0.12, 2.44, 0.085);
                    steel.put(side * 13.72, 2.48, bay, 0.14, 0.1, 2.08);
                    steel.put(side * 13.58, 0.49, bay, 0.71, 0.98, 2.1);
                    steel.put(side * 11.42, 3.55, bay, 0.09, 0.79, 0.09);
                    lanterns.put(side * 11.42, 3.09, bay, 0.44, 0.69, 0.44);
                    for (const cap of [-1, 1]) steel.put(side * 11.42, 3.09 + cap * 0.34, bay, 0.41, 0.1, 0.41);
                    if (i % 3 === 0) {
                        steel.put(side * 11.08, 1.93, bay + 1, 0.26, 3.86, 0.29);
                        trim.put(side * 10.92, 1.58, bay + 1, 0.05, 2.54, 0.08);
                    }
                }
                const bladeZ = z + rand() * 4 - 2, height = 8 + rand() * 5;
                steel.put(side * 11.87, 5 + height / 2, bladeZ, 3.38, height + 0.28, 0.54);
                for (const dir of [-1, 1]) {
                    sign(side * 11.87, 5 + height / 2, bladeZ + dir * 0.28, 3.1, height, tone);
                    steel.put(side * 13.96, 5 + height / 2 + dir * height * 0.34, bladeZ, 1.3, 0.26, 0.3);
                }
                sign(side * 13.92, 5.77, z, 17.8, 2.55, 1 - tone, side);
                sign(side * 13.9, 13, z + 5.6, 5.3, 10.4, tone, side);
                const post = z - 5.4;
                steel.put(side * 9.8, 2.87, post, 0.16, 5.74, 0.16);
                steel.put(side * 8.97, 5.72, post, 1.82, 0.17, 0.25);
                neon[tone].put(side * 8.6, 5.58, post, 1.18, 0.13, 0.26);
                lamp([side * 8.6, 5.4, post], tone, [-side * 0.44, -1, 0.05]);
                lamp([side * 11.62, 3.25, bladeZ - 0.42], rand() < 0.74 ? tone : 1 - tone);
            }
        }
        for (let i = -3; i <= 3; i++) {
            const z = i * 52 + 7;
            if (i % 2 === 0) {
                steel.put(0, 21, z, 36, 4.1, 4);
                for (let x = -14; x <= 14; x += 1.4) windows[0].put(x, 21, z, 1.21, 2.35, 4.1);
                neon[1].put(0, 18.94, z, 34, 0.14, 4.3);
                continue;
            }
            steel.put(0, 20, z, 34, 3, 3.2);
            for (let x = -14; x <= 14; x += 2) {
                concrete.put(x, 20, z, 0.22, 3.52, 3.59, Math.sign(x) * 0.54);
                neon[0].put(x, 19.95, z, 0.16, 0.2, 3.63);
            }
            neon[0].put(0, 18.54, z, 32, 0.19, 3.32);
        }
        for (let i = -2; i <= 1; i++) {
            const z = i * 88 + 26;
            const tone = Math.abs(i % 2);
            for (const s of [-1, 1]) {
                concrete.put(s * 9.03, 5.18, z, 0.59, 10.36, 0.98, s * 0.067);
                neon[tone].put(s * 9.03, 5.18, z, 0.124, 10.36, 1.01, s * 0.067);
                steel.put(s * 10.4, 11.72, z, 4.95, 0.69, 1.51, s * 0.17);
                neon[tone].put(s * 10.4, 11.45, z, 4.94, 0.13, 1.59, s * 0.17);
                lamp([s * 6.18, 9.38, z - 0.81], tone);
                sign(0, 10.36, z + s * 0.83, 8.44, 1.86, tone);
            }
            steel.put(0, 11.32, z, 16.22, 0.75, 1.5);
            steel.put(0, 9.44, z, 22, 0.36, 1.25);
            steel.put(0, 10.37, z, 8.8, 2.1, 1.61);
            neon[tone].put(0, 11.04, z, 16.21, 0.14, 1.58);
            neon[1 - tone].put(0, 9.27, z, 22.02, 0.1, 1.31);
        }
        for (const s of [-1, 1]) {
            steel.put(s * 8.52, 12.27, 0, 0.66, 0.49, 364);
            neon[1].put(s * 8.17, 12.22, 0, 0.05, 0.1, 364);
            for (let row = -3; row <= 3; row++) steel.put(s * 9.59, 0.085, row * 52, 0.19, 0.17, 40);
            // Terminals hide the traffic wrap and close the skyline when the guide turns around.
            for (let i = -8; i <= 8; i++) {
                const x = i * 25, z = s * (205 + rand() * 18), h = 46 + rand() * 58;
                concrete.put(x, h / 2, z, 24, h, 26);
                steel.put(x, h, z, 25, 1.4, 27);
                neon[Number(i % 2 === 0)].put(x, h - 1, z, 24.3, 0.34, 26.3);
                for (let y = 6; y < h; y += 7) windows[0].put(x, y, z - s * 13, 19, 0.91, 0.16);
                if (i === 0) sign(x, 18, z - s * 13.2, 11, 32, Number(s > 0));
            }
        }
        for (const batch of architecture) batch.upload();
        updateMeshPositions(engine, boards.mesh, boards.positions);
        updateMeshColors(engine, boards.mesh, boards.colors);
        setMood(mood);
    }

    function tick(time: number) {
        for (const material of [surfaces.street, surfaces.signs, surfaces.drops]) setShaderFloat(material, "time", time);
        traffic.tick(time, leaders);
        markClusteredLightContainerDirty(cluster);
    }
    const seed = 2097;
    generate(seed, 0);
    tick(0);
    addClusteredLightContainer(scene, cluster);
    return {
        seed, generate, setMood, tick, cluster, trafficCount: traffic.count,
        surfaces: [ground, boards.mesh, drops.mesh],
    };
}
