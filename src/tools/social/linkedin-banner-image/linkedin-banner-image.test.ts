import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("social/linkedin-banner-image", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("linkedin-banner-image");
    expect(tool.category).toBe("social");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
