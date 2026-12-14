import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/macos-window-frame", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("macos-window-frame");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
