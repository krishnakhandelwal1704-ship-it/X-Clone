import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  if (!userId) {
    return NextResponse.json({
      posts: [],
      replies: [],
      likes: [],
      reposts: [],
      bookmarks: [],
    });
  }

  const [posts, replies, likes, reposts, bookmarks] = await Promise.all([
    prisma.post.findMany({
      where: { userId, parentId: null, scheduledAt: null },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, text: true, createdAt: true },
    }),
    prisma.post.findMany({
      where: { userId, parentId: { not: null }, scheduledAt: null },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, text: true, createdAt: true, parentId: true },
    }),
    prisma.like.findMany({
      where: { userId },
      take: 30,
      include: { post: { select: { id: true, text: true, createdAt: true } } },
    }),
    prisma.repost.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { post: { select: { id: true, text: true, createdAt: true } } },
    }),
    prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { post: { select: { id: true, text: true, createdAt: true } } },
    }),
  ]);

  return NextResponse.json({ posts, replies, likes, reposts, bookmarks });
}
