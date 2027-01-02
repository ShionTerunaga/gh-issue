import { randomInt } from "node:crypto";
import { constants } from "node:fs";
import { copyFile, lstat, mkdir, rm, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import {
    checkPromiseReturn,
    checkPromiseVoid,
    createErr,
    createOk,
    isErr,
    isOk,
} from "ts-utility-kit/result";
import { isVideo } from "../media-picker";
import type { Result } from "ts-utility-kit/result";
import type { IssueContents } from "../create-contents/create-contents";

const TITLE_KEY = "title";
const LABEL_KEY = "label";
const ASSIGN_KEY = "assign";
const PARENT_KEY = "parent";
const fileNameAdjectives = [
    "ancient",
    "blue",
    "brave",
    "calm",
    "cool",
    "fancy",
    "gentle",
    "golden",
    "quiet",
    "swift",
];
const fileNameNouns = [
    "cloud",
    "field",
    "forest",
    "moon",
    "ocean",
    "river",
    "shadow",
    "smoke",
    "stone",
    "wind",
];

export function createIssueMarkdown(issueContents: IssueContents[]): Result<string, Error> {
    const titleContent = issueContents.find(
        (content) => !content.attachments && content.title === TITLE_KEY,
    );
    const labelContent = issueContents.find(
        (content) => !content.attachments && content.title === LABEL_KEY,
    );
    const assignContent = issueContents.find(
        (content) => !content.attachments && content.title === ASSIGN_KEY,
    );
    const parentContent = issueContents.find(
        (content) => !content.attachments && content.title === PARENT_KEY,
    );

    if (!titleContent) {
        return createErr(new Error("Title content is required"));
    }

    if (titleContent.contents.trim().length === 0) {
        return createErr(new Error("Issue title is required"));
    }

    const bodyContents = issueContents.filter(
        (content) =>
            content.attachments ||
            (content.title !== TITLE_KEY &&
                content.title !== LABEL_KEY &&
                content.title !== ASSIGN_KEY &&
                content.title !== PARENT_KEY),
    );
    const markdownLines = [`---`, `title: ${titleContent.contents}`];

    if (labelContent && labelContent.contents.trim().length > 0) {
        markdownLines.push(`label: ${labelContent.contents}`);
    }

    if (assignContent && assignContent.contents.trim().length > 0) {
        markdownLines.push(`assign: ${assignContent.contents}`);
    }

    if (parentContent && parentContent.contents.trim().length > 0) {
        markdownLines.push(`parent: ${parentContent.contents}`);
    }

    markdownLines.push(`---`, ``);

    for (const content of bodyContents) {
        markdownLines.push(`## ${content.title}`, ``, content.contents, ``);
    }

    return createOk(markdownLines.join("\n"));
}

function createRandomFileName() {
    const adjective = fileNameAdjectives[randomInt(0, fileNameAdjectives.length)];
    const noun = fileNameNouns[randomInt(0, fileNameNouns.length)];
    const suffix = randomInt(1000, 10000);

    return `${adjective}-${noun}-${suffix}.md`;
}

function prepareDraft(contents: IssueContents[], draftName: string) {
    const files: { source: string; name: string }[] = [];
    const sections = contents.map((section) => {
        if (!section.attachments) return section;
        const references = section.attachments.map((source) => {
            const ext = extname(source);
            const stem = basename(source, ext).replace(/[^\p{L}\p{N}_-]+/gu, "-");
            const name = `${files.length + 1}-${stem}${ext.toLowerCase()}`;
            files.push({ source, name });
            return `![${isVideo(source) ? "" : stem}](./assets/${draftName}/${name})`;
        });
        return { ...section, contents: references.join("\n\n") };
    });
    return { markdown: createIssueMarkdown(sections), files };
}

async function writeUniqueMarkdownFile(
    draft: string | IssueContents[],
    cwd: string,
): Promise<Result<string, Error>> {
    const directory = join(cwd, ".gh-issue");
    const setup = await checkPromiseVoid({
        fn: async () => {
            await mkdir(directory, { recursive: true });
        },
        err: (error) => createErr(error as Error),
    });
    if (isErr(setup)) return setup;

    for (let attempt = 0; attempt < 10; attempt++) {
        const fileName = createRandomFileName();
        const draftName = basename(fileName, ".md");
        const filePath = join(directory, fileName);
        const { markdown, files } =
            typeof draft === "string"
                ? { markdown: createOk(draft), files: [] }
                : prepareDraft(draft, draftName);
        if (isErr(markdown)) return markdown;

        const assets = join(directory, "assets");
        const destination = join(assets, draftName);
        let created = false;
        const saved = await checkPromiseReturn({
            fn: async () => {
                if (files.length) {
                    await mkdir(assets, { recursive: true });
                    if (!(await lstat(assets)).isDirectory())
                        throw new Error("Expected a local assets directory");
                    await mkdir(destination);
                    created = true;
                    for (const { source, name } of files) {
                        await copyFile(source, join(destination, name), constants.COPYFILE_EXCL);
                    }
                }
                await writeFile(filePath, markdown.value, { flag: "wx" });
                return filePath;
            },
            err: (error) => createErr(error as NodeJS.ErrnoException),
        });
        if (isOk(saved)) return saved;
        if (created) {
            const cleanup = await checkPromiseVoid({
                fn: () => rm(destination, { recursive: true, force: true }),
                err: (error) => createErr(error as Error),
            });
            if (isErr(cleanup)) return cleanup;
        }
        if (saved.err.code !== "EEXIST") return saved;
    }
    return createErr(new Error("Failed to generate a unique markdown file name"));
}

export function writeIssueMarkdown(issueContents: IssueContents[], cwd = process.cwd()) {
    return writeUniqueMarkdownFile(issueContents, cwd);
}

export function writeRawIssueMarkdown(markdown: string, cwd = process.cwd()) {
    return writeUniqueMarkdownFile(markdown, cwd);
}
