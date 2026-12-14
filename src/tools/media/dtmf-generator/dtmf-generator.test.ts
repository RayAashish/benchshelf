import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/dtmf-generator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("dtmf-generator");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
