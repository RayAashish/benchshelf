import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/ascii-table", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("ascii-table");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
