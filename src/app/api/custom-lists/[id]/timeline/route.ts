import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const list = await prisma.customList.findUnique({
    where: { id },
    include: { members: { select: { memberId: true } } },
  });
  if (!list || list.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const memberIds = list.members.map((m) => m.memberId);
  if (memberIds.length === 0) {
    return NextResponse.json({ list: { id: list.id, name: list.name }, posts: [] });
  }

  const blocks = await prisma.block.findMany({
    where: {
      OR: [
        { userId: session.user.id, targetId: { in: memberIds } },
        { targetId: session.user.id, userId: { in: memberIds } },
      ],
    },
    select: { userId: true, targetId: true },
  });
  const blockedSet = new Set(
    blocks.map((b) => (b.userId === session.user.id ? b.targetId : b.userId))
  );
  const allowedIds = memberIds.filter((uid) => !blockedSet.has(uid));

  const posts = allowedIds.length
    ? await prisma.post.findMany({
        where: { userId: { in: allowedIds }, scheduledAt: null },
        orderBy: { createdAt: "desc" },
        take: 40,
        include: {
          user: { select: { id: true, name: true, username: true, avatarUrl: true } },
          media: true,
          _count: { select: { likes: true, reposts: true, replies: true } },
        },
      })
    : [];

  return NextResponse.json({ list: { id: list.id, name: list.name }, posts });
}
