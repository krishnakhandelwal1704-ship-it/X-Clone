import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const recent = await prisma.post.findMany({
    where: { scheduledAt: null },
    orderBy: { createdAt: "desc" },
    take: 250,
    select: { text: true },
  });

  const counts = new Map<string, number>();
  for (const row of recent) {
    const matches = row.text.match(/#[A-Za-z0-9_]+/g) ?? [];
    for (const tag of matches) {
      const key = tag.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const trending = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag, posts]) => ({ tag, posts }));

  return NextResponse.json({ trending });
}
