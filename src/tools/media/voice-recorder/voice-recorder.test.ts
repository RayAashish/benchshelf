import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/voice-recorder", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("voice-recorder");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
