import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ unread: 0 });

  const unread = await prisma.directMessage.count({
    where: {
      receiverId: session.user.id,
      readAt: null,
    },
  });

  return NextResponse.json({ unread });
}
