import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateImageBytes } from "../../../core/engines/imageEngine";
import { tool } from "./index";

describe("images/png-to-jpg", () => {
  it("validates PNG fixture and exports contract", () => {
    expect(tool.id).toBe("png-to-jpg");
    expect(tool.status).toBe("ready");
    const png = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"))
    );
    expect(validateImageBytes(png, "sample.png")).toBe("png");
  });

  it("rejects empty or invalid PNG input", () => {
    expect(() => validateImageBytes(new Uint8Array())).toThrow();
    expect(() => validateImageBytes(new TextEncoder().encode("bad"))).toThrow();
  });
});
