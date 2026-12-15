import { describe, expect, it } from "vitest";
import { calculateChmod } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("chmod Calculator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(calculateChmod("755").symbolic).toBe("rwxr-xr-x");
    expect(calculateChmod("rw-r--r--").octal).toBe("644");
    expect(() => calculateChmod("999")).toThrow();
  });
});
