import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("utilities/add-days", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("add-days");
    expect(tool.category).toBe("utilities");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
