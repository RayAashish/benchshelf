import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("text/remove-extra-spaces", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("remove-extra-spaces");
    expect(tool.category).toBe("text");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
