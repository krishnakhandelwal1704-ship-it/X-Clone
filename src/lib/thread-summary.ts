export function buildThreeLineThreadSummary(
  rootText: string,
  replies: string[]
): { eligible: boolean; lines: string[] } {
  if (replies.length < 20) {
    return { eligible: false, lines: [] };
  }

  const cleanRoot = rootText.replace(/\s+/g, " ").trim().slice(0, 140);
  const sampleReplies = replies
    .map((r) => r.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 4)
    .join(" / ")
    .slice(0, 160);

  return {
    eligible: true,
    lines: [
      `Topic: ${cleanRoot || "Thread discussion"}`,
      `Replies (${replies.length}): Key viewpoints include ${sampleReplies || "mixed feedback"}.`,
      `Takeaway: Active multi-user debate with consensus still forming.`,
    ],
  };
}
