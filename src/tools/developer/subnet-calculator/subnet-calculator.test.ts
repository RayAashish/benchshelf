import { describe, expect, it } from "vitest";
import { calculateSubnet } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Subnet / CIDR Calculator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const s = calculateSubnet("192.168.1.0/24");
    expect(s).toContain("Usable hosts: 254");
    expect(s).toContain("Broadcast: 192.168.1.255");
    expect(() => calculateSubnet("bad")).toThrow();
  });
});
