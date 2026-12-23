import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const followSchema = z.object({
  targetUserId: z.string().min(1),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(getClientKey(req, "follows"), 40, 60_000);
  if (!rl.allowed) {
    return Response.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } });
  }
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json();
  const parsed = followSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid targetUserId" }, { status: 400 });
  }

  const followerId = session.user.id;
  const followingId = parsed.data.targetUserId;
  if (followerId === followingId) {
    return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
  }

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
  });

  if (existing) {
    await prisma.follow.delete({
      where: { followerId_followingId: { followerId, followingId } },
    });
    const followersCount = await prisma.follow.count({ where: { followingId } });
    return NextResponse.json({ following: false, followersCount });
  }

  await prisma.follow.create({ data: { followerId, followingId } });
  await prisma.notification.create({
    data: {
      userId: followingId,
      actorId: followerId,
      type: "follow",
    },
  });
  const followersCount = await prisma.follow.count({ where: { followingId } });
  return NextResponse.json({ following: true, followersCount }, { status: 201 });
}
