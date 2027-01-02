import { isNone } from "ts-utility-kit/option";
import { getErrorStatus, githubRequest } from "./github-request.ts";
import { checkPromiseVoid, createErr, isErr } from "ts-utility-kit/result";
import { readFileSync } from "node:fs";

type ReleaseResponse = {
    id: number;
};

const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const targetCommitish = process.env.GITHUB_SHA;

if (!token) {
    throw new Error("GITHUB_TOKEN is required.");
}

if (!repository) {
    throw new Error("GITHUB_REPOSITORY is required.");
}

if (!targetCommitish) {
    throw new Error("GITHUB_SHA is required.");
}

const [owner, repo] = repository.split("/");

if (!owner || !repo) {
    throw new Error(`Invalid GITHUB_REPOSITORY: ${repository}`);
}

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
    name?: string;
    version?: string;
};

if (!pkg.name || !pkg.version) {
    throw new Error("package.json must include name and version.");
}

function extractLatestChangelogSection() {
    const content = readFileSync("CHANGELOG.md", "utf8");
    const lines = content.split(/\r?\n/);
    const startIndex = lines.findIndex((line) => line.startsWith("## "));

    if (startIndex === -1) {
        throw new Error("CHANGELOG.md does not include a version section.");
    }

    const nextIndex = lines.findIndex(
        (line, index) => index > startIndex && line.startsWith("## "),
    );
    const endIndex = nextIndex === -1 ? lines.length : nextIndex;

    return lines.slice(startIndex, endIndex).join("\n").trim();
}

const tagName = `v${pkg.version}`;
const releasePayload = {
    tag_name: tagName,
    target_commitish: targetCommitish,
    name: `${pkg.name} ${tagName}`,
    body: extractLatestChangelogSection(),
    draft: false,
    prerelease: false,
};

const update = await checkPromiseVoid({
    fn: async () => {
        const existing = await githubRequest<ReleaseResponse>(
            `/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(tagName)}`,
        );

        if (isNone(existing.data)) {
            throw new Error("Expected an existing release payload.");
        }

        await githubRequest(`/repos/${owner}/${repo}/releases/${existing.data.value.id}`, {
            method: "PATCH",
            body: JSON.stringify(releasePayload),
            headers: {
                "Content-Type": "application/json",
            },
        });
        console.log(`Updated release ${tagName}`);
    },
    err: (error) => createErr(error as Error),
});
if (isErr(update)) {
    const error = update.err;
    const status = getErrorStatus(error);

    if (isNone(status) || status.value !== 404) {
        throw error;
    }

    await githubRequest(`/repos/${owner}/${repo}/releases`, {
        method: "POST",
        body: JSON.stringify(releasePayload),
        headers: {
            "Content-Type": "application/json",
        },
    });
    console.log(`Created release ${tagName}`);
}
