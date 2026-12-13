import {
    defineEffect,
    type CanvasController,
    type EffectDescriptor,
    type EffectHandle,
    type MaterialDescriptor,
} from "@underglass/react";
import type { EffectKind } from "./deck.js";

// Each WGSL body below was compiled with Tint (the same WGSL compiler Chrome uses), wrapped in the
// exact function signature that @underglass/core generates for its geometry.

/** Custom displacement: a liquid lens wobble. Returns the source position, in CSS px, drawn at `local`. */
export const liquidPrismWarp = defineEffect({
    name: "liquid-prism-warp",
    parameters: { strength: { min: 0, max: 1 } },
    geometry: "displacement",
    bounds: "layer",
    capabilities: ["webgpu"],
    wgsl: `
        let size = max(extent, vec2f(1.0));
        let uv = local / size;
        let strength = parameters.x;
        let swell = vec2f(
            sin(uv.y * 13.0 + seconds * 5.2) + 0.45 * sin(uv.y * 29.0 - seconds * 8.1),
            cos(uv.x * 11.0 - seconds * 4.4) + 0.35 * sin((uv.x + uv.y) * 21.0 + seconds * 6.3)
        );
        let centered = uv - vec2f(0.5);
        let lens = centered * dot(centered, centered) * 1.6;
        return local + (swell * 6.0 - lens * size * 0.22) * strength;
    `,
});

/** Custom color: a moving spectral refraction band laid over the warped card. */
export const liquidPrismTint = defineEffect({
    name: "liquid-prism-tint",
    parameters: { strength: { min: 0, max: 1 } },
    geometry: "color",
    bounds: "layer",
    capabilities: ["webgpu"],
    wgsl: `
        let uv = local / max(extent, vec2f(1.0));
        let strength = parameters.x;
        let phase = (uv.x * 0.9 + uv.y * 1.3) * 2.4 - seconds * 1.7;
        let spectrum = 0.5 + 0.5 * cos(6.28318 * (vec3f(0.0, 0.33, 0.67) + phase));
        let facet = smoothstep(0.55, 1.0, 0.5 + 0.5 * sin(phase * 6.28318));
        let refracted = color.rgb * 0.72 + spectrum * 0.42;
        let rgb = mix(color.rgb, refracted, clamp(strength * (0.3 + 0.45 * facet), 0.0, 1.0));
        return vec4f(rgb, color.a);
    `,
});

/** Decorative backdrop: flowing nebula ribbons, tinted by the selected effect, with a pointer glow. */
export const nebulaBackdrop = defineEffect({
    name: "hic-nebula",
    parameters: {
        hue: { min: 0, max: 1 },
        energy: { min: 0, max: 1 },
        px: { min: 0, max: 1 },
        py: { min: 0, max: 1 },
    },
    geometry: "color",
    bounds: "layer",
    capabilities: ["webgpu"],
    wgsl: `
        let size = max(extent, vec2f(1.0));
        let uv = local / size;
        let aspect = size.x / size.y;
        let p = vec2f((uv.x - 0.5) * aspect, uv.y - 0.5);
        let hue = parameters.x;
        let energy = parameters.y;
        let pointer = vec2f((parameters.z - 0.5) * aspect, parameters.w - 0.5);
        let t = seconds * 0.14;
        let flow = sin(p.x * 3.1 + t * 2.0 + sin(p.y * 4.3 - t))
            + sin(p.y * 2.7 - t * 1.4 + sin(p.x * 3.7 + t));
        let ribbons = exp(-abs(flow) * 2.4);
        let toPointer = p - pointer;
        let glow = exp(-dot(toPointer, toPointer) * 5.5);
        let palette = 0.55 + 0.45 * cos(6.28318 * (vec3f(0.0, 0.33, 0.67) + hue + flow * 0.07));
        let base = color.rgb * 0.6 + vec3f(0.010, 0.014, 0.036);
        let grain = fract(sin(dot(local, vec2f(12.9898, 78.233))) * 43758.5453) * 0.012;
        let rgb = base + palette * ribbons * (0.14 + energy * 0.24) + palette * glow * (0.08 + energy * 0.06);
        return vec4f(min(rgb + vec3f(grain), vec3f(1.0)), color.a);
    `,
});

/**
 * Card sheen material: a pointer-following glint plus a diagonal band. Core evaluates it on mid-grey
 * and keeps only a brightness factor clamped by `interior.max`, so text contrast is preserved.
 */
