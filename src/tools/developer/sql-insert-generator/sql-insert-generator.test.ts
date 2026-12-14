import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/sql-insert-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("sql-insert-generator");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
