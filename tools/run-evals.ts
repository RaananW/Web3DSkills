/**
 * Run eval prompts through a real agent (Copilot CLI) under different conditions and grade the answers.
 *
 *   pnpm eval [--model gpt-5.6-luna,claude-sonnet-5.5] [--conditions none,skills,skills+mcp]
 *             [--skills lite-materials,lite-compute] [--per-skill 1] [--concurrency 4] [--timeout 600]
 *   pnpm eval --regrade .cache/evals/<run>    re-grade stored answers with the current grader (no model calls)
 *
 * Conditions (each run gets a fresh temp project with the Babylon packages installed and an isolated COPILOT_HOME,
 * so personal skills, instructions and plugins never leak in):
 *   none        no skills, no MCP: the agent only has the installed package.
 *   skills      skills/ copied to .github/skills/.
 *   mcp         the web3d-skills MCP server only.
 *   skills+mcp  both.
 * Writes .cache/evals/<run>/results.jsonl and report.md. Needs `gh auth token` to have Copilot access.
 */
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync, appendFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import ts from "typescript";
import { gradeAnswer, parseEvalFile, SNIPPET_COMPILER_OPTIONS, typecheckUnits, type CheckUnit, type EvalCase, type EvalGrade } from "@babylon-skills/shared";
import { relPath, repoRoot } from "./lib/output.ts";

const CONDITIONS = ["none", "skills", "mcp", "skills+mcp"] as const;
type Condition = (typeof CONDITIONS)[number];

const { values } = parseArgs({
    options: {
        model: { type: "string", default: "gpt-5.6-luna" },
        conditions: { type: "string", default: "none,skills,skills+mcp" },
        skills: { type: "string" },
        "per-skill": { type: "string" },
        concurrency: { type: "string", default: "4" },
        timeout: { type: "string", default: "600" },
        "min-pass-rate": { type: "string" },
        copilot: { type: "string" },
        regrade: { type: "string" },
    },
});
let models = values.model!.split(",").map((m) => m.trim()).filter(Boolean);
let conditions = values.conditions!.split(",").map((c) => c.trim()) as Condition[];
for (const c of conditions) if (!CONDITIONS.includes(c)) throw new Error(`Unknown condition "${c}" (use ${CONDITIONS.join(", ")})`);
const onlySkills = values.skills?.split(",").map((s) => s.trim());
const perSkill = values["per-skill"] ? Number(values["per-skill"]) : Infinity;
const concurrency = Number(values.concurrency);
const timeoutMs = Number(values.timeout) * 1000;
const minPassRate = values["min-pass-rate"] !== undefined ? Number(values["min-pass-rate"]) : undefined;
const copilot = values.copilot ?? process.env.COPILOT_BIN ?? findCopilot();
const token = process.env.GH_TOKEN ?? execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();

interface Job {
    skill: string;
    evalCase: EvalCase;
    condition: Condition;
    model: string;
}
interface Result extends Job {
    answer: string;
    grade: EvalGrade;
    skillsInvoked: string[];
    mcpCalls: string[];
    durationMs: number;
    error?: string;
}

let runId = new Date().toISOString().replace(/[:.]/g, "-");

// Grade like a real Vite + WebGPU + React/Underglass project would compile.
const GRADE_OPTIONS: ts.CompilerOptions = {
    ...SNIPPET_COMPILER_OPTIONS,
    jsx: ts.JsxEmit.ReactJSX,
    types: ["@webgpu/types", "vite/client"],
};
const grade = (answer: string, evalCase: EvalCase): EvalGrade =>
    gradeAnswer(answer, evalCase.expect, (units: CheckUnit[]) => typecheckUnits(units, join(repoRoot, ".cache", "eval-snippets"), GRADE_OPTIONS));

