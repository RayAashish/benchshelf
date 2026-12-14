import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/binaural-beats", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("binaural-beats");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
