import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/frequency-sweep", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("frequency-sweep");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
