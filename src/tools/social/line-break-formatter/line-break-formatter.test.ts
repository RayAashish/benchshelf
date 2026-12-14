import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("social/line-break-formatter", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("line-break-formatter");
    expect(tool.category).toBe("social");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
