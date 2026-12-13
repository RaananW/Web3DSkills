import { createCanvasHosts, mountCanvasApp, type CanvasStatus } from "@underglass/react";
import { install, uninstall, type PolyfillStatus } from "@underglass/html-in-canvas-polyfill";
import { mountExampleMeta } from "../shared/meta.js";
import { App } from "./App.js";
import { createPresentationStore, type HtmlInCanvasPath } from "./presentation.js";

mountExampleMeta("hic-transitions");

function requireElement<T extends Element>(selector: string): T {
    const element = document.querySelector<T>(selector);
    if (!element) throw new Error(`Missing showcase element: ${selector}`);
    return element;
}

const stage = requireElement<HTMLElement>("#hic-stage");
const modeBadge = requireElement<HTMLElement>("#mode-badge");

let polyfillStatus: PolyfillStatus;
try {
    // A no-op where the browser implements HTML-in-Canvas natively; it reports the real status.
    polyfillStatus = install();
} catch (error) {
    console.warn("HTML-in-Canvas polyfill installation failed; keeping the ordinary DOM.", error);
    polyfillStatus = {
        native: false,
        polyfilled: false,
        version: "unavailable",
        limitations: ["The polyfill could not be installed in this browser."],
    };
}

let htmlInCanvas: HtmlInCanvasPath = polyfillStatus.native
    ? "native"
    : polyfillStatus.polyfilled
      ? "polyfill"
      : "unavailable";

const store = createPresentationStore({
    mode: "dom",
    reason: "The studio starts as ordinary HTML before GPU admission.",
    htmlInCanvas,
});

function publish(status: Pick<CanvasStatus, "mode" | "reason"> & { htmlInCanvas?: "native" | "polyfill" | null }): void {
    if (status.htmlInCanvas) htmlInCanvas = status.htmlInCanvas;
    store.set({ mode: status.mode, reason: status.reason, htmlInCanvas });

    stage.dataset.mode = status.mode;
    const gpu = status.mode === "gpu";
    modeBadge.classList.toggle("ok", gpu);
    modeBadge.classList.toggle("warn", !gpu);
    const [label, short] = gpu
        ? htmlInCanvas === "native"
            ? ["GPU · native HTML-in-Canvas", "GPU · native"]
            : ["GPU · polyfill", "GPU · polyfill"]
        : status.mode === "admitting"
          ? ["GPU check…", "GPU check…"]
          : ["DOM fallback", "DOM"];
    modeBadge.replaceChildren(
        Object.assign(document.createElement("span"), { className: "badge-long", textContent: label }),
        Object.assign(document.createElement("span"), { className: "badge-short", textContent: short }),
    );
    const path =
        htmlInCanvas === "native"
            ? "Native HTML-in-Canvas"
            : htmlInCanvas === "polyfill"
              ? `HTML-in-Canvas polyfill ${polyfillStatus.version}`
              : "No HTML-in-Canvas support";
    modeBadge.title = `${path}: ${status.reason}`;
}

const hosts = createCanvasHosts(stage);
let controller: ReturnType<typeof mountCanvasApp> | null = null;

function retryGpu(): void {
    void controller?.enable({ whenVisible: true }).then(publish);
}

controller = mountCanvasApp(
    {
        ...hosts,
        // 1 backdrop + 8 cards + controls + spotlight. The pixel budget is in CSS pixels and leaves
        // room for a full-viewport Retina backdrop (core also caps output at 4× this, in device pixels).
        budgets: { layers: 16, pixels: 10_000_000 },
        onStatusChange: publish,
    },
    <App store={store} stage={stage} onRetryGpu={retryGpu} />,
);

let disposed = false;
async function teardown(): Promise<void> {
    if (disposed || !controller) return;
    disposed = true;
    await controller.dispose();
    hosts.remove();
    if (polyfillStatus.polyfilled) uninstall();
}

window.addEventListener("pagehide", () => void teardown(), { once: true });

void controller.enable({ whenVisible: true }).then(publish);
