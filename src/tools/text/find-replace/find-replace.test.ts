import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/find-replace", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("find-replace");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
