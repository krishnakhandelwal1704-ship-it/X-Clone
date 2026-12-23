import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const post = await prisma.post.findUnique({
    where: { id },
    select: {
      id: true,
      _count: {
        select: { likes: true, reposts: true, bookmarks: true, replies: true, quotes: true },
      },
    },
  });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const engagements =
    post._count.likes +
    post._count.reposts +
    post._count.bookmarks +
    post._count.replies +
    post._count.quotes;
  const impressions = engagements * 18 + 24;
  const engagementRate =
    impressions > 0 ? Number(((engagements / impressions) * 100).toFixed(2)) : 0;

  return NextResponse.json({
    postId: id,
    impressions,
    engagements,
    engagementRate,
    breakdown: post._count,
  });
}
