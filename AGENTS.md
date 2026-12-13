# Agent instructions for this repository

This repository publishes Web3D Agent Skills for Babylon Lite, Babylon.js and Underglass. When working here:

- `skills/` is the only hand-written source of skill content. Everything listed under "Generated
  files" in CONTRIBUTING.md is produced by `pnpm gen:api-index` and `pnpm build:adapters`. Regenerate
  those files instead of editing them.
- Follow CONTRIBUTING.md for skill naming, frontmatter, code-fence flags and version bumps.
- Verify every engine API against the installed type definitions in `node_modules/@babylonjs/lite`,
  `node_modules/@babylonjs/core` and `node_modules/@underglass/*` before writing it into a skill.
- Run `pnpm check` before finishing. It must pass.
- When asked to re-verify skills after an engine update, follow "Re-verifying a skill" in
  CONTRIBUTING.md. To bump engines, use `pnpm update:engines` rather than editing versions by hand.
- When asked to cut a release, follow "Releasing" in CONTRIBUTING.md (bump all four version files,
  run `pnpm build:adapters` and `pnpm check`, commit on `main`, and push an annotated `vX.Y.Z` tag).
- The repository lives at https://github.com/RaananW/Web3DSkills. Keep names, owner and URLs only in
  `config/project.json`.
