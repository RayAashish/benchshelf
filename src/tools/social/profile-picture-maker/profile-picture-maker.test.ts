import { describe, expect, it } from "vitest";
import { tool } from "./index";

describe("social/profile-picture-maker", () => {
  it("exports planned tool contract matching manifest", () => {
    expect(tool.id).toBe("profile-picture-maker");
    expect(tool.category).toBe("social");
    expect(tool.status).toBe("planned");
    expect(tool.name.length).toBeGreaterThan(0);
  });
});
