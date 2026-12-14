import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/remove-white-background", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("remove-white-background");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
