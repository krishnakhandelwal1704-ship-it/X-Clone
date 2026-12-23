import { describe, expect, it } from "vitest";
import { decodeCursor, encodeCursor } from "@/lib/timeline";

describe("timeline cursor", () => {
  it("encodes and decodes a valid cursor", () => {
    const raw = { createdAt: "2026-12-21T05:00:00.000Z", id: "post_123" };
    const encoded = encodeCursor(raw);
    expect(decodeCursor(encoded)).toEqual(raw);
  });

  it("returns null for invalid cursor", () => {
    expect(decodeCursor("not-valid-base64")).toBeNull();
    expect(decodeCursor(null)).toBeNull();
  });
});
