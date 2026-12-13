# Contributing

## Add or change a skill

1. Create `skills/<name>/SKILL.md`. Name it `lite-*` for Babylon Lite, `babylonjs-*` for
   Babylon.js, or without a prefix when it covers both engines.
2. Start from this frontmatter:

   ```yaml
   ---
   name: lite-example
   description: What the skill covers, with the keywords people use. Use when <the situations that should trigger it>.
   license: Apache-2.0
   metadata:
     engine: lite                      # lite | babylonjs | both
     babylon-lite: ">=1.43.0 <1.44.0"  # versions you verified against (babylonjs: for Babylon.js)
     last-verified: "2026-12-02"
   ---
   ```

3. Write imperative, tool-neutral Markdown. Don't mention specific agents, tool names or slash
   commands. Refer to other skills by name in backticks, not by link.
4. Verify every API against `node_modules/@babylonjs/lite/index.d.ts` or `@babylonjs/core`. Don't
   rely on docs or memory, because both lag behind the packages.
5. Add `evals/<name>.yaml` with at least three realistic prompts that don't name the exact function,
   plus the Lite exports a correct answer must use (`uses`, `usesAny`) or avoid (`avoids`).
   `pnpm check:evals` validates them, and `pnpm eval --skills <name>` runs them through a real agent.
6. Run `pnpm check`.

## Evals

`pnpm eval` runs each prompt through the Copilot CLI in a fresh temporary project (with the engines
installed and an isolated `COPILOT_HOME`) under the conditions `none`, `skills`, `mcp` and
`skills+mcp`. It grades the answer's code: does it import the right engine, compile against the pinned
packages, avoid forbidden patterns and use the expected APIs? Results and per-answer files go to
`.cache/evals/<run>/`. Runs use AI credits, so filter with `--skills`, `--per-skill` and `--model`.

## Code blocks

- `ts` blocks are compiled as standalone ES modules. Include imports, and wrap startup code in
  `async function main()`.
- `ts no-check` marks an intentional fragment. It skips compilation but still runs the forbidden-API
  scan.
- `ts foreign` marks code that isn't Babylon code, such as three.js source being ported. It skips
  both checks. Use it only in porting skills.
- `engine=babylonjs` or `engine=lite` sets the engine of a block in a skill that covers both.
- Prefer a complete, runnable file in `assets/` over a long block. Asset `.ts` files are compiled too.

## Keeping skills up to date

Babylon Lite releases about twice a week, so updates are automated. The
[Engine update workflow](.github/workflows/engine-update.yml) runs daily, and `pnpm update:engines`
runs the same steps locally:

1. Picks the newest stable `@babylonjs/lite` and `@babylonjs/core` releases that are at least one day
   old (`--min-age-days`), and pins them exactly.
2. Diffs the Lite public API, reads the Lite changelog between the versions, regenerates the API
   reference and feature status, and type-checks every skill.
3. Classifies each skill:
   - **Already covered**: its verified range includes the new versions, and no API it uses was removed
     or changed.
   - **Re-verified automatically**: its code compiles, no Lite symbol it mentions was removed, changed
     or named in the changelog, and no breaking change touched a module it uses. Its range is widened
     and `last-verified` is bumped.
   - **Needs review**: any of those signals fired. The range is still widened so the PR is complete,
     but the PR is a draft labelled `needs-skill-review`, with the reasons and a ready-made agent
     prompt in its description.
4. Opens or refreshes a single PR on the `automation/engine-update` branch.

Skills with `range-policy: "pinned"` (content generated per version, like `lite-api-reference`) move
their range to the new minor instead of widening it.

Automatic re-verification is a heuristic: it proves the code still compiles and that nothing the skill
names changed, not that every sentence is still true. Reviewers should still skim the changelog
section of each update PR.

### Re-verifying a skill

1. Read the reasons in the PR description and open the linked changelog PRs.
2. Check every API and behavior the skill describes against
   `node_modules/@babylonjs/lite/index.d.ts` (or `@babylonjs/core`), not docs or memory.
3. Fix the prose, code blocks and `assets/`. If a change is big enough, split the skill or add one.
4. Keep the widened range only if the skill is now correct for the whole range. Otherwise raise its
   lower bound.
5. Set `metadata.last-verified` to today, run `pnpm check` (and `pnpm smoke` on a machine with a GPU
   when examples changed), then mark the PR ready.

### Bumping an engine by hand

Run `pnpm update:engines --lite <version> --core <version>`, then follow the report it writes to
`.cache/engine-update-report.md`.

### Other things that drift (check quarterly)

