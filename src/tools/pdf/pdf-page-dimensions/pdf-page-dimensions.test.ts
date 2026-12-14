import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("pdf/pdf-page-dimensions", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("pdf-page-dimensions");
    expect(tool.category).toBe("pdf");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
