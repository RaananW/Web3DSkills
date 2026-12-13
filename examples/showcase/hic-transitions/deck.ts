import type { Transform } from "@underglass/react";

export type CategoryId = "all" | "motion" | "effects" | "access";
export type LayoutKind = "fan" | "grid" | "cascade";
export type EffectKind = "ripple" | "chromatic" | "dissolve" | "prism" | "none";

export const CARD_IDS = [
    "tilt",
    "stagger",
    "presence",
    "chains",
    "prism",
    "sheen",
    "hits",
    "fallback",
] as const;
export type CardId = (typeof CARD_IDS)[number];

export interface FeatureCard {
    id: CardId;
    category: Exclude<CategoryId, "all">;
    kicker: string;
    title: string;
    blurb: string;
    accent: string;
    glyph: string;
    details: string;
    facts: readonly (readonly [string, string])[];
}

export const CATEGORIES: readonly { id: CategoryId; label: string }[] = [
    { id: "all", label: "All" },
    { id: "motion", label: "Motion" },
    { id: "effects", label: "Effects" },
    { id: "access", label: "Access" },
];

export const LAYOUTS: readonly { id: LayoutKind; label: string }[] = [
    { id: "fan", label: "Fan" },
    { id: "grid", label: "Grid" },
    { id: "cascade", label: "Cascade" },
];

export const EFFECTS: readonly { id: EffectKind; label: string; hint: string }[] = [
    { id: "ripple", label: "Ripple", hint: "Built-in sampling wave" },
    { id: "chromatic", label: "Chromatic Split", hint: "Built-in RGB offset" },
    { id: "dissolve", label: "Dissolve", hint: "Built-in noise alpha" },
    { id: "prism", label: "Liquid Prism", hint: "Custom WGSL warp + tint" },
    { id: "none", label: "None", hint: "Motion only" },
];

export const CARDS: Record<CardId, FeatureCard> = {
    tilt: {
        id: "tilt",
        category: "motion",
        kicker: "Motion · 01",
        title: "Pointer Tilt",
        blurb: "Cards lean toward your pointer in true 3D perspective while every button stays exactly clickable.",
        accent: "#67e8f9",
        glyph: "M4 18 L12 4 L20 18 Z M12 4 L12 18",
        details:
            "Tilt is a typed Transform (tiltX, tiltY, perspective) written with setTransform. The same projective matrix drives the GPU sampling and the browser's native hit geometry, so the button under your cursor is the one that receives the click.",
        facts: [
            ["API", "setTransform(id, { tiltX, tiltY })"],
            ["Range", "±60° per axis"],
            ["Hit-testing", "Native, projective"],
        ],
    },
    stagger: {
        id: "stagger",
        category: "motion",
        kicker: "Motion · 02",
        title: "Staggered Groups",
        blurb: "Fan, Grid and Cascade layouts move as one atomic group, each card a beat behind the last.",
        accent: "#a78bfa",
        glyph: "M3 17 H8 V12 H13 V7 H18 V3",
        details:
            "transitionGroup validates all items before any of them start. It shares one start time and delays item n by n × stagger, so a deck relayout is never left half-applied.",
        facts: [
            ["API", "transitionGroup(items, stagger)"],
            ["Items", "1–8 distinct layers"],
            ["Stagger", "0–1000 ms"],
        ],
    },
    presence: {
        id: "presence",
        category: "motion",
        kicker: "Motion · 03",
        title: "Presence",
        blurb: "Filtered cards and the spotlight animate in and out before React unmounts their content.",
        accent: "#f0abfc",
        glyph: "M5 12 A7 7 0 1 0 19 12 A7 7 0 1 0 5 12 M12 8 V16 M8 12 H16",
        details:
            "<Presence> animates its enclosing enrolled boundary. On enter it mounts the children and plays the enter motion. On exit it plays the exit motion and then unmounts them. The boundary itself stays enrolled, so it can be reused straight away.",
        facts: [
            ["API", "<Presence present enter exit>"],
            ["Boundary", "Stays mounted"],
            ["Hidden", "inert + pointer-events: none"],
        ],
    },
    chains: {
        id: "chains",
        category: "effects",
        kicker: "Effects · 04",
        title: "Effect Chains",
        blurb: "Ripple, chromatic split and dissolve pulse across each card while it travels.",
        accent: "#38bdf8",
        glyph: "M2 12 C5 6 8 18 12 12 C16 6 19 18 22 12",
        details:
            "A transition effect uses interaction: \"inert\", which holds the layer's content inert while its pixels are displaced. That way a displaced pixel never sits over a live control. The envelope is driven by EffectHandle.update without recompiling.",
        facts: [
            ["API", "setEffects(id, chain)"],
            ["Chain", "1–3 operations"],
            ["DOM mode", "Finishes as fallback"],
        ],
    },
    prism: {
        id: "prism",
        category: "effects",
        kicker: "Effects · 05",
        title: "Liquid Prism",
        blurb: "A custom WGSL displacement and spectral tint compiled on your GPU.",
        accent: "#34d399",
        glyph: "M12 3 L21 19 H3 Z M12 3 L14 19 M12 3 L9 19",
        details:
            "Two trusted defineEffect bodies form one chain: a displacement that returns the source position for each output pixel, followed by a color function that adds a moving spectral refraction. Both stay inside the layer bounds.",
        facts: [
            ["API", "defineEffect({ geometry })"],
            ["Body limit", "4096 characters"],
            ["Needs", "WebGPU"],
        ],
    },
    sheen: {
        id: "sheen",
        category: "effects",
        kicker: "Effects · 06",
        title: "Contrast-safe Sheen",
        blurb: "A pointer-following glint relights every card while staying within a 4% brightness budget.",
        accent: "#fbbf24",
        glyph: "M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z",
        details:
            "A custom material is evaluated on a neutral mid-grey and reduced to a single brightness factor per point, clamped by interior.max. Text and its face shift together, so contrast never breaks and controls remain fully interactive.",
        facts: [
            ["API", "setMaterial(id, custom)"],
            ["interior.max", "0.04"],
            ["Recompile", "Never on update"],
        ],
    },
    hits: {
        id: "hits",
        category: "access",
        kicker: "Access · 07",
        title: "Native Hit-Testing",
        blurb: "Focus rings, tab order, screen readers and the modal dialog are the real DOM.",
        accent: "#fb7185",
        glyph: "M5 3 L19 12 L12 13 L9 20 Z",
        details:
            "Every card is a real <section> with real <button> elements. The inspect dialog is a native <dialog> portaled through NativeOverlay into the top layer. It keeps focus trapping, Escape handling and inert backgrounds.",
        facts: [
            ["Dialog", "NativeOverlay + showModal()"],
            ["Focus", "Restored on close"],
            ["Tree", "One live React DOM"],
        ],
    },
    fallback: {
        id: "fallback",
        category: "access",
        kicker: "Access · 08",
        title: "DOM Fallback",
        blurb: "Without WebGPU or HTML-in-Canvas, the same page keeps working as plain HTML.",
        accent: "#cbd5e1",
        glyph: "M4 5 H20 V15 H4 Z M9 19 H15 M12 15 V19",
        details:
            "Underglass starts every page as ordinary DOM and only admits GPU presentation when the browser proves it can. Transitions keep running in DOM mode by writing a CSS matrix. Shader effects fall back to the static original.",
        facts: [
            ["Paths", "Native · polyfill · DOM"],
            ["Admission", "enable({ whenVisible })"],
            ["Effects", "Static in DOM"],
        ],
    },
};

