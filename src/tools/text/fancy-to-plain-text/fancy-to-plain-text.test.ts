import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/fancy-to-plain-text", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("fancy-to-plain-text");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
