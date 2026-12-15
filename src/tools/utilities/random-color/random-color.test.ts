import { describe, expect, it } from "vitest";
import { generateRandomColors } from "../../../core/engines/utilitiesInteractiveEngine";
describe("random-color", () => {
  it("runs local engine logic cleanly", async () => {
    const cols = generateRandomColors(4);
    expect(cols.length).toBe(4);
    expect(cols[0].hex).toMatch(/^#[0-9A-F]{6}$/);
  });
});
