import {
    applyPhysicsImpulse, createPhysicsBody, createPhysicsShape, createPhysicsViewer, createTransformNode,
    disposePhysicsViewer, getPhysicsBodyLinearVelocity, hidePhysicsBody, lockPhysicsBodyRotationAxes,
    PhysicsMotionType, PhysicsShapeType, releasePhysicsShape, removePhysicsBody, setMeshVisible,
    setPhysicsBodyAngularVelocity, setPhysicsBodyLinearVelocity, setPhysicsBodyMass, setPhysicsBodyShape,
    setPhysicsBodyTransform, setPhysicsShapeMaterial, showPhysicsBody,
    type EngineContext, type Mesh, type PhysicsBody, type PhysicsShape, type PhysicsWorld,
    type SceneContext, type Vec3,
} from "@babylonjs/lite";
import { buildBeacon, buildRover } from "./models.js";
import { ground, radius } from "./terrain.js";

const zero = { x: 0, y: 0, z: 0 };
const upright = { ...zero, w: 1 };
const clearance = 0.86;
const mass = 320;

export function createSimulation(engine: EngineContext, scene: SceneContext, overlay: SceneContext, world: PhysicsWorld) {
    const model = buildRover(engine, scene);
    const viewer = createPhysicsViewer(overlay, world, { color: [0.12, 1, 0.88, 1] });
    const node = createTransformNode("Rover contact", 0, clearance, 0);
    const rover = createPhysicsBody(world, node, PhysicsMotionType.DYNAMIC);
    // A rounded contact patch slides over triangle edges. The six hubs follow the surface independently.
    const shape = createPhysicsShape(world, { type: PhysicsShapeType.SPHERE, parameters: { radius: clearance } });
    setPhysicsShapeMaterial(world, shape, 0.14, 0.08);
    setPhysicsBodyShape(world, rover, shape);
    setPhysicsBodyMass(world, rover, mass);
    lockPhysicsBodyRotationAxes(world, rover, ["x", "y", "z"]);
    const capsule = createPhysicsShape(world, {
        type: PhysicsShapeType.CYLINDER,
        parameters: { pointA: { ...zero, y: -0.37 }, pointB: { ...zero, y: 0.37 }, radius: 0.21 },
    });
    setPhysicsShapeMaterial(world, capsule, 0.51, 0.68);
    const probes = Array.from({ length: 10 }, () => ({
        node: buildBeacon(engine, scene), body: null as PhysicsBody | null,
    }));
    let floor: { body: PhysicsBody; shape: PhysicsShape } | undefined;
    let debug = false;
    let next = 0, yaw = 0, spin = 0, throttle = 0, jet = 0, lastY = 0, bounce = 0, spring = 0;
    let onGround = false;
    const position = node.position;

    function remove(body: PhysicsBody) {
        if (debug) hidePhysicsBody(viewer, body);
        removePhysicsBody(world, body);
    }

    function retire(probe: typeof probes[number]) {
        if (!probe.body) return;
        remove(probe.body);
        probe.body = null;
        setMeshVisible(probe.node, false);
    }

    function rebase(mesh: Mesh, delta: Vec3, reset: boolean) {
        if (floor) {
            remove(floor.body);
            releasePhysicsShape(world, floor.shape);
        }
        // Bake a separate static body: a scout flight can retile the visible mesh without
        // moving the running simulation out from under the parked rover.
        const terrain = createPhysicsShape(world, { type: PhysicsShapeType.MESH, mesh });
        const body = createPhysicsBody(world, createTransformNode("Canyon collider"), PhysicsMotionType.STATIC);
        setPhysicsShapeMaterial(world, terrain, 0.52, 0.12);
        setPhysicsBodyShape(world, body, terrain);
        floor = { body, shape: terrain };
        if (debug) showPhysicsBody(viewer, body);
        if (reset) {
            yaw = spin = throttle = jet = spring = bounce = lastY = 0;
            setPhysicsBodyTransform(world, rover, { ...zero, y: clearance + 0.02 }, upright);
            setPhysicsBodyLinearVelocity(world, rover, zero);
            onGround = true;
        } else {
            setPhysicsBodyTransform(world, rover, {
                x: position.x - delta.x, y: position.y - delta.y, z: position.z - delta.z,
            }, upright);
        }
        for (const probe of probes) {
            if (!probe.body) continue;
            const p = probe.node.position;
            if (reset || Math.max(Math.abs(p.x - delta.x), Math.abs(p.z - delta.z)) > radius - 2) {
                retire(probe);
            } else {
                setPhysicsBodyTransform(world, probe.body,
                    { x: p.x - delta.x, y: p.y - delta.y, z: p.z - delta.z }, probe.node.rotationQuaternion);
            }
        }
    }

    function launch() {
        const probe = probes[next++ % probes.length];
        retire(probe);
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        probe.node.position.set(position.x + 2 * dx, position.y + 1.3, position.z + 2 * dz);
        setMeshVisible(probe.node, true);
        const body = probe.body = createPhysicsBody(world, probe.node, PhysicsMotionType.DYNAMIC);
        setPhysicsBodyShape(world, body, capsule);
        setPhysicsBodyMass(world, body, 2);
        const v = getPhysicsBodyLinearVelocity(world, rover);
        setPhysicsBodyLinearVelocity(world, body, { x: v.x + 16 * dx + 3 * dz, y: 8.5, z: v.z + 16 * dz - 3 * dx });
        setPhysicsBodyAngularVelocity(world, body, { x: 7, y: 1, z: 4 });
        if (debug) showPhysicsBody(viewer, body);
    }

    function hop() {
        if (!onGround || jet > 0) return;
        applyPhysicsImpulse(world, rover, { x: 3 * mass * Math.sin(yaw), y: 8 * mass, z: 3 * mass * Math.cos(yaw) });
        jet = 0.5;
        onGround = false;
    }

    function update(dt: number, time: number, origin: Vec3, drive: number, steer: number, preview: boolean) {
        const x = origin.x + position.x, z = origin.z + position.z;
        const surface = ground(x, z) - origin.y;
        if (position.y < surface - 1.5) {
            setPhysicsBodyTransform(world, rover, { x: position.x, y: surface + 1, z: position.z }, upright);
            setPhysicsBodyLinearVelocity(world, rover, zero);
        }
        const v = getPhysicsBodyLinearVelocity(world, rover);
        const speed = Math.hypot(v.x, v.z);
        onGround = position.y - surface < clearance + 0.24 && v.y < 5;
        yaw += dt * steer * (onGround ? 1.84 : 0.75) * (throttle < -1 ? -1 : 1);
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        const target = drive > 0 ? 29 : drive < 0 ? -13 : 0;
        throttle += (target - throttle) * (1 - Math.exp(-dt * (drive ? 1.65 : 3.7)));
        const grip = 1 - Math.exp(-dt * (onGround ? 16 : 0.65));
        setPhysicsBodyLinearVelocity(world, rover, {
            x: v.x + (throttle * dx - v.x) * grip, y: v.y, z: v.z + (throttle * dz - v.z) * grip,
        });
        spin += dt * (v.x * dx + v.z * dz) / 0.52;
        jet = Math.max(0, jet - dt);
        for (const nozzle of model.jets) nozzle.scaling.y = 1 + 24 * jet;
        spring -= Math.max(0, v.y - lastY) * 0.15;
        lastY = v.y;
        spring = (spring - bounce * 124 * dt) * Math.exp(-dt * 10);
        bounce = Math.max(-0.19, Math.min(0.12, bounce + spring * dt));
        const pitch = Math.atan2(ground(x - dx, z - dz) - ground(x + dx, z + dz), 2);
        const roll = Math.atan2(ground(x + dz, z - dx) - ground(x - dz, z + dx), 2);
        const damp = 1 - Math.exp(-dt * 10);
        const tilt = onGround ? Math.min(1, 0.65 / Math.max(0.01, Math.abs(pitch), Math.abs(roll))) : 0;
        model.hull.rotation.x += (pitch * tilt - model.hull.rotation.x) * damp;
        model.hull.rotation.z += (roll * tilt - model.hull.rotation.z) * damp;
        model.hull.position.y = bounce;
        model.mast.rotation.y = 0.52 * Math.sin(time * 1.3);
        for (const { steer: hub, tire, axle, s } of model.wheels) {
            const h = ground(x + s * 1.17 * dz + axle * 1.24 * dx, z - s * 1.17 * dx + axle * 1.24 * dz);
            hub.position.y = Math.max(-0.59, Math.min(0.03, h - origin.y + 0.525 - position.y));
            hub.rotation.y = steer * axle * 0.32;
            tire.rotation.x = spin;
        }
        // Magnify only the lost bits of a moving sensor reference, never the camera or solver.
        const ulp = 2 ** (Math.floor(Math.log2(Math.max(1, Math.hypot(x, z)))) - 23);
        const snap = (value: number, sensor: number) => {
            if (!preview) return value;
            const sample = value + sensor;
            const residual = Math.round(sample / ulp) * ulp - sample;
            return Math.round((value + residual * 128) / ulp) * ulp;
        };
        model.root.position.set(snap(position.x, Math.sin(model.mast.rotation.y) * 0.52),
            snap(position.y, bounce), snap(position.z, Math.cos(model.mast.rotation.y) * 0.52));
        model.root.rotation.y = yaw;
        for (const probe of probes) {
            const p = probe.node.position;
            if (probe.body && (Math.max(Math.abs(p.x), Math.abs(p.z)) > radius - 1 || p.y < -350)) retire(probe);
        }
        return { speed, yaw, ulp };
    }

    return {
        position, rebase, update, launch, hop,
        setDebug(enabled: boolean) {
            debug = enabled;
            const show = enabled ? showPhysicsBody : hidePhysicsBody;
            show(viewer, rover);
            if (floor) show(viewer, floor.body);
            for (const probe of probes) if (probe.body) show(viewer, probe.body);
        },
        dispose() {
            disposePhysicsViewer(viewer);
            debug = false;
            probes.forEach(retire);
            remove(rover);
            releasePhysicsShape(world, shape);
            releasePhysicsShape(world, capsule);
            if (floor) {
                remove(floor.body);
                releasePhysicsShape(world, floor.shape);
            }
        },
    };
}
