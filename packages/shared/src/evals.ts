import { parse as parseYaml } from "yaml";
import { extractCodeBlocks } from "./markdown.ts";
import { findForbidden } from "./forbidden.ts";
import type { CheckUnit, SnippetDiagnostic } from "./snippets.ts";
import type { CodeEngine } from "./skills.ts";

export interface EvalExpect {
    engine: CodeEngine;
    /** Every symbol must appear in the answer's code. */
    uses?: string[];
    /** Each group needs at least one of its symbols in the answer's code. */
    usesAny?: string[][];
    /** None of these may appear in the answer's code. */
    avoids?: string[];
}

export interface EvalCase {
    id: string;
    prompt: string;
    expect: EvalExpect;
}

export interface EvalFile {
    skill: string;
    cases: EvalCase[];
}

/** Parse and validate an eval file. Throws with every problem found. */
export function parseEvalFile(text: string, fileName = "eval file"): EvalFile {
    const data = parseYaml(text) as unknown;
    const problems: string[] = [];
    const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((s) => typeof s === "string" && s.length > 0);
    if (!data || typeof data !== "object") throw new Error(`${fileName}: must be a YAML mapping`);
    const file = data as Record<string, unknown>;
    if (typeof file.skill !== "string") problems.push("`skill` must be a string");
    if (!Array.isArray(file.cases) || file.cases.length === 0) problems.push("`cases` must be a non-empty list");
    const ids = new Set<string>();
    for (const [i, raw] of (Array.isArray(file.cases) ? file.cases : []).entries()) {
        const c = raw as Record<string, unknown>;
        const where = `cases[${i}]`;
        if (typeof c.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.id)) problems.push(`${where}.id must be kebab-case`);
        else if (ids.has(c.id)) problems.push(`${where}.id "${c.id}" is duplicated`);
        else ids.add(c.id);
        if (typeof c.prompt !== "string" || c.prompt.trim().length < 20) problems.push(`${where}.prompt must be a realistic request (20+ characters)`);
        const e = c.expect as Record<string, unknown> | undefined;
        if (!e || (e.engine !== "lite" && e.engine !== "babylonjs")) {
            problems.push(`${where}.expect.engine must be lite or babylonjs`);
            continue;
        }
        if (e.uses !== undefined && !isStringArray(e.uses)) problems.push(`${where}.expect.uses must be a list of symbols`);
        if (e.avoids !== undefined && !isStringArray(e.avoids)) problems.push(`${where}.expect.avoids must be a list of symbols`);
        if (e.usesAny !== undefined && !(Array.isArray(e.usesAny) && e.usesAny.every(isStringArray))) problems.push(`${where}.expect.usesAny must be a list of symbol lists`);
        for (const key of Object.keys(e)) if (!["engine", "uses", "usesAny", "avoids"].includes(key)) problems.push(`${where}.expect.${key} is not a known field`);
    }
    if (problems.length) throw new Error(`${fileName}:\n${problems.map((p) => `  ${p}`).join("\n")}`);
    return data as EvalFile;
}

/** Every symbol an eval case names. */
export function expectedSymbols(expect: EvalExpect): string[] {
    return [...(expect.uses ?? []), ...(expect.usesAny ?? []).flat(), ...(expect.avoids ?? [])];
}

const CODE_LANGS = new Set(["ts", "typescript", "tsx", "js", "javascript", "mjs"]);
const IMPORTS_ENGINE = /from\s*["'](?:@babylonjs\/|@underglass\/)/;

function answerBlocks(answer: string): Array<{ lang: string; code: string }> {
    return extractCodeBlocks(answer)
        .filter((b) => CODE_LANGS.has(b.lang) && IMPORTS_ENGINE.test(b.code))
        .map((b) => ({ lang: b.lang, code: b.code }));
}

/** Code blocks from an answer that import a Babylon or Underglass package; those are the ones graded. */
export function answerCode(answer: string): string[] {
    return answerBlocks(answer).map((b) => b.code);
}

export interface EvalCheck {
    name: string;
    pass: boolean;
    detail?: string;
}

export interface EvalGrade {
    checks: EvalCheck[];
    /** Share of checks passed, 0..1. */
    score: number;
    /** True when every check passed. */
    pass: boolean;
}

export type Typecheck = (units: CheckUnit[]) => SnippetDiagnostic[];

export function gradeAnswer(answer: string, expect: EvalExpect, typecheck: Typecheck): EvalGrade {
    const rawBlocks = answerBlocks(answer);
    const blocks = rawBlocks.map((b) => b.code);
    const code = blocks.join("\n");
    const checks: EvalCheck[] = [];
    const wordIn = (symbol: string): boolean => new RegExp(`\\b${symbol.replace(/\$/g, "\\$")}\\b`).test(code);

    checks.push({ name: "has-code", pass: blocks.length > 0, detail: blocks.length ? undefined : "no code block imports a @babylonjs or @underglass package" });
    const right = expect.engine === "lite"
        ? /from\s*["'](?:@babylonjs\/lite|@underglass\/(?:core|react|vue|ui|html-in-canvas-polyfill)(?:\/[^"']*)?)["']/
        : /from\s*["']@babylonjs\/core(?:\/[^"']*)?["']/;
    checks.push({ name: "engine", pass: right.test(code), detail: right.test(code) ? undefined : `expected imports from ${expect.engine === "lite" ? "@babylonjs/lite or @underglass/*" : "@babylonjs/core"}` });

    const hits = blocks.flatMap((b) => findForbidden(b, expect.engine));
    checks.push({ name: "no-forbidden-apis", pass: hits.length === 0, detail: hits.map((h) => h.rule.id).join(", ") || undefined });

    if (rawBlocks.length) {
        const diagnostics = typecheck(
            rawBlocks.map((b) => ({
                source: "answer",
                line: 1,
                code: b.code,
                engine: expect.engine,
                inPlace: false,
                tsx: b.lang === "tsx" || /from\s*["'](?:react|@underglass\/react)["']/.test(b.code),
            })),
        );
        const shown = diagnostics.slice(0, 5).map((d) => d.message.split("\n")[0]).join(" | ");
        checks.push({ name: "compiles", pass: diagnostics.length === 0, detail: diagnostics.length ? `${diagnostics.length} error(s): ${shown}` : undefined });
    } else {
        checks.push({ name: "compiles", pass: false, detail: "no code" });
    }

    const missing = (expect.uses ?? []).filter((s) => !wordIn(s));
    const missingGroups = (expect.usesAny ?? []).filter((group) => !group.some(wordIn));
    if (expect.uses?.length || expect.usesAny?.length) {
        const detail = [...missing, ...missingGroups.map((g) => `one of ${g.join("/")}`)].join(", ");
        checks.push({ name: "uses-expected-apis", pass: !missing.length && !missingGroups.length, detail: detail || undefined });
    }
    if (expect.avoids?.length) {
        const used = expect.avoids.filter(wordIn);
        checks.push({ name: "avoids", pass: used.length === 0, detail: used.join(", ") || undefined });
    }
    const passed = checks.filter((c) => c.pass).length;
    return { checks, score: passed / checks.length, pass: passed === checks.length };
}
