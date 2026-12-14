export interface ExampleMeta {
    id:
        | "studio"
        | "compute"
        | "html-in-canvas"
        | "underglass"
        | "hic-transitions"
        | "csg-sculptor"
        | "physics-forge"
        | "indirect-swarm"
        | "hero-header"
        | "archipelago"
        | "neo-kyoto"
        | "canyon-outpost";
    title: string;
    model: string;
    modelId: string;
    engine: string;
    skills: readonly string[];
    mcpTools: readonly string[];
    prompt: string;
    sourceUrl: string;
    path: string;
}

export const EXAMPLES: Record<ExampleMeta["id"], ExampleMeta> = {
    studio: {
        id: "studio",
        title: "Visual Polish Studio",
        model: "Gemini 4 Neon",
        modelId: "gemini-4-neon",
        engine: "Babylon Lite 1.44.0 (WebGPU)",
        skills: [
            "babylon-core-rules",
            "web-3d-visual-polish",
            "web-3d-controls-and-cameras",
            "lite-lights-shadows",
            "lite-materials",
            "web-3d-app-integration",
        ],
        mcpTools: ["get_babylon_lite_api"],
        prompt: "Build an interactive 3D studio showcase in the browser featuring a glossy clearcoat ceramic sculpture surrounded by rotating brushed-brass kinetic rings on a plinth. Include live lighting mood presets (Morning Studio, Golden Hour, Cobalt Dusk) with a realistic sky, soft grounded shadows, subtle atmospheric haze with sunlit dust motes, smooth camera transitions between viewpoints that yield immediately when the user drags to orbit, keyboard orbit controls, a 3D-tracked callout label over the sculpture, reduced-motion support, pause when the tab is hidden, and a clean fallback if GPU rendering isn't available.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/studio",
        path: "./studio/",
    },
    compute: {
        id: "compute",
        title: "WebGPU Compute Wave Field",
        model: "Gemini 4 Neon",
        modelId: "gemini-4-neon",
        engine: "Babylon Lite 1.44.0 (WebGPU Compute + WGSL)",
        skills: [
            "babylon-core-rules",
            "lite-compute",
            "lite-wgsl-shaders",
            "lite-performance",
            "web-3d-app-integration",
        ],
        mcpTools: ["search_babylon_lite_api", "get_babylon_lite_api", "validate_wgsl"],
        prompt: "Build a real-time browser visualization of a 96x96 animated wave interference and vortex surface where every vertex height and smooth surface normal is calculated on the GPU each frame and rendered directly without reading data back to the CPU. Shade the surface with specular highlights, glowing rim edges, subtle contour grid lines, and three color palettes (Arctic Cyan, Solar Flare, Emerald Flux), with live sliders for amplitude, frequency, and vortex swirl, plus pause and camera orbit.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/compute",
        path: "./compute/",
    },
    "html-in-canvas": {
        id: "html-in-canvas",
        title: "HTML-in-Canvas 3D Orbital Console",
        model: "GPT-5.6 Sol",
        modelId: "gpt-5.6-sol",
        engine: "Babylon Lite 1.44.0 + @underglass/html-in-canvas-polyfill",
        skills: [
            "babylon-core-rules",
            "web-3d-html-in-canvas",
            "web-3d-visual-polish",
            "lite-getting-started",
            "lite-scene-composition",
            "lite-materials",
            "lite-lights-shadows",
        ],
        mcpTools: ["recommend_babylon_engine", "search_babylon_lite_api", "get_babylon_lite_api"],
        prompt: "Build a 3D scene of a sleek sci-fi orbital mission console standing on a lit, shadowed pedestal whose angled monitor displays a live, CSS-styled HTML telemetry dashboard (including an SVG sparkline chart, numeric readouts, status indicator, and load bar) rendered directly onto the 3D display surface. Add controls to switch between Orbital, Thermal, and Power views, adjust reactor load with a slider, and trigger an alert state that updates the live HTML dashboard on the 3D screen in real time, with automatic fallback if direct HTML-to-texture capture isn't natively supported by the browser and a small badge showing which rendering path is active.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/html-in-canvas",
        path: "./html-in-canvas/",
    },
    underglass: {
        id: "underglass",
        title: "Underglass GPU-Presented React UI",
        model: "GPT-5.6 Sol",
        modelId: "gpt-5.6-sol",
        engine: "Underglass 0.9.0 (@underglass/react + @underglass/core) + React 19",
        skills: ["web-3d-underglass-ui"],
        mcpTools: ["recommend_babylon_engine", "validate_wgsl"],
        prompt: "Build an interactive GPU-presented React dashboard where a single real DOM tree is composited onto the GPU with 3D perspective-tilted cards floating over an animated aurora shader backdrop—without sacrificing native HTML focus, text input, checkboxes, sliders, text selection, or accessible modal dialogs. Include three perspective presets (Flat, Angled, Dramatic), an aurora intensity slider, a staggered 3D tilt-wave animation button across the cards, a subtle shader sheen on the cards that keeps text crisp and high-contrast, a live operator note input with a modal dialog, and a status badge showing whether GPU presentation or plain-DOM fallback is active.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/underglass",
        path: "./underglass/",
    },
    "physics-forge": {
        id: "physics-forge",
        title: "Foundry Physics Forge",
        model: "GPT-5.6 Sol",
        modelId: "gpt-5.6-sol",
        engine: "Babylon.js 9.39.0 (WebGPU + WebGL2 Fallback) + Havok Physics V2",
        skills: [
            "choose-babylon-engine",
            "babylonjs-getting-started",
            "babylonjs-physics",
            "babylonjs-particles",
            "babylonjs-animation",
            "babylonjs-audio",
            "babylonjs-materials-lighting",
        ],
        mcpTools: [],
        prompt: "Build an interactive 3D industrial foundry and kinetic physics playground in the browser that works on both WebGPU and WebGL2 (automatic fallback, with a badge showing the active backend). Place a shadowed steel arena with a kinematic oscillating lift platform, a glowing trigger ring that scores passing objects, an animated blast gate with smooth cubic easing, and a molten forge hearth emitting glowing ember particles. Let users drop heavy metal crates and bouncy steel spheres, trigger a radial gravity pulse, adjust gravity strength, toggle the animated blast gate, and enable procedural 3D spatial sound effects for impacts and scoring (all textures and audio synthesized in memory with no external assets).",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/physics-forge",
        path: "./physics-forge/",
    },
    "indirect-swarm": {
        id: "indirect-swarm",
        title: "GPU-Driven Plasma Reactor",
        model: "Claude Opus 5.5",
        modelId: "claude-opus-5.5",
        engine: "Babylon Lite 1.44.0 (WebGPU Compute + drawIndirect + HDR Bloom)",
        skills: [
            "babylon-core-rules",
            "lite-wgsl-shaders",
            "lite-compute",
            "lite-postprocess",
            "lite-performance",
            "web-3d-app-integration",
        ],
        mcpTools: ["search_babylon_lite_api", "get_babylon_lite_api", "validate_wgsl"],
        prompt: "Build a real-time WebGPU particle reactor that simulates 16,384 orbiting plasma sparks completely on the GPU around a glowing obsidian core and rotating containment ring. In a compute pass each frame, cull particles against a live containment gate radius, stream-compact the survivors into a dense GPU buffer while atomically updating indirect draw arguments, and render them in a single GPU-driven indirect instanced pass as camera-facing velocity-stretched additive streaks that depth-test against the 3D core and pass through HDR bloom—with live sliders for gate radius, swirl speed, turbulence, three plasma palettes, and a live readout of how many instances the GPU drew.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/indirect-swarm",
        path: "./indirect-swarm/",
    },
    "hero-header": {
        id: "hero-header",
        title: "3D Website Hero Header",
        model: "Gemini 4 Neon",
        modelId: "gemini-4-neon",
        engine: "Babylon Lite 1.44.0 (Transparent Canvas + setShadowOnly + WGSL EffectRenderer)",
        skills: [
            "babylon-core-rules",
            "web-3d-website-backgrounds",
            "web-3d-visual-polish",
            "lite-lights-shadows",
            "lite-postprocess",
            "web-3d-app-integration",
        ],
        mcpTools: ["get_babylon_lite_api", "validate_wgsl"],
        prompt: "Add a 3D background to my website's hero header with two live modes: (1) a floating iridescent clearcoat sculpture with orbiting brushed-metal rings composited transparently over the webpage's own CSS background (supporting both Light and Dark site themes) while casting a soft real-time shadow onto the page via an invisible shadow catcher, lit with studio IBL and a rectangular softbox light, and (2) a zero-geometry fullscreen WGSL aurora shader backdrop with cursor-reactive ripples. Keep native page scrolling and text selection working with pointer-events: none, animate the 3D hero smoothly on scroll and mouse parallax, pause automatically via IntersectionObserver when scrolled off-screen, and honor prefers-reduced-motion.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/hero-header",
        path: "./hero-header/",
    },
    "hic-transitions": {
        id: "hic-transitions",
        title: "HTML-in-Canvas Transitions Studio",
        model: "Claude Opus 5.5",
        modelId: "claude-opus-5.5",
        engine: "Underglass 0.9.0 (@underglass/react + @underglass/core) + React 19",
        skills: ["babylon-core-rules", "web-3d-underglass-ui", "web-3d-html-in-canvas"],
        mcpTools: ["validate_wgsl"],
        prompt: "Build an interactive HTML-in-Canvas Transitions & GPU Effects Studio in React 19 where a real interactive DOM card deck transitions seamlessly on the GPU with Underglass. Include three layout presets (3D Fan, Perspective Grid, Diagonal Cascade) plus a Shuffle Wave trigger using staggered GPU transitions, category filter tabs that mount and unmount cards smoothly with Presence enter/exit motion, four live transition shader effects (Ripple, Chromatic, Dissolve, and a custom WGSL Liquid Prism effect validated with Tint) runnable on the active card or across the deck, an animated decorative WGSL backdrop, a contrast-protected interactive card sheen, pointer-driven 3D tilt with exact native hit-testing on tilted buttons, a spotlight focus mode with an accessible NativeOverlay detail dialog, reduced-motion support, and a status badge reporting native HTML-in-Canvas, polyfill, or DOM fallback.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/hic-transitions",
        path: "./hic-transitions/",
    },
    "csg-sculptor": {
        id: "csg-sculptor",
        title: "Interactive CSG Boolean Sculptor",
        model: "Claude Sonnet 5.5",
        modelId: "claude-sonnet-5.5",
        engine: "Babylon Lite 1.44.0 (WebGPU + Synchronous BSP CSG + SSAO + GLB Export)",
        skills: [
            "babylon-core-rules",
            "lite-csg",
            "lite-materials",
            "lite-lights-shadows",
            "web-3d-visual-polish",
            "web-3d-controls-and-cameras",
            "lite-asset-loading",
            "web-3d-app-integration",
        ],
        mcpTools: [],
        prompt: "Build an interactive 3D CSG Boolean Sculpting Workshop in Babylon Lite where users carve, intersect, or fuse a studio sculpture in real time on a grounded pedestal. Include three base solids (Box, Sphere, Cylinder), four cutter shapes (Sphere, Cylinder, Box, Cross-Bore), Subtract / Intersect / Union boolean operations, live X/Y/Z offset and cutter-scale sliders, Randomize Cut, Orbit Cutter animation, and an X-Ray Cutter Preview toggle. Style the sculpted solid with four studio PBR materials (Brushed Titanium with anisotropy, Clearcoat Emerald, Warm Bronze, Iridescent Obsidian), lit by procedural sky IBL, a 3-point rig, PCF shadows, and subtle SSAO. Add smooth interruptible Hero / Top Cut / Close-Up camera presets, live vertex/triangle/operation/timing stats, and one-click GLB export of the sculpted solid alone.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/csg-sculptor",
        path: "./csg-sculptor/",
    },
    archipelago: {
        id: "archipelago",
        title: "Archipelago Dawn — Procedural Island World",
        model: "GPT-6.3 Astra",
        modelId: "gpt-6.3-astra",
        engine: "Babylon Lite 1.44.0 (WebGPU + CSM Shadows + Far-Field Volumetric Fog + WGSL Ocean + Audio)",
        skills: [
            "babylon-core-rules",
            "lite-scene-composition",
            "lite-wgsl-shaders",
            "lite-lights-shadows",
            "lite-performance",
            "lite-audio",
            "web-3d-controls-and-cameras",
            "web-3d-visual-polish",
            "web-3d-app-integration",
        ],
        mcpTools: ["search_babylon_lite_api", "get_babylon_lite_api", "validate_wgsl"],
        prompt: "Procedurally generate a full, explorable multi-island volcanic archipelago world in Babylon Lite with zero external assets: multi-octave heightfield terrain with biome shading (wet sand, mossy cliffs, alpine rock, snow peaks), a custom WGSL ocean with animated Gerstner waves, shore foam, and Fresnel sky reflections, 3,000+ GPU-culled thin-instanced pines, boulders, ruins, and lighthouse beacons with automatic LOD partners, Cascaded Shadow Maps (CSM), far-field volumetric height fog with sun shafts and dust motes, a banked free-flight camera (WASD/mouse/scenic autopilot tour), a live Time-of-Day slider (Dawn to Moonlit), and procedural 3D spatial surf/wind/lighthouse audio.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/archipelago",
        path: "./archipelago/",
    },
    "neo-kyoto": {
        id: "neo-kyoto",
        title: "Neo-Kyoto Rain District — Procedural Cyberpunk City",
        model: "GPT-6.3 Astra",
        modelId: "gpt-6.3-astra",
        engine: "Babylon Lite 1.44.0 (WebGPU + Clustered Volumetric Lights + Selective Glow + WGSL)",
        skills: [
            "babylon-core-rules",
            "lite-lights-shadows",
            "lite-postprocess",
            "lite-wgsl-shaders",
            "lite-performance",
            "lite-scene-composition",
            "web-3d-controls-and-cameras",
            "web-3d-visual-polish",
            "web-3d-app-integration",
        ],
        mcpTools: ["search_babylon_lite_api", "get_babylon_lite_api", "validate_wgsl"],
        prompt: "Procedurally generate a dense, multi-block cyberpunk rain district in Babylon Lite from a deterministic seed (with a Regenerate City button) and zero external assets: layered towers with setbacks, skybridges, elevated rail arches, rooftop spires, custom WGSL wet-puddle asphalt streets and animated holographic signage, 64+ clustered point and spot lights scattering directly through volumetric rain-mist fog and glowing rain/dust motes, selective HDR emissive glow and bloom, thousands of GPU-culled thin-instanced flying traffic vehicles streaming along sky-lanes, and switchable Street Walk, Rooftop Drone, and Guided Fly-Through cameras.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/neo-kyoto",
        path: "./neo-kyoto/",
    },
    "canyon-outpost": {
        id: "canyon-outpost",
        title: "Canyon Outpost — Floating-Origin World & Havok Rover",
        model: "GPT-6.3 Astra",
        modelId: "gpt-6.3-astra",
        engine: "Babylon Lite 1.44.0 (WebGPU + Floating Origin + Havok Physics + CSM Shadows)",
        skills: [
            "babylon-core-rules",
            "web-3d-large-worlds-and-crowds",
            "lite-physics",
            "lite-lights-shadows",
            "lite-performance",
            "lite-wgsl-shaders",
            "lite-scene-composition",
            "web-3d-controls-and-cameras",
            "web-3d-visual-polish",
            "web-3d-app-integration",
        ],
        mcpTools: ["search_babylon_lite_api", "get_babylon_lite_api", "validate_wgsl"],
        prompt: "Procedurally generate a kilometre-scale Mars red-rock canyon world in Babylon Lite with zero external assets: carved mesas, canyon walls, braided dry riverbeds, solar-array and radar outposts placed kilometres apart, GPU-culled instanced rocks and structures, Cascaded Shadow Maps (CSM), warm sunlit volumetric dust haze, and true floating-origin world-shift precision (with a live Floating-Origin vs. Naive-Origin toggle and shift readout). Include a drivable Babylon Lite Havok-physics rover (WASD drive, boost/jump, beacon launcher), a free-fly scout camera mode, an optional Havok physics debug wireframe toggle, and instant warp buttons between distant outpost waypoints.",
        sourceUrl: "https://github.com/RaananW/Web3DSkills/tree/main/examples/showcase/canyon-outpost",
        path: "./canyon-outpost/",
    },
};

