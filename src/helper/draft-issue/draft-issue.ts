import { readFileSync } from "node:fs";
import { join } from "node:path";
import fastGlob from "fast-glob";
import { checkPromiseReturn, createErr, createOk, isErr } from "ts-utility-kit/result";
import type { Result } from "ts-utility-kit/result";

const DRAFTS_DIR = ".gh-issue";
const README_FILE = `${DRAFTS_DIR}/README.md`;

export interface DraftIssue {
    filePath: string;
    title: string;
    body: string;
    labels?: string[];
    assignees?: string[];
    parentIssueNumber?: number;
}

export async function findDraftIssues(cwd = process.cwd()): Promise<Result<string[], Error>> {
    const result = await checkPromiseReturn({
        fn: () =>
            fastGlob(`${DRAFTS_DIR}/**/*.md`, {
                cwd,
                onlyFiles: true,
                dot: true,
            }),
        err: (error) => createErr(error as Error),
    });

    if (isErr(result)) {
        return result;
    }

    const draftFiles = result.value.filter((filePath) => filePath !== README_FILE);

    return createOk(draftFiles);
}

export function hasLocalMedia(issue: DraftIssue) {
    return /!\[[^\]\n]*\]\(\.\/assets\//.test(issue.body);
}

export function parseDraftIssue(filePath: string, cwd = process.cwd()): DraftIssue {
    const raw = readFileSync(join(cwd, filePath), "utf8");
    const frontMatterMatch = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

    if (!frontMatterMatch) {
        throw new Error(`Missing front matter in ${filePath}`);
    }

    const [, frontMatter, markdownBody] = frontMatterMatch;
    const titleMatch = frontMatter.match(/^title:\s*(.+)$/m);
    const labelMatch = frontMatter.match(/^label:\s*(.+)$/m);
    const assignMatch = frontMatter.match(/^assign:\s*(.+)$/m);
    const parentMatch = frontMatter.match(/^parent:\s*(.+)$/m);
    const parentIssueNumber = parentMatch ? Number.parseInt(parentMatch[1].trim(), 10) : undefined;

    if (!titleMatch) {
        throw new Error(`Missing title in front matter: ${filePath}`);
    }

    if (parentMatch && (parentIssueNumber === undefined || Number.isNaN(parentIssueNumber))) {
        throw new Error(`Invalid parent issue number in front matter: ${filePath}`);
    }

    return {
        filePath,
        title: titleMatch[1].trim(),
        body: markdownBody.trim(),
        labels: labelMatch?.[1]
            ?.split(",")
            .map((label) => label.trim())
            .filter(Boolean),
        assignees: assignMatch?.[1]
            ?.split(",")
            .map((assignee) => assignee.trim())
            .filter(Boolean),
        parentIssueNumber,
    };
}
