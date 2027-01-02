import type { Result } from "ts-utility-kit/result";
import { multiselectPrompts } from "../common/common";

export async function selectDraftIssues(draftFiles: string[]): Promise<Result<string[], Error>> {
    return await multiselectPrompts({
        message: "Select issue drafts to send",
        options: draftFiles.map((filePath) => ({
            title: filePath,
            value: filePath,
        })),
        cancelMessage: "No issue drafts selected. Canceled.",
        errorMessage: "Failed to select issue drafts",
    });
}
