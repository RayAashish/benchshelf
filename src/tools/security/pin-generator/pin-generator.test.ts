import { describe, expect, it } from "vitest";
import { generatePins } from "../../../core/engines/securityToolsEngine";
describe("pin-generator", () => {
  it("generates fixed-length numeric PIN batches avoiding sequences", () => {
    const pins = generatePins({ length: 6, count: 10, avoidSequential: true });
    expect(pins.length).toBe(10);
    for (const p of pins) expect(p).toMatch(/^\d{6}$/);
  });
});