export const cardSheen = defineEffect({
    name: "hic-card-sheen",
    parameters: {
        strength: { min: 0, max: 1 },
        px: { min: 0, max: 1 },
        py: { min: 0, max: 1 },
    },
    geometry: "color",
    bounds: "layer",
    capabilities: ["webgpu"],
    wgsl: `
        let uv = local / max(extent, vec2f(1.0));
        let pointer = vec2f(parameters.y, parameters.z);
        let d = distance(uv, pointer);
        let spot = exp(-d * d * 7.0);
        let diagonal = uv.x * 0.8 + uv.y * 0.45;
        let band = smoothstep(0.15, 0.5, diagonal) * (1.0 - smoothstep(0.5, 0.85, diagonal));
        let boost = 1.0 + parameters.x * (spot * 0.06 + band * 0.025);
        return vec4f(color.rgb * boost, color.a);
    `,
});

export const SHEEN_REST = { strength: 0.45, px: 0.3, py: 0.18 } as const;

export function sheenMaterial(parameters: Record<string, number> = SHEEN_REST): MaterialDescriptor {
    return {
        kind: "custom",
        definition: cardSheen,
        parameters: { ...parameters },
        bounds: "layer",
        interaction: "material",
        media: "identity",
        fallback: "static",
        interior: { max: 0.04 },
    };
}

/** Backdrop hue for each effect choice. */
export const EFFECT_HUE: Record<EffectKind, number> = {
    ripple: 0.58,
    chromatic: 0.84,
    dissolve: 0.1,
    prism: 0.36,
    none: 0.66,
};

type ActiveKind = Exclude<EffectKind, "none">;

const inert = { bounds: "layer", interaction: "inert", media: "identity", fallback: "static" } as const;

/** A transition effect chain at envelope `level` 0..1. `inert` holds the layer's content inert while it runs. */
function transitionChain(kind: ActiveKind, level: number): EffectDescriptor[] {
    const time = () => ({ seconds: 0, playing: true });
    switch (kind) {
        case "ripple":
            return [{ ...inert, time: time(), kind: "ripple", parameters: { amplitude: 10 * level } }];
        case "chromatic":
            return [{ ...inert, time: time(), kind: "chromatic", parameters: { displacement: 9 * level } }];
        case "dissolve":
            return [{ ...inert, time: time(), kind: "dissolve", parameters: { amount: 0.55 * level, speed: 1.4 } }];
        case "prism":
            return [
                { ...inert, time: time(), kind: "custom", definition: liquidPrismWarp, parameters: { strength: level } },
                { ...inert, time: time(), kind: "custom", definition: liquidPrismTint, parameters: { strength: level } },
            ];
    }
}

function transitionParameters(kind: ActiveKind, level: number): Record<string, number>[] {
    switch (kind) {
        case "ripple":
            return [{ amplitude: 10 * level }];
        case "chromatic":
            return [{ displacement: 9 * level }];
        case "dissolve":
            return [{ amount: 0.55 * level, speed: 1.4 }];
        case "prism":
            return [{ strength: level }, { strength: level }];
    }
}

interface Pulse {
    kind: ActiveKind;
    startAt: number;
    duration: number;
    handle: EffectHandle | null;
    restoreFocus: HTMLElement | null;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Drives short GPU effect pulses that ride along with transitions: one effect chain per layer,
 * with a sin(πt) envelope pushed through `EffectHandle.update` each frame, then disposed.
 */
export class EffectPulses {
    private readonly pulses = new Map<string, Pulse>();
    private frame = 0;

    constructor(
        private readonly gpu: CanvasController,
        private readonly isGpu: () => boolean,
    ) {}

    pulse(id: string, kind: EffectKind, delay: number, duration: number): void {
        if (kind === "none" || !this.isGpu() || reducedMotion()) return;
        this.stop(id);
        this.pulses.set(id, {
            kind,
            startAt: performance.now() + delay,
            duration,
            handle: null,
            restoreFocus: null,
        });
        if (!this.frame) this.frame = requestAnimationFrame(this.tick);
    }

    stop(id: string): void {
        const pulse = this.pulses.get(id);
        if (!pulse) return;
        this.pulses.delete(id);
        this.finish(pulse);
    }

    dispose(): void {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        for (const id of [...this.pulses.keys()]) this.stop(id);
    }

    private finish(pulse: Pulse): void {
        try {
            pulse.handle?.dispose();
        } catch {
            // The chain already ended (DOM fallback or replacement).
        }
        const target = pulse.restoreFocus;
        if (target?.isConnected && (document.activeElement === document.body || !document.activeElement)) {
            target.focus({ preventScroll: true });
        }
    }

