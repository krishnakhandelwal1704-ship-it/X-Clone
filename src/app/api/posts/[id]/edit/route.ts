import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ text: z.string().trim().min(1).max(280) });

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (post.userId !== session.user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const ageMs = Date.now() - new Date(post.createdAt).getTime();
  if (ageMs > 30 * 60 * 1000) {
    return NextResponse.json({ error: "Edit window (30 minutes) expired" }, { status: 400 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid text" }, { status: 400 });

  const updated = await prisma.post.update({
    where: { id },
    data: { text: parsed.data.text, editedAt: new Date() },
  });
  return NextResponse.json({ post: updated });
}
