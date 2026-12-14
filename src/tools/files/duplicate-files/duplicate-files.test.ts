import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("files/duplicate-files", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("duplicate-files");
    expect(tool.category).toBe("files");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
