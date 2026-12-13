import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { RootsListChangedNotificationSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import {
    evaluateProbes,
    findForbidden,
    loadSkills,
    skillDescription,
    skillName,
    typecheckUnits,
    type ApiEntry,
    type CodeEngine,
    type FeatureProbe,
} from "@babylon-skills/shared";
import { bundleRoot, findPackageDir, ProjectContext, searchApi, serverVersion, suggestNames } from "./context.ts";
import { extractLiteShaders } from "./extract.ts";
import { registerPrompts } from "./prompts.ts";
import {
    LiteOptionsError,
    loadLiteKit,
    loadWgslBackend,
    unavailableMessage,
    validateLiteShader,
    validateModule,
    type ComputeBindingCall,
    type LiteShaderKind,
    type LiteValidation,
    type WgslBackendPreference,
} from "./wgsl.ts";

const INSTRUCTIONS = `Tools for writing GPU/3D web code with Babylon Lite (@babylonjs/lite, preferred) or Babylon.js (@babylonjs/core).
Babylon Lite has no classes and its API differs from Babylon.js, so never guess Lite names:
1. Use search_babylon_lite_api to find functions, then get_babylon_lite_api for exact signatures and option fields.
2. Run validate_babylon_code on every code block before presenting it, and fix all reported problems. It also compiles WGSL written inline in createShaderMaterial, createComputeShader and createEffectWrapper calls.
3. Run validate_wgsl on WGSL that isn't inline in such a call (separate .wgsl files, strings built at runtime).
4. Use recommend_babylon_engine when it is unclear whether Lite supports what the user needs.
Answers come from the @babylonjs/lite version installed in the user's project when there is one.`;

const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });

function computeBinding(value: Record<string, unknown>): ComputeBindingCall {
    const { helper, name, options } = value;
    if (typeof helper !== "string" || typeof name !== "string" || !options || typeof options !== "object") throw new Error(`Each compute binding needs { helper, name, options }; got ${JSON.stringify(value)}.`);
    return { helper, name, options: options as Record<string, unknown> };
}

function formatEntry(entry: ApiEntry): string {
    const sigs = entry.signatures.map((s) => `  ${s}`).join("\n");
    return `- ${entry.name} (${entry.kind}, ${entry.category})${entry.deprecated ? " DEPRECATED" : ""}${entry.summary ? `: ${entry.summary}` : ""}\n${sigs}`;
}

export interface ServerOptions {
    /** WGSL compiler: Dawn, naga, or Dawn with naga as fallback (default; overridable with BABYLON_SKILLS_WGSL_VALIDATOR). */
    wgslBackend?: WgslBackendPreference;
}

/**
 * Create the server. Without `projectRoot`, the project is the first workspace root the client reports
 * (MCP roots), else the working directory. Plugin hosts often start servers in the plugin directory,
 * so roots matter there.
 */
