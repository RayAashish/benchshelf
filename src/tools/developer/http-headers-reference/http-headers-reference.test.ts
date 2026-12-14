import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/http-headers-reference", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("http-headers-reference");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
