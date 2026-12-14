import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("files/folder-inspector", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("folder-inspector");
    expect(tool.category).toBe("files");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
