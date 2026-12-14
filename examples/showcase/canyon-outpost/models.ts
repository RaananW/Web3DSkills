import {
    addToScene, composeMat4, createBox, createCylinder, createMeshFromData, createPbrMaterial,
    createPolyhedron, createSphere, createTorus, createTransformNode, enableThinInstanceGpuCulling,
    eulerXYZToQuatTuple, flushThinInstances, setMeshVisible, setPbrEmissive, setThinInstances,
    type EngineContext, type Mesh, type PbrMaterialProps, type SceneContext, type SceneNode, type Vec3,
} from "@babylonjs/lite";
import { elevation, ground, hash, sites } from "./terrain.js";

const tau = Math.PI * 2;

function paint(r: number, g: number, b: number, metal = 0.32, rough = 0.38) {
    return createPbrMaterial({ baseColorFactor: [r, g, b, 1], metallicFactor: metal, roughnessFactor: rough, environmentIntensity: 1.45 });
}

function glow(r: number, g: number, b: number) {
    const material = paint(0.04, 0.04, 0.04);
    setPbrEmissive(material, [r, g, b]);
    return material;
}

type Finish = PbrMaterialProps;

function mount(parent: SceneNode, mesh: Mesh, material: Finish, x: number, y: number, z: number) {
    mesh.material = material;
    mesh.receiveShadows = true;
    mesh.position.set(x, y, z);
    parent.children.push(mesh);
    return mesh;
}

function matrix(x: number, y: number, z: number, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
    return composeMat4(x, y, z, ...eulerXYZToQuatTuple(rx, ry, rz), w, h, d);
}

function batch(parent: SceneNode, mesh: Mesh, material: Finish, transforms: ReturnType<typeof matrix>[]) {
    const data = new Float32Array(transforms.length * 16);
    transforms.forEach((m, i) => data.set(m, i * 16));
    mount(parent, mesh, material, 0, 0, 0);
    setThinInstances(mesh, data, transforms.length);
    enableThinInstanceGpuCulling(mesh);
}

function kit(engine: EngineContext) {
    const ceramic = paint(0.84, 0.82, 0.71, 0.22);
    const basalt = paint(0.034, 0.045, 0.061, 0.65);
    const steel = paint(0.31, 0.37, 0.4, 0.83, 0.27);
    const copper = paint(0.95, 0.225, 0.032, 0.48);
    const glass = paint(0.018, 0.095, 0.15, 0.68, 0.14);
    setPbrEmissive(ceramic, [0.16, 0.145, 0.115]);
    setPbrEmissive(copper, [0.16, 0.032, 0.004]);
    setPbrEmissive(glass, [0.004, 0.028, 0.048]);
    const amber = glow(6, 1.1, 0.07), ice = glow(0.15, 3.4, 5.5);
    const box = (parent: SceneNode, mat: Finish, x: number, y: number, z: number, w: number, h: number, d: number) =>
        mount(parent, createBox(engine, { width: w, height: h, depth: d }), mat, x, y, z);
    const drum = (parent: SceneNode, mat: Finish, x: number, y: number, z: number, diameter: number, height: number, top = diameter) =>
        mount(parent, createCylinder(engine, { diameterBottom: diameter, diameterTop: top, height, tessellation: 32 }), mat, x, y, z);
    const hoop = (parent: SceneNode, mat: Finish, x: number, y: number, z: number, diameter: number, thickness: number) =>
        mount(parent, createTorus(engine, { diameter, thickness, tessellation: 40 }), mat, x, y, z);
    return { ceramic, basalt, steel, copper, glass, amber, ice, box, drum, hoop };
}

