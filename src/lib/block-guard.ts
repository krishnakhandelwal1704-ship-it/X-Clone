import { prisma } from "@/lib/prisma";

export async function isBlockedBetween(userA: string, userB: string): Promise<boolean> {
  if (!userA || !userB || userA === userB) return false;
  const row = await prisma.block.findFirst({
    where: {
      OR: [
        { userId: userA, targetId: userB },
        { userId: userB, targetId: userA },
      ],
    },
    select: { userId: true },
  });
  return Boolean(row);
}
