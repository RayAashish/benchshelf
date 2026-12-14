import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/base64-decode", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("base64-decode");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
