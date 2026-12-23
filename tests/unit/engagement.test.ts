import { describe, expect, it } from "vitest";
import { clampCount, nextToggleCount } from "@/lib/engagement";

describe("engagement counters", () => {
  it("never drops below zero", () => {
    expect(clampCount(-5)).toBe(0);
    expect(nextToggleCount(0, true)).toBe(0);
  });

  it("increments and decrements correctly on toggle", () => {
    expect(nextToggleCount(4, false)).toBe(5);
    expect(nextToggleCount(4, true)).toBe(3);
  });
});