if (values.regrade) {
    const dir = values.regrade;
    const stored = readFileSync(join(dir, "results.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Result);
    const regraded = stored.map((r) => ({ ...r, grade: grade(r.answer, r.evalCase) }));
    models = [...new Set(regraded.map((r) => r.model))];
    conditions = [...new Set(regraded.map((r) => r.condition))].sort((a, b) => CONDITIONS.indexOf(a) - CONDITIONS.indexOf(b));
    runId = `${dir.split("/").filter(Boolean).at(-1)} (re-graded)`;
    writeFileSync(join(dir, "results-regraded.jsonl"), regraded.map((r) => JSON.stringify(r)).join("\n") + "\n");
    writeFileSync(join(dir, "report-regraded.md"), renderReport(regraded));
    console.log(`${renderSummaryTable(regraded)}\nReport: ${join(dir, "report-regraded.md")}`);
    process.exit(0);
}

const jobs: Job[] = [];
for (const file of readdirSync(join(repoRoot, "evals")).filter((f) => f.endsWith(".yaml")).sort()) {
    if (onlySkills && !onlySkills.includes(file.slice(0, -".yaml".length))) continue;
    const evals = parseEvalFile(readFileSync(join(repoRoot, "evals", file), "utf8"), file);
    if (onlySkills && !onlySkills.includes(evals.skill)) continue;
    for (const evalCase of evals.cases.slice(0, perSkill)) for (const model of models) for (const condition of conditions) jobs.push({ skill: evals.skill, evalCase, condition, model });
}

const outDir = join(repoRoot, ".cache", "evals", runId);
mkdirSync(outDir, { recursive: true });
console.log(`Running ${jobs.length} job(s) (${models.join(", ")} × ${conditions.join(", ")}) with concurrency ${concurrency}. Output: ${relPath(outDir)}`);

const results: Result[] = [];
let next = 0;
await Promise.all(
    Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
        while (next < jobs.length) {
            const job = jobs[next++]!;
            const result = await runJob(job);
            results.push(result);
            appendFileSync(join(outDir, "results.jsonl"), `${JSON.stringify(result)}\n`);
            const failed = result.grade.checks.filter((c) => !c.pass).map((c) => c.name);
            console.log(`${result.grade.pass ? "pass" : "FAIL"}  ${job.model}  ${job.condition.padEnd(10)}  ${job.skill}/${job.evalCase.id}${failed.length ? `  [${failed.join(", ")}]` : ""}${result.error ? `  error: ${result.error}` : ""}`);
        }
    }),
);
writeFileSync(join(outDir, "report.md"), renderReport(results));
console.log(`\n${renderSummaryTable(results)}\nReport: ${relPath(join(outDir, "report.md"))}`);

if (minPassRate !== undefined && Number.isFinite(minPassRate)) {
    const gated = results.filter((r) => r.condition !== "none");
    const target = gated.length ? gated : results;
    const rate = target.length ? target.filter((r) => r.grade.pass).length / target.length : 0;
    if (rate < minPassRate) {
        console.error(`Eval gate failed: pass rate ${(rate * 100).toFixed(1)}% < required ${(minPassRate * 100).toFixed(1)}%.`);
        process.exit(1);
    }
}

