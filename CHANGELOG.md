# Changelog

All notable changes to Web3D Skills (`web3d-skills` and `web3d-skills-mcp`) are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres
to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) as defined in
[Versioning and stability](CONTRIBUTING.md#versioning-and-stability).

## [Unreleased]

## [1.0.0] - 2026-12-15

### Added
- Three procedural 3D world showcase demos authored with GPT-6.3 Astra: **Sunken Archipelago**
  (`examples/showcase/archipelago`), **Neo-Kyoto Rain Alley** (`examples/showcase/neo-kyoto`), and
  **Red Canyon Outpost** (`examples/showcase/canyon-outpost`).
- External-contributor CI pipelines and guardrails:
  - PR `packages` (build + pack + offline `pnpm smoke:published --local --skip-registry`), `showcase`
    (`pnpm build:showcase`), and `compat` (Node 22 Linux + Node 24 Windows `pnpm test`) jobs plus
    PR concurrency cancellation in `.github/workflows/ci.yml`.
  - `.github/workflows/security.yml` running `actions/dependency-review-action@v5` on PRs and
    CodeQL (`javascript-typescript`) on push, PRs, and weekly schedule.
  - Skill prompt-hygiene lint rules (`prompt-hygiene/hidden-unicode` and
    `prompt-hygiene/remote-shell-exec`) in `packages/shared/src/lint.ts`.
  - `.github/CODEOWNERS`, `.github/PULL_REQUEST_TEMPLATE.md`, and `.github/ISSUE_TEMPLATE/` forms.
- `CHANGELOG.md` and explicit SemVer/stability contract covering skill names, CLI commands/flags,
  MCP tool/resource/prompt contracts, and `preview` skill policy (`CONTRIBUTING.md`, `README.md`).
- Preview stability metadata (`metadata.stability: "preview"`) and upstream-tracking notes on
  `web-3d-html-in-canvas` (tracking the evolving WICG HTML-in-Canvas browser standard).
- Published package smoke-test runner (`pnpm smoke:published`) that exercises the published
  `web3d-skills` CLI across all targets and `web3d-skills-mcp` over real stdio MCP.
- Upgraded `tools/run-evals.ts` (`pnpm eval`) to discover the macOS Copilot SDK CLI binary, link
  `@underglass/*` and React packages for HIC/Underglass evals, support TSX grading, and enforce an
  optional `--min-pass-rate` release gate.

### Changed
- Upgraded `@underglass/core` and `@underglass/react` from `0.9.0` to stable `1.1.0` (`1.0.0`
  SemVer stability + `1.1.0` `effectTransition`, `effectHandover`, 12 built-in transition effects,
  `defineTransitionEffect`, `<Presence>` effect transitions, and `CanvasState` types) across the
  workspace and showcase demos; graduated `web-3d-underglass-ui` from `preview` to stable and
  updated `web-3d-underglass-ui` and `babylon-core-rules` for the `1.1.0` API.
- Upgraded `@underglass/html-in-canvas-polyfill` from `0.5.0` to stable `1.0.0` in the workspace and
  showcase app, and updated `web-3d-html-in-canvas` and `web-3d-underglass-ui` for `1.0.0`
  cross-browser, SSR-safe, SVG/shadow-root, and worker-transfer capabilities.

### Fixed
- Fixed `web3d-skills-mcp` `validate_babylon_code` failing with
  `Cannot find type definition file for '@webgpu/types'` when run via `npx` from a project directory
  without `@webgpu/types` installed, fixed brownfield `@babylonjs/core` and `@underglass/*` module
  resolution when `@babylonjs/lite` is not in the project, and added automatic TSX support for
  React/Underglass snippets.
- Clarified `controller.enable()`'s inline return type (`mode: "gpu" | "dom" | "admitting" | "disposed"`)
  and the `parameters` + required `EffectPolicy` fields (`bounds`, `interaction`, `media`,
  `fallback`, `time`) for built-in Underglass effects (`ripple`, `chromatic`, `dissolve`) in
  `web-3d-underglass-ui`.

## [0.1.4] - 2026-12-13

### Changed
- Made **Underglass (`@underglass/*`)** the default framework for HTML-in-Canvas (HIC) across
  `babylon-core-rules`, `web-3d-underglass-ui`, `web-3d-html-in-canvas`, and `web-3d-visual-polish`,
  with raw Babylon Lite `createHtmlTexture` scoped to non-interactive HTML mapped onto arbitrary 3D
  world geometry.
- Folded verified API and runtime findings back into `lite-csg` (0-vertex BSP results,
  `removeFromScene` GPU disposal, shadow caster re-registration) and `web-3d-underglass-ui`
  (`budgets.pixels` CSS-pixel units vs. 4× bitmap cap, `<Presence>`/`setTransform` lifecycle guards,
  inert focus restoration, `enable()` vs. `onStatusChange`, opaque overlapping cards).

### Added
- **HTML-in-Canvas Transitions Studio** showcase demo (`examples/showcase/hic-transitions`), authored
  by Claude Opus 5.5 (`@underglass/react` 0.9.0 + React 19 + Tint-validated custom WGSL).
- **Interactive CSG Boolean Sculptor** showcase demo (`examples/showcase/csg-sculptor`), authored by
  Claude Sonnet 5.5 (`@babylonjs/lite` 1.44.0 BSP CSG + PBR + SSAO + GLB export).
- Documented the release workflow in `CONTRIBUTING.md`, `AGENTS.md`, and `README.md`, and protected
  `v*` release tags with a GitHub repository tag ruleset.

## [0.1.3] - 2026-12-13

### Added
- `web-3d-website-backgrounds` skill for 3D website headers, transparent-canvas hero models,
  invisible shadow catchers (`setShadowOnly`), scroll choreography, mouse parallax, and multi-canvas
  pages.
- `babylonjs-postprocess` skill covering `DefaultRenderingPipeline`, `GlowLayer`, `HighlightLayer`,
  `SelectionOutlineLayer`, and `SSAO2RenderingPipeline`.
- **3D Website Hero Header** showcase demo (`examples/showcase/hero-header`).

### Changed
- Expanded `lite-lights-shadows`, `lite-postprocess`, and `web-3d-visual-polish` for studio 3-point
  lighting, softboxes, `setShadowOnly`, emissive glow, chromatic aberration, and website hero polish.

## [0.1.2] - 2026-12-10

### Added
- Completed 46 skills covering Babylon Lite, Babylon.js 9 (`babylonjs-animation`, `babylonjs-audio`,
  `babylonjs-navigation`, `babylonjs-particles`, `babylonjs-physics`, etc.), Underglass, and
  engine-agnostic Web 3D experience design.
- **Foundry Physics Forge** showcase demo (`examples/showcase/physics-forge`, GPT-5.6 Sol,
  Babylon.js 9 + Havok V2 + AudioEngineV2).
- **GPU-Driven Plasma Reactor** showcase demo (`examples/showcase/indirect-swarm`, Claude Opus 5.5,
  Babylon Lite compute stream compaction + `drawIndirect` + HDR bloom).

## [0.1.1] - 2026-12-10

### Added
- Live GitHub Pages showcase (`examples/showcase/`) with Visual Polish Studio, WebGPU Compute Wave
  Field, HTML-in-Canvas 3D Orbital Console, and Underglass GPU-Presented React UI.
- Enabled `mcpPublished: true` to generate `mcp.json`, `.mcp.json`, and `gemini-extension.json`
  `mcpServers` entries automatically.

### Fixed
- Refined Underglass skill guidance after diagnosing live GPU admission and DOM fallback behavior.

## [0.1.0] - 2026-12-10

### Added
- Initial public release of `web3d-skills` CLI, `web3d-skills-mcp` MCP server (with Dawn/Tint WGSL
  validation, API lookup, TypeScript validation, skill resources, and workflow prompts), Official
  MCP Registry manifest (`server.json`), and automated OIDC release workflow.
