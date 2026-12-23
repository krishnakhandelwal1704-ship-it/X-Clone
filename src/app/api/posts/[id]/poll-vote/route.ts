import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ optionId: z.string().min(1) });

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: postId } = await context.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid option" }, { status: 400 });

  const poll = await prisma.postPoll.findUnique({
    where: { postId },
    include: { options: true },
  });
  if (!poll) return NextResponse.json({ error: "Poll not found" }, { status: 404 });
  if (new Date() > poll.endsAt) return NextResponse.json({ error: "Poll ended" }, { status: 400 });

  const validOpt = poll.options.some((o) => o.id === parsed.data.optionId);
  if (!validOpt) return NextResponse.json({ error: "Option does not belong to poll" }, { status: 400 });

  const existing = await prisma.pollVote.findUnique({
    where: { pollId_userId: { pollId: poll.id, userId: session.user.id } },
  });
  if (existing) return NextResponse.json({ error: "Already voted" }, { status: 409 });

  await prisma.pollVote.create({
    data: { pollId: poll.id, optionId: parsed.data.optionId, userId: session.user.id },
  });

  const updated = await prisma.postPoll.findUnique({
    where: { id: poll.id },
    include: { options: { include: { _count: { select: { votes: true } } } } },
  });
  return NextResponse.json({ poll: updated });
}
