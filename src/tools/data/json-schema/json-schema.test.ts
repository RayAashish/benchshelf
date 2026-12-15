import { describe, expect, it } from "vitest";
import { inferJsonSchema } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON Schema", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const schema = JSON.parse(inferJsonSchema('{"id":1,"ok":true}'));
    expect(schema.properties.id.type).toBe("integer");
    expect(() => inferJsonSchema("")).toThrow();
    const big = JSON.stringify(
      Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`f${i}`, i]))
    );
    expect(Object.keys(JSON.parse(inferJsonSchema(big)).properties)).toHaveLength(200);
  });
});
