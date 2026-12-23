import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (!q) {
    return NextResponse.json({ posts: [], users: [], hashtags: [] });
  }

  const normalizedTag = q.replace(/^#/, "").toLowerCase();

  const [posts, users, hashtags] = await Promise.all([
    prisma.post.findMany({
      where: {
        scheduledAt: null,
        text: { contains: q, mode: "insensitive" },
      },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        user: { select: { id: true, name: true, username: true, avatarUrl: true } },
      },
    }),
    prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q.replace(/^@/, ""), mode: "insensitive" } },
          { name: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 15,
      select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
    }),
    prisma.hashtag.findMany({
      where: { tag: { contains: normalizedTag, mode: "insensitive" } },
      take: 15,
      select: { id: true, tag: true },
    }),
  ]);

  return NextResponse.json({ posts, users, hashtags });
}
