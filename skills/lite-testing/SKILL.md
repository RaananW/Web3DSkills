---
name: lite-testing
description: Test Babylon Lite apps with deterministic null-engine unit tests and real-browser WebGPU screenshot tests - Vitest, Playwright, SwiftShader CI, screenshot pixel comparison, stable rendering inputs and GPU error surfacing. Use when adding automated tests for Lite scene logic, physics, rendering, visual regressions or WebGPU failures.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Testing Babylon Lite applications

Split tests by what they prove:

- Use the null engine for CPU-side scene logic, animation callbacks and primitive Havok physics.
- Use a real Chromium WebGPU device for pipelines, materials, shadows, post-processing and pixels.

Do not make every logic assertion pay the cost and variability of a browser.

## 1. Unit-test scene logic without a GPU

Create a fresh null engine and scene per test, disable the render task, step an exact number of
milliseconds, then dispose the scene. The full null-engine capability and physics limits are in
`lite-headless`; keep testing code focused on inputs and assertions.

```ts
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
    createNullEngine,
    createSceneContext,
    createTransformNode,
    disposeScene,
    onBeforeRender,
    stepScene,
    type EngineContext,
    type SceneContext,
} from "@babylonjs/lite";

describe("movement", () => {
    let engine: EngineContext;
    let scene: SceneContext;

    beforeEach(() => {
        engine = createNullEngine();
        scene = createSceneContext(engine, { defaultRenderTask: false });
    });

    afterEach(() => disposeScene(scene));

    it("moves by elapsed simulation time", () => {
        const node = createTransformNode("actor");
        onBeforeRender(scene, (deltaMs) => {
            node.position.x += deltaMs * 0.001;
        });

        for (let frame = 0; frame < 60; frame++) {
            stepScene(engine, scene, 1000 / 60);
        }

        expect(node.position.x).toBeCloseTo(1, 10);
    });
});
```

[assets/null-engine.test.ts](assets/null-engine.test.ts) includes a second test proving that a
nonzero `scene.fixedDeltaMs` overrides the delta passed to `stepScene`.

Test patterns:

- Fix the initial state, input sequence, step count and delta.
- Assert transforms or physics state after exact steps, not after wall-clock delays.
- For real-time behavior, pass explicit deltas. For lockstep behavior, set `scene.fixedDeltaMs`.
- Initialize a new scene for each test. Dispose Havok worlds before `disposeScene`.
- Do not call `registerScene`, `startEngine`, `captureScreenshot` or `disposeEngine` on a null
  engine.

## 2. Make the browser app declare readiness

Rendering tests need an application-owned readiness boundary. Await asset loading and feature
preparation, register the scene, then start the engine. `startEngine` resolves after the first frame
has rendered.

```ts
import {
    captureScreenshot,
    onEngineDeviceLost,
    onEngineGpuError,
    startEngine,
    type EngineContext,
    type Screenshot,
} from "@babylonjs/lite";

declare global {
    interface Window {
        __liteTest?: {
            capture: () => Promise<{ width: number; height: number; data: number[] }>;
            errors: string[];
        };
    }
}

export async function exposeRenderingTestApi(
    engine: EngineContext,
    canvas: HTMLCanvasElement,
    appReady: Promise<unknown>,
): Promise<() => void> {
    const errors: string[] = [];
    const stopGpuErrors = onEngineGpuError(engine, (error) => errors.push(error.message));
    const stopDeviceLoss = onEngineDeviceLost(engine, (info) =>
        errors.push(`device lost: ${info.reason}: ${info.message}`),
    );

    await appReady;
    await startEngine(engine);

    window.__liteTest = {
        errors,
        capture: async () => {
            const shot: Screenshot = await captureScreenshot(engine);
            return { width: shot.width, height: shot.height, data: Array.from(shot.data) };
        },
    };
    canvas.dataset.testReady = "true";

    return () => {
        stopGpuErrors();
        stopDeviceLoss();
        delete window.__liteTest;
    };
}
```

Construct `appReady` from the promises that affect the captured frame. Await `loadGltf` and other
asset loaders before scene registration. For shadows, await `registerSceneWithShadowSupport`, and
use `whenShadowGeneratorReady` after replacing an asynchronous caster set. Do not use a fixed sleep
as a substitute for application readiness.

Subscribe to GPU diagnostics immediately after `createEngine`, not after the scene has already
built pipelines. See `lite-debugging` for error decoding, `onEngineGpuError` and device-loss
handling.

## 3. Capture pixels

Choose one capture boundary:

- `captureScreenshot(engine)` reads the final Lite canvas backbuffer after a rendered frame. It
  excludes DOM overlays and returns `Screenshot`: `{ width, height, data }`, where `data` is tightly
  packed top-to-bottom RGBA8 in a `Uint8ClampedArray`.
- `page.locator("canvas").screenshot()` captures the canvas through Playwright and produces encoded
  PNG bytes.
- `page.screenshot()` also includes HTML overlays, so use it only when those overlays are part of
  the expected result.

