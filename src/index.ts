#!/usr/bin/env node

import { run } from "./run/run";

export {
    createIssueTemplate,
    createIssueTemplateYaml,
    initIssueTemplates,
} from "./templates/templates";

export async function main(argv = process.argv) {
    await run(argv);
}

await main();
