# Web3D Skills

Agent Skills for building production 3D, WebGPU, HTML-in-Canvas, and GPU-presented experiences on the
web. Focus on the web 3D experience you want to ship—under the hood, skills default to **Babylon
Lite** (`@babylonjs/lite`, WebGPU-first), fall back to **Babylon.js** (`@babylonjs/core`) when
WebGL or Babylon.js-only features are needed, and use **Underglass** (`@underglass/*`) for
GPU-presented HTML, React, and Vue interfaces.

Skills are organized into three layers:

- **Web 3D experience skills (`web-3d-*`)** — engine-abstract patterns for 3D website headers and
  hero backgrounds, embedding 3D in SPAs, responsive cameras and controls, visual polish and
  special effects, large worlds and crowds, live HTML-in-Canvas textures on 3D surfaces, and
  GPU-presented DOM/React UIs with Underglass.
- **Babylon Lite skills (`lite-*`)** — deep guides and generated API reference for the WebGPU-only,
  tree-shakable default engine.
- **Babylon.js skills (`babylonjs-*`)** — deep guides for WebGL fallback, existing Babylon.js apps,
  and features without a Lite API.

The skills use the open [Agent Skills](https://agentskills.io) format: one folder per skill with a
`SKILL.md` and optional `references/` and `assets/`. Each tool loads them its own way, and the
entry points below are generated from the same source.

## Live examples

Explore interactive demos built directly with these skills (each demo shows the exact prompt, model,
skills, and MCP tools used to generate it):

**[Open Live Showcase →](https://raananw.github.io/Web3DSkills/)**

| Example | Skills demonstrated | Model | Source |
|---|---|---|---|
| [Archipelago Dawn](https://raananw.github.io/Web3DSkills/archipelago/) | `lite-scene-composition`, `lite-wgsl-shaders`, `lite-lights-shadows`, `lite-performance`, `lite-audio`, `web-3d-controls-and-cameras`, `web-3d-visual-polish` (+ `validate_wgsl` MCP) | GPT-6.3 Astra | [`examples/showcase/archipelago`](examples/showcase/archipelago) |
| [Neo-Kyoto Rain District](https://raananw.github.io/Web3DSkills/neo-kyoto/) | `lite-lights-shadows`, `lite-postprocess`, `lite-wgsl-shaders`, `lite-performance`, `web-3d-visual-polish` (+ `validate_wgsl` MCP) | GPT-6.3 Astra | [`examples/showcase/neo-kyoto`](examples/showcase/neo-kyoto) |
| [Canyon Outpost](https://raananw.github.io/Web3DSkills/canyon-outpost/) | `web-3d-large-worlds-and-crowds`, `lite-physics`, `lite-lights-shadows`, `lite-performance`, `lite-wgsl-shaders` (+ `validate_wgsl` MCP) | GPT-6.3 Astra | [`examples/showcase/canyon-outpost`](examples/showcase/canyon-outpost) |
| [3D Website Hero Header](https://raananw.github.io/Web3DSkills/hero-header/) | `web-3d-website-backgrounds`, `web-3d-visual-polish`, `lite-lights-shadows`, `lite-postprocess` | Gemini 4 Neon | [`examples/showcase/hero-header`](examples/showcase/hero-header) |
| [HTML-in-Canvas Transitions Studio](https://raananw.github.io/Web3DSkills/hic-transitions/) | `web-3d-underglass-ui`, `web-3d-html-in-canvas` (+ `validate_wgsl` MCP) | Claude Opus 5.5 | [`examples/showcase/hic-transitions`](examples/showcase/hic-transitions) |
| [Interactive CSG Boolean Sculptor](https://raananw.github.io/Web3DSkills/csg-sculptor/) | `lite-csg`, `lite-materials`, `lite-lights-shadows`, `web-3d-visual-polish`, `lite-asset-loading` | Claude Sonnet 5.5 | [`examples/showcase/csg-sculptor`](examples/showcase/csg-sculptor) |
| [Visual Polish Studio](https://raananw.github.io/Web3DSkills/studio/) | `web-3d-visual-polish`, `web-3d-controls-and-cameras`, `lite-lights-shadows` | Gemini 4 Neon | [`examples/showcase/studio`](examples/showcase/studio) |
| [WebGPU Compute Wave Field](https://raananw.github.io/Web3DSkills/compute/) | `lite-compute`, `lite-wgsl-shaders`, `lite-performance` (+ `validate_wgsl` MCP) | Gemini 4 Neon | [`examples/showcase/compute`](examples/showcase/compute) |
| [HTML-in-Canvas 3D Orbital Console](https://raananw.github.io/Web3DSkills/html-in-canvas/) | `web-3d-html-in-canvas`, `lite-lights-shadows`, `web-3d-visual-polish` | GPT-5.6 Sol | [`examples/showcase/html-in-canvas`](examples/showcase/html-in-canvas) |
| [Underglass GPU-Presented React UI](https://raananw.github.io/Web3DSkills/underglass/) | `web-3d-underglass-ui` (+ `recommend_babylon_engine`, `validate_wgsl` MCP) | GPT-5.6 Sol | [`examples/showcase/underglass`](examples/showcase/underglass) |
| [Foundry Physics Forge](https://raananw.github.io/Web3DSkills/physics-forge/) | `babylonjs-physics`, `babylonjs-particles`, `babylonjs-animation`, `babylonjs-audio` | GPT-5.6 Sol | [`examples/showcase/physics-forge`](examples/showcase/physics-forge) |
| [GPU-Driven Plasma Reactor](https://raananw.github.io/Web3DSkills/indirect-swarm/) | `lite-wgsl-shaders`, `lite-compute`, `lite-postprocess` (+ `validate_wgsl` MCP) | Claude Opus 5.5 | [`examples/showcase/indirect-swarm`](examples/showcase/indirect-swarm) |

Run locally with `pnpm --filter @web3d-skills/showcase dev`.

## Skills

<!-- skills:start -->
| Skill | Engine | Use when |
|---|---|---|
| [`babylon-core-rules`](skills/babylon-core-rules/SKILL.md) | Lite + Babylon.js | Writing, reviewing, porting or planning browser 3D graphics, 3D website headers or hero backgrounds, HTML-in-Canvas UIs or transitions, landing pages, lighting and shadows, visual special effects, games, visualizations, model viewers, GPU particles, custom shaders or compute shaders, even if the user does not mention Babylon or Underglass. |
| [`choose-babylon-engine`](skills/choose-babylon-engine/SKILL.md) | Lite + Babylon.js | Starting a new 3D/WebGPU project, when a requested feature might be missing in Babylon Lite, when WebGL or older-browser support comes up, or when asked whether to migrate between Babylon.js and Babylon Lite. |
| [`web-3d-app-integration`](skills/web-3d-app-integration/SKILL.md) | Lite + Babylon.js | Adding a 3D viewer or canvas to a SPA or marketing page, fixing React StrictMode double-mount leaks, adding loading/fallback UX, pausing off-screen rendering, or optimizing mobile battery and memory. |
| [`web-3d-controls-and-cameras`](skills/web-3d-controls-and-cameras/SKILL.md) | Lite + Babylon.js | Building a 3D product viewer, walkthrough, game controller, hotspot camera tour, or fixing awkward camera feel, clipping under the floor, or input leaks. |
| [`web-3d-html-in-canvas`](skills/web-3d-html-in-canvas/SKILL.md) | Lite + Babylon.js | Putting a live HTML texture onto a 3D mesh inside a 3D scene, or when deciding between Underglass (default for HTML-in-Canvas), `createHtmlTexture`, and plain DOM overlays. |
| [`web-3d-large-worlds-and-crowds`](skills/web-3d-large-worlds-and-crowds/SKILL.md) | Lite + Babylon.js | Building a 3D map, globe, digital twin, open world, stadium or city crowd, or walkthrough of a real-world 3D scan, or when objects jitter far from the origin or many animated characters tank FPS. |
| [`web-3d-underglass-ui`](skills/web-3d-underglass-ui/SKILL.md) | Lite + Babylon.js | Building any HTML-in-Canvas UI, card/panel/view transition or handover, ripple/dissolve/burn/iris/glitch/genie/fold or custom WGSL shader effect on HTML elements, 3D-tilted web interface, or GPU-accelerated React/Vue/DOM app. |
| [`web-3d-visual-polish`](skills/web-3d-visual-polish/SKILL.md) | Lite + Babylon.js | A 3D scene looks plastic, flat, washed out or floating, when adding special effects, glass/crystal/holographic materials, atmospheric fog, sunlight shafts, floor reflections or live screens/video, or when elevating a working 3D prototype or website header to production visual quality. |
| [`web-3d-website-backgrounds`](skills/web-3d-website-backgrounds/SKILL.md) | Lite + Babylon.js | Building a 3D website header or hero background, placing a 3D product or sculpture directly over HTML/CSS with real shadows on the page, animating a 3D scene on scroll, rendering a fullscreen WGSL aurora/gradient backdrop, or putting multiple 3D canvases on one page without exhausting WebGPU/WebGL contexts. |
| [`lite-animation`](skills/lite-animation/SKILL.md) | Babylon Lite | Playing imported clips, animating object properties, synchronizing animation to the scene loop, blending character motion, posing bones, or driving facial and shape-key morphs. |
| [`lite-api-reference`](skills/lite-api-reference/SKILL.md) | Babylon Lite | You need to confirm that a Babylon Lite function or option exists, look up its parameters, find the Lite equivalent of a Babylon.js API, or check what a module (camera, material, compute, physics, xr, ...) provides before writing Lite code. |
| [`lite-asset-loading`](skills/lite-asset-loading/SKILL.md) | Babylon Lite | Importing models, drag-and-drop files, configuring Draco or meshopt, adding an environment, streaming splats or huge static meshes, disposing USD resources, or downloading a Lite scene as GLB. |
| [`lite-audio`](skills/lite-audio/SKILL.md) | Babylon Lite | Adding sound effects, music, positional or 3D audio, volume controls, audio-reactive visuals, or an unmute button to a Lite scene, or porting Babylon.js Sound or AudioEngineV2 code. |
| [`lite-compute`](skills/lite-compute/SKILL.md) | Babylon Lite | Transforming data on the GPU, generating geometry, writing textures, reading results to the CPU, or connecting compute output directly to rendering. |
| [`lite-csg`](skills/lite-csg/SKILL.md) | Babylon Lite | Carving holes, cutting one mesh with another, merging solids into one mesh, making rounded or hollow shapes procedurally, building simple level or CAD-like geometry, or porting Babylon.js CSG or CSG2 code to Lite. |
| [`lite-debugging`](skills/lite-debugging/SKILL.md) | Babylon Lite | A Lite scene renders nothing, throws a #code, loses the GPU device, fails pipeline validation, or needs development diagnostics. |
| [`lite-flow-graph`](skills/lite-flow-graph/SKILL.md) | Babylon Lite | Loading an interactive glTF or GLB, running an editor-authored graph, driving scene behavior from a data-defined node graph, sending events into or out of a graph, or porting Babylon.js FlowGraph and FlowGraphCoordinator code to Lite. |
| [`lite-getting-started`](skills/lite-getting-started/SKILL.md) | Babylon Lite | Creating a new Babylon Lite project or scene, adding Lite to an existing web app, debugging a Lite scene that renders nothing, or converting a Babylon.js "hello world" to Lite. |
| [`lite-headless`](skills/lite-headless/SKILL.md) | Babylon Lite | Simulating in Node, Deno, workers or CI, testing scene logic deterministically, or running physics without rendering. |
| [`lite-lights-shadows`](skills/lite-lights-shadows/SKILL.md) | Babylon Lite | Choosing a light type, lighting a product or website hero, limiting light influence, preparing area lights, configuring shadow maps, casting shadows onto a transparent webpage canvas, fixing missing shadows, or replacing Babylon.js Light, ShadowOnlyMaterial, and ShadowGenerator patterns. |
| [`lite-materials`](skills/lite-materials/SKILL.md) | Babylon Lite | Styling Lite meshes, loading or generating textures, matching glTF materials, adding glass or coated surfaces, or changing material state at runtime. |
| [`lite-navigation`](skills/lite-navigation/SKILL.md) | Babylon Lite | Adding AI pathfinding, walkable surfaces, crowd agents, obstacle avoidance, server-side route queries, or baked navigation assets. |
| [`lite-particles`](skills/lite-particles/SKILL.md) | Babylon Lite | Adding fire, smoke, sparks, fountains, trails, explosions or other particle systems to a Lite scene, porting a Babylon.js ParticleSystem or Node Particle snippet, or rendering particles in a pure 2D Lite renderer. |
| [`lite-performance`](skills/lite-performance/SKILL.md) | Babylon Lite | Rendering many copies, reducing draw calls, diagnosing frame cost, avoiding bundle invalidation, tuning culling, or shrinking a Lite production bundle. |
| [`lite-physics`](skills/lite-physics/SKILL.md) | Babylon Lite | Adding gravity, falling or bouncing objects, collision queries, trigger volumes, physical characters, joints, or deterministic physics to a Babylon Lite scene. |
| [`lite-port-from-babylonjs`](skills/lite-port-from-babylonjs/SKILL.md) | Babylon Lite | Migrating Babylon.js code to Lite, converting a Babylon.js playground or sample, translating Babylon.js classes into Lite factory functions, or checking whether a Babylon.js project can move to Lite. |
| [`lite-port-from-threejs`](skills/lite-port-from-threejs/SKILL.md) | Babylon Lite | Migrating a three.js app, example or snippet to Babylon Lite, replacing three.js in a project, or translating three.js classes and GLSL shaders into Lite equivalents. |
| [`lite-port-shadertoy`](skills/lite-port-shadertoy/SKILL.md) | Babylon Lite | Converting a GLSL fragment shader, Shadertoy or GLSL Sandbox effect, or a fullscreen procedural background to WebGPU, or when a GLSL shader produces errors or an upside-down image after conversion to WGSL. |
| [`lite-postprocess`](skills/lite-postprocess/SKILL.md) | Babylon Lite | Rendering a scene through an offscreen target, chaining image effects, adding antialiasing, ambient occlusion, neon/emissive glow, or lens aberration, or drawing a procedural fullscreen WGSL effect or website header backdrop without scene geometry. |
| [`lite-scene-composition`](skills/lite-scene-composition/SKILL.md) | Babylon Lite | Arranging a scene graph, creating geometry, switching camera projection, selecting meshes from pointer input, or replacing Babylon.js MeshBuilder, TransformNode, camera, visibility, or Scene.pick idioms. |
| [`lite-testing`](skills/lite-testing/SKILL.md) | Babylon Lite | Adding automated tests for Lite scene logic, physics, rendering, visual regressions or WebGPU failures. |
| [`lite-ui-and-overlays`](skills/lite-ui-and-overlays/SKILL.md) | Babylon Lite | Building menus, buttons, health bars, name tags, tooltips, score text, 2D sprite games, move/rotate/scale handles, or accessible descriptions for a Lite scene, or when porting Babylon.js GUI, SpriteManager or GizmoManager code. |
| [`lite-wgsl-shaders`](skills/lite-wgsl-shaders/SKILL.md) | Babylon Lite | Writing a custom vertex/fragment shader, animating shader parameters, extending PBR or Standard shading without replacing it, loading a Babylon Node Material, or drawing directly from compute storage buffers with custom render pipelines in a WebGPU-only Lite scene. |
| [`lite-xr`](skills/lite-xr/SKILL.md) | Babylon Lite | Adding "Enter VR" or "Enter AR" to a Lite scene, handling headset controllers or hands, teleporting the user, or deciding whether Lite or Babylon.js should drive a WebXR app. |
| [`babylonjs-animation`](skills/babylonjs-animation/SKILL.md) | Babylon.js | Playing or blending glTF animation clips, creating property animations, cross-fading character states, masking upper-body animations, posing bones, driving facial morph targets, or when scene.beginAnimation is missing with deep imports. |
| [`babylonjs-asset-loading`](skills/babylonjs-asset-loading/SKILL.md) | Babylon.js | A Babylon.js app loads models or environments, spawns many copies of one model, must work without the Babylon CDN, loads user-dropped files, switches material variants, tracks loading progress or exports a scene to a file. |
| [`babylonjs-audio`](skills/babylonjs-audio/SKILL.md) | Babylon.js | Adding sound effects, music, positional 3D audio, volume buses, audio visualizers, or unmute controls to a Babylon.js scene, or when legacy Sound / Engine.audioEngine code fails browser autoplay policies. |
| [`babylonjs-features-not-in-lite`](skills/babylonjs-features-not-in-lite/SKILL.md) | Babylon.js | A project needs one of these features, when the Lite feature table says "No Lite API found", or when a Babylon.js version of one of them renders nothing, can't find a loader, or reloads an empty scene. |
| [`babylonjs-getting-started`](skills/babylonjs-getting-started/SKILL.md) | Babylon.js | An app must run without WebGPU, needs a feature that has no Babylon Lite API, or already uses Babylon.js, and when a Babylon.js scene renders nothing, meshes are invisible, picking or animations silently do nothing, or a loader can't find a plugin, or when debugging a Babylon.js scene with the Inspector. |
| [`babylonjs-gui`](skills/babylonjs-gui/SKILL.md) | Babylon.js | Adding menus, HUDs, health bars, name tags, in-world screens or VR-friendly controls to a Babylon.js scene, when GUI clicks or mesh labels don't work, or when a Babylon Lite app needs UI. |
| [`babylonjs-materials-lighting`](skills/babylonjs-materials-lighting/SKILL.md) | Babylon.js | A Babylon.js scene looks flat, too dark or washed out, PBR objects look black or mirror-like, textures look wrong, shadows are missing, clipped, blocky or acne-covered, or when lighting a Babylon.js product viewer, game or architectural scene. |
| [`babylonjs-navigation`](skills/babylonjs-navigation/SKILL.md) | Babylon.js | Adding NPC pathfinding, click-to-move navigation, crowd steering, dynamic obstacles, or baked navmeshes to a Babylon.js scene. |
| [`babylonjs-particles`](skills/babylonjs-particles/SKILL.md) | Babylon.js | Adding fire, smoke, sparks, trails, explosions, or large GPU particle clouds to a Babylon.js scene, when GPU particles fail to render with deep imports, or when loading a Node Particle Editor graph in Babylon.js. |
| [`babylonjs-performance`](skills/babylonjs-performance/SKILL.md) | Babylon.js | A Babylon.js scene has low FPS, too many draw calls, many copies of one object, slow startup or a large bundle, or when tuning a Babylon.js WebGPU or WebGL app for production. |
| [`babylonjs-physics`](skills/babylonjs-physics/SKILL.md) | Babylon.js | Adding gravity, rigid bodies, collisions, trigger volumes, joints, raycasts, or physical characters to a Babylon.js scene, when scene.enablePhysics is missing with deep imports, or when animated or teleported bodies stop moving in Physics V2. |
| [`babylonjs-postprocess`](skills/babylonjs-postprocess/SKILL.md) | Babylon.js | Adding bloom, emissive glow, hover/selection outlines, ambient occlusion, depth of field, or cinematic color grading to a Babylon.js WebGPU or WebGL2 scene, or when HighlightLayer renders nothing because stencil is missing. |
| [`babylonjs-shaders-and-compute`](skills/babylonjs-shaders-and-compute/SKILL.md) | Babylon.js | A Babylon.js project needs a custom shader or material, a shader that works on both WebGPU and WebGL, code injected into a built-in material, a Node Material Editor graph, GPU compute or a custom fullscreen effect. |
| [`babylonjs-xr`](skills/babylonjs-xr/SKILL.md) | Babylon.js | Adding immersive-vr or immersive-ar to a Babylon.js scene, targeting current WebXR headsets, placing AR content, handling XR controllers or testing XR without hardware. |
<!-- skills:end -->

## Install

The quickest way is the installer CLI ([`web3d-skills`](packages/cli/README.md)). It copies the skill
folders for every supported tool, or the ones you pick, and never overwrites files you changed:

```bash
npx web3d-skills install                    # project scope, all tools
npx web3d-skills install --target claude --scope user --only "web-3d-*,lite-*"
```

Or install directly from GitHub / by hand:

| Tool | Install as a plugin or extension | Or copy skill folders to |
|---|---|---|
| GitHub Copilot CLI | `copilot plugin install RaananW/Web3DSkills` | `.github/skills/` (project) or `~/.copilot/skills/` (user) |
| GitHub Copilot in VS Code | Agent plugin from this repository | `.github/skills/` |
| Claude Code | `/plugin marketplace add RaananW/Web3DSkills`, then `/plugin install web3d-skills@web3d-skills` | `.claude/skills/` or `~/.claude/skills/` |
| OpenAI Codex | — | `.agents/skills/` or `~/.agents/skills/` |
| Cursor | — | `.agents/skills/` or `.cursor/skills/` |
| Gemini CLI | `gemini extensions install https://github.com/RaananW/Web3DSkills` | `.agents/skills/` or `.gemini/skills/` |
| Chat assistants without skills | Attach or fetch [`llms-full.txt`](llms-full.txt) (all skills) or [`llms.txt`](llms.txt) (index) | — |

### MCP server (optional)

[`packages/mcp`](packages/mcp/README.md) is an MCP server that answers from the `@babylonjs/lite`
version installed in your project, so it stays correct even when the skills target another version.
Tools: `search_babylon_lite_api`, `get_babylon_lite_api` (full declarations, closest real names for
invented ones), `validate_babylon_code` (type-check, forbidden-pattern scan, and compiling WGSL inline
in Lite shader calls), `validate_wgsl` (Chrome's Tint compiler through Dawn, no GPU needed, with naga as
fallback; it builds Lite's shader-material, compute and effect code exactly as Lite does) and
`recommend_babylon_engine`. It exposes every skill as a `babylon-skill://<name>` resource, and workflow
prompts (start a Lite scene, port from Babylon.js or three.js, write a WGSL material) that load the
matching skills. Configure it with `npx web3d-skills mcp --target <tool> --write`, or add it directly:

```json
{ "mcpServers": { "web3d-skills": { "command": "npx", "args": ["-y", "web3d-skills-mcp"] } } }
```

See [`packages/mcp/README.md`](packages/mcp/README.md) for running from a local clone. The server is
also published to the Official MCP Registry as `io.github.RaananW/web3d-skills`, and the plugin
manifests (`mcp.json`, `.mcp.json`, and `gemini-extension.json`) automatically register
`web3d-skills-mcp`.

When copying, take whole folders from [`skills/`](skills/). Install at least `babylon-core-rules`,
because the other skills assume its rules. Skills only refer to each other by name, so any subset
works.

## How correctness is enforced

Agents copy what skills show them, so every example is checked:

- **Type-checked code.** Every `ts` code block and every `.ts` file in `assets/` is compiled against
  the pinned `@babylonjs/lite`, `@babylonjs/core`, and `@underglass/*` versions
  (`pnpm check:snippets`).
- **Real WebGPU rendering.** Every skill with a runnable `assets/index.html` demo is rendered in
  headless WebGPU Chrome (`pnpm smoke`) to catch runtime and shader regressions.
- **Generated API facts.** The `lite-api-reference` skill and the Lite feature-status table are
  generated from the installed package's type definitions (`pnpm gen:api-index`), not written by hand.
- **Forbidden APIs.** The linter rejects three.js, the `BABYLON` global, raw WebGL/WebGPU setup and
  Babylon.js idioms in Lite code (`pnpm lint:skills`).
- **Version ranges.** Each skill declares the engine versions it was verified against. Bumping a
  pinned engine fails the lint until affected skills are re-verified.
- **Automatic updates.** A daily workflow pins the newest engine releases, regenerates the API
  reference and opens a PR. It re-verifies unaffected skills automatically and flags the rest, with
  reasons taken from the API diff, type errors and the changelog. See
  [Keeping skills up to date](CONTRIBUTING.md#keeping-skills-up-to-date).
- **Spec compliance and size budgets.** Frontmatter follows the Agent Skills spec. `SKILL.md` stays
  under 500 lines and about 5,000 tokens, and links can't point outside their own skill.

## Develop

Requires Node.js 20+ and pnpm.

```bash
pnpm install
pnpm check            # typecheck, unit tests, lint, snippet type-check, generated-file drift
pnpm smoke            # render every skill example with assets/index.html in WebGPU Chrome (needs a GPU)
pnpm smoke:published  # smoke-test published npx web3d-skills (all targets) and npx web3d-skills-mcp over stdio
pnpm gen:api-index    # regenerate Lite API reference + feature status after bumping @babylonjs/lite
pnpm update:engines   # bump engines to the latest releases, re-verify skills, write .cache/engine-update-report.md
pnpm eval             # run eval prompts through Copilot CLI with/without skills and MCP, grade the answers
pnpm build:adapters   # regenerate plugin manifests, GEMINI.md, llms*.txt and the table above
pnpm build:showcase   # build the interactive GitHub Pages showcase site in examples/showcase/dist
```

Names, owner and URLs live only in [`config/project.json`](config/project.json). See
[CHANGELOG.md](CHANGELOG.md) for release history,
[CONTRIBUTING.md](CONTRIBUTING.md) to add or change a skill,
[Versioning and stability](CONTRIBUTING.md#versioning-and-stability) for the SemVer contract, or
[CONTRIBUTING.md#releasing](CONTRIBUTING.md#releasing) to cut a release.

## License

[Apache-2.0](LICENSE), the same license as Babylon.js and Babylon Lite.
