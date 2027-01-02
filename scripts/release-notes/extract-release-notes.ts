import { createNone, createSome, isNone, isSome, type Option } from "ts-utility-kit/option";
import { checkResultReturn, createErr, isOk } from "ts-utility-kit/result";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const [, , beforeArg, afterArg] = process.argv;
const zeroShaPattern = /^0+$/;
const before =
    beforeArg && !zeroShaPattern.test(beforeArg) ? createSome(beforeArg) : createNone<string>();
const after = afterArg || process.env.GITHUB_SHA || "HEAD";
const notesPath = resolve(process.env.RUNNER_TEMP || "/tmp", "frontend-template-release-notes.md");
const manifestPath = resolve(
    process.env.RUNNER_TEMP || "/tmp",
    "frontend-template-release-manifest.json",
);

type ReleaseEntry = {
    packageName: string;
    packageVersion: string;
    releaseName: string;
    tagName: string;
    notes: string;
};

function runGit(args: string[]): string {
    return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function getChangedFiles(): string[] {
    if (isNone(before)) {
        return runGit(["show", "--pretty=", "--name-only", after]).split(/\r?\n/).filter(Boolean);
    }

    return runGit(["diff", "--name-only", before.value, after]).split(/\r?\n/).filter(Boolean);
}

function getPackageMetadata(
    filePath: string,
): Option<{ packageName: string; packageVersion: string }> {
    const path = resolve(dirname(filePath), "package.json");
    const result = checkResultReturn({
        fn: () => JSON.parse(readFileSync(path, "utf8")) as { name?: string; version?: string },
        err: (error) => createErr(error as Error),
    });
    if (isOk(result) && result.value?.name && result.value.version) {
        return createSome({ packageName: result.value.name, packageVersion: result.value.version });
    }
    return createNone();
}

function extractLatestSection(filePath: string, packageName: string): Option<string> {
    const content = readFileSync(filePath, "utf8");
    const lines = content.split(/\r?\n/);
    const startIndex = lines.findIndex((line) => line.startsWith("## "));

    if (startIndex === -1) {
        return createNone();
    }

    const nextIndex = lines.findIndex(
        (line, index) => index > startIndex && line.startsWith("## "),
    );
    const endIndex = nextIndex === -1 ? lines.length : nextIndex;
    const heading = content.match(/^# .+$/m)?.[0] ?? `# ${packageName}`;
    const section = lines.slice(startIndex, endIndex).join("\n").trim();

    return createSome(`${heading}\n\n${section}`);
}

function createReleaseEntry(filePath: string): Option<ReleaseEntry> {
    const metadata = getPackageMetadata(filePath);
    if (isNone(metadata)) return createNone();
    const { packageName, packageVersion } = metadata.value;
    const notes = extractLatestSection(filePath, packageName);
    if (isNone(notes)) return createNone();

    const technologyName = packageName
        .replace(/^@/, "")
        .replace(/\//g, "-")
        .replace(/^apps-/, "")
        .replace(/^react-/, "");

    return createSome({
        packageName,
        packageVersion,
        releaseName: `${packageName} v${packageVersion}`,
        tagName: `${technologyName}-v${packageVersion}`,
        notes: notes.value,
    });
}

const changelogFiles = getChangedFiles()
    .filter((file) => file === "CHANGELOG.md" || file.endsWith("/CHANGELOG.md"))
    .sort();

const releases = changelogFiles
    .map((file) => createReleaseEntry(file))
    .filter(isSome)
    .map((entry) => entry.value);

const sections = releases.map((release) => `${release.notes}\n\nTag: \`${release.tagName}\``);

const notes = sections.length
    ? sections.join("\n\n---\n\n")
    : "No changelog updates were found in this release branch sync.";

mkdirSync(dirname(notesPath), { recursive: true });
writeFileSync(notesPath, `${notes}\n`, "utf8");
writeFileSync(manifestPath, `${JSON.stringify(releases, undefined, 2)}\n`, "utf8");

if (process.env.GITHUB_OUTPUT) {
    const output = [
        `has_releases=${releases.length > 0 ? "true" : "false"}`,
        `notes_path=${notesPath}`,
        `manifest_path=${manifestPath}`,
    ].join("\n");

    writeFileSync(process.env.GITHUB_OUTPUT, `${output}\n`, { flag: "a" });
}
