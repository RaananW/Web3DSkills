import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { buildApiIndex, SNIPPET_COMPILER_OPTIONS, type ApiEntry, type ApiIndex, type CodeEngine } from "@babylon-skills/shared";

const moduleDir = dirname(fileURLToPath(import.meta.url));

/**
 * Directory holding skills/ and config/: the repository root when running from source, or the package's
 * dist/ directory (where the build copies them) when installed.
 */
export const bundleRoot = findUp(moduleDir, (dir) => existsSync(join(dir, "skills")) && existsSync(join(dir, "config", "feature-probes.json")));

/** This package's version, from the nearest package.json above this module (src/ or dist/). */
export const serverVersion = (JSON.parse(readFileSync(join(findUp(moduleDir, (dir) => existsSync(join(dir, "package.json"))), "package.json"), "utf8")) as { version: string }).version;

function findUp(from: string, match: (dir: string) => boolean): string {
    for (let dir = from; ; dir = dirname(dir)) {
        if (match(dir)) return dir;
        if (dirname(dir) === dir) throw new Error(`web3d-skills-mcp: no skills/ and config/feature-probes.json above ${from}. Reinstall the package.`);
    }
}

export interface EngineSource {
    /** Directory of the resolved `@babylonjs/lite` package. */
    liteDir: string;
    /** Where it came from: the user's project, or the copy bundled with this server. */
    origin: "project" | "bundled";
}

/** Find `node_modules/<pkg>` in `from` or any parent directory. */
export function findPackageDir(from: string, pkg: string): string | undefined {
    let dir = resolve(from);
    for (;;) {
        const candidate = join(dir, "node_modules", pkg);
        if (existsSync(join(candidate, "package.json"))) return candidate;
        const parent = dirname(dir);
        if (parent === dir) return undefined;
        dir = parent;
    }
}

/** Per-project state: which engine copy to read, plus lazily built indexes. */
export class ProjectContext {
    readonly lite: EngineSource;
    private index?: ApiIndex;
    private dtsSource?: ts.SourceFile;

    constructor(readonly projectRoot: string) {
        const projectLite = findPackageDir(projectRoot, "@babylonjs/lite");
        if (projectLite) this.lite = { liteDir: projectLite, origin: "project" };
        else {
            const bundled = findPackageDir(bundleRoot, "@babylonjs/lite");
            if (!bundled) throw new Error("@babylonjs/lite is not installed in the project or alongside the server.");
            this.lite = { liteDir: bundled, origin: "bundled" };
        }
    }

    apiIndex(): ApiIndex {
        this.index ??= buildApiIndex(this.lite.liteDir);
        return this.index;
    }

    /** Full declaration text (with doc comments) for an exported name, following `export { a as b }` aliases. */
    declarationText(name: string): string | undefined {
        this.dtsSource ??= ts.createSourceFile("index.d.ts", readFileSync(join(this.lite.liteDir, "index.d.ts"), "utf8"), ts.ScriptTarget.Latest, true);
        const sf = this.dtsSource;
        let local = name;
        for (const statement of sf.statements) {
            if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
                for (const element of statement.exportClause.elements) if (element.name.text === name && element.propertyName) local = element.propertyName.text;
            }
        }
        const parts: string[] = [];
        for (const statement of sf.statements) {
            const declared =
                (ts.isFunctionDeclaration(statement) || ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement) || ts.isClassDeclaration(statement) || ts.isEnumDeclaration(statement)) &&
                statement.name?.text === local;
            const variable = ts.isVariableStatement(statement) && statement.declarationList.declarations.some((d) => ts.isIdentifier(d.name) && d.name.text === local);
            if (declared || variable) parts.push(statement.getFullText(sf).trim());
        }
        return parts.length ? parts.join("\n\n") : undefined;
    }

    /** Resolve the root directory whose node_modules owns the packages imported by `code`. */
    private resolutionBase(engine: CodeEngine, code: string): string {
        if (engine === "babylonjs" && findPackageDir(this.projectRoot, "@babylonjs/core")) return this.projectRoot;
        if (/@underglass\//.test(code) && (findPackageDir(this.projectRoot, "@underglass/core") || findPackageDir(this.projectRoot, "@underglass/react"))) {
            return this.projectRoot;
        }
        return this.lite.origin === "project" ? this.projectRoot : bundleRoot;
    }

    /** Compiler options for checking user code: resolve @webgpu/types explicitly via typeRoots so cwd never breaks lookups. */
    compilerOptions(engine: CodeEngine = "lite", code = "", tsx = false): ts.CompilerOptions {
        const base = this.resolutionBase(engine, code);
        const webGpuDir = findPackageDir(base, "@webgpu/types") ?? findPackageDir(bundleRoot, "@webgpu/types");
        const typeRoots: string[] = [];
        const types: string[] = [];
        if (webGpuDir) {
            typeRoots.push(dirname(dirname(webGpuDir)));
            types.push("@webgpu/types");
        }
        if (tsx) {
            const reactTypesDir = findPackageDir(base, "@types/react") ?? findPackageDir(bundleRoot, "@types/react");
            if (reactTypesDir) {
                const atTypesRoot = dirname(reactTypesDir);
                if (!typeRoots.includes(atTypesRoot)) typeRoots.push(atTypesRoot);
                types.push("react");
            }
        }
        return {
            ...SNIPPET_COMPILER_OPTIONS,
            ...(tsx ? { jsx: ts.JsxEmit.ReactJSX } : {}),
            ...(typeRoots.length ? { typeRoots } : {}),
            types,
        };
    }

    /** Directory under which snippets are written, so module resolution finds the same engine copy. */
    snippetCacheDir(engine: CodeEngine = "lite", code = ""): string {
        return join(this.resolutionBase(engine, code), "node_modules", ".cache", "web3d-skills-mcp");
    }
}

const words = (text: string): string[] =>
    text
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);

/** Rank API entries for a free-text or identifier query. */
export function searchApi(entries: readonly ApiEntry[], query: string, limit: number): ApiEntry[] {
    const q = query.trim();
    const terms = words(q);
    if (!terms.length) return [];
    const scored: { entry: ApiEntry; score: number }[] = [];
    for (const entry of entries) {
        const nameWords = words(entry.name);
        const haystack = `${entry.category} ${entry.summary}`.toLowerCase();
        let score = 0;
        if (entry.name.toLowerCase() === q.toLowerCase()) score += 100;
        for (const term of terms) {
            if (nameWords.includes(term)) score += 10;
            else if (nameWords.some((w) => w.startsWith(term) || term.startsWith(w))) score += 5;
            else if (haystack.includes(term)) score += 2;
            else score -= 3;
        }
        if (entry.kind === "function") score += 1;
        if (entry.deprecated) score -= 4;
        if (score > 0) scored.push({ entry, score });
    }
    return scored.sort((a, b) => b.score - a.score || a.entry.name.length - b.entry.name.length).slice(0, limit).map((s) => s.entry);
}

/** Closest export names to a (possibly invented) name. */
export function suggestNames(name: string, candidates: readonly string[], limit = 3): string[] {
    const target = name.toLowerCase();
    const targetWords = new Set(words(name));
    return candidates
        .map((candidate) => {
            const shared = words(candidate).filter((w) => targetWords.has(w)).length;
            return { candidate, score: shared * 3 - levenshtein(target, candidate.toLowerCase()) / Math.max(target.length, 1) };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((s) => s.candidate);
}

function levenshtein(a: string, b: string): number {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        let prev = row[0]!;
        row[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const current = row[j]!;
            row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
            prev = current;
        }
    }
    return row[b.length]!;
}
