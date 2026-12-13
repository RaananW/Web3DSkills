import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { ListRootsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { loadProjectConfig } from "@babylon-skills/shared";
import { createServer, type ServerOptions } from "../src/server.ts";
import { bundleRoot, serverVersion } from "../src/context.ts";

const clients: Client[] = [];

async function connect(projectRoot: string | undefined, options?: ServerOptions, roots?: string[]): Promise<Client> {
    const server = createServer(projectRoot, options);
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "test", version: "0.0.0" }, roots ? { capabilities: { roots: {} } } : {});
    if (roots) client.setRequestHandler(ListRootsRequestSchema, () => ({ roots: roots.map((r) => ({ uri: pathToFileURL(r).href })) }));
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
    clients.push(client);
    return client;
}

let client: Client;

beforeAll(async () => {
    // A directory with no node_modules of its own exercises the walk-up resolution path.
    const project = join(bundleRoot, ".cache", "mcp-test-project");
    mkdirSync(project, { recursive: true });
    client = await connect(project);
});

afterAll(async () => {
    await Promise.all(clients.map((c) => c.close()));
});

const callWith = async (c: Client, name: string, args: Record<string, unknown>): Promise<string> => {
    const result = await c.callTool({ name, arguments: args });
    return (result.content as { text: string }[])[0]!.text;
};
const call = (name: string, args: Record<string, unknown>): Promise<string> => callWith(client, name, args);

const VERTEX = `struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) normal: vec3f,
}
@vertex fn mainVertex(input: VertexInput) -> VertexOutput {
    var out: VertexOutput;
    out.position = shaderSystem.worldViewProjection * vec4f(input.position, 1.0);
    out.normal = input.normal;
    return out;
}`;
const FRAGMENT = `struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) normal: vec3f,
}
@fragment fn mainFragment(input: VertexOutput) -> @location(0) vec4f {
    return vec4f(input.normal * shaderUniforms.time, 1.0);
}`;
const MATERIAL = { vertexSource: VERTEX, fragmentSource: FRAGMENT, attributes: ["position", "normal"], uniforms: ["worldViewProjection", { name: "time", type: "f32" }] };
const EFFECT = "@fragment fn effectFragment(input: EffectVertexOutput) -> @location(0) vec4f { return vec4f(input.uv, 0.0, 1.0); }";

describe("web3d-skills MCP server", () => {
    it("reports its package version", () => {
        expect(client.getServerVersion()?.version).toBe(serverVersion);
    });

    it("finds Lite functions by topic", async () => {
        const out = await call("search_babylon_lite_api", { query: "directional shadow generator", limit: 5 });
        expect(out).toMatch(/createPcfDirectionalShadowGenerator|createCsmDirectionalShadowGenerator/);
    });

    it("returns full declarations and suggests real names for invented ones", async () => {
        const out = await call("get_babylon_lite_api", { names: ["EngineOptions", "createScene"] });
        expect(out).toContain("useHighPrecisionMatrix");
        expect(out).toMatch(/createScene\n\nNot an export[\s\S]*createSceneContext/);
    });

    it("validates code: passes real Lite code, rejects invented APIs and Babylon.js idioms", async () => {
        const good = 'import { createEngine, createSceneContext } from "@babylonjs/lite";\nasync function main() { createSceneContext(await createEngine(document.createElement("canvas"))); }\nmain();';
        expect(await call("validate_babylon_code", { code: good })).toMatch(/^OK/);
        const bad = 'import { createScene } from "@babylonjs/lite";\nengine.runRenderLoop(() => scene.render());';
        const out = await call("validate_babylon_code", { code: bad });
        expect(out).toContain("runRenderLoop");
        expect(out).toMatch(/createScene/);
    }, 60_000);

    it("recommends Babylon.js when WebGL is required and Lite when features exist", async () => {
        expect(await call("recommend_babylon_engine", { features: ["glTF loading"], needsWebGL: true })).toMatch(/^Use Babylon\.js/);
        expect(await call("recommend_babylon_engine", { features: ["glTF loading", "WebXR"] })).toMatch(/^Use Babylon Lite/);
        expect(
            await call("recommend_babylon_engine", {
                features: ["HTML-in-Canvas live DOM dashboard textures on 3D monitor", "directional light shadows"],
            }),
        ).toMatch(/^Use Babylon Lite/);
        expect(
            await call("recommend_babylon_engine", {
                features: ["GPU-presented React UI with 3D tilt, shaders, and plain-DOM fallback"],
            }),
        ).toMatch(/^Use Babylon Lite/);
        expect(
            await call("recommend_babylon_engine", {
                features: ["Babylon.js GUI AdvancedDynamicTexture widgets"],
            }),
        ).toMatch(/^Use Babylon\.js/);
    });

    it("exposes skills as resources", async () => {
        const { resources } = await client.listResources();
        expect(resources.map((r) => r.name)).toContain("babylon-core-rules");
        const read = await client.readResource({ uri: "babylon-skill://babylon-core-rules" });
        expect((read.contents[0] as { text: string }).text).toContain("# Babylon core rules");
    });
});

