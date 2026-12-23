import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ optionId: z.string().min(1) });

export async function POST(
  req: Request,
  context: { params: Promise<{ pollId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { pollId } = await context.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid option" }, { status: 400 });

  await prisma.pollVote.deleteMany({
    where: { userId: session.user.id, option: { pollId } },
  });
  await prisma.pollVote.create({
    data: {
      pollId,
      userId: session.user.id,
      optionId: parsed.data.optionId,
    },
  });

  const options = await prisma.pollOption.findMany({
    where: { pollId },
    include: { _count: { select: { votes: true } } },
  });
  return NextResponse.json({ options });
}
