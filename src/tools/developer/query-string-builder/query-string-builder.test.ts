import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/query-string-builder", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("query-string-builder");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
