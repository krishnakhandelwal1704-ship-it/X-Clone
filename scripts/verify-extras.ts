import { checkRateLimit } from "../src/lib/rate-limit";
import { shouldShowCommunityNote } from "../src/lib/community-notes-score";
import { buildThreeLineThreadSummary } from "../src/lib/thread-summary";

const rl1 = checkRateLimit("post:u1", 2, 60_000);
const rl2 = checkRateLimit("post:u1", 2, 60_000);
const rl3 = checkRateLimit("post:u1", 2, 60_000);
if (!rl1.allowed || !rl2.allowed || rl3.allowed) {
  throw new Error("Rate limit check failed");
}

const hiddenNote = shouldShowCommunityNote([
  { raterId: "a1", helpful: true, raterGroup: "A" },
  { raterId: "a2", helpful: true, raterGroup: "A" },
]);
const shownNote = shouldShowCommunityNote([
  { raterId: "a1", helpful: true, raterGroup: "A" },
  { raterId: "b1", helpful: true, raterGroup: "B" },
]);
if (hiddenNote || !shownNote) {
  throw new Error("Community Notes bridging rule failed");
}

const shortSummary = buildThreeLineThreadSummary("Root", Array(19).fill("reply"));
const longSummary = buildThreeLineThreadSummary("Root", Array(20).fill("reply"));
if (shortSummary.eligible || !longSummary.eligible || longSummary.lines.length !== 3) {
  throw new Error("Thread summary threshold failed");
}

console.log("Extras checks passed.");
