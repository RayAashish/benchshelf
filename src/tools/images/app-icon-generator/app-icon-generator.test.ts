import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { APP_ICON_SETS, generateAppIconBundleZip, tool } from "./index";

describe("App Icon Generator", () => {
  it("defines valid platform size sets and exposes ready guide", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(APP_ICON_SETS.apple).toContain(1024);
    expect(APP_ICON_SETS.android).toContain(192);
    const png = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(detectImageFormat(png, "sample.png")).toBe("png");
  });

  it("rejects empty or invalid bytes cleanly", async () => {
    await expect(
      generateAppIconBundleZip(new Uint8Array([]), "empty.png", "all")
    ).rejects.toThrow();
    await expect(
      generateAppIconBundleZip(new Uint8Array([9, 9]), "bad.bin", "apple")
    ).rejects.toThrow();
  });
});
