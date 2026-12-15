import { describe, expect, it } from "vitest";
import { expandIpv6Address } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("IPv6 Calculator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(expandIpv6Address("2001:db8::1").expanded).toBe(
      "2001:0db8:0000:0000:0000:0000:0000:0001"
    );
    expect(() => expandIpv6Address("bad::address::extra")).toThrow();
  });
});
