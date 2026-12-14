import { EXAMPLES, type ExampleMeta } from "./meta.js";

const ORDER: readonly ExampleMeta["id"][] = [
    "archipelago",
    "neo-kyoto",
    "canyon-outpost",
    "hero-header",
    "hic-transitions",
    "csg-sculptor",
    "studio",
    "compute",
    "html-in-canvas",
    "underglass",
    "physics-forge",
    "indirect-swarm",
];

const VISUAL_META: Record<ExampleMeta["id"], { cls: string; tag: string; summary: string; index: number }> = {
    archipelago: {
        cls: "archipelago",
        tag: "Procedural World · Ocean + CSM + Audio",
        summary:
            "A 100% procedural multi-island volcanic archipelago with heightfield terrain, four Tint-validated WGSL materials (animated surf, shore foam, Fresnel sky reflections), 4,700+ GPU-culled instanced pines with LOD partners, boulders, ruins, and rotating lighthouse, CSM shadows, far-field volumetric mist, banked flight camera, time-of-day presets, and opt-in 3D spatial audio.",
        index: 1,
    },
    "neo-kyoto": {
        cls: "neo-kyoto",
        tag: "Procedural City · Clustered Fog + Bloom",
        summary:
            "A deterministic 56-block cyberpunk rain district with zero-leak seed regeneration, 86 clustered neon lights scattering through volumetric rain mist, 1,568 GPU-culled flying sky-traffic vehicles, custom WGSL rain-puddle streets and holographic kanji-inspired signage, HDR bloom with optional chromatic lens, and Guided Fly-Through, Rooftop Drone, and Street Walk cameras.",
        index: 2,
    },
    "canyon-outpost": {
        cls: "canyon-outpost",
        tag: "Km-Scale World · Floating Origin + Havok",
        summary:
            "A kilometre-scale procedural Mars canyon spanning three outposts up to 9 km apart with live double-precision floating-origin recentering (and a 128× Float32 jitter preview toggle), 5,780 GPU-culled rocks, a drivable six-wheel Babylon Lite Havok-physics rover with thruster hop, bouncing physics survey beacons, Havok wireframe debug viewer, WGSL stratified red-rock terrain, CSM shadows, and sunlit volumetric dust haze.",
        index: 3,
    },
    "hero-header": {
        cls: "hero-header",
        tag: "Website 3D · Transparent + WGSL",
        summary:
            "A scrollable editorial landing page featuring a transparent-canvas iridescent hero sculpture casting real PCF shadows onto Light & Dark CSS themes via setShadowOnly, procedural sky IBL and 3-point studio lighting, scroll choreography, IntersectionObserver off-screen pause, and a zero-geometry WGSL aurora backdrop toggle.",
        index: 4,
    },
    "hic-transitions": {
        cls: "hic-transitions",
        tag: "Underglass · HIC Transitions + WGSL",
        summary:
            "An interactive React 19 card deck presented on the GPU through Underglass: staggered Fan / Grid / Cascade and Shuffle Wave transitions via transitionGroup, Presence mount/unmount filtering, Ripple / Chromatic / Dissolve + custom WGSL Liquid Prism effect pulses, pointer 3D tilt with exact native hit-testing, and NativeOverlay dialog.",
        index: 5,
    },
    "csg-sculptor": {
        cls: "csg-sculptor",
        tag: "Babylon Lite · Live CSG + GLB Export",
        summary:
            "Real-time synchronous BSP CSG sculpting on a lit studio plinth: Box/Sphere/Cylinder bases carved, intersected, or fused with Sphere, Cylinder, Box, or Cross-Bore cutters, live X-ray preview, Orbit Cutter, 4 PBR materials (anisotropy, clearcoat, iridescence), PCF shadows + SSAO, and one-click GLB export.",
        index: 6,
    },
    studio: {
        cls: "studio",
        tag: "Babylon Lite · PBR + Volumetric Fog",
        summary:
            "Procedural sky IBL with live Morning, Golden Hour, and Cobalt Dusk presets, clearcoat and brushed-brass PBR materials, PCF shadows, volumetric fog with sun shafts and dust motes, smooth interruptible hotspot camera moves, and a projected 3D callout pin.",
        index: 7,
    },
    compute: {
        cls: "compute",
        tag: "Babylon Lite · WGSL Compute",
        summary:
            "A 96×96 (9,216-vertex) surface synthesized every frame by a WebGPU compute shader into a GPU storage buffer and drawn in a single call with a custom WGSL shader—analytic normals, Fresnel rim glow, grid contours, and live parameter controls.",
        index: 8,
    },
    "html-in-canvas": {
        cls: "html",
        tag: "HTML-in-Canvas · 3D Surface",
        summary:
            "Real CSS-styled HTML telemetry rendered onto a lit, shadowed 3D console screen in Babylon Lite via createHtmlTexture and @underglass/html-in-canvas-polyfill, with live mode switches, SVG sparkline updates, and automatic native/polyfill/SVG fallback.",
        index: 9,
    },
    underglass: {
        cls: "underglass",
        tag: "Underglass · GPU-Presented UI",
        summary:
            "One live React 19 DOM tree presented through WebGPU with @underglass/react: animated WGSL aurora backdrop, contrast-protected interactive WGSL surface sheen, 3D perspective tilt choreography, native form inputs, NativeOverlay dialog, and automatic plain-DOM fallback.",
        index: 10,
    },
    "physics-forge": {
        cls: "physics-forge",
        tag: "Babylon.js 9 · Havok V2 + Audio V2",
        summary:
            "WebGPU with automatic WebGL2 fallback: Havok Physics V2 dynamic crates & spheres, an oscillating kinematic lift, a trigger scoring ring, an eased animated blast gate, glowing ember particles, and AudioEngineV2 3D spatial sound synthesized in memory.",
        index: 11,
    },
    "indirect-swarm": {
        cls: "indirect-swarm",
        tag: "Babylon Lite · drawIndirect + Bloom",
        summary:
            "16,384 orbital sparks simulated in WebGPU compute, stream-compacted on the GPU against a live containment gate into an indirect draw buffer, rendered via createRenderShader + setRenderDrawIndirect with depth testing and HDR bloom.",
        index: 12,
    },
};

