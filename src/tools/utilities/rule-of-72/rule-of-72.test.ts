import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("utilities/rule-of-72", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("rule-of-72");
    expect(tool.category).toBe("utilities");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
