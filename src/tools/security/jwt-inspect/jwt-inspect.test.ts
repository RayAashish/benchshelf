import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("security/jwt-inspect", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("jwt-inspect");
    expect(tool.category).toBe("security");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
