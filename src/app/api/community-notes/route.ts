import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  postId: z.string().min(1),
  noteText: z.string().trim().min(5).max(300),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid note" }, { status: 400 });

  const note = await prisma.communityNote.upsert({
    where: { postId: parsed.data.postId },
    update: { noteText: parsed.data.noteText, authorId: session.user.id },
    create: { postId: parsed.data.postId, authorId: session.user.id, noteText: parsed.data.noteText },
  });
  return NextResponse.json({ note }, { status: 201 });
}