- The [Agent Skills specification](https://agentskills.io/specification), including frontmatter rules
  enforced in `packages/shared/src/lint.ts`.
- Plugin and extension formats: [Agent Plugins](https://agent-plugins.org) (`plugin.json`), the
  Copilot CLI and Claude Code marketplace formats, and Gemini CLI extensions. Generated by
  `tools/build-adapters.ts`.
- Skill discovery folders listed in the README install table and in `packages/cli/src/targets.ts`.
- `config/feature-probes.json`: add probes for new Lite modules that appear under "Added" in update
  PRs.

Tooling dependencies (TypeScript, Vite, Vitest and so on) are updated by Dependabot. The engines are
excluded there because they need skill re-verification.

## Versioning and stability

Starting with `1.0.0`, `web3d-skills` and `web3d-skills-mcp` follow [Semantic Versioning](https://semver.org/):

- **Stable public contract (breaking changes require a major version bump):**
  - Skill identifiers (`skills/<name>/` and frontmatter `name`)—existing skills are never silently
    renamed or deleted; deprecated skills remain with a notice for at least one minor release.
  - CLI commands (`install`, `update`, `uninstall`, `list`, `mcp`), options (`--target`, `--scope`,
    `--only`, `--dir`, `--dry-run`, `--force`, `--write`, `--help`, `--version`), and target IDs
    (`copilot`, `claude`, `codex`, `cursor`, `gemini`, `agents`, `all`).
  - MCP tool names and required input schemas (`search_babylon_lite_api`, `get_babylon_lite_api`,
    `validate_babylon_code`, `validate_wgsl`, `recommend_babylon_engine`), resource URI template
    (`babylon-skill://<name>`), and workflow prompt names (`start-lite-scene`,
    `port-babylonjs-to-lite`, `port-threejs-to-babylon`, `port-shadertoy-to-lite`,
    `write-lite-wgsl-material`).
- **Additive changes (minor version bump):** new skills, new CLI options/targets, new optional MCP
  tool parameters, new prompts, and updated engine support ranges.
- **Fixes and refinements (patch version bump):** wording clarifications, bug fixes, showcase
  updates, and upstream bug-fix/patch re-verifications.
- **Preview skills (`metadata.stability: "preview"`):** skills that track pre-1.0 upstream APIs or
  evolving browser standards—currently `web-3d-underglass-ui` (`@underglass/*` `0.9.x`) and
  `web-3d-html-in-canvas` (WICG HTML-in-Canvas)—may revise guidance in minor releases as their
  upstream APIs stabilize.

Every release must summarize user-visible changes in [`CHANGELOG.md`](CHANGELOG.md).

## Releasing

Release tags (`v*`) are protected by a repository tag ruleset so only repository admins can create,
move, or delete them.

1. Move entries from `[Unreleased]` into a dated `[X.Y.Z]` section in `CHANGELOG.md`.
2. Bump `"version"` to `X.Y.Z` in all four files:
   - `config/project.json`
   - `packages/cli/package.json`
   - `packages/mcp/package.json`
   - `server.json` (both top-level `version` and `packages[0].version`)
3. Run `pnpm build:adapters` to regenerate plugin manifests, MCP configs, `README.md`, `GEMINI.md`,
   and `llms*.txt` with the new version.
4. Run `pnpm check` (and `pnpm build:showcase` if `examples/showcase/` changed).
5. Commit the changes on `main`, create an annotated tag, and push both:

   ```bash
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin main vX.Y.Z
   ```

Pushing a `v*` tag triggers [`.github/workflows/release.yml`](.github/workflows/release.yml), which:

- verifies all four version files match the tag and `packages/mcp/package.json#mcpName` matches
  `server.json#name`;
- runs `pnpm check`, packs and smoke-tests both npm tarballs outside the workspace, and validates
  `server.json` with a cosign-verified `mcp-publisher` binary;
- publishes `web3d-skills` and `web3d-skills-mcp` to npm with `--provenance` (via npm OIDC Trusted
  Publishing, or `NPM_TOKEN` fallback);
- publishes `server.json` to the Official MCP Registry via GitHub OIDC;
- creates the GitHub Release `vX.Y.Z` with generated release notes.

To test the release pipeline without publishing, trigger the **Release** workflow manually
(`workflow_dispatch`) with `dry_run: true`. Pushing changes under `examples/showcase/` to `main`
separately triggers [`.github/workflows/pages.yml`](.github/workflows/pages.yml) to redeploy the
GitHub Pages showcase.

## Generated files

Don't edit these by hand. CI fails when they drift:
`skills/lite-api-reference/references/*`, `skills/choose-babylon-engine/references/lite-feature-status.md`,
`plugin.json`, `.claude-plugin/*`, `.github/plugin/marketplace.json`, `gemini-extension.json`,
`GEMINI.md`, `llms.txt`, `llms-full.txt`, the skill table in `README.md`, and, once the MCP server is
published, `mcp.json` and `.mcp.json`.

## MCP server

`packages/mcp` reuses `packages/shared`. Its tests (`pnpm test`) also compile, with a real WGSL compiler,
every Lite shader call in the skills whose WGSL is a static string, so shader examples must build the
way Lite builds them. `pnpm --filter web3d-skills-mcp build` bundles it to `packages/mcp/dist/` with
the skills and config.

Plugin manifests don't register the server until it is on npm. To publish, follow the checklist in
[packages/mcp/README.md](packages/mcp/README.md), then set `"mcpPublished": true` in
`config/project.json` and run `pnpm build:adapters`. That adds `mcp.json` (Agent Plugins), `.mcp.json`
(Claude Code) and `mcpServers` in `gemini-extension.json`, all running `npx -y <packages.mcp>@<version>`.
While it is `false`, `pnpm check:adapters` fails if those files exist.
