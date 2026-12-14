import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/http-status", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("http-status");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
