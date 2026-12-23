import { publishDueScheduledPosts } from "@/lib/publish-scheduled";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decodeCursor, encodeCursor } from "@/lib/timeline";

const PAGE_SIZE = 20;

export async function GET(req: Request) {
  await publishDueScheduledPosts().catch(() => 0);
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const cursor = decodeCursor(searchParams.get("cursor"));
  const viewerId = session.user.id;

  const follows = await prisma.follow.findMany({
    where: { followerId: viewerId },
    select: { followingId: true },
  });
  const authorIds = [viewerId, ...follows.map((f) => f.followingId)];

  const whereClause = {
    userId: { in: authorIds },
    scheduledAt: null,
    parentId: null,
    ...(cursor
      ? {
          OR: [
            { createdAt: { lt: new Date(cursor.createdAt) } },
            {
              AND: [
                { createdAt: new Date(cursor.createdAt) },
                { id: { lt: cursor.id } },
              ],
            },
          ],
        }
      : {}),
  };

  const rows = await prisma.post.findMany({
    where: whereClause,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    include: {
      user: { select: { id: true, name: true, username: true, avatarUrl: true } },
      media: true,
      _count: { select: { likes: true, reposts: true, replies: true } },
      likes: { where: { userId: viewerId }, select: { userId: true } },
      reposts: { where: { userId: viewerId }, select: { userId: true } },
      bookmarks: { where: { userId: viewerId }, select: { userId: true } },
    },
  });

  const hasMore = rows.length > PAGE_SIZE;
  const slice = hasMore ? rows.slice(0, PAGE_SIZE) : rows;
  const items = slice.map((p) => ({
    id: p.id,
    userId: p.userId,
    text: p.text,
    createdAt: p.createdAt,
    user: p.user,
    media: p.media,
    _count: p._count,
    viewerLiked: p.likes.length > 0,
    viewerReposted: p.reposts.length > 0,
    viewerBookmarked: p.bookmarks.length > 0,
  }));

  const last = items[items.length - 1];
  const nextCursor =
    hasMore && last
      ? encodeCursor({ createdAt: last.createdAt.toISOString(), id: last.id })
      : null;

  return NextResponse.json({ posts: items, nextCursor });
}
