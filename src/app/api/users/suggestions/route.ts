import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const users = await prisma.user.findMany({
    where: viewerId ? { id: { not: viewerId } } : undefined,
    take: 15,
    select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
  });

  return NextResponse.json({ users });
}
