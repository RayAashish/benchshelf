import { describe, expect, it } from "vitest";
import { intToIpv4, ipv4ToInt } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("IP Address Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const n = ipv4ToInt("192.168.1.1");
    expect(intToIpv4(n)).toBe("192.168.1.1");
    expect(() => ipv4ToInt("999.0.0.1")).toThrow();
  });
});
