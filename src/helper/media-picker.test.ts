import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, relative } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { isSome, isNone } from "ts-utility-kit/option";
import { isErr, isOk } from "ts-utility-kit/result";
import { createContents } from "./create-contents/create-contents";
import { writeIssueMarkdown } from "./write-issue-markdown/write-issue-markdown";
import { parseDraftIssue, hasLocalMedia } from "./draft-issue/draft-issue";
import { selectMedia } from "./media-picker";

vi.mock("./media-picker", async (importOriginal) => ({
    ...(await importOriginal<typeof import("./media-picker")>()),
    selectMedia: vi.fn(),
}));

const field = { type: "upload", id: "media", attributes: { label: "Evidence" } } as const;
const title = { title: "title", contents: "Draft" };
let cwd: string;
beforeEach(async () => {
    cwd = await mkdtemp(join(tmpdir(), "gh-issue-media-"));
});
afterEach(async () => {
    await rm(cwd, { recursive: true, force: true });
});

it("copies selected media, preserving each file and keeping paths local to the draft", async () => {
    await mkdir(join(cwd, "other"));
    const paths = ["画面 1.PNG", "other/画面 1.PNG", "demo.mov"].map((name) => join(cwd, name));
    for (const [index, path] of paths.entries()) await writeFile(path, String(index));
    vi.mocked(selectMedia).mockResolvedValue({ kind: "ok", value: paths });
    const result = await createContents(field);
    expect.assert(isOk(result) && isSome(result.value));
    const saved = await writeIssueMarkdown([title, result.value.value], cwd);
    expect.assert(isOk(saved));
    const folder = basename(saved.value, ".md");
    const draft = parseDraftIssue(relative(cwd, saved.value), cwd);
    expect(hasLocalMedia(draft)).toBe(true);
    expect(draft.body).toContain(`## Evidence\n\n![画面-1](./assets/${folder}/1-画面-1.png)`);
    expect(draft.body).toContain(`\n\n![](./assets/${folder}/3-demo.mov)`);
    expect(draft.body).not.toContain(cwd);
    for (const path of paths) await rm(path);
    for (const [i, name] of ["1-画面-1.png", "2-画面-1.png", "3-demo.mov"].entries()) {
        expect(await readFile(join(cwd, ".gh-issue", "assets", folder, name), "utf8")).toBe(
            String(i),
        );
    }
});

it("skips an optional upload and rejects an empty required upload", async () => {
    vi.mocked(selectMedia).mockResolvedValue({ kind: "ok", value: [] });
    const optional = await createContents(field);
    expect(isOk(optional) && isNone(optional.value)).toBe(true);
    expect(isErr(await createContents({ ...field, validations: { required: true } }))).toBe(true);
});

it("cleans up incomplete copies without removing the original", async () => {
    const source = join(cwd, "file.jpg");
    await writeFile(source, "original");
    const saved = await writeIssueMarkdown(
        [title, { title: "Files", contents: "", attachments: [source, join(cwd, "missing.png")] }],
        cwd,
    );
    expect(isErr(saved)).toBe(true);
    expect(await readdir(join(cwd, ".gh-issue"))).toEqual(["assets"]);
    expect(await readdir(join(cwd, ".gh-issue", "assets"))).toEqual([]);
    expect(await readFile(source, "utf8")).toBe("original");
});
