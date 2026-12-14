import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/audio-spectrogram", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("audio-spectrogram");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
