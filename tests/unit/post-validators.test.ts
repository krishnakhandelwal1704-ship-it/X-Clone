import { describe, expect, it } from "vitest";
import { postBodySchema } from "@/lib/validators";

describe("post validators", () => {
  it("accepts a valid 280-char post", () => {
    expect(postBodySchema.safeParse({ text: "x".repeat(280) }).success).toBe(true);
  });

  it("rejects empty post", () => {
    expect(postBodySchema.safeParse({ text: "   " }).success).toBe(false);
  });
});
