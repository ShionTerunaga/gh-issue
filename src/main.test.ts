import { describe, expect, it, vi } from "vitest";

vi.mock("./run/run", () => ({
    run: vi.fn(),
}));

import { main } from "./main";

describe("main", () => {
    it("is exported", () => {
        expect(main).toBeTypeOf("function");
    });
});
