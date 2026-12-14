import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("pdf/pdf-organizer", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("pdf-organizer");
    expect(tool.category).toBe("pdf");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
