import { describe, expect, it } from "vitest";
// @ts-expect-error ESM script without .d.ts
import { runPrivacyChecks } from "../scripts/check-privacy.mjs";

describe("privacy & offline guarantee", () => {
  it("contains zero telemetry dependencies, network calls, or remote CSP origins", () => {
    const failures = runPrivacyChecks(process.cwd());
    expect(failures).toEqual([]);
  });
});
