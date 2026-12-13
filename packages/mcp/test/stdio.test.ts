/**
 * Build the package and drive dist/main.js with plain node over stdio, as `npx web3d-skills-mcp` would.
 * This also proves nothing but protocol messages reaches stdout (the WGSL compiler is native code).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { bundleRoot } from "../src/context.ts";

const packageDir = join(bundleRoot, "packages", "mcp");
const dist = join(packageDir, "dist");

beforeAll(() => {
    execFileSync(process.execPath, [join(bundleRoot, "node_modules", "tsx", "dist", "cli.mjs"), join(packageDir, "build.ts")], { stdio: "pipe" });
}, 60_000);

describe("built package", () => {
    it("contains the entry point, skills and config", () => {
        expect(readFileSync(join(dist, "main.js"), "utf8").startsWith("#!/usr/bin/env node\n")).toBe(true);
        for (const file of ["server.js", "skills/babylon-core-rules/SKILL.md", "config/feature-probes.json", "config/project.json"]) expect(existsSync(join(dist, file)), file).toBe(true);
    });

    it("serves over stdio with plain node and exits when the client disconnects", async () => {
        const transport = new StdioClientTransport({ command: process.execPath, args: [join(dist, "main.js"), "--project", bundleRoot], stderr: "pipe" });
        const client = new Client({ name: "e2e", version: "0.0.0" });
        await client.connect(transport);
        const { tools } = await client.listTools();
        expect(tools.map((t) => t.name).sort()).toEqual(["get_babylon_lite_api", "recommend_babylon_engine", "search_babylon_lite_api", "validate_babylon_code", "validate_wgsl"]);
        const wgsl = await client.callTool({ name: "validate_wgsl", arguments: { code: "@fragment fn f() -> @location(0) vec4f { return vec4f(y); }" } });
        expect((wgsl.content as { text: string }[])[0]!.text).toMatch(/^1 error\(s\)[\s\S]*code line 1:\d+/);
        const code = readFileSync(join(bundleRoot, "skills", "lite-postprocess", "assets", "main.ts"), "utf8");
        const checked = await client.callTool({ name: "validate_babylon_code", arguments: { code } });
        expect((checked.content as { text: string }[])[0]!.text).toMatch(/^OK[\s\S]*Compiled WGSL in 1 Lite shader call/);
        const pid = transport.pid!;
        await client.close();
        await expect.poll(() => isRunning(pid), { timeout: 5_000 }).toBe(false);
    }, 60_000);

    it("validates Lite code from an empty cwd without @webgpu/types installed", async () => {
        const cleanDir = mkdtempSync(join(tmpdir(), "web3d-mcp-clean-"));
        try {
            const transport = new StdioClientTransport({ command: process.execPath, args: [join(dist, "main.js")], cwd: cleanDir, stderr: "pipe" });
            const client = new Client({ name: "e2e-clean", version: "0.0.0" });
            await client.connect(transport);
            const checked = await client.callTool({
                name: "validate_babylon_code",
                arguments: {
                    code: 'import { createBox, createEngine } from "@babylonjs/lite";\nexport async function init(canvas: HTMLCanvasElement) { const e = await createEngine(canvas); return createBox(e, { size: 1 }); }\n',
                },
            });
            expect((checked.content as { text: string }[])[0]!.text).toMatch(/^OK: no problems found/);
            await client.close();
        } finally {
            rmSync(cleanDir, { recursive: true, force: true });
        }
    }, 60_000);
});

function isRunning(pid: number): boolean {
    try {
        process.kill(pid, 0);
        return true;
    } catch {
        return false;
    }
}
