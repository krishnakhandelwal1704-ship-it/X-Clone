import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      name: true,
      username: true,
      bio: true,
      location: true,
      website: true,
      avatarUrl: true,
      bannerUrl: true,
      theme: true,
      createdAt: true,
      _count: {
        select: {
          followers: true,
          following: true,
          posts: true,
          likes: true,
        },
      },
    },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const [posts, replies, mediaPosts, likedRows, isFollowing] = await Promise.all([
    prisma.post.findMany({
      where: { userId: user.id, parentId: null, scheduledAt: null },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { media: true, _count: { select: { likes: true, reposts: true, replies: true } } },
    }),
    prisma.post.findMany({
      where: { userId: user.id, parentId: { not: null }, scheduledAt: null },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { media: true, _count: { select: { likes: true, reposts: true, replies: true } } },
    }),
    prisma.post.findMany({
      where: { userId: user.id, scheduledAt: null, media: { some: {} } },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { media: true, _count: { select: { likes: true, reposts: true, replies: true } } },
    }),
    prisma.like.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        post: {
          include: {
            user: { select: { id: true, name: true, username: true, avatarUrl: true } },
            media: true,
            _count: { select: { likes: true, reposts: true, replies: true } },
          },
        },
      },
    }),
    viewerId && viewerId !== user.id
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: viewerId, followingId: user.id } },
        })
      : null,
  ]);

  return NextResponse.json({
    user,
    isFollowing: Boolean(isFollowing),
    tabs: {
      posts,
      replies,
      media: mediaPosts,
      likes: likedRows.map((x) => x.post),
    },
  });
}
