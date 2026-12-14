import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/code-to-image", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("code-to-image");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