export function createStations(engine: EngineContext, scene: SceneContext) {
    const { ceramic, basalt, steel, copper, glass, amber, ice, box, drum, hoop } = kit(engine);
    const roots = sites.map(site => createTransformNode(site.name));
    const [base, relay, solar] = roots;
    for (const [x, z, r] of [[-12, 17, 6.4], [-21, 26, 4.9], [-8, 32, 4.1]]) {
        drum(base, basalt, x, 0.65, z, r * 2.1, 1.4, r * 2);
        drum(base, ceramic, x, 1.53, z, 2 * r, 0.51);
        drum(base, glass, x, 2.16, z, 2.01 * r, 0.83);
        hoop(base, ice, x, 1.83, z, 2.02 * r, 0.074);
        const shell = mount(base, createSphere(engine, { diameter: 2 * r, segments: 24 }), ceramic, x, 2.48, z);
        shell.scaling.y = 0.66;
        hoop(base, copper, x, 2.53, z, 2 * r, 0.25);
        for (let i = 0; i < 4; i++) {
            const meridian = createTransformNode("Dome frame", x, 2.48, z);
            meridian.rotation.y = i * tau / 8;
            base.children.push(meridian);
            const rib = hoop(meridian, steel, 0, 0, 0, r * 2, 0.14);
            rib.scaling.z = 0.67;
            rib.rotation.x = Math.PI / 2;
        }
        drum(base, steel, x, 2.5 + r * 0.66, z, r * 0.56, 0.32);
        box(base, ceramic, x, 1.6, z - r, 3.7, 3.2, 2.9);
        box(base, basalt, x, 1.35, z - r - 1.5, 2.4, 2.7, 0.2);
        box(base, amber, x, 2.9, z - r - 1.52, 2.7, 0.11, 0.12);
    }
    drum(base, steel, 15, 0.04, 22, 18, 0.2);
    drum(base, basalt, 15, 0.15, 22, 16.9, 0.04);
    hoop(base, ceramic, 15, 0.18, 22, 12, 0.21);
    for (const x of [13, 17]) box(base, ceramic, x, 0.18, 22, 0.55, 0.05, 6);
    box(base, ceramic, 15, 0.18, 22, 4, 0.05, 0.55);
    for (let z = 12; z < 24; z += 2) {
        const lo = elevation(0, z), hi = elevation(0, z + 2);
        for (const x of [-1.85, 0, 1.85]) {
            const deck = box(base, x ? copper : steel, x, (lo + hi) / 2, z + 1, x ? 0.19 : 3.54, 0.08, Math.hypot(2, hi - lo));
            deck.rotation.x = -Math.atan2(hi - lo, 2);
        }
    }

    const dishes: SceneNode[] = [];
    const tower = createTransformNode("Repeater", -17, 0, 29);
    tower.scaling.set(0.75, 0.65, 0.75);
    relay.children.push(tower);
    drum(tower, steel, 0, 1, 0, 12, 2, 9);
    drum(tower, ceramic, 0, 12, 0, 5, 22, 1.8);
    for (let i = 0; i < 5; i++) {
        drum(tower, i % 2 ? copper : basalt, 0, 4 + i * 4, 0, 5.1 - i * 0.65, 1.2);
    }
    drum(tower, steel, 0, 23, 0, 7, 1);
    drum(tower, glass, 0, 24.5, 0, 5, 2);
    hoop(tower, amber, 0, 25.5, 0, 5, 0.18);
    for (const [x, y, z, size] of [[0, 26, 0, 1.1], [9, 4, 16, 0.67], [21, 4, 22, 0.8]]) {
        if (y === 4) drum(relay, steel, x, 2, z, 4, 4, 1.6);
        const pivot = createTransformNode("Azimuth", x, y, z);
        const dish = createTransformNode("Elevation", 0, 3.4, 0);
        (y === 4 ? relay : tower).children.push(pivot);
        pivot.children.push(dish);
        pivot.scaling.set(size, size, size);
        drum(pivot, copper, 0, 1.65, 0, 1.1, 3.3);
        dish.rotation.x = -0.93;
        drum(dish, ceramic, 0, 0, 0, 2.4, 1.6, 9);
        drum(dish, glass, 0, 0.82, 0, 8.6, 0.07);
        hoop(dish, steel, 0, 0.85, 0, 8.9, 0.19);
        drum(dish, steel, 0, 2.1, 0, 0.18, 2.7);
        drum(dish, amber, 0, 3.42, 0, 0.56, 0.6);
        dishes.push(pivot);
    }
    box(relay, steel, 0, 0.06, 37, 16, 0.3, 13);
    for (const x of [-7.8, 7.8]) box(relay, amber, x, 0.28, 37, 0.14, 0.16, 13);

    const cells = [], rails = [], supports = [];
    for (const sign of [-1, 1]) {
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 5; col++) {
                const x = sign * (6 + col * 5.1), z = 4 + row * 4.8;
                rails.push(matrix(x, 1.94, z, 4.9, 0.17, 3.4, -0.48));
                supports.push(matrix(x, 0.93, z, 0.33, 1.9, 0.5));
                for (let u = -1.5; u < 2; u++) {
                    for (const v of [-0.81, 0.81]) {
                        cells.push(matrix(x + u * 1.2, 2.05 + v * Math.sin(0.48), z + v * Math.cos(0.48), 1.16, 0.08, 1.56, -0.48));
                    }
                }
            }
        }
    }
    const photovoltaic = paint(0.032, 0.09, 0.34, 0.59, 0.19);
    setPbrEmissive(photovoltaic, [0.005, 0.026, 0.12]);
    batch(solar, createBox(engine), photovoltaic, cells);
    batch(solar, createBox(engine), ceramic, rails);
    batch(solar, createBox(engine), steel, supports);
    for (let i = 0; i < 4; i++) {
        const x = -18 + i * 5.3;
        drum(solar, ceramic, x, 4, 34, 4.5, 8);
        drum(solar, steel, x, 8.4, 34, 4.6, 0.8, 3.6);
        for (const y of [0.6, 6.5, 7.6]) drum(solar, y === 6.5 ? ice : copper, x, y, 34, 4.59, 0.29);
    }

    for (const root of roots) {
        const poles = [], lights = [], masts = [];
        for (let i = 0; i < 20; i++) {
            const angle = tau * i / 20;
            const x = root === base ? 15 + 9 * Math.cos(angle) : i % 2 ? 3.6 : -3.6;
            const z = root === base ? 22 + 9 * Math.sin(angle) : Math.floor(i / 2) * 3.5;
            poles.push(matrix(x, 0.47, z, 0.24, 0.94, 0.24));
            lights.push(matrix(x, 1.02, z, 0.28, 0.25, 0.28));
        }
        for (let i = 0; i < 7; i++) {
            const x = i % 2 ? 27 : -28, z = 3 + 3 * i, h = 8 + 7 * hash(i, 3);
            masts.push(matrix(x, h / 2, z, 0.19, h, 0.19));
            lights.push(matrix(x, h, z, 0.27, 0.44, 0.27));
        }
        batch(root, createCylinder(engine, { tessellation: 8 }), basalt, poles);
        batch(root, createCylinder(engine, { tessellation: 8 }), amber, lights);
        batch(root, createCylinder(engine, { tessellation: 8 }), steel, masts);
        addToScene(scene, root);
    }
    return {
        update(time: number) {
            dishes.forEach((dish, i) => dish.rotation.y = 0.9 * Math.sin(time * 0.35 + i * 2));
        },
        center(origin: Vec3, focus: Vec3) {
            roots.forEach((root, i) => {
                const site = sites[i];
                root.position.set(site.x - origin.x, site.y - origin.y, site.z - origin.z);
                setMeshVisible(root, Math.hypot(focus.x - site.x, focus.z - site.z) < 850);
            });
        },
    };
}