export interface Size {
    width: number;
    height: number;
}

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface DeckGeometry {
    narrow: boolean;
    /** Card layer size: the visible card plus a transparent pad that holds its shadow. */
    layer: Size;
    pad: number;
    card: Size;
    panel: Rect;
    spotlight: Rect;
}

export interface DeckState {
    layout: LayoutKind;
    filter: CategoryId;
    order: readonly CardId[];
    spotlight: CardId | null;
}

const MARGIN = 20;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 100) / 100;

export function computeGeometry(stage: Size, panelHeight: number): DeckGeometry {
    const width = Math.max(320, stage.width);
    const height = Math.max(420, stage.height);
    const narrow = width < 900;
    const pad = 14;

    const cardWidth = narrow
        ? clamp(Math.min(width * 0.34, height * 0.22), 124, 172)
        : clamp(Math.min(width * 0.15, height * 0.3), 164, 224);
    const card = { width: Math.round(cardWidth), height: Math.round(cardWidth * 1.36) };
    const layer = { width: card.width + pad * 2, height: card.height + pad * 2 };

    const panel: Rect = narrow
        ? { x: 12, y: 12, width: width - 24, height: panelHeight }
        : { x: MARGIN, y: MARGIN, width: Math.round(clamp(width * 0.23, 260, 318)), height: height - MARGIN * 2 };

    const spotlightWidth = Math.round(clamp(width * 0.26, 292, 380));
    const spotlight: Rect = narrow
        ? {
              x: 12,
              y: Math.round(height * 0.56),
              width: width - 24,
              height: Math.round(height * 0.44) - 12,
          }
        : {
              x: width - MARGIN - spotlightWidth,
              y: MARGIN,
              width: spotlightWidth,
              height: Math.min(height - MARGIN * 2, 640),
          };

    return { narrow, layer, pad, card, panel, spotlight };
}

export function visibleCards(state: Pick<DeckState, "order" | "filter">): CardId[] {
    return state.order.filter((id) => state.filter === "all" || CARDS[id].category === state.filter);
}

