import { prisma } from "@/lib/prisma";

export async function buildWeeklyDigest(userId: string) {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const follows = await prisma.follow.findMany({
    where: { followerId: userId },
    select: { followingId: true },
  });
  const followingIds = follows.map((f) => f.followingId);
  if (followingIds.length === 0) return [];

  return prisma.post.findMany({
    where: {
      userId: { in: followingIds },
      createdAt: { gte: since },
      scheduledAt: null,
    },
    orderBy: [{ likes: { _count: "desc" } }, { reposts: { _count: "desc" } }],
    take: 10,
    select: {
      id: true,
      text: true,
      createdAt: true,
      user: { select: { name: true, username: true } },
    },
  });
}
