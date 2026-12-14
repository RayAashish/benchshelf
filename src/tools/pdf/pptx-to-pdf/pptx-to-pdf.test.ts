import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("pdf/pptx-to-pdf", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("pptx-to-pdf");
    expect(tool.category).toBe("pdf");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