function renderGallery(): void {
    const grid = document.getElementById("showcaseGrid");
    if (!grid) return;

    grid.innerHTML = "";
    for (const id of ORDER) {
        const meta = EXAMPLES[id];
        const visual = VISUAL_META[id];
        const isAstra = meta.modelId.includes("astra");
        const isSol = !isAstra && meta.modelId.includes("gpt");
        const isOpus = meta.modelId.includes("opus");
        const isSonnet = meta.modelId.includes("sonnet");
        const modelCls = isAstra ? "astra" : isOpus ? "opus" : isSonnet ? "sonnet" : isSol ? "sol" : "";

        const card = document.createElement("article");
        card.className = "card";

        const skillsHtml = meta.skills.map((s) => `<span class="skill-chip">${s}</span>`).join("");
        const mcpHtml = meta.mcpTools.map((t) => `<span class="skill-chip mcp-chip">mcp:${t}</span>`).join("");

        card.innerHTML = `
            <div>
                <div class="card-visual ${visual.cls}">
                    <span class="badge">${visual.tag}</span>
                    <span class="model-pill ${modelCls}"><span class="dot"></span>${meta.model}</span>
                </div>
                <h2 style="margin-top: 16px">${visual.index}. ${meta.title}</h2>
                <p style="margin-top: 8px">${visual.summary}</p>
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px">
                <div class="skill-chips">${skillsHtml}${mcpHtml}</div>
                <details class="prompt-details">
                    <summary>Prompt &amp; model details (<code>${meta.modelId}</code>)</summary>
                    <p class="prompt-text"></p>
                </details>
                <div class="card-footer">
                    <a class="launch-btn" href="${meta.path}">Launch Demo →</a>
                    <a class="source-link" href="${meta.sourceUrl}" target="_blank" rel="noreferrer">source ↗</a>
                </div>
            </div>
        `;

        const promptText = card.querySelector<HTMLElement>(".prompt-text");
        if (promptText) promptText.textContent = meta.prompt;

        grid.append(card);
    }
}

renderGallery();
