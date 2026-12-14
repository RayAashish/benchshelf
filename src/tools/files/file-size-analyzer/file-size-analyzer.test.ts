import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("files/file-size-analyzer", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("file-size-analyzer");
    expect(tool.category).toBe("files");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
