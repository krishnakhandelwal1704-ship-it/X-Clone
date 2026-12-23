import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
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

  const rl = checkRateLimit(getClientKey(_req, "likes", userId), 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } });
  }

  const post = await prisma.post.findUnique({ where: { id: postId }, select: { userId: true } });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const redis = getRedis();
  const key = `post:${postId}:likes`;

  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId, postId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { userId_postId: { userId, postId } } });
    if (redis) {
      const val = await redis.decr(key).catch(() => 0);
      if (val < 0) await redis.set(key, "0").catch(() => {});
    }
    const count = await prisma.like.count({ where: { postId } });
    return NextResponse.json({ liked: false, count });
  }

  await prisma.like.create({ data: { userId, postId } });
  if (redis) await redis.incr(key).catch(() => {});
  if (post.userId !== userId) {
    await prisma.notification.create({
      data: { userId: post.userId, actorId: userId, type: "like", postId },
    });
  }
  const count = await prisma.like.count({ where: { postId } });
  return NextResponse.json({ liked: true, count }, { status: 201 });
}
