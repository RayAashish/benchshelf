import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("pdf/pdf-n-up", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("pdf-n-up");
    expect(tool.category).toBe("pdf");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
