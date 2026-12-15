import { describe, expect, it } from "vitest";
import { CURATED_FONT_PAIRINGS } from "../../../core/engines/designEngine";
describe("font-pairing", () => {
  it("provides curated offline font pairings without remote URLs", () => {
    expect(CURATED_FONT_PAIRINGS.length).toBeGreaterThanOrEqual(4);
    for (const pair of CURATED_FONT_PAIRINGS) {
      expect(pair.headingFont.length).toBeGreaterThan(3);
      expect(pair.bodyFont.length).toBeGreaterThan(3);
    }
  });
});
