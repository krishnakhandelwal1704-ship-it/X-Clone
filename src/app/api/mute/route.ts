import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ targetUserId: z.string().min(1) });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ mutedIds: [] });

  const rows = await prisma.mute.findMany({
    where: { userId: session.user.id },
    select: { targetId: true },
  });
  return NextResponse.json({ mutedIds: rows.map((r) => r.targetId) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid targetUserId" }, { status: 400 });

  const { targetUserId } = parsed.data;
  if (targetUserId === session.user.id) {
    return NextResponse.json({ error: "Cannot mute yourself" }, { status: 400 });
  }

  const key = { userId_targetId: { userId: session.user.id, targetId: targetUserId } };
  const existing = await prisma.mute.findUnique({ where: key });

  if (existing) {
    await prisma.mute.delete({ where: key });
    return NextResponse.json({ muted: false, targetUserId });
  }

  await prisma.mute.create({
    data: { userId: session.user.id, targetId: targetUserId },
  });
  return NextResponse.json({ muted: true, targetUserId });
}
