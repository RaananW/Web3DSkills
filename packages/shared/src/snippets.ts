import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import ts from "typescript";
import { extractCodeBlocks } from "./markdown.ts";
import { isTypeCheckedLang, resolveBlockEngine } from "./forbidden.ts";
import { listSkillFiles, skillEngine, type CodeEngine, type Skill } from "./skills.ts";

export interface CheckUnit {
    /** Source file the code came from (a SKILL.md or an asset). */
    source: string;
    /** 1-based line in `source` where the code starts. */
    line: number;
    code: string;
    engine: CodeEngine;
    /** Asset files are compiled in place; Markdown blocks are written to the cache. */
    inPlace: boolean;
    /** Emit `.tsx` instead of `.ts` when caching this snippet so JSX compiles cleanly. */
    tsx?: boolean;
}

export interface SnippetDiagnostic {
    source: string;
    line: number;
    column: number;
    message: string;
}

/** Collect type-checkable code: `ts` fences without `no-check`/`foreign`, and `.ts` files under `assets/`. */
export function collectCheckUnits(skills: readonly Skill[]): CheckUnit[] {
    const units: CheckUnit[] = [];
    for (const skill of skills) {
        const engine = skillEngine(skill);
        if (!engine) continue;
        for (const block of extractCodeBlocks(skill.body)) {
            if (!isTypeCheckedLang(block.lang) || block.flags.has("no-check") || block.flags.has("foreign")) continue;
            units.push({
                source: skill.skillFile,
                line: skill.bodyStartLine + block.line - 1,
                code: block.code,
                engine: resolveBlockEngine(block, engine),
                inPlace: false,
            });
        }
        for (const relPath of listSkillFiles(skill)) {
            if (!relPath.startsWith("assets/") || extname(relPath) !== ".ts" || relPath.endsWith(".d.ts")) continue;
            const source = join(skill.dir, relPath);
            const code = readFileSync(source, "utf8");
            units.push({ source, line: 1, code, engine: resolveBlockEngine({ attrs: {}, code }, engine), inPlace: true });
        }
    }
    return units;
}

export const SNIPPET_COMPILER_OPTIONS: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ["lib.es2023.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    types: ["@webgpu/types"],
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    isolatedModules: true,
    moduleDetection: ts.ModuleDetectionKind.Force,
};

/**
 * Type-check units against the engine packages installed under `repoRoot/node_modules`.
 * Markdown snippets are written to `cacheDir` (inside the repo so module resolution finds the engines).
 */
export function typecheckUnits(units: readonly CheckUnit[], cacheDir: string, options: ts.CompilerOptions = SNIPPET_COMPILER_OPTIONS): SnippetDiagnostic[] {
    // A fresh directory per call, so concurrent checks never overwrite each other's snippets.
    mkdirSync(resolve(cacheDir), { recursive: true });
    const root = mkdtempSync(join(resolve(cacheDir), "run-"));
    try {
        return typecheckInto(units, root, options);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

function typecheckInto(units: readonly CheckUnit[], root: string, options: ts.CompilerOptions): SnippetDiagnostic[] {

    const fileToUnit = new Map<string, CheckUnit>();
    units.forEach((unit, index) => {
        let file = resolve(unit.source);
        if (!unit.inPlace) {
            file = join(root, `snippet-${String(index).padStart(4, "0")}${unit.tsx ? ".tsx" : ".ts"}`);
            writeFileSync(file, unit.code);
        }
        fileToUnit.set(ts.sys.useCaseSensitiveFileNames ? file : file.toLowerCase(), unit);
    });

    const program = ts.createProgram({ rootNames: [...fileToUnit.keys()], options });
    const diagnostics: SnippetDiagnostic[] = [];
    for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
        const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
        if (!diagnostic.file || diagnostic.start === undefined) {
            diagnostics.push({ source: "(global)", line: 0, column: 0, message });
            continue;
        }
        const key = ts.sys.useCaseSensitiveFileNames ? resolve(diagnostic.file.fileName) : resolve(diagnostic.file.fileName).toLowerCase();
        const unit = fileToUnit.get(key);
        if (!unit) continue;
        const pos = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
        diagnostics.push({ source: unit.source, line: unit.line + pos.line, column: pos.character + 1, message });
    }
    return diagnostics;
}
