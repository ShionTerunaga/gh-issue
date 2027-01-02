import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ensureWorkspace } from "./workspace";

describe("ensureWorkspace", () => {
    let cwd: string;
    let ignore: string;

    beforeEach(async () => {
        cwd = await mkdtemp(join(tmpdir(), "gh-issue-workspace-"));
        ignore = join(cwd, ".gitignore");
    });
    afterEach(async () => {
        await rm(cwd, { recursive: true, force: true });
    });

    it("sets up an empty workspace once even outside a Git repository", async () => {
        await ensureWorkspace(cwd);
        await ensureWorkspace(cwd);
        expect(await readdir(join(cwd, ".gh-issue"))).toEqual([]);
        expect(await readFile(ignore, "utf8")).toBe(".gh-issue/\n");
    });

    it("returns an error when a file blocks the draft directory", async () => {
        await writeFile(join(cwd, ".gh-issue"), "preserve");
        expect(await ensureWorkspace(cwd)).toMatchObject({ kind: "ng", err: { code: "EEXIST" } });
    });

    it.each([
        ["dist/\r\ncoverage/", "dist/\r\ncoverage/\r\n.gh-issue/\r\n"],
        ["/.gh-issue/", "/.gh-issue/"],
        [".gh-issue\n", ".gh-issue\n"],
        [".gh-*/\n", ".gh-*/\n"],
        [".gh-issue/\n!.gh-issue/\n", ".gh-issue/\n!.gh-issue/\n.gh-issue/\n"],
    ])("preserves existing rules in %j", async (before, after) => {
        execFileSync("git", ["init", "-q"], { cwd });
        await writeFile(ignore, before);
        await ensureWorkspace(cwd);
        await ensureWorkspace(cwd);
        expect(await readFile(ignore, "utf8")).toBe(after);
        execFileSync("git", ["check-ignore", "-q", ".gh-issue/draft.md"], { cwd });
    });
});
