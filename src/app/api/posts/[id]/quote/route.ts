import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ text: z.string().trim().min(1).max(280) });

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: quotedPostId } = await context.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid text" }, { status: 400 });

  const post = await prisma.post.create({
    data: { userId: session.user.id, quotedPostId, text: parsed.data.text },
  });
  return NextResponse.json({ post }, { status: 201 });
}