export function mountExampleMeta(id: ExampleMeta["id"]): void {
    const meta = EXAMPLES[id];
    const triggers = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-open-meta]"));
    if (triggers.length === 0) return;

    const dialog = document.createElement("dialog");
    dialog.className = "meta-dialog";
    dialog.setAttribute("aria-label", `Prompt, model, and skills for ${meta.title}`);

    const skillBadges = meta.skills.map((s) => `<span class="skill-chip">${s}</span>`).join("");
    const mcpSection =
        meta.mcpTools.length > 0
            ? `<div class="meta-section">
                    <div class="meta-label">MCP Tools Used</div>
                    <div class="skill-chips">${meta.mcpTools
                        .map((t) => `<span class="skill-chip mcp-chip">${t}</span>`)
                        .join("")}</div>
               </div>`
            : "";

    dialog.innerHTML = `
        <div class="meta-card">
            <div class="meta-header">
                <div>
                    <div class="meta-eyebrow">Generated With Web3DSkills</div>
                    <h2>${meta.title}</h2>
                </div>
                <button type="button" class="hud-btn" data-close-meta aria-label="Close details">✕</button>
            </div>

            <div class="meta-grid">
                <div class="meta-kv">
                    <div class="meta-label">Model</div>
                    <div class="meta-value"><strong>${meta.model}</strong> <code>${meta.modelId}</code></div>
                </div>
                <div class="meta-kv">
                    <div class="meta-label">Runtime Stack</div>
                    <div class="meta-value">${meta.engine}</div>
                </div>
            </div>

            <div class="meta-section">
                <div class="meta-label">Skills Applied</div>
                <div class="skill-chips">${skillBadges}</div>
            </div>

            ${mcpSection}

            <div class="meta-section">
                <div class="meta-label-row">
                    <span class="meta-label">Prompt Used</span>
                    <button type="button" class="hud-btn" data-copy-prompt>Copy Prompt</button>
                </div>
                <blockquote class="meta-prompt"></blockquote>
            </div>

            <div class="meta-footer">
                <a class="pill" href="${meta.sourceUrl}" target="_blank" rel="noreferrer">View Source on GitHub ↗</a>
                <button type="button" class="hud-btn active" data-close-meta>Close</button>
            </div>
        </div>
    `;

    const promptEl = dialog.querySelector<HTMLElement>(".meta-prompt");
    if (promptEl) promptEl.textContent = meta.prompt;

    document.body.append(dialog);

    for (const trigger of triggers) {
        trigger.addEventListener("click", () => {
            if (!dialog.open) dialog.showModal();
        });
    }

    for (const closeBtn of dialog.querySelectorAll<HTMLButtonElement>("[data-close-meta]")) {
        closeBtn.addEventListener("click", () => dialog.close());
    }

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });

    const copyBtn = dialog.querySelector<HTMLButtonElement>("[data-copy-prompt]");
    copyBtn?.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(meta.prompt);
            copyBtn.textContent = "Copied!";
            window.setTimeout(() => {
                copyBtn.textContent = "Copy Prompt";
            }, 1400);
        } catch {
            copyBtn.textContent = "Select & Copy";
        }
    });
}
