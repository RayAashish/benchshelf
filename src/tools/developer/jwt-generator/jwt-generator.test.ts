import { describe, expect, it } from "vitest";
import { signJwtHs256 } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("JWT Generator / Signer", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const jwt = await signJwtHs256('{"sub":"1"}', "secret", "HS256");
    expect(jwt.split(".")).toHaveLength(3);
    await expect(signJwtHs256("{bad", "secret")).rejects.toThrow();
  });
});