function deckRegion(stage: Size, geometry: DeckGeometry, spotlightOpen: boolean): Rect {
    if (geometry.narrow) {
        const top = geometry.panel.y + geometry.panel.height + 8;
        const bottom = spotlightOpen ? geometry.spotlight.y - 8 : stage.height - 12;
        return { x: 12, y: top, width: stage.width - 24, height: Math.max(160, bottom - top) };
    }
    const left = geometry.panel.x + geometry.panel.width + MARGIN;
    const right = spotlightOpen ? geometry.spotlight.x - MARGIN : stage.width - MARGIN;
    return {
        x: left,
        y: MARGIN,
        width: Math.max(geometry.layer.width, right - left),
        height: stage.height - MARGIN * 2,
    };
}

/** Typed transforms that place every visible card inside the deck region. */
export function computePlacements(
    state: DeckState,
    stage: Size,
    geometry: DeckGeometry,
): Partial<Record<CardId, Transform>> {
    const ids = visibleCards(state);
    const region = deckRegion(stage, geometry, state.spotlight !== null);
    const { width: lw, height: lh } = geometry.layer;
    const n = ids.length;
    const placements: Partial<Record<CardId, Transform>> = {};
    if (n === 0) return placements;

    const centerX = region.x + region.width / 2;
    const centerY = region.y + region.height / 2;
    const fitScale = Math.min(1, (region.height - 16) / (lh * 1.12), (region.width - 16) / (lw * 1.08));
    const at = (cx: number, cy: number, extra: Transform): Transform => ({
        x: round(cx - lw / 2),
        y: round(cy - lh / 2),
        ...extra,
    });

    if (state.layout === "grid") {
        const columns = Math.min(n, geometry.narrow ? Math.min(4, n) : n <= 4 ? n : Math.ceil(n / 2), 4);
        const rows = Math.ceil(n / columns);
        const gap = 16;
        const scale = Math.min(
            1,
            (region.width - 16 - gap * (columns - 1)) / (columns * lw),
            (region.height - 16 - gap * (rows - 1)) / (rows * lh),
        );
        const cellW = lw * scale + gap;
        const cellH = lh * scale + gap;
        ids.forEach((id, index) => {
            const column = index % columns;
            const row = Math.floor(index / columns);
            const inRow = Math.min(columns, n - row * columns);
            const cx = centerX + (column - (inRow - 1) / 2) * cellW;
            const cy = centerY + (row - (rows - 1) / 2) * cellH;
            placements[id] = at(cx, cy, {
                scaleX: round(scale),
                scaleY: round(scale),
                tiltX: 6,
                perspective: 1600,
            });
        });
        return placements;
    }

    if (state.layout === "fan") {
        const scale = round(Math.min(fitScale, 1));
        const span = Math.max(0, region.width - lw * scale * 1.18);
        const step = n > 1 ? Math.min(lw * scale * 0.8, span / (n - 1)) : 0;
        const dip = Math.min(46, region.height * 0.07);
        const maxRotation = Math.min(13, 3.5 * (n - 1));
        ids.forEach((id, index) => {
            const t = n > 1 ? (index / (n - 1)) * 2 - 1 : 0;
            const cx = centerX + (index - (n - 1) / 2) * step;
            const cy = centerY - dip / 2 + t * t * dip;
            placements[id] = at(cx, cy, {
                scaleX: scale,
                scaleY: scale,
                rotation: round(t * maxRotation),
                tiltX: 5,
                tiltY: round(t * -14),
                perspective: 1300,
            });
        });
        return placements;
    }

    const scale = round(Math.min(fitScale, 0.96));
    const w = lw * scale;
    const h = lh * scale;
    const dx = n > 1 ? Math.min(w * 0.46, (region.width - w * 1.2) / (n - 1)) : 0;
    const dy = n > 1 ? Math.min(h * 0.16, (region.height - h * 1.14) / (n - 1)) : 0;
    const startX = centerX - ((n - 1) * dx) / 2;
    const startY = centerY - ((n - 1) * dy) / 2;
    ids.forEach((id, index) => {
        placements[id] = at(startX + index * dx, startY + index * dy, {
            scaleX: scale,
            scaleY: scale,
            rotation: -2,
            tiltX: 7,
            tiltY: -18,
            perspective: 1200,
        });
    });
    return placements;
}

/** Where a filtered-out card rests: its last placement, dropped and faded. */
export function hiddenTransform(base: Transform): Transform {
    const scale = (base.scaleX ?? 1) * 0.82;
    return { ...base, y: round((base.y ?? 0) + 40), scaleX: round(scale), scaleY: round(scale), opacity: 0 };
}

export function shuffled<T>(values: readonly T[]): T[] {
    const next = [...values];
    for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
    }
    if (next.every((value, index) => value === values[index]) && next.length > 1) {
        [next[0], next[1]] = [next[1], next[0]];
    }
    return next;
}

/**
 * The spotlight's resting pose while closed. Its edges stay inside the stage, because the GPU
 * output canvas must never clip a tilted layer.
 */
export function spotlightHidden(narrow: boolean): Transform {
    return narrow
        ? { opacity: 0, scaleX: 0.9, scaleY: 0.9, tiltX: 16, perspective: 1400 }
        : { x: -40, opacity: 0, scaleX: 0.94, scaleY: 0.94, tiltY: 22, perspective: 1400 };
}
