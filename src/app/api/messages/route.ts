import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  receiverId: z.string().min(1),
  body: z.string().trim().min(1).max(1000),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const peerId = searchParams.get("peerId");

  if (peerId) {
    await prisma.directMessage.updateMany({
      where: {
        senderId: peerId,
        receiverId: session.user.id,
        readAt: null,
      },
      data: { readAt: new Date() },
    });
  }

  const messages = await prisma.directMessage.findMany({
    where: peerId
      ? {
          OR: [
            { senderId: session.user.id, receiverId: peerId },
            { senderId: peerId, receiverId: session.user.id },
          ],
        }
      : { OR: [{ senderId: session.user.id }, { receiverId: session.user.id }] },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid message" }, { status: 400 });

  const message = await prisma.directMessage.create({
    data: {
      senderId: session.user.id,
      receiverId: parsed.data.receiverId,
      body: parsed.data.body,
    },
  });
  return NextResponse.json({ message }, { status: 201 });
}
