import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/http-client", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("http-client");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
