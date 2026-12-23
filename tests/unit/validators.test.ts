import { describe, expect, it } from "vitest";
import { postBodySchema, registerSchema } from "@/lib/validators";

describe("validators", () => {
  it("accepts valid registration input", () => {
    const res = registerSchema.safeParse({
      email: "test@example.com",
      password: "Password123!",
      name: "Test User",
      username: "test_user",
    });
    expect(res.success).toBe(true);
  });

  it("rejects posts longer than 280 chars", () => {
    const res = postBodySchema.safeParse({ text: "a".repeat(281) });
    expect(res.success).toBe(false);
  });
});
