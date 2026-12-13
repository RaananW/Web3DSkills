export type PresentationMode = "dom" | "admitting" | "gpu" | "disposed";
export type HtmlInCanvasPath = "native" | "polyfill" | "unavailable";

export interface Presentation {
    mode: PresentationMode;
    reason: string;
    htmlInCanvas: HtmlInCanvasPath;
}

export interface PresentationStore {
    get(): Presentation;
    set(next: Presentation): void;
    subscribe(listener: () => void): () => void;
}

export function createPresentationStore(initial: Presentation): PresentationStore {
    let current = initial;
    const listeners = new Set<() => void>();
    return {
        get: () => current,
        set(next) {
            if (
                next.mode === current.mode &&
                next.reason === current.reason &&
                next.htmlInCanvas === current.htmlInCanvas
            ) {
                return;
            }
            current = next;
            for (const listener of listeners) listener();
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
    };
}
