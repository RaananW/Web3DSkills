## Summary

<!-- Briefly describe what this PR adds or fixes. -->

## Checklist

- [ ] Edited hand-written skills only under `skills/` (did not manually edit generated adapters or `llms-full.txt`).
- [ ] Verified every engine API against the installed declarations in `node_modules/@babylonjs/lite`, `node_modules/@babylonjs/core`, or `node_modules/@underglass/*`.
- [ ] Added or updated `evals/<skill>.yaml` when adding or substantially changing a skill.
- [ ] Ran `pnpm build:adapters` (if skill names/descriptions/core rules changed) and `pnpm check` with 0 errors.
- [ ] Did not bump release versions (`config/project.json`, `packages/*/package.json`, `server.json`) — releases are cut separately on `main`.
