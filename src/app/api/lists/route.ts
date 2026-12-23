import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(1).max(60),
  isPrivate: z.boolean().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ lists: [] });

  const lists = await prisma.userList.findMany({
    where: { ownerId: session.user.id },
    include: { _count: { select: { members: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ lists });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid list name" }, { status: 400 });

  const list = await prisma.userList.create({
    data: {
      ownerId: session.user.id,
      name: parsed.data.name,
      isPrivate: Boolean(parsed.data.isPrivate),
    },
  });
  return NextResponse.json({ list }, { status: 201 });
}
