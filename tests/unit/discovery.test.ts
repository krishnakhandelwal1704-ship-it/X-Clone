import { describe, expect, it } from "vitest";
import { extractHashtags, extractMentions } from "@/lib/discovery";

describe("discovery parsers", () => {
  it("extracts unique lowercase mentions", () => {
    expect(extractMentions("Hi @Alice and @alice, ping @dev_1")).toEqual(["alice", "dev_1"]);
  });

  it("extracts unique lowercase hashtags", () => {
    expect(extractHashtags("Building #NextJS #SystemDesign #nextjs")).toEqual([
      "nextjs",
      "systemdesign",
    ]);
  });
});
