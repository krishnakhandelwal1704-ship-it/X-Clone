import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRedis } from "@/lib/redis";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: postId } = await context.params;
  const userId = session.user.id;

  const post = await prisma.post.findUnique({ where: { id: postId }, select: { userId: true } });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const redis = getRedis();
  const key = `post:${postId}:reposts`;

  const existing = await prisma.repost.findUnique({
    where: { userId_postId: { userId, postId } },
  });

  if (existing) {
    await prisma.repost.delete({ where: { userId_postId: { userId, postId } } });
    if (redis) {
      const val = await redis.decr(key).catch(() => 0);
      if (val < 0) await redis.set(key, "0").catch(() => {});
    }
    const count = await prisma.repost.count({ where: { postId } });
    return NextResponse.json({ reposted: false, count });
  }

  await prisma.repost.create({ data: { userId, postId } });
  if (redis) await redis.incr(key).catch(() => {});
  if (post.userId !== userId) {
    await prisma.notification.create({
      data: { userId: post.userId, actorId: userId, type: "repost", postId },
    });
  }
  const count = await prisma.repost.count({ where: { postId } });
  return NextResponse.json({ reposted: true, count }, { status: 201 });
}
