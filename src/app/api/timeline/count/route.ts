import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sinceParam = searchParams.get("since");
  if (!sinceParam) return NextResponse.json({ count: 0 });

  const since = new Date(sinceParam);
  if (Number.isNaN(since.getTime())) {
    return NextResponse.json({ error: "Invalid since timestamp" }, { status: 400 });
  }

  const count = await prisma.post.count({
    where: {
      createdAt: { gt: since },
      scheduledAt: null,
    },
  });

  return NextResponse.json({ count });
}
