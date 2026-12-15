import { describe, expect, it } from "vitest";
// @ts-expect-error ESM script without .d.ts
import { runPrivacyChecks } from "../scripts/check-privacy.mjs";

describe("privacy & offline guarantee", () => {
  it("contains zero telemetry dependencies, network calls, or remote CSP origins", () => {
    const failures = runPrivacyChecks(process.cwd());
    expect(failures).toEqual([]);
  });

  it("rejects forbidden network dependencies, permissions, or remote CSP origins", async () => {
    const fs = await import("node:fs");
    const os = await import("node:os");
    const path = await import("node:path");
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "benchshelf-priv-"));
    try {
      fs.mkdirSync(path.join(tmp, "src-tauri", "capabilities"), { recursive: true });
      fs.mkdirSync(path.join(tmp, "src-tauri", "src"), { recursive: true });
      fs.mkdirSync(path.join(tmp, "src"), { recursive: true });
      fs.writeFileSync(
        path.join(tmp, "package.json"),
        JSON.stringify({ dependencies: { "@tauri-apps/plugin-http": "2.0.0" } })
      );
      fs.writeFileSync(path.join(tmp, "index.html"), "<html></html>");
      fs.writeFileSync(
        path.join(tmp, "src-tauri", "tauri.conf.json"),
        JSON.stringify({ app: { security: { csp: "default-src 'self' https://evil.example" } } })
      );
      fs.writeFileSync(
        path.join(tmp, "src-tauri", "capabilities", "default.json"),
        JSON.stringify({ permissions: ["core:default", "http:default"] })
      );
      fs.writeFileSync(path.join(tmp, "src-tauri", "Cargo.toml"), '[dependencies]\ntauri = "2"\n');

      const failures = runPrivacyChecks(tmp);
      expect(failures.some((f: string) => f.includes("@tauri-apps/plugin-http"))).toBe(true);
      expect(failures.some((f: string) => f.includes("https://evil.example"))).toBe(true);
      expect(failures.some((f: string) => f.includes("http:default"))).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
