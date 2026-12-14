import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("utilities/iso-8601-formatter", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("iso-8601-formatter");
    expect(tool.category).toBe("utilities");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
