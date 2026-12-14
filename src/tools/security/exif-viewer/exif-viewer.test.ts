import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("security/exif-viewer", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("exif-viewer");
    expect(tool.category).toBe("security");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
