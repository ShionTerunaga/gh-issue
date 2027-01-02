import { execFile } from "node:child_process";
import { existsSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { readdir, rmdir, unlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { promisify } from "node:util";
import { marked } from "marked";
import { checkPromiseReturn, checkPromiseVoid, createErr, isErr } from "ts-utility-kit/result";
import type { DraftIssue } from "../../helper/draft-issue/draft-issue";
import { isSupportedMedia } from "../../helper/media-picker";

const execute = promisify(execFile);

export function collectAttachments(issue: DraftIssue) {
    const receipt = issue.filePath + ".sent";
    if (existsSync(receipt)) {
        throw new Error(
            `Check the existing issue before retrying ${issue.filePath}: ${readFileSync(receipt, "utf8").trim()}`,
        );
    }

    const root = dirname(issue.filePath);
    const prefix = `assets/${basename(issue.filePath, ".md")}/`;
    const files = new Set<string>();
    marked.walkTokens(marked.lexer(issue.body), (token) => {
        if (token.type !== "image") return;
        const path = token.href.replace(/^\.\//, "");
        if (!path.startsWith("assets/")) return;
        const name = path.slice(prefix.length);
        if (!path.startsWith(prefix) || /[/\\#:\x00-\x1f]/.test(name) || !isSupportedMedia(name)) {
            throw new Error(`Expected an image or video under ./${prefix}: ${token.href}`);
        }
        for (const dir of [root, join(root, "assets"), join(root, prefix)]) {
            if (!lstatSync(dir).isDirectory())
                throw new Error(`Invalid attachment directory: ${dir}`);
        }
        const file = lstatSync(join(root, path));
        if (!file.isFile() || file.size === 0 || file.nlink !== 1) {
            throw new Error(`Expected a non-empty local file: ${path}`);
        }
        files.add(`./${path}`);
    });
    if (files.size > 50) throw new Error("GitHub CLI accepts up to 50 attachments per issue.");
    return [...files];
}

export async function sendWithAttachments(issue: DraftIssue, files: string[], repository: string) {
    const cwd = dirname(issue.filePath);
    const args = [
        "issue",
        "create",
        "--repo",
        repository,
        "--title",
        issue.title,
        "--body",
        issue.body,
    ];
    for (const label of issue.labels ?? []) args.push("--label", label);
    for (const login of issue.assignees ?? []) args.push("--assignee", login);
    if (issue.parentIssueNumber !== undefined)
        args.push("--parent", String(issue.parentIssueNumber));
    for (const file of files) args.push("--attach", file);

    // Keep Markdown paths and --attach arguments relative to the same directory.
    const result = await checkPromiseReturn({
        fn: () => execute("gh", args, { cwd, encoding: "utf8" }),
        err: (error) => createErr(error as Error & { stdout?: string; stderr?: string }),
    });
    const stdout = isErr(result) ? (result.err.stdout ?? "") : result.value.stdout;
    const url = stdout.match(/^https?:\/\/\S+\/issues\/\d+\s*$/m)?.[0].trim();
    if (isErr(result)) {
        // gh can create the issue and still exit nonzero after a partial upload.
        if (url) {
            writeFileSync(issue.filePath + ".sent", url + "\n", { flag: "wx" });
            throw new Error(
                `Issue created at ${url}, but some attachments may be missing. Draft retained. ${result.err.stderr ?? ""}`,
            );
        }
        throw new Error(
            result.err.stderr?.trim() ||
                "Attachment upload failed. Check gh issue create --help for --attach support.",
        );
    }
    if (!url) throw new Error("Missing issue URL. Check GitHub before retrying.");
    return url;
}

export async function removeAttachments(issue: DraftIssue, files: string[]) {
    const root = dirname(issue.filePath);
    return checkPromiseVoid({
        fn: async () => {
            for (const file of files) await unlink(join(root, file));
            const folder = join(root, dirname(files[0]));
            if (!(await readdir(folder)).length) await rmdir(folder);
        },
        err: (error) => createErr(error as Error),
    });
}