On Linux CI, Playwright screenshots of a WebGPU canvas taken from the `chromium` channel (Chromium's
new headless mode) can come back blank even though the frame rendered: the canvas's own pixels
(`captureScreenshot`, or `toDataURL()` in the page) are correct. Launch Playwright's
`chrome-headless-shell` instead (the default when no `channel` is given; install it with
`playwright install --with-deps chromium-headless-shell`), or capture through `captureScreenshot`.

With TypeScript 5.7 and newer, the DOM `ImageData` constructor requires an
`ArrayBuffer`-backed array while `Screenshot.data` is typed with `ArrayBufferLike`. Copy it:

```ts
import { captureScreenshot, type EngineContext } from "@babylonjs/lite";

export async function screenshotImageData(engine: EngineContext): Promise<ImageData> {
    const shot = await captureScreenshot(engine);
    return new ImageData(
        new Uint8ClampedArray(shot.data),
        shot.width,
        shot.height,
    );
}
```

Do not call `captureScreenshot` before the render loop starts. It queues a readback for a rendered
frame and requires a running `startEngine` loop.

## 4. Compare with tolerance

Exact PNG equality is too strict across GPU drivers. Compare the RGB channels with a documented
mean absolute difference (MAD) threshold:

```ts
export function meanAbsoluteDifference(a: Uint8Array, b: Uint8Array): number {
    if (a.length !== b.length || a.length % 4 !== 0) {
        throw new Error("RGBA images must have equal dimensions");
    }
    let sum = 0;
    for (let i = 0; i < a.length; i += 4) {
        sum += Math.abs(a[i]! - b[i]!);
        sum += Math.abs(a[i + 1]! - b[i + 1]!);
        sum += Math.abs(a[i + 2]! - b[i + 2]!);
    }
    return sum / ((a.length / 4) * 3);
}
```

This matches Babylon Lite's parity-test definition: average the absolute RGB difference per pixel,
then average across pixels. Keep dimensions equal, record the threshold beside the golden, and
review the diff image before changing a threshold.

## 5. Stabilize visual tests

- Launch one browser for the suite or worker, then reuse its context and page. Do not launch a
  browser inside every test.
- Fix the viewport, canvas CSS size and `deviceScaleFactor: 1`.
- Set `maxDevicePixelRatio: 1` when creating the Lite engine.
- Disable CSS animations in Playwright and freeze or remove application animations before capture.
- Seed random content. Do not use `Math.random()` for golden pixels unless it is replaced by a
  deterministic generator.
- Drive simulation with fixed deltas or capture a named frame/state.
- Use a fixed color profile such as Chromium's `--force-color-profile=srgb`.
- Keep software-rendered CI goldens separate from goldens captured on a different GPU path when the
  output is not identical.

[assets/playwright-render.test.ts](assets/playwright-render.test.ts) is a tiny runner built on the
installed `playwright` library rather than `@playwright/test`. It launches Chromium once, fails on
page, console, GPU-validation or device-loss errors, waits for `data-test-ready`, captures the
canvas and checks RGB MAD.

## 6. Run Chromium WebGPU in Linux CI

Babylon Lite's own Playwright CI enables unsafe WebGPU and uses Vulkan SwiftShader on Linux:
`--enable-features=Vulkan`, `--use-vulkan=swiftshader`, `--use-angle=swiftshader`,
`--disable-vulkan-fallback-to-gl-for-testing` and `--ignore-gpu-blocklist`. Its software bundle
measurement path also selects `--use-webgpu-adapter=swiftshader`.

Some pinned Chromium environments additionally need `--disable-vulkan-surface` for headless
operation. Verify the exact set with the Chromium version installed in CI; unknown flags can be
ignored or change between releases.

```yaml
jobs:
  visual:
    runs-on: ubuntu-latest
    env:
      CI: "true"
      APP_URL: http://127.0.0.1:4173
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright install --with-deps chromium-headless-shell
      - run: pnpm build
      - run: |
          pnpm preview --host 127.0.0.1 > preview.log 2>&1 &
          server_pid=$!
          trap 'kill "$server_pid"' EXIT
          for attempt in $(seq 1 60); do
            curl --fail --silent "$APP_URL" >/dev/null && break
            test "$attempt" -lt 60
            sleep 1
          done
          pnpm tsx skills/lite-testing/assets/playwright-render.test.ts
```

The runner's CI launch arguments include:

```text
--enable-unsafe-webgpu
--enable-features=Vulkan
--use-vulkan=swiftshader
--use-webgpu-adapter=swiftshader
--disable-vulkan-surface
```

## Don't

- Don't use the null engine to test rendering, screenshots, materials or GPU picking.
- Don't wait an arbitrary number of milliseconds when the app can expose a readiness promise or
  state flag.
- Don't accept console errors, uncaptured WebGPU errors or device loss as harmless visual noise.
- Don't compare screenshots captured with uncontrolled viewport, DPR, animation time or randomness.
- Don't launch and close Chromium for each case.
- Don't update a golden or tolerance only to make CI green; inspect and explain the visual change.
