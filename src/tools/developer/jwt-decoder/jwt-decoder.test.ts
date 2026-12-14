import { describe, expect, it } from "vitest";
import { decodeJwtToken } from "../../../core/engines/codecs";
import { tool } from "./index";

describe("developer/jwt-decoder", () => {
  it("decodes JWT header, payload, and timestamps locally", () => {
    expect(tool.id).toBe("jwt-decoder");
    const sample =
      "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSIsImlhdCI6MTcwMDAwMDAwMH0.sig";
    const decoded = decodeJwtToken(sample);
    expect(decoded.header).toEqual({ alg: "HS256", typ: "JWT" });
    expect(decoded.payload.name).toBe("Ada");
    expect(decoded.issuedAt).toBe("2023-11-14T22:13:20.000Z");
  });

  it("rejects empty or malformed tokens", () => {
    expect(() => decodeJwtToken("")).toThrow();
    expect(() => decodeJwtToken("only.two")).toThrow();
    expect(() => decodeJwtToken("a.b.c")).toThrow();
  });
});
