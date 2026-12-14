import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("security/random-hex", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("random-hex");
    expect(tool.category).toBe("security");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
