import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { encodeIcoFromPngs, validateImageBytes } from "../../../core/engines/imageEngine";
import { tool } from "./index";

describe("images/favicon-generator", () => {
  it("builds a valid ICO binary header from PNG frames", () => {
    expect(tool.id).toBe("favicon-generator");
    expect(tool.status).toBe("ready");

    const png = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"))
    );
    const ico = encodeIcoFromPngs([
      { size: 16, png },
      { size: 32, png },
    ]);
    // ICO header: reserved=0, type=1, count=2
    expect(ico[0]).toBe(0);
    expect(ico[1]).toBe(0);
    expect(ico[2]).toBe(1);
    expect(ico[3]).toBe(0);
    expect(ico[4]).toBe(2);
    expect(ico[5]).toBe(0);
    expect(ico.byteLength).toBe(6 + 2 * 16 + png.byteLength * 2);
  });

  it("rejects empty or invalid source images", () => {
    expect(() => validateImageBytes(new Uint8Array(), "empty.png")).toThrow();
  });
});
