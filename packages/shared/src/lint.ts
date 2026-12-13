import { existsSync, readFileSync } from "node:fs";
import { extname, isAbsolute, join, relative, resolve } from "node:path";
import semver from "semver";
import { extractCodeBlocks, extractLinks } from "./markdown.ts";
import { findForbidden, isScannedLang, resolveBlockEngine } from "./forbidden.ts";
import { listSkillFiles, skillEngine, skillMetadata, type Skill } from "./skills.ts";

export type Severity = "error" | "warning";

export interface Issue {
    severity: Severity;
    rule: string;
    file: string;
    line?: number;
    message: string;
}

export interface LintOptions {
    /** Installed engine versions, used to check each skill's declared range. */
    installedVersions?: { lite?: string; babylonjs?: string };
    maxLines?: number;
    maxBodyTokens?: number;
}

const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const CODE_FILE_EXTS = new Set([".ts", ".js", ".mjs", ".html"]);
const TEXT_FILE_EXTS = new Set([".md", ".ts", ".tsx", ".js", ".mjs", ".html", ".css", ".json", ".wgsl", ".txt"]);
const KNOWN_FLAGS = new Set(["no-check", "foreign"]);
// Trojan Source bidi overrides/isolates, zero-width/invisible chars, and Unicode Tags block (prompt smuggling).
const HIDDEN_UNICODE_RE = /[\u061C\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF\u{E0000}-\u{E007F}]/u;
const REMOTE_SHELL_EXEC_RE =
    /\b(?:curl|wget)\b[^|\n]*\|\s*(?:sudo\s+)?(?:ba|z|da|a)?sh\b|\b(?:iwr|Invoke-WebRequest)\b[^|\n]*\|\s*(?:iex|Invoke-Expression)\b/i;

function scanPromptHygiene(
    text: string,
    file: string,
    add: (severity: Severity, rule: string, message: string, line?: number, at?: string) => void,
): void {
    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i]!;
        const hidden = HIDDEN_UNICODE_RE.exec(line);
        if (hidden) {
            const cp = hidden[0]!.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0");
            add("error", "prompt-hygiene/hidden-unicode", `Hidden or bidirectional control character U+${cp} is not allowed in skill files.`, i + 1, file);
        }
        const shellExec = REMOTE_SHELL_EXEC_RE.exec(line);
        if (shellExec) {
            add("error", "prompt-hygiene/remote-shell-exec", `Piping remote downloads into a shell is not allowed in skills (found \`${shellExec[0].trim()}\`).`, i + 1, file);
        }
    }
}

/** Rough token estimate (about 4 characters per token for English and code). */
export function estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
}

