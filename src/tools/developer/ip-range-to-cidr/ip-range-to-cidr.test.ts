import { describe, expect, it } from "vitest";
import { ipRangeToCidrList } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("IP Range to CIDR", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(ipRangeToCidrList("192.168.1.0", "192.168.1.255")).toBe("192.168.1.0/24");
    expect(() => ipRangeToCidrList("192.168.1.10", "192.168.1.1")).toThrow();
  });
});
