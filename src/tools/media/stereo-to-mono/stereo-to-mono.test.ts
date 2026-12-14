import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/stereo-to-mono", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("stereo-to-mono");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
