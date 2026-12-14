import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("media/remove-silence", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("remove-silence");
    expect(tool.category).toBe("media");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