describe("validate_babylon_code with inline WGSL", () => {
    const shaderModule = (fragment: string) => `import { createShaderMaterial, wgsl } from "@babylonjs/lite";

const fragmentSource = wgsl\`${fragment}\`;

export const material = createShaderMaterial({
    vertexSource: \`${VERTEX}\`,
    fragmentSource,
    attributes: ["position", "normal"],
    uniforms: ["worldViewProjection", { name: "time", type: "f32" }],
});
`;

    it("compiles static WGSL and reports errors at their line in the TypeScript", async () => {
        expect(await call("validate_babylon_code", { code: shaderModule(FRAGMENT) })).toMatch(/^OK[\s\S]*Compiled WGSL in 1 Lite shader call/);
        const out = await call("validate_babylon_code", { code: shaderModule(FRAGMENT.replace("shaderUniforms.time", "shaderUniforms.tim")) });
        // fragmentSource starts on line 3; the bad member is on the WGSL's 6th line.
        expect(out).toMatch(/Shader errors:\n- line 8:\d+: error in fragmentSource of createShaderMaterial: .*tim/);
    }, 60_000);

    it("skips WGSL it can't read statically and says so", async () => {
        const code = shaderModule(FRAGMENT).replace("shaderUniforms.time", "shaderUniforms.${'time'}");
        expect(await call("validate_babylon_code", { code })).toMatch(/^OK[\s\S]*`fragmentSource` is not a string literal without \$\{\} interpolation/);
    }, 60_000);

    it("reports Lite option errors", async () => {
        const out = await call("validate_babylon_code", { code: shaderModule(FRAGMENT).replace('"position", "normal"', '"position", "normals"') });
        expect(out).toMatch(/line 11: createShaderMaterial: Lite rejected the shader options: .*unsupported attribute "normals"/);
    }, 60_000);

    it("passes the WGSL in the skills' complete examples", async () => {
        for (const skill of ["lite-wgsl-shaders", "lite-compute", "lite-postprocess"]) {
            const code = readFileSync(join(bundleRoot, "skills", skill, "assets", "main.ts"), "utf8");
            expect(await call("validate_babylon_code", { code }), skill).toMatch(/^OK[\s\S]*Compiled WGSL in \d+ Lite shader call/);
        }
    }, 60_000);
});

// `naga-wasm` is an optional fallback whose package.json declares `engines.node >= 24.12`, so
// package managers skip installing it on older Node versions (Dawn still runs on Node 22).
const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);
const wgslBackends: readonly ("dawn" | "naga")[] = nodeMajor! > 24 || (nodeMajor === 24 && nodeMinor! >= 12) ? ["dawn", "naga"] : ["dawn"];

