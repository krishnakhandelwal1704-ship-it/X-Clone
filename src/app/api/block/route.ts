import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ targetUserId: z.string().min(1) });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ blockedIds: [] });

  const rows = await prisma.block.findMany({
    where: { userId: session.user.id },
    select: { targetId: true },
  });
  return NextResponse.json({ blockedIds: rows.map((r) => r.targetId) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid targetUserId" }, { status: 400 });

  const { targetUserId } = parsed.data;
  if (targetUserId === session.user.id) {
    return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 });
  }

  const key = { userId_targetId: { userId: session.user.id, targetId: targetUserId } };
  const existing = await prisma.block.findUnique({ where: key });

  if (existing) {
    await prisma.block.delete({ where: key });
    return NextResponse.json({ blocked: false, targetUserId });
  }

  await prisma.$transaction([
    prisma.block.create({ data: { userId: session.user.id, targetId: targetUserId } }),
    prisma.follow.deleteMany({
      where: {
        OR: [
          { followerId: session.user.id, followingId: targetUserId },
          { followerId: targetUserId, followingId: session.user.id },
        ],
      },
    }),
  ]);

  return NextResponse.json({ blocked: true, targetUserId });
}
