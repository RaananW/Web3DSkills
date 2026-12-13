import {
    NativeOverlay,
    NativeScroll,
    Presence,
    Surface,
    useGPUHost,
    useSurfaceRef,
    type MaterialHandle,
    type MotionDescriptor,
    type MotionKeyframe,
    type Transform,
} from "@underglass/react";
import {
    Component,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent,
    type ReactNode,
} from "react";
import {
    CARD_IDS,
    CARDS,
    CATEGORIES,
    EFFECTS,
    LAYOUTS,
    computeGeometry,
    computePlacements,
    hiddenTransform,
    shuffled,
    spotlightHidden,
    visibleCards,
    type CardId,
    type CategoryId,
    type DeckState,
    type EffectKind,
    type LayoutKind,
    type Size,
} from "./deck.js";
import { EFFECT_HUE, EffectPulses, NebulaBackdrop, SHEEN_REST, sheenMaterial } from "./fx.js";
import type { Presentation, PresentationStore } from "./presentation.js";
import { PointerTilt } from "./tilt.js";

const BACKDROP_ID = "hic-backdrop";
const PANEL_ID = "hic-controls";
const SPOTLIGHT_ID = "hic-spotlight";
const layerOf = (id: CardId) => `card-${id}`;
const SHEEN_LAYERS = [...CARD_IDS.map(layerOf), SPOTLIGHT_ID];

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const LAYOUT_MS = 820;
const LAYOUT_STAGGER = 55;
const SHUFFLE_MS = 980;
const SHUFFLE_STAGGER = 70;
const ENTER_MS = 720;
const ENTER_STAGGER = 60;
const EXIT_MS = 460;
const SPOTLIGHT_MS = 640;

type Placements = Partial<Record<CardId, Transform>>;

const round = (value: number) => Math.round(value * 100) / 100;
const scaled = (t: Transform, factor: number): Transform => ({
    ...t,
    scaleX: round((t.scaleX ?? 1) * factor),
    scaleY: round((t.scaleY ?? 1) * factor),
});
const clampTilt = (value: number) => Math.max(-60, Math.min(60, value));

/** Channel-by-channel midpoint, so a lifted keyframe sits halfway along the path. */
function midpoint(a: Transform, b: Transform): Transform {
    const mix = (x = 0, y = 0) => round((x + y) / 2);
    return {
        x: mix(a.x, b.x),
        y: mix(a.y, b.y),
        rotation: mix(a.rotation, b.rotation),
        scaleX: mix(a.scaleX ?? 1, b.scaleX ?? 1),
        scaleY: mix(a.scaleY ?? 1, b.scaleY ?? 1),
        tiltX: mix(a.tiltX, b.tiltX),
        tiltY: mix(a.tiltY, b.tiltY),
        perspective: mix(a.perspective ?? 1600, b.perspective ?? 1600),
    };
}

const same = (a?: Transform, b?: Transform) => JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});

function motion(keyframes: MotionKeyframe[], duration: number, delay = 0): MotionDescriptor {
    return { keyframes, timing: { duration, delay, easing: EASE_OUT } };
}

function modeLabel(presentation: Presentation): string {
    if (presentation.mode === "gpu") {
        return presentation.htmlInCanvas === "native" ? "GPU · native HTML-in-Canvas" : "GPU · polyfill";
    }
    if (presentation.mode === "admitting") return "Checking GPU…";
    return "DOM fallback";
}

/**
 * <Presence> starts its transition in a layout effect. If core refuses it, for example during GPU
 * admission, this boundary renders the plain content instead of unmounting the card. The next
 * `present` change retries.
 */
class SafePresence extends Component<
    { id: string; present: boolean; enter: MotionDescriptor; exit: MotionDescriptor; children: ReactNode },
    { failed: boolean }