export function lintSkill(skill: Skill, options: LintOptions = {}): Issue[] {
    const issues: Issue[] = [];
    const file = skill.skillFile;
    const add = (severity: Severity, rule: string, message: string, line?: number, at = file): void => {
        issues.push({ severity, rule, file: at, line, message });
    };
    const fm = skill.frontmatter;
    scanPromptHygiene(skill.raw, file, add);

    const name = fm.name;
    if (typeof name !== "string" || name.length === 0 || name.length > 64 || !NAME_RE.test(name)) {
        add("error", "name-format", "`name` must be 1-64 chars of lowercase letters, digits and single hyphens.");
    } else if (name !== skill.dirName) {
        add("error", "name-matches-dir", `\`name\` (${name}) must match its directory name (${skill.dirName}).`);
    }

    const description = fm.description;
    if (typeof description !== "string" || description.trim().length === 0 || description.length > 1024) {
        add("error", "description-format", "`description` must be a non-empty string of at most 1024 characters.");
    } else if (!/\buse when\b/i.test(description)) {
        add("error", "description-trigger", "`description` must say when to use the skill (include \"Use when ...\").");
    }

    if (fm.compatibility !== undefined && (typeof fm.compatibility !== "string" || fm.compatibility.length > 500)) {
        add("error", "compatibility-format", "`compatibility` must be a string of at most 500 characters.");
    }

    for (const key of Object.keys(fm)) {
        if (!["name", "description", "license", "compatibility", "metadata", "allowed-tools"].includes(key)) {
            add("error", "unknown-frontmatter", `Unknown frontmatter field \`${key}\`; put extra data under \`metadata\`.`);
        }
    }

    const metadata = skillMetadata(skill);
    if (fm.metadata !== undefined && (typeof fm.metadata !== "object" || fm.metadata === null || Array.isArray(fm.metadata))) {
        add("error", "metadata-format", "`metadata` must be a mapping of string keys to string values.");
    }
    for (const [key, value] of Object.entries(metadata)) {
        if (typeof value !== "string") add("error", "metadata-format", `metadata.${key} must be a string (quote it in YAML).`);
    }

    const engine = skillEngine(skill);
    if (!engine) {
        add("error", "metadata-engine", "metadata.engine must be one of: lite, babylonjs, both.");
    } else if (typeof name === "string") {
        if (engine === "lite" && !name.startsWith("lite-")) {
            add("error", "name-prefix", "Lite skills must be named `lite-*`.");
        } else if (engine === "babylonjs" && !name.startsWith("babylonjs-")) {
            add("error", "name-prefix", "Babylon.js skills must be named `babylonjs-*`.");
        } else if (engine === "both" && /^(lite|babylonjs)-/.test(name)) {
            add("error", "name-prefix", "Skills covering both engines must not use the `lite-` or `babylonjs-` prefix.");
        }
    }

    const lastVerified = metadata["last-verified"];
    if (typeof lastVerified !== "string" || !DATE_RE.test(lastVerified)) {
        add("error", "metadata-last-verified", "metadata.last-verified must be a YYYY-MM-DD date.");
    }
    if (metadata["range-policy"] !== undefined && metadata["range-policy"] !== "pinned") {
        add("error", "metadata-range-policy", 'metadata.range-policy may only be "pinned" (for skills generated per engine version).');
    }

    const ranges: [string, string | undefined, boolean][] = [
        ["babylon-lite", options.installedVersions?.lite, engine === "lite" || engine === "both"],
        ["babylonjs", options.installedVersions?.babylonjs, engine === "babylonjs" || engine === "both"],
    ];
    for (const [key, installed, required] of ranges) {
        const range = metadata[key];
        if (range === undefined) {
            if (required) add("error", "metadata-engine-range", `metadata.${key} (a semver range) is required for engine "${engine}".`);
            continue;
        }
        if (typeof range !== "string" || semver.validRange(range) === null) {
            add("error", "metadata-engine-range", `metadata.${key} must be a valid semver range.`);
        } else if (installed && !semver.satisfies(installed, range)) {
            add("error", "engine-version-drift", `Verified range ${key}@"${range}" does not include the pinned version ${installed}. Re-verify the skill and update the range.`);
        }
    }

    const maxLines = options.maxLines ?? 500;
    const lineCount = skill.raw.split("\n").length;
    if (lineCount > maxLines) add("error", "size-lines", `SKILL.md has ${lineCount} lines (max ${maxLines}); move detail to references/.`);
    const maxTokens = options.maxBodyTokens ?? 5000;
    const tokens = estimateTokens(skill.body);
    if (tokens > maxTokens) add("error", "size-tokens", `SKILL.md body is ~${tokens} tokens (max ${maxTokens}); move detail to references/.`);

    for (const link of extractLinks(skill.body)) {
        const target = link.target;
        const line = skill.bodyStartLine + link.line - 1;
        if (/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target)) continue;
        const path = decodeURIComponent(target.split("#")[0]!);
        if (isAbsolute(path)) {
            add("error", "link-relative", `Link "${target}" must be relative to the skill root.`, line);
            continue;
        }
        const resolved = resolve(skill.dir, path);
        if (relative(skill.dir, resolved).startsWith("..")) {
            add("error", "link-outside-skill", `Link "${target}" leaves the skill directory; skills are installed individually, so refer to other skills by name.`, line);
        } else if (!existsSync(resolved)) {
            add("error", "link-missing", `Link target "${target}" does not exist.`, line);
        }
    }

    for (const relPath of listSkillFiles(skill)) {
        if (relPath === "SKILL.md" || !TEXT_FILE_EXTS.has(extname(relPath))) continue;
        const full = join(skill.dir, relPath);
        scanPromptHygiene(readFileSync(full, "utf8"), full, add);
    }

    if (engine) {
        for (const block of extractCodeBlocks(skill.body)) {
            const line = skill.bodyStartLine + block.line - 1;
            if (!block.lang) {
                add("error", "fence-language", "Code fences must declare a language (e.g. ```ts).", line - 1);
                continue;
            }
            for (const flag of block.flags) {
                if (!KNOWN_FLAGS.has(flag)) add("error", "fence-flag", `Unknown code fence flag "${flag}" (allowed: ${[...KNOWN_FLAGS].join(", ")}).`, line - 1);
            }
            if (!isScannedLang(block.lang) || block.flags.has("foreign")) continue;
            for (const hit of findForbidden(block.code, resolveBlockEngine(block, engine))) {
                add("error", `forbidden/${hit.rule.id}`, `${hit.rule.message} (found \`${hit.match}\`)`, line + hit.line - 1);
            }
        }

        for (const relPath of listSkillFiles(skill)) {
            if (!CODE_FILE_EXTS.has(extname(relPath)) || relPath.startsWith("references/")) continue;
            const full = join(skill.dir, relPath);
            const code = readFileSync(full, "utf8");
            const fileEngine = resolveBlockEngine({ attrs: {}, code }, engine);
            for (const hit of findForbidden(code, fileEngine)) {
                add("error", `forbidden/${hit.rule.id}`, `${hit.rule.message} (found \`${hit.match}\`)`, hit.line, full);
            }
        }
    }

    return issues;
}
