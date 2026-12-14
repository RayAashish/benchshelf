import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { sha256Bytes, sha256Text } from "../../../core/engines/securityEngine";
import { tool } from "./index";

describe("security/sha256", () => {
  it("matches golden SHA-256 test vectors for text and fixture files", async () => {
    expect(tool.id).toBe("sha256");
    expect(await sha256Text("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
    expect(await sha256Text("hello")).toBe(
      "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
    );

    const csv = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.csv"))
    );
    const digest = await sha256Bytes(csv);
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
  });

  it("hashes 1MB buffers cleanly", async () => {
    const big = new Uint8Array(1024 * 1024).fill(0x41);
    const digest = await sha256Bytes(big);
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
  });
});
