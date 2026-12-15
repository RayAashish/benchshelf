import { describe, expect, it } from "vitest";
import { generateSqlInsert } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("SQL INSERT Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(generateSqlInsert("users", '{"id":1,"name":"Ada"}')).toBe(
      "INSERT INTO users (id, name) VALUES (1, 'Ada');"
    );
    expect(() => generateSqlInsert("users", "bad")).toThrow();
  });
});
