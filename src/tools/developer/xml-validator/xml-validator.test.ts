import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/xml-validator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("xml-validator");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
