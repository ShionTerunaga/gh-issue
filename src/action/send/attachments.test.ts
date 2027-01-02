import { mkdtemp, mkdir, readdir, rm, symlink, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { collectAttachments, sendWithAttachments, removeAttachments } from "./attachments";
import type { DraftIssue } from "../../helper/draft-issue/draft-issue";

const { gh } = vi.hoisted(() => ({ gh: vi.fn() }));
vi.mock("node:child_process", async (importOriginal) => ({
    ...(await importOriginal<typeof import("node:child_process")>()),
    execFile: gh,
}));

let root: string;
let issue: DraftIssue;
let folder: string;
const url = "https://github.com/owner/repo/issues/123";
beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "issue-media-"));
    folder = join(root, "assets", "draft");
    await mkdir(folder, { recursive: true });
    for (const file of ["pic.png", "movie.mp4", "other.png"])
        await writeFile(join(folder, file), "media");
    issue = {
        filePath: join(root, "draft.md"),
        title: "Test",
        body: "![pic](./assets/draft/pic.png)\n\n![](./assets/draft/movie.mp4)",
        labels: ["bug"],
        assignees: ["octocat"],
        parentIssueNumber: 42,
    };
    await writeFile(issue.filePath, issue.body);
});
afterEach(async () => {
    await rm(root, { recursive: true, force: true });
    gh.mockReset();
});

it("uploads only referenced media once and preserves Markdown, labels, assignees and parent", async () => {
    issue.body +=
        "\n\n![again](./assets/draft/pic.png)\n\n![](https://example.com/img.png)\n\n`![](./assets/draft/other.png)`";
    const files = collectAttachments(issue);
    expect(files).toEqual(["./assets/draft/pic.png", "./assets/draft/movie.mp4"]);
    gh.mockImplementation((_cmd, _args, _options, callback) =>
        callback(undefined, { stdout: url + "\n" }),
    );
    expect(await sendWithAttachments(issue, files, "owner/repo")).toBe(url);
    expect(gh).toHaveBeenCalledWith(
        "gh",
        [
            "issue",
            "create",
            "--repo",
            "owner/repo",
            "--title",
            "Test",
            "--body",
            issue.body,
            "--label",
            "bug",
            "--assignee",
            "octocat",
            "--parent",
            "42",
            "--attach",
            files[0],
            "--attach",
            files[1],
        ],
        { cwd: root, encoding: "utf8" },
        expect.any(Function),
    );
    await removeAttachments(issue, files);
    expect(await readdir(folder)).toEqual(["other.png"]);
});

it("preserves drafts and prevents repeat submissions on partial success", async () => {
    gh.mockImplementation((_cmd, _args, _options, callback) =>
        callback(Object.assign(new Error("failed"), { stdout: url, stderr: "partial" })),
    );
    await expect(
        sendWithAttachments(issue, collectAttachments(issue), "owner/repo"),
    ).rejects.toThrow(url);
    expect(await readFile(issue.filePath, "utf8")).toBe(issue.body);
    expect(await readdir(folder)).toHaveLength(3);
    expect(() => collectAttachments(issue)).toThrow(url);
});

it("allows retry after upload failure without a created issue", async () => {
    gh.mockImplementation((_cmd, _args, _options, callback) =>
        callback(Object.assign(new Error("failed"), { stderr: "denied" })),
    );
    await expect(
        sendWithAttachments(issue, collectAttachments(issue), "owner/repo"),
    ).rejects.toThrow("denied");
    expect(collectAttachments(issue)).toHaveLength(2);
});

it.each(["draft/missing.jpg", "draft/../other.png", "other/pic.png", "draft/file.txt"])(
    "rejects invalid paths %s",
    (path) => {
        expect(() => collectAttachments({ ...issue, body: `![](./assets/${path})` })).toThrow();
    },
);
it("rejects symlinked files", async () => {
    await symlink(join(folder, "pic.png"), join(folder, "link.png"));
    expect(() => collectAttachments({ ...issue, body: "![](./assets/draft/link.png)" })).toThrow();
});
