import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/query-string-parser", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("query-string-parser");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