export function createRocks(engine: EngineContext, scene: SceneContext) {
    // World-cell seeds keep overlapping tiles identical across rebases. Retain the GPU buffers.
    function scatter(cell: number, perCell: number, scale: number, material: Finish) {
        const rock = createPolyhedron(engine, { type: 2, size: 0.8 });
        rock.material = material;
        rock.receiveShadows = true;
        const count = 17 * 17 * perCell;
        const data = new Float32Array(count * 16);
        setThinInstances(rock, data, count);
        enableThinInstanceGpuCulling(rock);
        addToScene(scene, rock);
        return (center: Vec3, origin: Vec3) => {
            let index = 0;
            for (let i = -8; i <= 8; i++) {
                for (let j = -8; j <= 8; j++) {
                    const a = Math.floor(center.x / cell) + i, b = Math.floor(center.z / cell) + j;
                    for (let k = 0; k < perCell; k++) {
                        const seed = a * 73 + k * 11 + cell;
                        const x = (a + hash(seed, b)) * cell, z = (b + hash(seed + 1, b)) * cell;
                        const s = hash(seed + 2, b);
                        const apron = sites.some(site => Math.hypot(x - site.x, z - site.z) < 40);
                        const size = (apron ? Math.min(scale, 0.12) : scale) * (0.14 + s ** 3);
                        const y = (cell <= 24 ? ground(x, z) : elevation(x, z)) - 0.1 * size;
                        data.set(matrix(x - origin.x, y - origin.y, z - origin.z, size, size * (0.4 + s * 0.35),
                            size * 1.4, s, hash(seed + 3, b) * tau, 0.22), index++ * 16);
                    }
                }
            }
            flushThinInstances(rock);
        };
    }
    const scree = scatter(4, 8, 0.17, paint(0.28, 0.095, 0.046, 0, 0.92));
    const stones = scatter(24, 11, 1.08, paint(0.38, 0.108, 0.062, 0, 0.88));
    const boulders = scatter(40, 1, 6, paint(0.41, 0.12, 0.06, 0, 0.91));
    let lastX = Infinity, lastZ = Infinity;
    return {
        center(center: Vec3, origin: Vec3) {
            stones(center, origin);
            boulders(center, origin);
            lastX = Infinity;
        },
        detail(x: number, z: number, origin: Vec3) {
            if (Math.hypot(x - lastX, z - lastZ) < 18) return;
            scree({ x, y: 0, z }, origin);
            lastX = x;
            lastZ = z;
        },
    };
}

