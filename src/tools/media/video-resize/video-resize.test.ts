import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/video-resize", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("video-resize");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
