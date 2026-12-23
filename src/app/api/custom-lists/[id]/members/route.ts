import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ memberId: z.string().min(1) });

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const list = await prisma.customList.findUnique({ where: { id } });
  if (!list || list.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid memberId" }, { status: 400 });

  const key = { listId_memberId: { listId: id, memberId: parsed.data.memberId } };
  const existing = await prisma.listMember.findUnique({ where: key });

  if (existing) {
    await prisma.listMember.delete({ where: key });
    return NextResponse.json({ added: false, memberId: parsed.data.memberId });
  }

  await prisma.listMember.create({
    data: { listId: id, memberId: parsed.data.memberId },
  });
  return NextResponse.json({ added: true, memberId: parsed.data.memberId });
}