function chassis(engine: EngineContext) {
    const vertices = [], normals = [], indices = [];
    const outline = [[-0.7, -1.64], [0.7, -1.64], [1, -1.34], [1, 1.28],
        [0.66, 1.68], [-0.66, 1.68], [-1, 1.28], [-1, -1.34]];
    for (const [y, s] of [[-0.33, 0.83], [-0.18, 1], [0.18, 1], [0.34, 0.86]]) {
        for (const [x, z] of outline) {
            vertices.push(s * x, y, s * z);
            normals.push(x * 0.85, Math.abs(y) > 0.3 ? Math.sign(y) * 3 : 0, z * 0.45);
        }
    }
    for (let i = 0; i < 8; i++) {
        const next = (i + 1) % 8;
        for (const j of [0, 8, 16]) {
            const a = j + i, b = j + next;
            indices.push(a, a + 8, b, b, a + 8, b + 8);
        }
        if (i > 0 && i < 7) indices.push(0, next, i, 24, 24 + i, 24 + next);
    }
    return createMeshFromData(engine, "Chamfered monocoque", new Float32Array(vertices),
        new Float32Array(normals), new Uint32Array(indices));
}

export function buildRover(engine: EngineContext, scene: SceneContext) {
    const { ceramic, basalt, steel, copper, glass, ice, box, drum } = kit(engine);
    const rubber = paint(0.021, 0.024, 0.031, 0, 0.85);
    const red = glow(7, 0.025, 0.009), warm = glow(7, 4.3, 1.9);
    const root = createTransformNode("Pathfinder");
    const hull = createTransformNode("Suspension");
    root.children.push(hull);
    mount(hull, chassis(engine), ceramic, 0, 0.18, 0);
    box(hull, basalt, 0, -0.17, 0, 1.69, 0.34, 2.96);
    box(hull, copper, 0, 0.53, 0, 0.44, 0.05, 3.04);
    box(hull, basalt, 0, 0.66, -0.76, 1.56, 0.28, 1.1);
    box(hull, copper, 0, 0.68, -1.33, 1.53, 0.13, 0.06);
    box(hull, ceramic, 0, 0.09, -1.66, 0.39, 0.32, 0.09);
    for (let i = -1; i < 2; i++) box(hull, basalt, 0.09 * i, 0.09, -1.71, 0.041, 0.2, 0.02);
    for (let i = 0; i < 8; i++) box(hull, steel, 0, 0.82, -1.22 + i * 0.13, 1.36, 0.06, 0.065);
    const mast = createTransformNode("Survey mast", 0, 0.52, 0.52);
    hull.children.push(mast);
    drum(mast, basalt, 0, 0.11, 0, 0.65, 0.22);
    drum(mast, steel, 0, 0.58, 0, 0.19, 0.88);
    box(mast, copper, 0, 1.12, 0, 1.02, 0.42, 0.48);
    box(mast, glass, 0, 1.12, 0.03, 1.09, 0.29, 0.51);
    box(mast, ice, 0, 1.12, -0.24, 0.75, 0.075, 0.05);
    const wheels = [], jets = [];
    for (const s of [-1, 1]) {
        box(hull, basalt, s * 0.93, 0.18, 0, 0.17, 0.25, 2.65);
        box(hull, copper, s * 1.02, 0.2, 0, 0.07, 0.1, 2.43);
        box(hull, ceramic, s * 1.15, 0.33, 0, 0.53, 0.11, 3.1);
        box(hull, copper, s * 1.42, 0.33, 0, 0.055, 0.13, 3.1);
        box(hull, warm, s * 0.61, 0.27, 1.63, 0.49, 0.18, 0.12);
        box(hull, red, s * 0.61, 0.31, -1.65, 0.44, 0.12, 0.1);
        drum(hull, steel, s * 0.46, -0.03, -1.62, 0.4, 0.3).rotation.x = Math.PI / 2;
        const jet = drum(hull, ice, s * 0.46, -0.03, -1.79, 0.25, 0.08);
        jet.rotation.x = Math.PI / 2;
        jets.push(jet);
        drum(hull, basalt, s * 0.72, 1.05, -1.17, 0.036, 1.14);
        drum(hull, red, s * 0.72, 1.64, -1.17, 0.052, 0.085);
        for (const axle of [-1, 0, 1]) {
            const steer = createTransformNode("Knuckle", s * 1.17, -0.33, axle * 1.24);
            const tire = createTransformNode("Wheel");
            steer.children.push(tire);
            root.children.push(steer);
            wheels.push({ steer, tire, axle, s });
            box(hull, steel, s * 0.88, -0.25, axle * 1.24, 0.63, 0.16, 0.22).rotation.z = -s * 0.28;
            drum(tire, rubber, 0, 0, 0, 0.98, 0.46).rotation.z = Math.PI / 2;
            drum(tire, steel, s * 0.23, 0, 0, 0.69, 0.08).rotation.z = Math.PI / 2;
            drum(tire, basalt, s * 0.28, 0, 0, 0.55, 0.06).rotation.z = Math.PI / 2;
            drum(tire, copper, s * 0.32, 0, 0, 0.27, 0.07).rotation.z = Math.PI / 2;
            const treads = [];
            for (let i = 0; i < 16; i++) {
                const t = i * tau / 16;
                treads.push(matrix(0, 0.49 * Math.cos(t), 0.49 * Math.sin(t), 0.49, 0.075, 0.088, t));
            }
            batch(tire, createBox(engine), basalt, treads);
        }
    }
    addToScene(scene, root);
    return { root, hull, wheels, jets, mast };
}

export function buildBeacon(engine: EngineContext, scene: SceneContext) {
    const node = createTransformNode("Survey beacon");
    mount(node, createCylinder(engine, { diameter: 0.32, height: 0.67, tessellation: 8 }), glow(0.2, 6, 4), 0, 0, 0);
    const casing = paint(0.07, 0.12, 0.12);
    for (const y of [-0.29, 0.29]) {
        mount(node, createCylinder(engine, { diameter: 0.42, height: 0.16, tessellation: 8 }), casing, 0, y, 0);
    }
    addToScene(scene, node);
    setMeshVisible(node, false);
    return node;
}
