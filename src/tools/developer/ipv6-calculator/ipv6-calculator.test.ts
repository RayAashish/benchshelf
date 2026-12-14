import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("developer/ipv6-calculator", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("ipv6-calculator");
    expect(tool.category).toBe("developer");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
