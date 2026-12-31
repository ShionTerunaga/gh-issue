import { readFileSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { cli, define } from "gunshi";
import { initAction } from "../../action/init";
import { createIssueAction } from "../../action/create";
import { sendIssueAction } from "../../action/send";
import { addTemplateAction } from "../../action/add-tmp";

export const onPromptState = (state: { value: unknown; aborted: boolean; exited: boolean }) => {
    if (state.aborted) {
        process.stdout.write("\x1B[?25h");
        process.stdout.write("\n");
        process.exit(1);
    }
};

function getPackageVersion() {
    const packageJsonPath = findPackageJSON(import.meta.url);
    if (!packageJsonPath) return "0.0.0";
    const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
        version?: unknown;
    };

    return typeof packageJson.version === "string" ? packageJson.version : "0.0.0";
}

const subCommands = [
    define({
        name: "init",
        description: "Create bug report and feature request issue templates",
        run: initAction,
    }),
    define({
        name: "create",
        description: "Create an issue template",
        args: {
            vim: { type: "boolean", description: "Use Vim editor for textarea" },
            direct: { type: "boolean", description: "Use direct multiline input for textarea" },
        },
        run: ({ values }) => createIssueAction({ vim: values.vim, direct: values.direct }),
    }),
    define({
        name: "send",
        description: "Send an issue draft to GitHub",
        args: {
            all: { type: "boolean", description: "Send all issue drafts without selection prompt" },
        },
        run: ({ values }) => sendIssueAction({ all: values.all }),
    }),
    define({
        name: "add-tmp",
        aliases: ["add"],
        description: "Add a new issue template to .github/ISSUE_TEMPLATE (alias: add)",
        run: addTemplateAction,
    }),
];

export async function runCli(argv = process.argv) {
    const args = argv.slice(2);
    if (args.length === 0) {
        process.exitCode = 1;
        args.push("--help");
    } else if (args[0] === "help") {
        args.shift();
        args.push("--help");
    }

    await cli(
        args,
        { description: "Create GitHub issue templates" },
        {
            name: "gh-issue-kit",
            version: getPackageVersion(),
            strict: true,
            strictPositionals: true,
            subCommands,
        },
    );
}