    private start(id: string, pulse: Pulse): boolean {
        const element = document.getElementById(id);
        if (!element) return false;
        const active = document.activeElement;
        if (active instanceof HTMLElement && element.contains(active)) {
            // A keyboard user keeps a stable focus ring: skip the inert effect on the focused layer.
            if (active.matches(":focus-visible")) return false;
            pulse.restoreFocus = active;
        }
        try {
            const handle = this.gpu.setEffects(id, transitionChain(pulse.kind, 0));
            pulse.handle = handle;
            void handle.finished.then(() => {
                if (this.pulses.get(id)?.handle === handle) this.pulses.delete(id);
            });
            return true;
        } catch (error) {
            console.debug(`Transition effect skipped on ${id}.`, error);
            return false;
        }
    }

    private readonly tick = (now: number): void => {
        this.frame = 0;
        for (const [id, pulse] of [...this.pulses]) {
            if (now < pulse.startAt) continue;
            if (!pulse.handle && !this.start(id, pulse)) {
                this.pulses.delete(id);
                continue;
            }
            const t = (now - pulse.startAt) / pulse.duration;
            if (t >= 1) {
                this.pulses.delete(id);
                this.finish(pulse);
                continue;
            }
            try {
                pulse.handle?.update(transitionParameters(pulse.kind, Math.sin(Math.PI * clamp01(t))));
            } catch {
                this.pulses.delete(id);
                this.finish(pulse);
            }
        }
        if (this.pulses.size > 0) this.frame = requestAnimationFrame(this.tick);
    };
}

/** Owns the decorative backdrop effect and eases its hue, energy and pointer glow toward targets. */
export class NebulaBackdrop {
    private handle: EffectHandle | null = null;
    private frame = 0;
    private hue: number;
    private targetHue: number;
    private energy = 0.35;
    private pointer = { x: 0.62, y: 0.42 };
    private targetPointer = { x: 0.62, y: 0.42 };
    private sent = "";

    constructor(
        private readonly gpu: CanvasController,
        private readonly id: string,
        hue: number,
    ) {
        this.hue = hue;
        this.targetHue = hue;
    }

    get active(): boolean {
        return this.handle?.state().active ?? false;
    }

    /** Installs the effect; call only once the surface is GPU-presented. Throws when core refuses. */
    start(): void {
        if (this.active) return;
        const handle = this.gpu.setEffects(this.id, [
            {
                kind: "custom",
                definition: nebulaBackdrop,
                parameters: this.parameters(),
                bounds: "layer",
                interaction: "decorative",
                media: "identity",
                fallback: "static",
                time: { seconds: 0, playing: true },
            },
        ]);
        this.handle = handle;
        this.sent = "";
        void handle.finished.then(() => {
            if (this.handle === handle) {
                this.handle = null;
                cancelAnimationFrame(this.frame);
                this.frame = 0;
            }
        });
        this.wake();
    }

    setHue(hue: number): void {
        this.targetHue = hue;
        this.wake();
    }

    kick(amount = 1): void {
        this.energy = Math.max(this.energy, amount);
        this.wake();
    }

    point(x: number, y: number): void {
        this.targetPointer = { x: clamp01(x), y: clamp01(y) };
        this.wake();
    }

    dispose(): void {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.handle?.dispose();
        this.handle = null;
    }

    private parameters(): Record<string, number> {
        return { hue: this.hue, energy: this.energy, px: this.pointer.x, py: this.pointer.y };
    }

    private wake(): void {
        if (!this.frame && this.handle) this.frame = requestAnimationFrame(this.tick);
    }

    private readonly tick = (): void => {
        this.frame = 0;
        const handle = this.handle;
        if (!handle) return;
        let hueDelta = this.targetHue - this.hue;
        if (hueDelta > 0.5) hueDelta -= 1;
        if (hueDelta < -0.5) hueDelta += 1;
        this.hue = (this.hue + hueDelta * 0.06 + 1) % 1;
        this.energy = Math.max(0.35, this.energy - 0.012);
        this.pointer = {
            x: this.pointer.x + (this.targetPointer.x - this.pointer.x) * 0.08,
            y: this.pointer.y + (this.targetPointer.y - this.pointer.y) * 0.08,
        };
        const parameters = this.parameters();
        const key = Object.values(parameters)
            .map((value) => value.toFixed(3))
            .join(",");
        if (key !== this.sent) {
            this.sent = key;
            try {
                handle.update([parameters]);
            } catch {
                return;
            }
        }
        const settled =
            Math.abs(hueDelta) < 0.002 &&
            this.energy <= 0.35 &&
            Math.abs(this.targetPointer.x - this.pointer.x) < 0.002 &&
            Math.abs(this.targetPointer.y - this.pointer.y) < 0.002;
        if (!settled) this.frame = requestAnimationFrame(this.tick);
    };
}
