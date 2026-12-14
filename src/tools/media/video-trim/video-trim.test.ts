import { describe, expect, it } from "vitest";
import { parseMediaTimestamp, validateTrimWindow } from "../../../core/engines/mediaEngine";
import { tool } from "./index";

describe("media/video-trim", () => {
  it("parses timecodes and validates trim windows", () => {
    expect(tool.id).toBe("video-trim");
    expect(parseMediaTimestamp("90")).toBe(90);
    expect(parseMediaTimestamp("1:30")).toBe(90);
    expect(parseMediaTimestamp("01:02:03")).toBe(3723);
    expect(validateTrimWindow("0:05", "0:25")).toEqual({ startSeconds: 5, endSeconds: 25 });
  });

  it("rejects inverted or malformed trim intervals", () => {
    expect(() => validateTrimWindow("0:30", "0:10")).toThrow();
    expect(() => parseMediaTimestamp("abc")).toThrow();
    expect(() => parseMediaTimestamp("")).toThrow();
  });
});
