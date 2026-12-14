import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/url-parser", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("url-parser");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
