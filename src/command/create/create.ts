import type { Result } from "ts-utility-kit/result";
import type { SelectMaterial } from "../../action/create/create";
import { selectPrompts } from "../common/common";

export async function selectTemplate(templates: SelectMaterial[]): Promise<Result<string, Error>> {
    return await selectPrompts({
        message: "Select an issue template",
        options: templates.map((tmp) => ({
            title: `${tmp.name} (${tmp.fileName})`,
            value: tmp.fileName,
        })),
        cancelMessage: "No template selected. Canceled.",
        errorMessage: "Failed to select an issue template",
    });
}
