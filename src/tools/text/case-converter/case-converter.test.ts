import { describe, expect, it } from "vitest";
import { convertCase } from "../../../core/engines/caseConvert";
import { tool } from "./index";

describe("text/case-converter", () => {
  it("converts between prose and identifier cases", () => {
    expect(tool.id).toBe("case-converter");
    expect(convertCase("hello world", "upper")).toBe("HELLO WORLD");
    expect(convertCase("HELLO WORLD", "lower")).toBe("hello world");
    expect(convertCase("first sentence. second one!", "sentence")).toBe(
      "First sentence. Second one!"
    );
    expect(convertCase("the lord of the rings", "title")).toBe("The Lord of the Rings");
    expect(convertCase("hello_world-test", "camel")).toBe("helloWorldTest");
    expect(convertCase("helloWorldTest", "snake")).toBe("hello_world_test");
    expect(convertCase("helloWorldTest", "kebab")).toBe("hello-world-test");
  });

  it("rejects empty text and handles large strings", () => {
    expect(() => convertCase("   ", "upper")).toThrow();
    const big = "hello world ".repeat(10000).trim();
    expect(convertCase(big, "upper").startsWith("HELLO WORLD")).toBe(true);
  });
});
