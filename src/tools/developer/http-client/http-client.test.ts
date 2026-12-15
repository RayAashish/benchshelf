import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/http-client", () => {
  it("stays excluded from active registry because it requires outbound network access", () => {
    expect(tool.id).toBe("http-client");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("excluded");
  });
});
