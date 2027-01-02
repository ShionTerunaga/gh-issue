import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createOk } from "ts-utility-kit/result";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { confirmPrompts } from "../../command/common/common";
import { selectTemplate } from "../../command/create/create";
import { addTemplateAction } from "../add-tmp/add-tmp";
import { createIssueAction } from "./create";

vi.mock("../../command/common/common", () => ({ confirmPrompts: vi.fn() }));
vi.mock("../../command/create/create", () => ({ selectTemplate: vi.fn() }));
vi.mock("../add-tmp/add-tmp", () => ({ addTemplateAction: vi.fn() }));

const originalCwd = process.cwd();
let cwd: string;
const templates = ".github/ISSUE_TEMPLATE";

beforeEach(async () => {
    cwd = await mkdtemp(join(tmpdir(), "gh-issue-create-"));
    process.chdir(cwd);
});
afterEach(async () => {
    process.chdir(originalCwd);
    await rm(cwd, { recursive: true, force: true });
    vi.resetAllMocks();
});

it("initializes the workspace and stops when setup is declined", async () => {
    vi.mocked(confirmPrompts).mockResolvedValue(createOk(false));
    await createIssueAction();
    expect(await readFile(".gitignore", "utf8")).toBe(".gh-issue/\n");
    expect(addTemplateAction).not.toHaveBeenCalled();
    expect(selectTemplate).not.toHaveBeenCalled();
});

it("offers setup for config-only directories and reloads newly added templates", async () => {
    await mkdir(templates, { recursive: true });
    await writeFile(join(templates, "config.yml"), "blank_issues_enabled: true");
    vi.mocked(confirmPrompts).mockResolvedValue(createOk(true));
    vi.mocked(addTemplateAction).mockImplementation(() =>
        writeFile(join(templates, "bug.md"), "draft"),
    );
    const stop = new Error("stop at selection");
    vi.mocked(selectTemplate).mockRejectedValue(stop);
    await expect(createIssueAction()).rejects.toBe(stop);
    expect(selectTemplate).toHaveBeenCalledWith([expect.objectContaining({ fileName: "bug.md" })]);
});
