import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({ name: z.string().trim().min(1).max(60) });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lists = await prisma.customList.findMany({
    where: { ownerId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { members: true } },
      members: {
        include: {
          member: { select: { id: true, name: true, username: true, avatarUrl: true } },
        },
      },
    },
  });

  return NextResponse.json({ lists });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid list name" }, { status: 400 });

  const list = await prisma.customList.create({
    data: { ownerId: session.user.id, name: parsed.data.name },
  });

  return NextResponse.json({ list }, { status: 201 });
}
