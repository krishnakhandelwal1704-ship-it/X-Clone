import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  postId: z.string().optional(),
  reason: z.string().trim().min(3).max(240),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["open", "resolved", "dismissed", "OPEN", "RESOLVED", "DISMISSED"]),
});

export async function GET() {
  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      reporter: { select: { username: true, name: true } },
      post: { select: { id: true, text: true } },
    },
  });
  return NextResponse.json({ reports });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid report" }, { status: 400 });

  const report = await prisma.report.create({
    data: {
      reporterId: session.user.id,
      postId: parsed.data.postId || null,
      reason: parsed.data.reason,
    },
  });
  return NextResponse.json({ report }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const normalizedStatus = parsed.data.status.toLowerCase() as never;
  const report = await prisma.report.update({
    where: { id: parsed.data.id },
    data: { status: normalizedStatus },
  });
  return NextResponse.json({ report });
}
