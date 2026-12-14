import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/regex-escape", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("regex-escape");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