async function runJob(job: Job): Promise<Result> {
    const started = Date.now();
    const work = mkdtempSync(join(tmpdir(), "babylon-eval-"));
    const project = join(work, "project");
    const home = join(work, "home");
    mkdirSync(join(project, "node_modules", "@babylonjs"), { recursive: true });
    mkdirSync(join(project, "node_modules", "@underglass"), { recursive: true });
    mkdirSync(home);
    const packages = ["lite", "core", "gui", "loaders", "materials", "inspector", "serializers", "havok"];
    const deps: Record<string, string> = {};
    for (const pkg of packages) {
        symlinkSync(join(repoRoot, "node_modules", "@babylonjs", pkg), join(project, "node_modules", "@babylonjs", pkg));
        deps[`@babylonjs/${pkg}`] = "*";
    }
    const underglassPkgs = ["core", "react", "html-in-canvas-polyfill"];
    for (const pkg of underglassPkgs) {
        const src = join(repoRoot, "node_modules", "@underglass", pkg);
        if (existsSync(src)) {
            symlinkSync(src, join(project, "node_modules", "@underglass", pkg));
            deps[`@underglass/${pkg}`] = "*";
        }
    }
    for (const pkg of ["react", "react-dom"]) {
        const src = [join(repoRoot, "node_modules", pkg), join(repoRoot, "examples", "showcase", "node_modules", pkg)].find((p) => existsSync(p));
        if (src) {
            symlinkSync(src, join(project, "node_modules", pkg));
            deps[pkg] = "*";
        }
    }
    symlinkSync(join(repoRoot, "node_modules", "@webgpu"), join(project, "node_modules", "@webgpu"));
    writeFileSync(join(project, "package.json"), JSON.stringify({ name: "app", private: true, type: "module", dependencies: deps }, null, 2));
    execFileSync("git", ["init", "-q"], { cwd: project });
    if (job.condition === "skills" || job.condition === "skills+mcp") cpSync(join(repoRoot, "skills"), join(project, ".github", "skills"), { recursive: true });

    const prompt = `${job.evalCase.prompt.trim()}\n\nAnswer with the complete code in one TypeScript code block (a full ES module including imports). Don't create or modify files.`;
    const args = ["-p", prompt, "--model", job.model, "--no-custom-instructions", "--allow-all-tools", "--add-dir", project, "--output-format", "json", "--disable-builtin-mcps"];
    if (job.condition === "mcp" || job.condition === "skills+mcp") {
        const server = { command: join(repoRoot, "node_modules", ".bin", "tsx"), args: [join(repoRoot, "packages", "mcp", "src", "main.ts"), "--project", project], tools: ["*"] };
        args.push("--additional-mcp-config", JSON.stringify({ mcpServers: { "web3d-skills": server } }));
    }

    let stdout = "";
    let error: string | undefined;
    try {
        stdout = await run(copilot, args, project, { ...process.env, COPILOT_HOME: home, GH_TOKEN: token });
    } catch (e) {
        error = (e as Error).message.slice(0, 300);
    }
    const events = stdout.split("\n").flatMap((line) => {
        try {
            return [JSON.parse(line) as { type: string; data?: Record<string, unknown> }];
        } catch {
            return [];
        }
    });
    const messages = events.filter((e) => e.type === "assistant.message").map((e) => String(e.data?.content ?? "")).filter(Boolean);
    const answer = messages.at(-1) ?? "";
    const toolStarts = events.filter((e) => e.type === "tool.execution_start").map((e) => e.data as { toolName: string; arguments?: { skill?: string } });
    const skillsInvoked = toolStarts.filter((t) => t.toolName === "skill").map((t) => t.arguments?.skill ?? "?");
    const mcpCalls = toolStarts.map((t) => t.toolName).filter((n) => /babylon_lite_api|validate_babylon_code|validate_wgsl|recommend_babylon_engine/.test(n));
    const result = grade(answer, job.evalCase);
    writeFileSync(join(outDir, `${job.model}--${job.condition}--${job.skill}--${job.evalCase.id}.md`), `# ${job.skill}/${job.evalCase.id} (${job.condition}, ${job.model})\n\n${job.evalCase.prompt}\n\n---\n\n${answer}\n`);
    rmSync(work, { recursive: true, force: true });
    return { ...job, answer, grade: result, skillsInvoked, mcpCalls, durationMs: Date.now() - started, error };
}

function run(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv): Promise<string> {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        let err = "";
        child.stdout.on("data", (d: Buffer) => (out += d.toString()));
        child.stderr.on("data", (d: Buffer) => (err += d.toString()));
        const timer = setTimeout(() => child.kill("SIGTERM"), timeoutMs);
        child.on("close", (code) => {
            clearTimeout(timer);
            if (code === 0) resolve(out);
            else reject(new Error(`exit ${code}: ${err.trim().split("\n").slice(-3).join(" ")}`));
        });
    });
}

