import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("images/image-to-ico", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("image-to-ico");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
