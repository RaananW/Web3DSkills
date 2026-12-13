/**
 * End-to-end smoke test against the PUBLISHED npm packages (`web3d-skills` and `web3d-skills-mcp`)
 * and the Official MCP Registry, running in an isolated temp directory outside the workspace.
 *
 *   pnpm smoke:published [--version 0.1.4|latest] [--local]
 */
import { execFileSync, spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { loadProjectConfig } from "@babylon-skills/shared";
import { repoRoot } from "./lib/output.ts";

const config = loadProjectConfig(repoRoot);
const rawArgs = process.argv.slice(2);
const { values } = parseArgs({
    args: rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs,
    options: {
        version: { type: "string", default: config.version },
        local: { type: "boolean", default: false },
        "skip-registry": { type: "boolean", default: false },
    },
});

const version = values.version!;
const useLocal = values.local!;
const skipRegistry = values["skip-registry"]!;
const cliPkg = `${config.packages.cli}@${version}`;
const mcpPkg = `${config.packages.mcp}@${version}`;
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
const localCliBin = join(repoRoot, "packages", "cli", "dist", "main.js");
const localMcpBin = join(repoRoot, "packages", "mcp", "dist", "main.js");

const EXPECTED_TOOLS = [
    "search_babylon_lite_api",
    "get_babylon_lite_api",
    "validate_babylon_code",
    "validate_wgsl",
    "recommend_babylon_engine",
];
const EXPECTED_PROMPTS = [
    "start-lite-scene",
    "port-babylonjs-to-lite",
    "port-threejs-to-babylon",
    "port-shadertoy-to-lite",
    "write-lite-wgsl-material",
];

function assert(cond: unknown, msg: string): asserts cond {
    if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

function runCli(args: string[], cwd: string): string {
    const cmd = useLocal ? process.execPath : npxCmd;
    const fullArgs = useLocal ? [localCliBin, ...args] : ["-y", cliPkg, ...args];
    return execFileSync(cmd, fullArgs, {
        cwd,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 120_000,
    });
}

interface JsonRpcResponse {
    jsonrpc: "2.0";
    id?: number;
    result?: Record<string, unknown>;
    error?: { code: number; message: string };
}

class StdioMcpClient {
    private proc: ChildProcessWithoutNullStreams;
    private nextId = 1;
    private buffer = "";
    private stderr = "";
    private pending = new Map<number, { resolve: (r: Record<string, unknown>) => void; reject: (e: Error) => void; timer: NodeJS.Timeout }>();

    constructor(command: string, args: string[], cwd: string) {
        this.proc = spawn(command, args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
        this.proc.stdout.setEncoding("utf8");
        this.proc.stderr.setEncoding("utf8");
        this.proc.stderr.on("data", (chunk: string) => {
            this.stderr += chunk;
        });
        this.proc.stdout.on("data", (chunk: string) => {
            this.buffer += chunk;
            let idx: number;
            while ((idx = this.buffer.indexOf("\n")) !== -1) {
                const line = this.buffer.slice(0, idx).trim();
                this.buffer = this.buffer.slice(idx + 1);
                if (!line) continue;
                let msg: JsonRpcResponse;
                try {
                    msg = JSON.parse(line) as JsonRpcResponse;
                } catch {
                    continue;
                }
                if (msg.id !== undefined) {
                    const entry = this.pending.get(msg.id);
                    if (entry) {
                        clearTimeout(entry.timer);
                        this.pending.delete(msg.id);
                        if (msg.error) entry.reject(new Error(`MCP error ${msg.error.code}: ${msg.error.message}`));
                        else entry.resolve(msg.result ?? {});
                    }
                }
            }
        });
        this.proc.on("exit", (code) => {
            for (const [, entry] of this.pending) {
                clearTimeout(entry.timer);
                entry.reject(new Error(`MCP server exited early (code ${code}). stderr: ${this.stderr.slice(-400)}`));
            }
            this.pending.clear();
        });
    }

    request(method: string, params: Record<string, unknown> = {}, timeoutMs = 45_000): Promise<Record<string, unknown>> {
        const id = this.nextId++;
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.pending.delete(id);
                reject(new Error(`MCP request "${method}" timed out after ${timeoutMs}ms. stderr: ${this.stderr.slice(-400)}`));
            }, timeoutMs);
            this.pending.set(id, { resolve, reject, timer });
            this.proc.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
        });
    }

    notify(method: string, params: Record<string, unknown> = {}): void {
        this.proc.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method, params })}\n`);
    }

    async close(): Promise<void> {
        this.proc.stdin.end();
        await new Promise<void>((resolve) => {
            const timer = setTimeout(() => {
                this.proc.kill("SIGKILL");
                resolve();
            }, 3000);
            this.proc.once("exit", () => {
                clearTimeout(timer);
                resolve();
            });
            this.proc.kill("SIGTERM");
        });
    }
}

async function main(): Promise<void> {
    const work = mkdtempSync(join(tmpdir(), "web3d-smoke-pub-"));
    try {
        console.log(`=== 1. Testing published CLI: ${cliPkg} ===`);
        const reportedVersion = runCli(["--version"], work).trim();
        if (version !== "latest") assert(reportedVersion === version, `expected CLI version ${version}, got ${reportedVersion}`);
        console.log(`  ok  --version -> ${reportedVersion}`);

        const listOut = runCli(["list"], work);
        assert(listOut.includes("babylon-core-rules"), "list output missing babylon-core-rules");
        assert(listOut.includes("web-3d-underglass-ui"), "list output missing web-3d-underglass-ui");
        assert(listOut.includes("lite-csg"), "list output missing lite-csg");
        console.log("  ok  list");

        const targetFolders: Record<string, string> = {
            copilot: ".github/skills",
            claude: ".claude/skills",
            codex: ".agents/skills",
            cursor: ".agents/skills",
            gemini: ".agents/skills",
            agents: ".agents/skills",
        };
        for (const [target, relFolder] of Object.entries(targetFolders)) {
            const dir = join(work, `t-${target}`);
            mkdirSync(dir, { recursive: true });
            runCli(["install", "--target", target, "--scope", "project", "--dir", dir], work);
            assert(existsSync(join(dir, ...relFolder.split("/"), "babylon-core-rules", "SKILL.md")), `${target}: missing babylon-core-rules`);
            assert(existsSync(join(dir, ...relFolder.split("/"), "web-3d-underglass-ui", "SKILL.md")), `${target}: missing web-3d-underglass-ui`);
            console.log(`  ok  install --target ${target} -> ${relFolder}`);
        }

        // Combined --target all + --only + update + uninstall + mcp --write
        const allDir = join(work, "t-all");
        mkdirSync(allDir, { recursive: true });
        runCli(["install", "--target", "all", "--scope", "project", "--dir", allDir], work);
        assert(existsSync(join(allDir, ".claude", "skills", "babylon-core-rules", "SKILL.md")), "all: missing .claude/skills");
        assert(existsSync(join(allDir, ".agents", "skills", "babylon-core-rules", "SKILL.md")), "all: missing .agents/skills");
        console.log("  ok  install --target all -> shared .claude/skills + .agents/skills");

        const onlyDir = join(work, "t-only");
        mkdirSync(onlyDir, { recursive: true });
        runCli(["install", "--target", "copilot", "--only", "lite-csg", "--dir", onlyDir], work);
        assert(existsSync(join(onlyDir, ".github", "skills", "babylon-core-rules", "SKILL.md")), "only: core rules must always install");
        assert(existsSync(join(onlyDir, ".github", "skills", "lite-csg", "SKILL.md")), "only: lite-csg missing");
        assert(!existsSync(join(onlyDir, ".github", "skills", "lite-audio", "SKILL.md")), "only: unexpected lite-audio installed");
        const upd = runCli(["update", "--target", "copilot", "--dir", onlyDir], work);
        assert(upd.includes("unchanged"), `update expected unchanged, got: ${upd}`);
        runCli(["uninstall", "--target", "copilot", "--dir", onlyDir], work);
        assert(!existsSync(join(onlyDir, ".github", "skills", "lite-csg", "SKILL.md")), "uninstall did not remove lite-csg");
        console.log("  ok  --only, update, and uninstall lifecycle");

        const mcpCfgDir = join(work, "t-mcp-cfg");
        mkdirSync(mcpCfgDir, { recursive: true });
        runCli(["mcp", "--target", "copilot", "--dir", mcpCfgDir, "--write"], work);
        const copilotMcp = join(mcpCfgDir, ".github", "mcp.json");
        assert(existsSync(copilotMcp), "mcp --target copilot --write did not create .github/mcp.json");
        assert(readFileSync(copilotMcp, "utf8").includes(config.packages.mcp), ".github/mcp.json missing mcp package");
        runCli(["mcp", "--target", "claude", "--dir", mcpCfgDir, "--write"], work);
        assert(existsSync(join(mcpCfgDir, ".mcp.json")), "mcp --target claude --write did not create .mcp.json");
        runCli(["mcp", "--target", "codex", "--dir", mcpCfgDir, "--write"], work);
        assert(existsSync(join(mcpCfgDir, ".codex", "config.toml")), "mcp --target codex --write did not create .codex/config.toml");
        console.log("  ok  mcp --write (copilot, claude, codex)");

        console.log(`\n=== 2. Testing ${useLocal ? "local" : "published"} MCP server: ${useLocal ? localMcpBin : mcpPkg} ===`);
        const mcpDir = join(work, "mcp-cwd");
        mkdirSync(mcpDir, { recursive: true });
        const client = new StdioMcpClient(useLocal ? process.execPath : npxCmd, useLocal ? [localMcpBin] : ["-y", mcpPkg], mcpDir);
        try {
            const init = await client.request("initialize", {
                protocolVersion: "2024-11-05",
                capabilities: {},
                clientInfo: { name: "web3d-smoke-published", version: "1.0.0" },
            });
            const serverInfo = init.serverInfo as { name?: string; version?: string } | undefined;
            assert(serverInfo?.name === "web3d-skills", `unexpected serverInfo: ${JSON.stringify(serverInfo)}`);
            if (version !== "latest") assert(serverInfo?.version === version, `expected MCP version ${version}, got ${serverInfo?.version}`);
            client.notify("notifications/initialized");
            console.log(`  ok  initialize -> ${serverInfo.name}@${serverInfo.version}`);

            const toolsRes = (await client.request("tools/list")) as { tools: Array<{ name: string }> };
            const toolNames = new Set(toolsRes.tools.map((t) => t.name));
            for (const expected of EXPECTED_TOOLS) assert(toolNames.has(expected), `missing MCP tool: ${expected}`);
            console.log(`  ok  tools/list (${toolsRes.tools.length} tools)`);

            const resList = (await client.request("resources/list")) as { resources: Array<{ uri: string }> };
            assert(resList.resources.length >= 48, `expected >= 48 skill resources, got ${resList.resources.length}`);
            const readRes = (await client.request("resources/read", { uri: "babylon-skill://web-3d-underglass-ui" })) as { contents: Array<{ text?: string }> };
            assert(readRes.contents[0]?.text?.includes("Underglass"), "resources/read returned unexpected content");
            console.log(`  ok  resources/list (${resList.resources.length}) + resources/read`);

            const promptsRes = (await client.request("prompts/list")) as { prompts: Array<{ name: string }> };
            const promptNames = new Set(promptsRes.prompts.map((p) => p.name));
            for (const expected of EXPECTED_PROMPTS) assert(promptNames.has(expected), `missing MCP prompt: ${expected}`);
            const promptGet = (await client.request("prompts/get", { name: "start-lite-scene", arguments: { goal: "rotating cube" } })) as { messages: Array<{ content: { text: string } }> };
            assert(promptGet.messages[0]?.content.text.includes("rotating cube"), "prompts/get missing goal text");
            console.log(`  ok  prompts/list (${promptsRes.prompts.length}) + prompts/get`);

            const callText = async (name: string, args: Record<string, unknown>): Promise<string> => {
                const res = (await client.request("tools/call", { name, arguments: args })) as { content: Array<{ text?: string }> };
                return res.content.map((c) => c.text ?? "").join("\n");
            };

            const searchOut = await callText("search_babylon_lite_api", { query: "createBox", limit: 5 });
            assert(searchOut.includes("createBox"), `search_babylon_lite_api missing createBox: ${searchOut}`);
            console.log("  ok  search_babylon_lite_api");

            const getOut = await callText("get_babylon_lite_api", { names: ["createBox"] });
            assert(getOut.includes("function createBox("), `get_babylon_lite_api missing declaration: ${getOut}`);
            console.log("  ok  get_babylon_lite_api");

            const recOut = await callText("recommend_babylon_engine", { features: ["PBR materials", "WebXR"] });
            assert(recOut.includes("Use Babylon Lite"), `recommend_babylon_engine unexpected: ${recOut}`);
            console.log("  ok  recommend_babylon_engine");

            const wgslOk = await callText("validate_wgsl", {
                target: "module",
                code: "@compute @workgroup_size(1) fn main() {}",
            });
            assert(wgslOk.startsWith("OK: no errors"), `validate_wgsl valid failed: ${wgslOk}`);
            const wgslBad = await callText("validate_wgsl", {
                target: "module",
                code: "@compute @workgroup_size(1) fn main() { let x: f32 = 1u; }",
            });
            assert(!wgslBad.startsWith("OK:"), `validate_wgsl invalid should report errors: ${wgslBad}`);
            console.log("  ok  validate_wgsl (valid + error detection)");

            const validLite = await callText("validate_babylon_code", {
                code: 'import { createBox, createEngine } from "@babylonjs/lite";\nexport async function init(canvas: HTMLCanvasElement) { const e = await createEngine(canvas); return createBox(e, { size: 1 }); }\n',
            });
            assert(validLite.startsWith("OK: no problems found"), `validate_babylon_code valid failed: ${validLite}`);
            const badThree = await callText("validate_babylon_code", {
                code: 'import * as THREE from "three";\nconsole.log(THREE);\n',
            });
            assert(badThree.includes("Forbidden patterns"), `validate_babylon_code failed to flag three.js: ${badThree}`);
            console.log("  ok  validate_babylon_code (valid Lite + forbidden three.js)");
        } finally {
            await client.close();
        }

        if (!skipRegistry) {
            console.log("\n=== 3. Checking Official MCP Registry listing ===");
            const serverJson = JSON.parse(readFileSync(join(repoRoot, "server.json"), "utf8")) as { name: string };
            const regRes = await fetch(`https://registry.modelcontextprotocol.io/v0.1/servers?search=${encodeURIComponent(serverJson.name)}`, {
                signal: AbortSignal.timeout(15_000),
            });
            assert(regRes.ok, `MCP Registry returned HTTP ${regRes.status}`);
            const regData = (await regRes.json()) as { servers?: Array<{ server?: { name?: string; version?: string } }> };
            const matching = (regData.servers ?? []).filter((s) => s.server?.name === serverJson.name);
            assert(matching.length > 0, `MCP Registry does not list ${serverJson.name}`);
            const versions = matching.map((m) => m.server?.version).filter(Boolean);
            console.log(`  ok  Official MCP Registry lists ${serverJson.name} (versions: ${versions.join(", ")})`);
        }

        console.log("\nAll package smoke checks passed.");
    } finally {
        rmSync(work, { recursive: true, force: true });
    }
}

await main();