export function createServer(projectRoot?: string, options: ServerOptions = {}): McpServer {
    const server = new McpServer({ name: "web3d-skills", version: serverVersion }, { instructions: INSTRUCTIONS });
    let current: ProjectContext | undefined;
    let rootsRoot: string | undefined;
    let rootsStale = true;
    server.server.setNotificationHandler(RootsListChangedNotificationSchema, async () => {
        rootsStale = true;
    });
    const context = async (): Promise<ProjectContext> => {
        if (!projectRoot && rootsStale && server.server.getClientCapabilities()?.roots) {
            rootsStale = false;
            try {
                const { roots } = await server.server.listRoots();
                const dirs = roots.filter((r) => r.uri.startsWith("file:")).map((r) => fileURLToPath(r.uri));
                rootsRoot = dirs.find((d) => findPackageDir(d, "@babylonjs/lite")?.startsWith(d)) ?? dirs[0];
            } catch {
                rootsRoot = undefined;
            }
        }
        const root = projectRoot ?? rootsRoot ?? process.cwd();
        if (current?.projectRoot !== root) current = new ProjectContext(root);
        return current;
    };
    const versionNote = (ctx: ProjectContext): string =>
        `@babylonjs/lite ${ctx.apiIndex().version} (${ctx.lite.origin === "project" ? "installed in this project" : "bundled with the server; the project has no @babylonjs/lite"})`;

    server.registerTool(
        "search_babylon_lite_api",
        {
            title: "Search the Babylon Lite API",
            description:
                "Find @babylonjs/lite exports by name or topic (e.g. 'shadow directional', 'thin instances', 'compute storage buffer'). Returns signatures and one-line docs from the installed version.",
            inputSchema: { query: z.string().min(1).describe("Words or a partial identifier"), limit: z.number().int().min(1).max(50).optional() },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ query, limit }) => {
            const ctx = await context();
            const results = searchApi(ctx.apiIndex().entries, query, limit ?? 15);
            if (!results.length) return text(`No @babylonjs/lite exports match "${query}" in ${versionNote(ctx)}. Try other words; the feature may not exist in Lite.`);
            return text(`${versionNote(ctx)}: ${results.length} match(es)\n\n${results.map(formatEntry).join("\n")}`);
        },
    );

    server.registerTool(
        "get_babylon_lite_api",
        {
            title: "Get Babylon Lite declarations",
            description:
                "Get the full TypeScript declarations (including doc comments and every option field) of @babylonjs/lite exports by exact name. Unknown names return the closest real exports.",
            inputSchema: { names: z.array(z.string().min(1)).min(1).max(20) },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ names }) => {
            const ctx = await context();
            const all = ctx.apiIndex().entries.map((e) => e.name);
            const parts = names.map((name) => {
                const decl = ctx.declarationText(name);
                if (decl) return `## ${name}\n\n\`\`\`ts\n${decl}\n\`\`\``;
                return `## ${name}\n\nNot an export of ${versionNote(ctx)}. Closest exports: ${suggestNames(name, all).join(", ")}.`;
            });
            return text(parts.join("\n\n"));
        },
    );

    server.registerTool(
        "validate_babylon_code",
        {
            title: "Validate Babylon code",
            description:
                "Type-check a complete TypeScript module against the Babylon packages installed in the project, flag forbidden patterns (three.js, the BABYLON global, raw WebGL/WebGPU setup, Babylon.js idioms in Lite code), and compile WGSL written inline in Lite's createShaderMaterial, createComputeShader and createEffectWrapper calls. Call before presenting code.",
            inputSchema: {
                code: z.string().min(1).describe("A complete ES module including its imports"),
                engine: z.enum(["lite", "babylonjs"]).optional().describe("Defaults to lite unless the code imports @babylonjs/core"),
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ code, engine }) => {
            const ctx = await context();
            const resolved: CodeEngine = engine ?? (/["']@babylonjs\/core/.test(code) ? "babylonjs" : "lite");
            const tsx = /from\s*["'](?:react|@underglass\/react)["']/.test(code);
            const forbidden = findForbidden(code, resolved).map((h) => `line ${h.line}: ${h.rule.message} (found \`${h.match}\`)`);
            const diagnostics = typecheckUnits(
                [{ source: "snippet", line: 1, code, engine: resolved, inPlace: false, tsx }],
                ctx.snippetCacheDir(resolved, code),
                ctx.compilerOptions(resolved, code, tsx),
            );
            const all = ctx.apiIndex().entries.map((e) => e.name);
            const typeErrors = diagnostics.map((d) => {
                const first = d.message.split("\n")[0]!;
                const missing = /has no exported member (?:named )?'([^']+)'/.exec(first)?.[1];
                const hint = missing && resolved === "lite" && !/Did you mean/.test(first) ? ` Closest Lite exports: ${suggestNames(missing, all).join(", ")}.` : "";
                return `line ${d.line}:${d.column}: ${first}${hint}`;
            });
            const wgsl = resolved === "lite" ? await checkInlineWgsl(ctx, code) : { problems: [], notes: [] };
            const notes = wgsl.notes.length ? `\n\nNotes:\n${wgsl.notes.map((n) => `- ${n}`).join("\n")}` : "";
            const count = forbidden.length + typeErrors.length + wgsl.problems.length;
            if (!count) return text(`OK: no problems found (${resolved === "lite" ? versionNote(ctx) : "Babylon.js"}).${notes}`);
            const out = [
                forbidden.length ? `Forbidden patterns:\n${forbidden.map((f) => `- ${f}`).join("\n")}` : "",
                typeErrors.length ? `Type errors:\n${typeErrors.map((e) => `- ${e}`).join("\n")}` : "",
                wgsl.problems.length ? `Shader errors:\n${wgsl.problems.map((e) => `- ${e}`).join("\n")}` : "",
            ].filter(Boolean);
            return text(`${count} problem(s). Fix them before presenting the code.\n\n${out.join("\n\n")}${notes}`);
        },
    );

    /** Compile WGSL that is statically readable from Lite shader calls in `code`, reporting positions in `code`. */
    const checkInlineWgsl = async (ctx: ProjectContext, code: string): Promise<{ problems: string[]; notes: string[] }> => {
        const { shaders, skipped } = extractLiteShaders(code);
        const problems: string[] = [];
        const notes = skipped.map((s) => `WGSL in ${s.call} (line ${s.line}) was not compiled: ${s.reason}. Run validate_wgsl on the final strings.`);
        if (!shaders.length) return { problems, notes };
        const status = await loadWgslBackend(options.wgslBackend);
        if (!status.backend) return { problems, notes: [...notes, unavailableMessage(status)] };
        const kit = await loadLiteKit(ctx.lite.liteDir);
        let compiled = 0;
        for (const shader of shaders) {
            let result: LiteValidation;
            try {
                result = await validateLiteShader(status.backend, kit, shader.kind, shader.input);
            } catch (e) {
                if (e instanceof LiteOptionsError) problems.push(`line ${shader.line}: ${shader.call}: ${e.message}`);
                else notes.push(`WGSL in ${shader.call} (line ${shader.line}) was not compiled: ${e instanceof Error ? e.message : String(e)}`);
                continue;
            }
            compiled++;
            for (const p of result.problems) {
                const loc = p.slot ? shader.locations[p.slot] : undefined;
                if (loc && p.line !== undefined && p.column !== undefined) {
                    const line = loc.line + p.line - 1;
                    const column = p.line === 1 ? loc.column + p.column - 1 : p.column;
                    problems.push(`line ${line}:${column}${loc.exact ? "" : " (approximate: the string has escape sequences)"}: ${p.severity} in ${p.slot} of ${shader.call}: ${p.message}`);
                } else problems.push(`line ${shader.line}: ${p.severity} in ${shader.call}: ${p.message}`);
            }
            notes.push(...result.notes);
        }
        if (compiled) notes.push(`Compiled WGSL in ${compiled} Lite shader call(s) with ${status.backend.label}${status.backend.name === "dawn" ? "" : " (entry points and bind-group layouts not checked)"}.`);
        return { problems, notes: [...new Set(notes)] };
    };

    server.registerTool(
        "validate_wgsl",
        {
            title: "Validate WGSL",
            description:
                "Compile WGSL with a real WebGPU shader compiler (Tint, as in Chrome; naga as fallback) and report errors with line and column. Targets: a standalone module, or the code Lite builds for createShaderMaterial (with its generated prelude: shaderSystem, shaderUniforms, VertexInput, samplers, defines), createComputeShader or createEffectWrapper. Lite targets also check entry points and bind-group layouts. Pass the same strings and declarations you pass to Lite.",
            inputSchema: {
                target: z
                    .enum(["module", "shader-material", "compute", "effect"])
                    .optional()
                    .describe("What the WGSL is for. Inferred from the fields given: vertexSource/fragmentSource -> shader-material, computeSource -> compute, fragmentWGSL -> effect, code -> module"),
                code: z.string().optional().describe("A complete standalone WGSL module (target module)"),
                vertexSource: z.string().optional().describe("createShaderMaterial vertexSource (entry point mainVertex)"),
                fragmentSource: z.string().optional().describe("createShaderMaterial fragmentSource (entry point mainFragment)"),
                attributes: z.array(z.string()).optional().describe("createShaderMaterial attributes, e.g. [\"position\", \"normal\", \"uv\"]"),
                uniforms: z
                    .array(z.union([z.string(), z.object({ name: z.string(), type: z.string() }).passthrough()]))
                    .optional()
                    .describe("createShaderMaterial uniforms: system names like \"worldViewProjection\" or { name, type } for custom ones"),
                samplers: z.array(z.union([z.string(), z.object({ name: z.string() }).passthrough()])).optional().describe("createShaderMaterial samplers"),
                storageBuffers: z.array(z.object({ name: z.string(), type: z.string() })).optional().describe("createShaderMaterial storageBuffers"),
                defines: z.record(z.string(), z.union([z.boolean(), z.number()])).optional().describe("createShaderMaterial defines"),
                attributeFormats: z.record(z.string(), z.string()).optional().describe("Formats passed to setShaderAttributeFormats, e.g. { position: \"float32x4\" }"),
                computeSource: z.string().optional().describe("createComputeShader computeSource"),
                entryPoint: z.string().optional().describe("createComputeShader entryPoint (default main)"),
                automaticLayout: z.boolean().optional().describe("createComputeShader automaticLayout"),
                bindings: z
                    .array(z.record(z.string(), z.unknown()))
                    .optional()
                    .describe(
                        'Bindings, checked against the shader the way Lite builds its pipeline layout. compute: one { helper, name, options } per binding helper call, e.g. { "helper": "computeStorageBufferBinding", "name": "data", "options": { "group": 0, "binding": 0, "access": "read-write" } }. effect: the EffectBindingLayout objects passed to createEffectWrapper.',
                    ),
                fragmentWGSL: z.string().optional().describe("createEffectWrapper fragmentWGSL (entry point effectFragment)"),
                vertexWGSL: z.string().optional().describe("createEffectWrapper vertexWGSL, if you replace the default fullscreen vertex shader"),
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async (args) => {
            const target =
                args.target ??
                (args.vertexSource !== undefined || args.fragmentSource !== undefined ? "shader-material" : args.computeSource !== undefined ? "compute" : args.fragmentWGSL !== undefined ? "effect" : "module");
            const required: Record<typeof target, string[]> = {
                module: ["code"],
                "shader-material": ["vertexSource", "fragmentSource", "attributes"],
                compute: ["computeSource"],
                effect: ["fragmentWGSL"],
            };
            const missing = required[target].filter((k) => args[k as keyof typeof args] === undefined);
            if (missing.length) return text(`Missing ${missing.join(", ")} for target "${target}".`);
            const status = await loadWgslBackend(options.wgslBackend);
            if (!status.backend) return text(unavailableMessage(status));
            const backend = status.backend;
            let result: LiteValidation;
            let built = "";
            try {
                if (target === "module") result = await validateModule(backend, args.code!);
                else {
                    const ctx = await context();
                    const kit = await loadLiteKit(ctx.lite.liteDir);
                    const input =
                        target === "shader-material"
                            ? { vertexSource: args.vertexSource!, fragmentSource: args.fragmentSource!, attributes: args.attributes!, uniforms: args.uniforms, samplers: args.samplers, storageBuffers: args.storageBuffers, defines: args.defines, attributeFormats: args.attributeFormats }
                            : target === "compute"
                              ? { computeSource: args.computeSource!, entryPoint: args.entryPoint, automaticLayout: args.automaticLayout, bindings: args.bindings?.map(computeBinding) }
                              : { fragmentWGSL: args.fragmentWGSL!, vertexWGSL: args.vertexWGSL, bindings: args.bindings };
                    result = await validateLiteShader(backend, kit, target as LiteShaderKind, input);
                    built = ` as Lite builds it for ${{ "shader-material": "createShaderMaterial", compute: "createComputeShader", effect: "createEffectWrapper" }[target as LiteShaderKind]} (@babylonjs/lite ${kit.version}${ctx.lite.origin === "project" ? " from this project" : ", bundled"})`;
                }
            } catch (e) {
                return text(e instanceof Error ? e.message : String(e));
            }
            const notes = [...result.notes];
            if (target !== "module" && !result.pipelinesChecked) notes.push("Entry points and bind-group layouts were not checked: that needs the Dawn compiler (the optional `webgpu` package).");
            const notesText = notes.length ? `\n\nNotes:\n${notes.map((n) => `- ${n}`).join("\n")}` : "";
            const errors = result.problems.filter((p) => p.severity === "error");
            const header = errors.length ? `${errors.length} error(s)` : "OK: no errors";
            if (!result.problems.length) return text(`${header}. Compiled with ${backend.label}${built}.${notesText}`);
            const lines = result.problems.map((p) => {
                const where = p.slot ? `${p.slot} line ${p.line}:${p.column}` : "pipeline";
                const excerpt = p.excerpt ? `\n${p.excerpt.replace(/^/gm, "    ")}` : "";
                return `- ${where}: ${p.severity}: ${p.message}${excerpt}`;
            });
            return text(`${header}. Compiled with ${backend.label}${built}.\n\n${lines.join("\n")}${notesText}`);
        },
    );

    server.registerTool(
        "recommend_babylon_engine",
        {
            title: "Recommend Babylon Lite or Babylon.js",
            description:
                "Decide between Babylon Lite and Babylon.js for a list of required features, using the exports of the installed @babylonjs/lite rather than documentation.",
            inputSchema: {
                features: z.array(z.string().min(1)).describe("Required features in plain words, e.g. 'point light shadows', 'WebXR', 'GUI buttons'"),
                needsWebGL: z.boolean().optional().describe("True if the app must run in browsers without WebGPU"),
                existingEngine: z.enum(["none", "lite", "babylonjs", "other"]).optional(),
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ features, needsWebGL, existingEngine }) => {
            const ctx = await context();
            const probes = (JSON.parse(readFileSync(join(bundleRoot, "config", "feature-probes.json"), "utf8")) as { probes: FeatureProbe[] }).probes;
            const results = evaluateProbes(ctx.apiIndex(), probes);
            const lines: string[] = [];
            const missing: string[] = [];
            const stopWords = new Set(["and", "for", "with", "the", "from", "into", "over", "not", "use", "using", "via", "without", "that", "this", "all", "interactive", "live", "real", "time", "browser", "web"]);
            const tokenize = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !stopWords.has(w));
            for (const feature of features) {
                const featureWords = new Set(tokenize(feature));
                const probe = results
                    .map((r) => {
                        const probeWords = tokenize(r.probe.feature);
                        const overlap = probeWords.filter((w) => featureWords.has(w)).length;
                        return { r, overlap, score: overlap * 10 + (probeWords.length ? overlap / probeWords.length : 0) };
                    })
                    .filter((m) => m.overlap > 0)
                    .sort((a, b) => b.score - a.score)[0]?.r;
                const related = searchApi(ctx.apiIndex().entries, feature, 4).map((e) => e.name);
                if (probe) {
                    const status = probe.status === "available" ? `available (${probe.found.join(", ")})` : probe.status === "by-design" ? "not planned in Lite (by design)" : "no Lite API found";
                    if (probe.status !== "available") missing.push(feature);
                    lines.push(`- ${feature}: ${status}. Babylon.js: ${probe.probe.babylonjs}.${related.length ? ` Related Lite exports: ${related.join(", ")}.` : ""}`);
                } else {
                    if (!related.length) missing.push(feature);
                    lines.push(`- ${feature}: no known feature entry; ${related.length ? `related Lite exports: ${related.join(", ")} (verify with get_babylon_lite_api)` : "no related Lite exports found"}.`);
                }
            }
            let decision: string;
            if (existingEngine === "lite" || existingEngine === "babylonjs") decision = `Keep ${existingEngine === "lite" ? "Babylon Lite" : "Babylon.js"}; it is already in the project.`;
            else if (existingEngine === "other") decision = "The project uses another engine. Don't add Babylon alongside it; ask the user before porting.";
            else if (needsWebGL) decision = "Use Babylon.js: Babylon Lite is WebGPU-only and has no WebGL fallback.";
            else if (missing.length) decision = `Use Babylon.js, or Babylon Lite if these can be dropped or built another way: ${missing.join(", ")}.`;
            else decision = "Use Babylon Lite: every requested feature has a Lite API.";
            return text(`${decision}\n\nChecked against ${versionNote(ctx)}:\n${lines.join("\n")}`);
        },
    );

    const skills = loadSkills(join(bundleRoot, "skills")).skills;
    server.registerResource(
        "babylon-skill",
        new ResourceTemplate("babylon-skill://{name}", {
            list: () => ({
                resources: skills.map((s) => ({ uri: `babylon-skill://${skillName(s)}`, name: skillName(s), description: skillDescription(s), mimeType: "text/markdown" })),
            }),
        }),
        { title: "Babylon skill", description: "SKILL.md of a Babylon skill", mimeType: "text/markdown" },
        async (uri, variables) => {
            const skill = skills.find((s) => skillName(s) === variables.name);
            if (!skill) throw new Error(`Unknown skill: ${String(variables.name)}`);
            return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: skill.raw }] };
        },
    );

    registerPrompts(server, skills);

    return server;
}
