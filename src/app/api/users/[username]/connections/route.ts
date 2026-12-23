import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") === "following" ? "following" : "followers";

  const user = await prisma.user.findUnique({
    where: { username: username.toLowerCase() },
    select: { id: true },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (type === "following") {
    const rows = await prisma.follow.findMany({
      where: { followerId: user.id },
      take: 30,
      orderBy: { createdAt: "desc" },
      include: {
        following: {
          select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
        },
      },
    });
    return NextResponse.json({ users: rows.map((r) => r.following) });
  }

  const rows = await prisma.follow.findMany({
    where: { followingId: user.id },
    take: 30,
    orderBy: { createdAt: "desc" },
    include: {
      follower: {
        select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
      },
    },
  });
  return NextResponse.json({ users: rows.map((r) => r.follower) });
}
