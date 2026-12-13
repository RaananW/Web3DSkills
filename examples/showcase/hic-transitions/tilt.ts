import type { CanvasController, Transform } from "@underglass/react";

interface TiltEntry {
    current: { x: number; y: number };
    target: { x: number; y: number };
}

const TILT_MAX = 60;
const clampTilt = (value: number) => Math.max(-TILT_MAX, Math.min(TILT_MAX, value));

/**
 * Eases each hovered card toward a pointer-driven tilt on top of its resting placement with
 * `setTransform`. Core moves the native hit geometry with the same projective matrix, so the
 * buttons under the pointer stay exactly clickable. Layers owned by a transition refuse
 * `setTransform`; those entries are dropped until the pointer moves again.
 */
export class PointerTilt {
    private readonly entries = new Map<string, TiltEntry>();
    private frame = 0;

    constructor(
        private readonly gpu: CanvasController,
        private readonly base: (layerId: string) => Transform | undefined,
        private readonly onPointer: (layerId: string, x: number, y: number, strength: number) => void,
    ) {}

    /** `x` and `y` are -1..1 across the layer. */
    aim(layerId: string, x: number, y: number): void {
        const entry = this.entries.get(layerId) ?? { current: { x: 0, y: 0 }, target: { x: 0, y: 0 } };
        entry.target = { x, y };
        this.entries.set(layerId, entry);
        this.wake();
    }

    release(layerId: string): void {
        const entry = this.entries.get(layerId);
        if (!entry) return;
        entry.target = { x: 0, y: 0 };
        this.wake();
    }

    /** Forgets a layer's tilt without writing, before a transition takes ownership of it. */
    suspend(layerId: string): void {
        this.entries.delete(layerId);
    }

    dispose(): void {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.entries.clear();
    }

    private wake(): void {
        if (!this.frame) this.frame = requestAnimationFrame(this.tick);
    }

    private readonly tick = (): void => {
        this.frame = 0;
        for (const [layerId, entry] of [...this.entries]) {
            const base = this.base(layerId);
            if (!base) {
                this.entries.delete(layerId);
                continue;
            }
            entry.current = {
                x: entry.current.x + (entry.target.x - entry.current.x) * 0.2,
                y: entry.current.y + (entry.target.y - entry.current.y) * 0.2,
            };
            const resting =
                entry.target.x === 0 &&
                entry.target.y === 0 &&
                Math.abs(entry.current.x) < 0.004 &&
                Math.abs(entry.current.y) < 0.004;
            const lift = resting ? 0 : Math.min(1, Math.hypot(entry.current.x, entry.current.y));
            const scale = 1 + lift * 0.025;
            const transform: Transform = resting
                ? base
                : {
                      ...base,
                      scaleX: (base.scaleX ?? 1) * scale,
                      scaleY: (base.scaleY ?? 1) * scale,
                      tiltX: clampTilt((base.tiltX ?? 0) - entry.current.y * 9),
                      tiltY: clampTilt((base.tiltY ?? 0) + entry.current.x * 12),
                      perspective: base.perspective ?? 1300,
                  };
            try {
                this.gpu.setTransform(layerId, transform);
            } catch {
                this.entries.delete(layerId);
                continue;
            }
            this.onPointer(layerId, (entry.current.x + 1) / 2, (entry.current.y + 1) / 2, resting ? 0 : 0.55 + lift * 0.45);
            if (resting) this.entries.delete(layerId);
        }
        if (this.entries.size > 0) this.wake();
    };
}
