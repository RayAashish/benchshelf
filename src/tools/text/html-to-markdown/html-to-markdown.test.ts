import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/html-to-markdown", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("html-to-markdown");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
