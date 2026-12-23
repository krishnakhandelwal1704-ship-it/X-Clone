import { prisma } from "@/lib/prisma";

export async function publishDueScheduledPosts() {
  const now = new Date();
  const res = await prisma.post.updateMany({
    where: {
      scheduledAt: { not: null, lte: now },
    },
    data: {
      scheduledAt: null,
    },
  });
  return res.count;
}