> {
    state = { failed: false };

    static getDerivedStateFromError(): { failed: boolean } {
        return { failed: true };
    }

    componentDidCatch(error: unknown): void {
        console.debug(`Presence transition skipped on ${this.props.id}.`, error);
    }

    componentDidUpdate(previous: { present: boolean }): void {
        if (this.state.failed && previous.present !== this.props.present) this.setState({ failed: false });
    }

    render(): ReactNode {
        const { id, present, enter, exit, children } = this.props;
        if (this.state.failed) return present ? children : null;
        return (
            <Presence id={id} present={present} enter={enter} exit={exit}>
                {children}
            </Presence>
        );
    }
}

function Glyph({ path }: { path: string }) {
    return (
        <svg className="card-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d={path} />
        </svg>
    );
}

export interface AppProps {
    store: PresentationStore;
    stage: HTMLElement;
    onRetryGpu: () => void;
}

export function App({ store, stage, onRetryGpu }: AppProps) {
    const gpu = useGPUHost();
    const presentation = useSyncExternalStore(store.subscribe, store.get);
    const isGpu = presentation.mode === "gpu";

    const backdropRef = useSurfaceRef<HTMLDivElement>({ id: BACKDROP_ID, decorative: true });
    const panelSurfaceRef = useSurfaceRef<HTMLElement>({ id: PANEL_ID });
    const panelElement = useRef<HTMLElement | null>(null);
    const panelRef = useCallback(
        (element: HTMLElement | null) => {
            panelSurfaceRef(element);
            panelElement.current = element;
        },
        [panelSurfaceRef],
    );

    const [stageSize, setStageSize] = useState<Size>(() => ({
        width: stage.clientWidth,
        height: stage.clientHeight,
    }));
    const [panelHeight, setPanelHeight] = useState(232);
    const [deck, setDeck] = useState<DeckState>({
        layout: "fan",
        filter: "all",
        order: [...CARD_IDS],
        spotlight: null,
    });
    const [hiddenAt, setHiddenAt] = useState<{ key: string; at: Placements }>({ key: "", at: {} });
    const [effect, setEffect] = useState<EffectKind>("prism");
    const [pulseCounts, setPulseCounts] = useState<Record<CardId, number>>(
        () => Object.fromEntries(CARD_IDS.map((id) => [id, 0])) as Record<CardId, number>,
    );
    const [announcement, setAnnouncement] = useState("");
    const [dialogCard, setDialogCard] = useState<CardId | null>(null);
    const lastSpotlight = useRef<CardId>("tilt");
    const dialogRef = useRef<HTMLDialogElement>(null);
    const dialogOpener = useRef<HTMLElement | null>(null);

    const geometry = useMemo(() => computeGeometry(stageSize, panelHeight), [stageSize, panelHeight]);
    const sizeKey = `${stageSize.width}x${stageSize.height}x${panelHeight}`;
    const placements = useMemo(() => computePlacements(deck, stageSize, geometry), [deck, stageSize, geometry]);
    const allPlacements = useMemo(
        () => computePlacements({ ...deck, filter: "all" }, stageSize, geometry),
        [deck, stageSize, geometry],
    );
    const visible = useMemo(() => new Set(visibleCards(deck)), [deck]);

    // Hidden cards rest where they were hidden; after a resize they rest at their unfiltered slot so
    // they never sit outside the shrunken stage.
    const restOf = (id: CardId): Transform =>
        (hiddenAt.key === sizeKey ? hiddenAt.at[id] : undefined) ?? allPlacements[id] ?? {};

    const latest = useRef({ deck, stageSize, geometry, placements, effect, sizeKey });
    latest.current = { deck, stageSize, geometry, placements, effect, sizeKey };

    const [engine] = useState(() => {
        const materials = new Map<string, MaterialHandle>();
        const isGpuNow = () => store.get().mode === "gpu";
        const updateSheen = (layerId: string, x: number, y: number, strength: number) => {
            const handle = materials.get(layerId);
            if (!handle?.state().active) return;
            try {
                handle.update(strength > 0 ? { strength, px: x, py: y } : { ...SHEEN_REST });
            } catch {
                materials.delete(layerId);
            }
        };
        return {
            materials,
            pulses: new EffectPulses(gpu, isGpuNow),
            backdrop: new NebulaBackdrop(gpu, BACKDROP_ID, EFFECT_HUE.prism),
            tilt: new PointerTilt(
                gpu,
                (layerId) => {
                    const id = layerId.replace(/^card-/, "") as CardId;
                    return latest.current.placements[id];
                },
                updateSheen,
            ),
            updateSheen,
        };
    });

    // Presentation-driven GPU setup. Nothing here calls the controller during the initial mount:
    // materials and the backdrop effect are installed only after a status change reports "gpu".
    useEffect(() => {
        const { materials, backdrop, pulses, tilt } = engine;
        let frame = 0;
        let attempts = 0;

        const configure = () => {
            frame = 0;
            if (store.get().mode !== "gpu") return;
            try {
                for (const layerId of SHEEN_LAYERS) {
                    if (materials.get(layerId)?.state().active) continue;
                    materials.set(layerId, gpu.setMaterial(layerId, sheenMaterial()));
                }
                backdrop.setHue(EFFECT_HUE[latest.current.effect]);
                backdrop.start();
            } catch (error) {
                if (++attempts < 30) frame = requestAnimationFrame(configure);
                else console.warn("GPU materials could not be configured; the cards stay readable.", error);
            }
        };

        const unsubscribe = store.subscribe(() => {
            if (store.get().mode !== "gpu") return;
            attempts = 0;
            if (!frame) frame = requestAnimationFrame(configure);
        });

        return () => {
            unsubscribe();
            cancelAnimationFrame(frame);
            tilt.dispose();
            pulses.dispose();
            backdrop.dispose();
            for (const handle of materials.values()) handle.dispose();
            materials.clear();
        };
    }, [engine, gpu, store]);

    useEffect(() => {
        const observer = new ResizeObserver(() => {
            setStageSize({ width: stage.clientWidth, height: stage.clientHeight });
        });
        observer.observe(stage);
        const onPointerMove = (event: PointerEvent) => {
            const rect = stage.getBoundingClientRect();
            engine.backdrop.point((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
        };
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        return () => {
            observer.disconnect();
            window.removeEventListener("pointermove", onPointerMove);
        };
    }, [engine, stage]);

    useEffect(() => {
        const panel = panelElement.current;
        if (!panel) return;
        const observer = new ResizeObserver(() => setPanelHeight(Math.ceil(panel.offsetHeight)));
        observer.observe(panel);
        return () => observer.disconnect();
    }, []);

    /** Moves cards that stay visible from `from` to `to` as one staggered, atomic group. */
    function moveGroup(
        ids: readonly CardId[],
        from: Placements,
        to: Placements,
        kind: "layout" | "shuffle",
    ): void {
        const items = ids.filter((id) => from[id] && to[id] && (kind === "shuffle" || !same(from[id], to[id])));
        if (items.length === 0) return;
        const duration = kind === "shuffle" ? SHUFFLE_MS : LAYOUT_MS;
        const stagger = kind === "shuffle" ? SHUFFLE_STAGGER : LAYOUT_STAGGER;
        const group = items.map((id, index) => {
            const a = from[id]!;
            const b = to[id]!;
            const direction = index % 2 === 0 ? 1 : -1;
            const lifted: Transform =
                kind === "shuffle"
                    ? {
                          ...scaled(a, 1.08),
                          y: round((a.y ?? 0) - 70),
                          rotation: round((a.rotation ?? 0) + direction * 7),
                          tiltX: clampTilt((a.tiltX ?? 0) - 22),
                      }
                    : (() => {
                          const mid = midpoint(a, b);
                          return { ...scaled(mid, 1.05), y: round((mid.y ?? 0) - 36), tiltX: clampTilt((mid.tiltX ?? 0) - 10) };
                      })();
            engine.tilt.suspend(layerOf(id));
            return {
                id: layerOf(id),
                motion: motion(
                    [
                        { offset: 0, ...a },
                        { offset: kind === "shuffle" ? 0.38 : 0.5, ...lifted },
                        { offset: 1, ...b },
                    ],
                    duration,
                ),
            };
        });
        try {
            gpu.transitionGroup(group, stagger);
        } catch (error) {
            // During admission or recovery the cards simply snap to their new placements.
            console.debug("Group transition skipped.", error);
            return;
        }
        items.forEach((id, index) => engine.pulses.pulse(layerOf(id), effect, index * stagger, duration));
        engine.backdrop.kick();
    }

    function applyDeck(next: DeckState, kind: "layout" | "shuffle", message: string): void {
        const current = latest.current;
        const from = current.placements;
        const to = computePlacements(next, current.stageSize, current.geometry);
        const before = new Set(visibleCards(current.deck));
        const after = visibleCards(next);
        moveGroup(
            after.filter((id) => before.has(id)),
            from,
            to,
            kind,
        );

        const leaving = [...before].filter((id) => !after.includes(id));
        const entering = after.filter((id) => !before.has(id));
        if (leaving.length > 0) {
            setHiddenAt((previous) => {
                const at = previous.key === current.sizeKey ? { ...previous.at } : {};
                for (const id of leaving) at[id] = from[id];
                return { key: current.sizeKey, at };
            });
        }
        leaving.forEach((id) => engine.pulses.pulse(layerOf(id), effect, 0, EXIT_MS));
        entering.forEach((id, index) =>
            engine.pulses.pulse(layerOf(id), effect, index * ENTER_STAGGER, ENTER_MS),
        );
        if (leaving.length + entering.length > 0) engine.backdrop.kick(0.8);

        const opening = current.deck.spotlight === null && next.spotlight !== null;
        if (opening) engine.pulses.pulse(SPOTLIGHT_ID, effect, 0, SPOTLIGHT_MS);
        if (next.spotlight) lastSpotlight.current = next.spotlight;
        setDeck(next);
        setAnnouncement(message);
    }

    function chooseLayout(layout: LayoutKind): void {
        if (layout === deck.layout) return;
        const label = LAYOUTS.find((entry) => entry.id === layout)?.label ?? layout;
        applyDeck({ ...deck, layout }, "layout", `${label} layout`);
    }

    function chooseFilter(filter: CategoryId): void {
        if (filter === deck.filter) return;
        const next: DeckState = { ...deck, filter };
        if (next.spotlight && !visibleCards(next).includes(next.spotlight)) next.spotlight = null;
        const count = visibleCards(next).length;
        const label = CATEGORIES.find((entry) => entry.id === filter)?.label ?? filter;
        applyDeck(next, "layout", `Showing ${count} ${label === "All" ? "" : `${label} `}cards`);
    }

    function shuffleWave(): void {
        applyDeck({ ...deck, order: shuffled(deck.order) }, "shuffle", "Deck shuffled");
    }

    function toggleSpotlight(id: CardId): void {
        if (deck.spotlight === id) {
            applyDeck({ ...deck, spotlight: null }, "layout", `${CARDS[id].title} spotlight closed`);
            return;
        }
        if (deck.spotlight !== null) {
            lastSpotlight.current = id;
            setDeck({ ...deck, spotlight: id });
            engine.pulses.pulse(SPOTLIGHT_ID, effect === "none" ? "ripple" : effect, 0, SPOTLIGHT_MS);
            engine.backdrop.kick(0.7);
            setAnnouncement(`Spotlight: ${CARDS[id].title}`);
            return;
        }
        applyDeck({ ...deck, spotlight: id }, "layout", `Spotlight: ${CARDS[id].title}`);
    }

    function closeSpotlight(): void {
        const id = deck.spotlight;
        if (!id) return;
        // Move focus out before the spotlight turns inert, back to the button that opened it.
        document.getElementById(`spot-${id}`)?.focus({ preventScroll: true });
        applyDeck({ ...deck, spotlight: null }, "layout", `${CARDS[id].title} spotlight closed`);
    }

    function pulseCard(id: CardId): void {
        setPulseCounts((counts) => ({ ...counts, [id]: counts[id] + 1 }));
        const base = placements[id];
        if (!base) return;
        engine.tilt.suspend(layerOf(id));
        try {
            gpu.transition(
                layerOf(id),
                motion(
                    [
                        { offset: 0, ...base },
                        { offset: 0.4, ...scaled(base, 1.07), y: round((base.y ?? 0) - 16) },
                        { offset: 1, ...base },
                    ],
                    560,
                ),
            );
        } catch (error) {
            console.debug("Pulse transition skipped.", error);
        }
        engine.pulses.pulse(layerOf(id), effect === "none" ? "ripple" : effect, 0, 640);
        engine.backdrop.kick();
    }

    function chooseEffect(next: EffectKind): void {
        setEffect(next);
        engine.backdrop.setHue(EFFECT_HUE[next]);
        engine.backdrop.kick(0.9);
        // Preview the new effect across the visible deck.
        visibleCards(deck).forEach((id, index) => engine.pulses.pulse(layerOf(id), next, index * 45, 700));
        setAnnouncement(`${EFFECTS.find((entry) => entry.id === next)?.label ?? next} effect selected`);
    }

    function openDialog(id: CardId, opener: HTMLElement): void {
        dialogOpener.current = opener;
        setDialogCard(id);
        const dialog = dialogRef.current;
        if (dialog && !dialog.open) dialog.showModal();
    }

    function onCardPointer(id: CardId, event: ReactPointerEvent<HTMLElement>): void {
        if (event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        engine.tilt.aim(layerOf(id), Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
    }

    const spotlightOpen = deck.spotlight !== null;
    const spotlightCard = CARDS[deck.spotlight ?? lastSpotlight.current];
    const spotlightRest = spotlightHidden(geometry.narrow);
    const dialogContent = CARDS[dialogCard ?? lastSpotlight.current];
    const canRetry =
        presentation.mode === "dom" && presentation.htmlInCanvas !== "unavailable" && "gpu" in navigator;

    const panelStyle: CSSProperties = geometry.narrow
        ? { left: geometry.panel.x, top: geometry.panel.y, width: geometry.panel.width }
        : {
              left: geometry.panel.x,
              top: geometry.panel.y,
              width: geometry.panel.width,
              height: geometry.panel.height,
          };
    const cardFont = Math.max(10.5, Math.min(13.5, (geometry.card.width / 200) * 12.5));
    const compactCards = geometry.card.width < 150;

    let enterIndex = 0;

    return (
        <>
            <div ref={backdropRef} className="hic-backdrop" aria-hidden="true" inert />

            {/* Paint, hit and tab order follow DOM order, so siblings are reordered instead of using z-index. */}
            {deck.order.map((id) => {
                const card = CARDS[id];
                const shown = visible.has(id);
                const place = placements[id];
                const rest = shown && place ? place : restOf(id);
                const enterBase = place ?? rest;
                const enter = motion(
                    [
                        { offset: 0, ...hiddenTransform(enterBase) },
                        { offset: 0.65, ...scaled(enterBase, 1.03), y: round((enterBase.y ?? 0) - 14) },
                        { offset: 1, ...enterBase },
                    ],
                    ENTER_MS,
                    shown ? enterIndex++ * ENTER_STAGGER : 0,
                );
                const exit = motion(
                    [
                        { offset: 0, ...rest },
                        { offset: 1, ...hiddenTransform(rest) },
                    ],
                    EXIT_MS,
                );
                const style = { "--accent": card.accent, fontSize: `${cardFont}px` } as CSSProperties;
                return (
                    <Surface
                        key={id}
                        id={layerOf(id)}
                        layout={{
                            width: geometry.layer.width,
                            height: geometry.layer.height,
                            padding: geometry.pad,
                            direction: "column",
                        }}
                        transform={shown ? rest : hiddenTransform(rest)}
                        origin="center"
                        inert={!shown}
                        className={`deck-layer${shown ? "" : " is-hidden"}${compactCards ? " is-compact" : ""}`}
                        aria-labelledby={`title-${id}`}
                        onPointerMove={(event) => onCardPointer(id, event)}
                        onPointerLeave={() => engine.tilt.release(layerOf(id))}
                    >
                        <SafePresence id={layerOf(id)} present={shown} enter={enter} exit={exit}>
                            <article className="deck-card" style={style}>
                                <div className="deck-card-top">
                                    <Glyph path={card.glyph} />
                                    <span className="deck-kicker">{card.kicker}</span>
                                </div>
                                <h2 id={`title-${id}`}>{card.title}</h2>
                                <p className="deck-blurb">{card.blurb}</p>
                                <div className="deck-actions">
                                    <button
                                        id={`spot-${id}`}
                                        type="button"
                                        className="hic-button"
                                        aria-expanded={deck.spotlight === id}
                                        aria-controls={SPOTLIGHT_ID}
                                        onClick={() => toggleSpotlight(id)}
                                    >
                                        {deck.spotlight === id ? "Hide" : "Spotlight"}
                                    </button>
                                    <button
                                        type="button"
                                        className="hic-button ghost"
                                        aria-label={`Pulse ${card.title}, pulsed ${pulseCounts[id]} times`}
                                        onClick={() => pulseCard(id)}
                                    >
                                        Pulse <span className="pulse-count">{pulseCounts[id]}</span>
                                    </button>
                                </div>
                            </article>
                        </SafePresence>
                    </Surface>
                );
            })}

            <aside ref={panelRef} className={`hic-panel${geometry.narrow ? " is-narrow" : ""}`} style={panelStyle} aria-labelledby="hic-panel-title">
                <div className="panel-head">
                    <p className="panel-kicker">HTML-in-Canvas · Underglass</p>
                    <h1 id="hic-panel-title">Transition Studio</h1>
                    <span
                        className={`mode-chip${isGpu ? " is-gpu" : ""}`}
                        title={`${presentation.htmlInCanvas}: ${presentation.reason}`}
                    >
                        {modeLabel(presentation)}
                    </span>
                </div>
                <NativeScroll className="panel-body">
                    <p className="panel-intro">
                        Every card is live React HTML. Hover to tilt it, click its buttons, and watch
                        GPU shaders ride along with each transition.
                    </p>
                    <div className="control-group" role="group" aria-labelledby="filter-label">
                        <span id="filter-label" className="control-label">
                            Category
                        </span>
                        <div className="segmented">
                            {CATEGORIES.map((category) => (
                                <button
                                    key={category.id}
                                    type="button"
                                    className="segment"
                                    aria-pressed={deck.filter === category.id}
                                    onClick={() => chooseFilter(category.id)}
                                >
                                    {category.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="control-group" role="group" aria-labelledby="layout-label">
                        <span id="layout-label" className="control-label">
                            Deck layout
                        </span>
                        <div className="segmented">
                            {LAYOUTS.map((layout) => (
                                <button
                                    key={layout.id}
                                    type="button"
                                    className="segment"
                                    aria-pressed={deck.layout === layout.id}
                                    onClick={() => chooseLayout(layout.id)}
                                >
                                    {layout.label}
                                </button>
                            ))}
                        </div>
                        <button type="button" className="hic-button primary wide" onClick={shuffleWave}>
                            Shuffle Wave
                        </button>
                    </div>
                    <fieldset className="control-group effect-set">
                        <legend className="control-label">Transition effect</legend>
                        {EFFECTS.map((entry) => (
                            <label key={entry.id} className="effect-option">
                                <input
                                    type="radio"
                                    name="hic-effect"
                                    value={entry.id}
                                    checked={effect === entry.id}
                                    onChange={() => chooseEffect(entry.id)}
                                />
                                <span className="effect-name">{entry.label}</span>
                                <span className="effect-hint">{entry.hint}</span>
                            </label>
                        ))}
                    </fieldset>
                    <p className="panel-note">
                        {isGpu
                            ? "Shader effects run on your GPU. While an effect plays, the card's content is held inert, so displaced pixels never cover a live control."
                            : "DOM fallback: motion still runs as CSS matrices and shader effects show the static original."}
                    </p>
                    {canRetry ? (
                        <button type="button" className="hic-button ghost wide" onClick={onRetryGpu}>
                            Retry GPU presentation
                        </button>
                    ) : null}
                    <p className="sr-only" aria-live="polite">
                        {announcement}
                    </p>
                </NativeScroll>
            </aside>

            <Surface
                id={SPOTLIGHT_ID}
                layout={{
                    x: geometry.spotlight.x,
                    y: geometry.spotlight.y,
                    width: geometry.spotlight.width,
                    height: geometry.spotlight.height,
                    direction: "column",
                }}
                transform={spotlightOpen ? {} : spotlightRest}
                origin="center"
                inert={!spotlightOpen}
                className={`spotlight-layer${spotlightOpen ? "" : " is-hidden"}`}
                aria-labelledby="spotlight-title"
                onKeyDown={(event) => {
                    if (event.key === "Escape") closeSpotlight();
                }}
            >
                <SafePresence
                    id={SPOTLIGHT_ID}
                    present={spotlightOpen}
                    enter={motion(
                        [
                            { offset: 0, ...spotlightRest },
                            { offset: 0.6, scaleX: 1.015, scaleY: 1.015, tiltY: geometry.narrow ? 0 : -3, perspective: 1400 },
                            { offset: 1 },
                        ],
                        SPOTLIGHT_MS,
                    )}
                    exit={motion(
                        [
                            { offset: 0 },
                            { offset: 1, ...spotlightRest },
                        ],
                        EXIT_MS,
                    )}
                >
                    <article
                        className="spotlight-card"
                        style={{ "--accent": spotlightCard.accent } as CSSProperties}
                    >
                        <div className="deck-card-top">
                            <Glyph path={spotlightCard.glyph} />
                            <span className="deck-kicker">Spotlight · {spotlightCard.kicker}</span>
                        </div>
                        <h2 id="spotlight-title">{spotlightCard.title}</h2>
                        <NativeScroll className="spotlight-body">
                            <p>{spotlightCard.details}</p>
                            <dl className="fact-list">
                                {spotlightCard.facts.map(([term, value]) => (
                                    <div key={term}>
                                        <dt>{term}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </NativeScroll>
                        <div className="deck-actions">
                            <button
                                type="button"
                                className="hic-button primary"
                                onClick={(event) => openDialog(spotlightCard.id, event.currentTarget)}
                            >
                                Inspect details
                            </button>
                            <button type="button" className="hic-button ghost" onClick={closeSpotlight}>
                                Close
                            </button>
                        </div>
                    </article>
                </SafePresence>
            </Surface>

            <NativeOverlay>
                <dialog
                    ref={dialogRef}
                    className="hic-dialog"
                    aria-labelledby="hic-dialog-title"
                    aria-describedby="hic-dialog-description"
                    onClose={() => {
                        dialogOpener.current?.focus({ preventScroll: true });
                        setDialogCard(null);
                    }}
                    style={{ "--accent": dialogContent.accent } as CSSProperties}
                >
                    <div className="dialog-body">
                        <p className="deck-kicker">Native top layer · {dialogContent.kicker}</p>
                        <h2 id="hic-dialog-title">{dialogContent.title}</h2>
                        <p id="hic-dialog-description">{dialogContent.details}</p>
                        <dl className="fact-list">
                            {dialogContent.facts.map(([term, value]) => (
                                <div key={term}>
                                    <dt>{term}</dt>
                                    <dd>{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="dialog-note">
                            This dialog is portaled through <code>NativeOverlay</code> outside the captured
                            canvas tree. That keeps native focus trapping, Escape handling and top-layer
                            semantics while the cards stay GPU-presented.
                        </p>
                        <p className="dialog-status">
                            Presentation: <strong>{modeLabel(presentation)}</strong>
                        </p>
                        <form method="dialog" className="dialog-actions">
                            <button type="submit" className="hic-button primary" autoFocus>
                                Back to the deck
                            </button>
                        </form>
                    </div>
                </dialog>
            </NativeOverlay>
        </>
    );
}

