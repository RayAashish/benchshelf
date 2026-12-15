import { describe, expect, it } from "vitest";
import { analyzeReadability } from "../../../core/engines/extraToolsEngine";
describe("readability-checker", () => {
  it("scores simple prose higher on Flesch Reading Ease than dense jargon", () => {
    const simple = analyzeReadability("The cat sat on the mat. It was warm and calm.");
    const dense = analyzeReadability(
      "Institutionalized bureaucratic compartmentalization necessitates comprehensive reconfiguration."
    );
    expect(simple.fleschEase).toBeGreaterThan(dense.fleschEase);
    expect(simple.fkGrade).toBeLessThan(dense.fkGrade);
  });
});