describe.each(wgslBackends)("validate_wgsl (%s)", (backend) => {
    let c: Client;
    beforeAll(async () => {
        c = await connect(join(bundleRoot, ".cache", "mcp-test-project"), { wgslBackend: backend });
    });
    const wgsl = (args: Record<string, unknown>) => callWith(c, "validate_wgsl", args);

    it("compiles a standalone module and reports line, column and the source line", async () => {
        expect(await wgsl({ code: "@compute @workgroup_size(1) fn main() {}" })).toMatch(new RegExp(`^OK: no errors. Compiled with ${backend === "dawn" ? "Tint" : "naga"}`));
        const out = await wgsl({ code: "@compute @workgroup_size(1)\nfn main() {\n    let a = missing + 1;\n}" });
        expect(out).toMatch(/^1 error\(s\)/);
        expect(out).toMatch(/- code line 3:13: error: .*missing/);
        expect(out).toContain("let a = missing + 1;\n                ^");
    });

    it("builds shader materials with Lite's prelude", async () => {
        expect(await wgsl(MATERIAL)).toMatch(/^OK[\s\S]*as Lite builds it for createShaderMaterial \(@babylonjs\/lite 1\.\d+\.\d+/);
        // Without the custom uniform, Lite generates no shaderUniforms.
        const out = await wgsl({ ...MATERIAL, uniforms: ["worldViewProjection"] });
        expect(out).toMatch(/- fragmentSource line 6:\d+: error: .*shaderUniforms/);
        expect(await wgsl({ ...MATERIAL, attributes: ["position", "normals"] })).toMatch(/Lite rejected the shader options: .*unsupported attribute "normals"/);
    });

    it("applies setShaderAttributeFormats to the generated vertex input", async () => {
        const vertex = VERTEX.replace("vec4f(input.position, 1.0)", "vec4f(input.position.xyz, input.position.w)");
        expect(await wgsl({ ...MATERIAL, vertexSource: vertex })).toMatch(/^1 error/);
        expect(await wgsl({ ...MATERIAL, vertexSource: vertex, attributeFormats: { position: "float32x4" } })).toMatch(/^OK/);
    });

    it("builds compute shaders and fullscreen effects", async () => {
        expect(await wgsl({ computeSource: "@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) {}" })).toMatch(/^OK[\s\S]*createComputeShader/);
        expect(await wgsl({ computeSource: "@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) { let x = id.x + 1.0; }" })).toMatch(/^1 error[\s\S]*computeSource line 1:/);
        expect(await wgsl({ fragmentWGSL: EFFECT })).toMatch(/^OK[\s\S]*createEffectWrapper/);
        expect(await wgsl({ fragmentWGSL: EFFECT.replace("input.uv", "input.uvw") })).toMatch(/- fragmentWGSL line 1:\d+: error: .*uvw/);
    });

    it("notes device features that `enable` directives need", async () => {
        expect(await wgsl({ code: "enable f16;\n@compute @workgroup_size(1) fn main() { var a: f16 = 1h; }" })).toMatch(/createEngineWithFeatures\(canvas, \{ requiredFeatures: \["shader-f16"\] \}\)/);
    });

    it("asks for the fields a target needs", async () => {
        expect(await wgsl({ target: "shader-material", vertexSource: VERTEX })).toBe('Missing fragmentSource, attributes for target "shader-material".');
    });

    if (backend === "dawn") {
        it("checks bindings against the layouts Lite builds from its declarations", async () => {
            const compute = "@group(0) @binding(0) var<storage, read_write> data: array<f32>;\n@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) { data[id.x] = 1.0; }";
            expect(await wgsl({ computeSource: compute })).toMatch(/Pipeline creation failed/);
            const binding = { helper: "computeStorageBufferBinding", name: "data", options: { group: 0, binding: 0, access: "read-write" } };
            expect(await wgsl({ computeSource: compute, bindings: [binding] })).toMatch(/^OK/);
            expect(await wgsl({ computeSource: compute, automaticLayout: true })).toMatch(/^OK/);
            expect(await wgsl({ computeSource: compute, bindings: [{ ...binding, helper: "createEngine" }] })).toMatch(/createEngine is not a compute binding helper/);

            const sampled = "@group(0) @binding(0) var tex: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\n@fragment fn effectFragment(input: EffectVertexOutput) -> @location(0) vec4f { return textureSample(tex, samp, input.uv); }";
            expect(await wgsl({ fragmentWGSL: sampled })).toMatch(/Pipeline creation failed/);
            const effectBindings = [
                { kind: "texture", binding: 0, name: "tex" },
                { kind: "sampler", binding: 1, name: "samp" },
            ];
            expect(await wgsl({ fragmentWGSL: sampled, bindings: effectBindings })).toMatch(/^OK/);
        });

        it("checks entry points and stage interfaces through Lite's pipeline code", async () => {
            expect(await wgsl({ ...MATERIAL, fragmentSource: FRAGMENT.replace("mainFragment", "main") })).toMatch(/- pipeline: error: Pipeline creation failed: Entry point "mainFragment" doesn't exist/);
            expect(await wgsl({ computeSource: "@compute @workgroup_size(1) fn run() {}" })).toMatch(/Pipeline creation failed: .*"main"/);
            expect(await wgsl({ fragmentWGSL: EFFECT.replace("effectFragment", "frag") })).toMatch(/Pipeline creation failed: .*"effectFragment"/);
        });
    } else {
        it("says which checks need Dawn", async () => {
            expect(await wgsl(MATERIAL)).toContain("Entry points and bind-group layouts were not checked");
        });
    }
});

describe("prompts", () => {
    it("lists the workflow prompts", async () => {
        const { prompts } = await client.listPrompts();
        expect(prompts.map((p) => p.name)).toEqual(["start-lite-scene", "port-babylonjs-to-lite", "port-threejs-to-babylon", "port-shadertoy-to-lite", "write-lite-wgsl-material"]);
    });

    it("inlines the matching skills and the user's argument", async () => {
        const result = await client.getPrompt({ name: "write-lite-wgsl-material", arguments: { effect: "toon shading with three bands" } });
        const text = (result.messages[0]!.content as { text: string }).text;
        expect(text).toMatch(/^Write a custom WGSL material for Babylon Lite: toon shading with three bands\./);
        expect(text).toContain('<skill name="babylon-core-rules">\n# Babylon core rules');
        expect(text).toContain('<skill name="lite-wgsl-shaders">');
        expect(text).toContain("babylon-skill://lite-materials");
    });

    it("fences pasted code and works without arguments", async () => {
        const result = await client.getPrompt({ name: "port-threejs-to-babylon", arguments: { code: "const s = new THREE.Scene(); // ```" } });
        const ported = (result.messages[0]!.content as { text: string }).text;
        expect(ported).toContain("````\nconst s = new THREE.Scene(); // ```\n````");
        expect(ported).toContain('<skill name="lite-port-from-threejs">');
        const bare = await client.getPrompt({ name: "start-lite-scene", arguments: {} });
        expect((bare.messages[0]!.content as { text: string }).text).toMatch(/^Create a Babylon Lite scene\. /);
    });
});

describe("project resolution", () => {
    it("uses the client's workspace root when no project is given", async () => {
        const empty = mkdtempSync(join(tmpdir(), "babylon-mcp-roots-"));
        try {
            const rooted = await connect(undefined, {}, [empty]);
            expect(await callWith(rooted, "search_babylon_lite_api", { query: "createEngine", limit: 1 })).toContain("bundled with the server; the project has no @babylonjs/lite");
        } finally {
            rmSync(empty, { recursive: true, force: true });
        }
    });

    it("keeps package metadata and server.json in step with config/project.json", () => {
        const config = loadProjectConfig(join(bundleRoot));
        const pkg = JSON.parse(readFileSync(join(bundleRoot, "packages", "mcp", "package.json"), "utf8")) as {
            name: string;
            version: string;
            mcpName: string;
            dependencies: Record<string, string>;
        };
        const root = JSON.parse(readFileSync(join(bundleRoot, "package.json"), "utf8")) as { devDependencies: Record<string, string> };
        const serverJson = JSON.parse(readFileSync(join(bundleRoot, "server.json"), "utf8")) as {
            name: string;
            description: string;
            version: string;
            packages: Array<{ registryType: string; identifier: string; version: string }>;
        };
        expect(pkg.name).toBe(config.packages.mcp);
        expect(pkg.version).toBe(config.version);
        expect(pkg.dependencies["@babylonjs/lite"]).toBe(root.devDependencies["@babylonjs/lite"]);
        expect(pkg.mcpName).toBe(serverJson.name);
        expect(serverJson.version).toBe(config.version);
        expect(serverJson.description.length).toBeLessThanOrEqual(100);
        expect(serverJson.packages[0]).toMatchObject({
            registryType: "npm",
            identifier: config.packages.mcp,
            version: config.version,
        });
    });
});
