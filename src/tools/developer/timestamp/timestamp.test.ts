import { describe, expect, it } from "vitest";
import { convertTimestampInput } from "../../../core/engines/timestamp";
import { tool } from "./index";

describe("developer/timestamp", () => {
  it("converts epoch seconds, milliseconds, and ISO strings consistently", () => {
    expect(tool.id).toBe("timestamp");
    const fromSec = convertTimestampInput("1700000000");
    expect(fromSec.unixSeconds).toBe(1700000000);
    expect(fromSec.unixMillis).toBe(1700000000000);
    expect(fromSec.isoUtc).toBe("2023-11-14T22:13:20.000Z");

    const fromMs = convertTimestampInput("1700000000123");
    expect(fromMs.unixSeconds).toBe(1700000000);
    expect(fromMs.unixMillis).toBe(1700000000123);

    const fromIso = convertTimestampInput("2023-11-14T22:13:20.000Z");
    expect(fromIso.unixSeconds).toBe(1700000000);
  });

  it("rejects empty and unparseable date strings", () => {
    expect(() => convertTimestampInput("")).toThrow();
    expect(() => convertTimestampInput("not-a-date")).toThrow();
  });
});
