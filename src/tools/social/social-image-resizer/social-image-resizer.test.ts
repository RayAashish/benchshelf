import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("social/social-image-resizer", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("social-image-resizer");
    expect(tool.category).toBe("social");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
