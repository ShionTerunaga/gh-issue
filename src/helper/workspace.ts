import { spawnSync } from "node:child_process";
import { constants } from "node:fs";
import { mkdir, open } from "node:fs/promises";
import { join } from "node:path";

import { checkPromiseVoid, createErr } from "ts-utility-kit/result";

export function ensureWorkspace(cwd = process.cwd()) {
    return checkPromiseVoid({
        fn: () => prepareWorkspace(cwd),
        err: (error) => createErr(error instanceof Error ? error : new Error(String(error))),
    });
}

async function prepareWorkspace(cwd: string) {
    const directory = ".gh-issue";
    await mkdir(join(cwd, directory), { recursive: true });

    await using file = await open(
        join(cwd, ".gitignore"),
        constants.O_RDWR | constants.O_CREAT | constants.O_APPEND | constants.O_NOFOLLOW,
    );

    const contents = await file.readFile("utf8");
    // Ask Git to resolve wildcards and negations, even for previously tracked drafts.
    const { status } = spawnSync(
        "git",
        ["check-ignore", "--no-index", "--quiet", directory + "/"],
        {
            cwd,
            stdio: "ignore",
        },
    );
    if (status === 0) return;
    if (
        status !== 1 &&
        contents.split(/\r?\n/).some((line) => /^\/?\.gh-issue\/?$/.test(line.trimEnd()))
    )
        return;

    const newline = contents.includes("\r\n") ? "\r\n" : "\n";
    const separator = contents && !contents.endsWith("\n") ? newline : "";
    await file.appendFile(separator + directory + "/" + newline);
}
