import { afterEach, describe, expect, it, vi } from "vitest";
import { addTemplateAction } from "../action/add-tmp/add-tmp";
import { createIssueAction } from "../action/create/create";
import { sendIssueAction } from "../action/send/send";
import { run } from "./run";

vi.mock("../action/add-tmp/add-tmp", () => ({ addTemplateAction: vi.fn() }));
vi.mock("../action/create/create", () => ({ createIssueAction: vi.fn() }));
vi.mock("../action/send/send", () => ({ sendIssueAction: vi.fn() }));

describe("run", () => {
    const exitCode = process.exitCode;
    afterEach(() => {
        process.exitCode = exitCode;
        vi.restoreAllMocks();
        vi.clearAllMocks();
    });

    it.each(["add-tmp", "add"])("runs the template action for %s", async (name) => {
        await run(["node", "cli", name]);
        expect(addTemplateAction).toHaveBeenCalledOnce();
    });

    it.each([
        [[], {}],
        [["--vim"], { vim: true }],
        [["--direct"], { direct: true }],
    ] as const)("passes create options %j", async (flags, expected) => {
        await run(["node", "cli", "create", ...flags]);
        expect(createIssueAction).toHaveBeenCalledWith(expected);
    });

    it("forwards --all to send", async () => {
        await run(["node", "cli", "send", "--all"]);
        expect(sendIssueAction).toHaveBeenCalledWith({ all: true });
    });

    it.each(["--unknown", "extra"])("rejects %s before sending", async (arg) => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        await run(["node", "cli", "send", arg]);
        expect(process.exitCode).toBe(1);
        expect(sendIssueAction).not.toHaveBeenCalled();
    });

    it("shows help without executing the command", async () => {
        const log = vi.spyOn(console, "log").mockImplementation(() => {});
        await run(["node", "cli", "help", "create"]);
        expect(log).toHaveBeenCalledWith(expect.stringContaining("--vim"));
        expect(createIssueAction).not.toHaveBeenCalled();
    });
});
