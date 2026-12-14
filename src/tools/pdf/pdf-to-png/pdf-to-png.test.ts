import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("pdf/pdf-to-png", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("pdf-to-png");
    expect(tool.category).toBe("pdf");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
