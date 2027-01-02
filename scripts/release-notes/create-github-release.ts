import { isNone, isSome } from "ts-utility-kit/option";
import { getErrorStatus, githubRequest } from "./github-request.ts";
import {
    checkPromiseVoid,
    createErr,
    isErr,
    checkPromiseReturn,
    isOk,
} from "ts-utility-kit/result";
import { readFileSync } from "node:fs";

type ReleaseResponse = {
    id: number;
};

type ReleaseEntry = {
    packageName: string;
    packageVersion: string;
    releaseName: string;
    tagName: string;
    notes: string;
};

const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const targetCommitish = process.env.GITHUB_SHA;
const manifestPath = process.env.MANIFEST_PATH;

if (!token) {
    throw new Error("GITHUB_TOKEN is required.");
}

if (!repository) {
    throw new Error("GITHUB_REPOSITORY is required.");
}

if (!targetCommitish) {
    throw new Error("GITHUB_SHA is required.");
}

if (!manifestPath) {
    throw new Error("MANIFEST_PATH is required.");
}

const [owner, repo] = repository.split("/");

if (!owner || !repo) {
    throw new Error(`Invalid GITHUB_REPOSITORY: ${repository}`);
}

const releases = JSON.parse(readFileSync(manifestPath, "utf8")) as ReleaseEntry[];

if (!Array.isArray(releases)) {
    throw new Error("Release manifest must be an array.");
}

async function githubRequestWithRetry<T>(path: string, init: RequestInit = {}, retries = 3) {
    let attempt = 0;

    while (true) {
        const result = await checkPromiseReturn({
            fn: () => githubRequest<T>(path, init),
            err: (error) => createErr(error as Error),
        });
        if (isOk(result)) return result.value;
        const error = result.err;
        attempt += 1;

        const status = getErrorStatus(error);

        const shouldRetry = isSome(status) && status.value >= 500 && attempt < retries;

        if (!shouldRetry) {
            throw error;
        }

        const waitMs = attempt * 1000;
        console.warn(
            `GitHub API ${status.value} on ${init.method ?? "GET"} ${path}. Retrying in ${waitMs}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
}

for (const release of releases) {
    const releasePayload = {
        tag_name: release.tagName,
        target_commitish: targetCommitish,
        name: release.releaseName,
        body: release.notes,
        draft: false,
        prerelease: false,
    };

    const update = await checkPromiseVoid({
        fn: async () => {
            const existing = await githubRequestWithRetry<ReleaseResponse>(
                `/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(release.tagName)}`,
            );

            if (isNone(existing.data)) {
                throw new Error("Expected an existing release payload.");
            }

            await githubRequestWithRetry(
                `/repos/${owner}/${repo}/releases/${existing.data.value.id}`,
                {
                    method: "PATCH",
                    body: JSON.stringify(releasePayload),
                    headers: {
                        "Content-Type": "application/json",
                    },
                },
            );
            console.log(`Updated release for ${release.packageName}@${release.packageVersion}`);
        },
        err: (error) => createErr(error as Error),
    });
    if (isErr(update)) {
        const error = update.err;
        const status = getErrorStatus(error);

        if (isNone(status) || status.value !== 404) {
            console.error(
                `Failed to upsert release ${release.tagName}:`,
                JSON.stringify(
                    {
                        ...(isSome(status) ? { status: status.value } : {}),
                        message: error instanceof Error ? error.message : String(error),
                        ...(error instanceof Error && "data" in error
                            ? { details: error.data }
                            : {}),
                    },
                    undefined,
                    2,
                ),
            );
            throw error;
        }

        console.log(`Creating release for ${release.tagName}...`);
        await githubRequestWithRetry(`/repos/${owner}/${repo}/releases`, {
            method: "POST",
            body: JSON.stringify(releasePayload),
            headers: {
                "Content-Type": "application/json",
            },
        });
        console.log(`Created release for ${release.packageName}@${release.packageVersion}`);
    }
}
