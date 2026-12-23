import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  targetId: z.string().min(1),
  mode: z.enum(["MUTE", "BLOCK"]),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const existing = await prisma.muteBlock.findUnique({
    where: {
      muterId_targetId_mode: {
        muterId: session.user.id,
        targetId: parsed.data.targetId,
        mode: parsed.data.mode,
      },
    },
  });

  if (existing) {
    await prisma.muteBlock.delete({ where: { id: existing.id } });
    return NextResponse.json({ active: false });
  }

  await prisma.muteBlock.create({
    data: { muterId: session.user.id, targetId: parsed.data.targetId, mode: parsed.data.mode },
  });
  return NextResponse.json({ active: true });
}
