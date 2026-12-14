import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateImageBytes } from "../../../core/engines/imageEngine";
import { tool } from "./index";

describe("images/jpg-to-png", () => {
  it("validates JPG fixture and exports contract", () => {
    expect(tool.id).toBe("jpg-to-png");
    expect(tool.status).toBe("ready");
    const jpg = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"))
    );
    expect(validateImageBytes(jpg, "sample.jpg")).toBe("jpg");
  });

  it("rejects empty or invalid JPG bytes", () => {
    expect(() => validateImageBytes(new Uint8Array())).toThrow();
    expect(() => validateImageBytes(new TextEncoder().encode("plain text"))).toThrow();
  });
});
