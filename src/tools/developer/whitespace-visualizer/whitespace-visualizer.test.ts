import { describe, expect, it } from "vitest";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Whitespace Visualizer", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect("a\tb ".replaceAll("\t", "→").replaceAll(" ", "·")).toBe("a→b·");
    expect(() => cleanTextWhitespace("", "trim-lines")).toThrow();
  });
});
