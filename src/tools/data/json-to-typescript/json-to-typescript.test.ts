import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("data/json-to-typescript", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("json-to-typescript");
    expect(tool.category).toBe("data");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