function findCopilot(): string {
    const candidates = [
        join(homedir(), ".copilot-cli"),
        join(homedir(), "Library", "Caches", "copilot-sdk", "cli"),
        join(homedir(), ".cache", "copilot-sdk", "cli"),
    ];
    for (const dir of candidates) {
        if (!existsSync(dir)) continue;
        const versions = readdirSync(dir)
            .filter((v) => existsSync(join(dir, v, "copilot")))
            .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
        if (versions.length) return join(dir, versions.at(-1)!, "copilot");
    }
    return "copilot";
}

function stats(rows: Result[]): { n: number; pass: number; score: number; compiles: number; engine: number; apis: number; skillUse: number; mcpUse: number; secs: number } {
    const n = rows.length || 1;
    const check = (name: string): number => rows.filter((r) => r.grade.checks.find((c) => c.name === name)?.pass ?? true).length / n;
    return {
        n: rows.length,
        pass: rows.filter((r) => r.grade.pass).length / n,
        score: rows.reduce((s, r) => s + r.grade.score, 0) / n,
        compiles: check("compiles"),
        engine: check("engine"),
        apis: check("uses-expected-apis"),
        skillUse: rows.filter((r) => r.skillsInvoked.length).length / n,
        mcpUse: rows.filter((r) => r.mcpCalls.length).length / n,
        secs: rows.reduce((s, r) => s + r.durationMs, 0) / n / 1000,
    };
}

function renderSummaryTable(all: Result[]): string {
    const pct = (v: number): string => `${Math.round(v * 100)}%`;
    let md = "| Model | Condition | Runs | All checks pass | Mean score | Compiles | Right engine | Expected APIs | Used a skill | Used MCP | Avg time |\n|---|---|---|---|---|---|---|---|---|---|---|\n";
    for (const model of models) {
        for (const condition of conditions) {
            const s = stats(all.filter((r) => r.model === model && r.condition === condition));
            md += `| ${model} | ${condition} | ${s.n} | ${pct(s.pass)} | ${s.score.toFixed(2)} | ${pct(s.compiles)} | ${pct(s.engine)} | ${pct(s.apis)} | ${pct(s.skillUse)} | ${pct(s.mcpUse)} | ${s.secs.toFixed(0)}s |\n`;
        }
    }
    return md;
}

function renderReport(all: Result[]): string {
    let md = `# Eval run ${runId}\n\n${renderSummaryTable(all)}\n## Per case\n\n| Skill / case | Model | ${conditions.join(" | ")} |\n|---|---|${conditions.map(() => "---").join("|")}|\n`;
    const keys = [...new Set(all.map((r) => `${r.skill}/${r.evalCase.id}`))].sort();
    for (const key of keys) {
        for (const model of models) {
            const cells = conditions.map((c) => {
                const r = all.find((x) => `${x.skill}/${x.evalCase.id}` === key && x.model === model && x.condition === c);
                if (!r) return "—";
                const failed = r.grade.checks.filter((ch) => !ch.pass).map((ch) => ch.name);
                return r.grade.pass ? "pass" : `fail: ${failed.join(", ")}${r.error ? " (error)" : ""}`;
            });
            md += `| ${key} | ${model} | ${cells.join(" | ")} |\n`;
        }
    }
    md += "\n## Failure details\n\n";
    for (const r of all.filter((x) => !x.grade.pass)) {
        md += `- **${r.skill}/${r.evalCase.id}** (${r.model}, ${r.condition}): ${r.grade.checks.filter((c) => !c.pass).map((c) => `${c.name}${c.detail ? ` — ${c.detail}` : ""}`).join("; ")}${r.error ? `; error: ${r.error}` : ""}\n`;
    }
    return md;
}
