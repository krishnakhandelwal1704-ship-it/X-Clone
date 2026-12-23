import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const root = await prisma.post.findUnique({
    where: { id },
    include: { replies: { orderBy: { createdAt: "asc" }, take: 20 } },
  });
  if (!root) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const bullets = [root.text, ...root.replies.map((r) => r.text)]
    .slice(0, 4)
    .map((t) => (t.length > 110 ? `${t.slice(0, 107)}...` : t));

  return NextResponse.json({
    postId: id,
    replyCount: root.replies.length,
    summary: bullets.join(" • "),
    bullets,
  });
}
