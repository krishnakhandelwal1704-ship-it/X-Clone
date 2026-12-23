import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { postBodySchema } from "@/lib/validators";
import { extractHashtags, extractMentions } from "@/lib/discovery";

export async function GET() {
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const posts = await prisma.post.findMany({
    where: { scheduledAt: null, parentId: null },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: {
      user: { select: { id: true, name: true, username: true, avatarUrl: true } },
      media: true,
      _count: { select: { likes: true, reposts: true, replies: true } },
      ...(viewerId
        ? {
            likes: { where: { userId: viewerId }, select: { userId: true } },
            reposts: { where: { userId: viewerId }, select: { userId: true } },
            bookmarks: { where: { userId: viewerId }, select: { userId: true } },
          }
        : {}),
    },
  });

  const normalized = posts.map((p) => {
    const rec = p as typeof p & {
      likes?: Array<{ userId: string }>;
      reposts?: Array<{ userId: string }>;
      bookmarks?: Array<{ userId: string }>;
    };
    return {
      id: p.id,
      userId: p.userId,
      text: p.text,
      parentId: p.parentId,
      quotedPostId: p.quotedPostId,
      createdAt: p.createdAt,
      user: p.user,
      media: p.media,
      _count: p._count,
      viewerLiked: Boolean(rec.likes?.length),
      viewerReposted: Boolean(rec.reposts?.length),
      viewerBookmarked: Boolean(rec.bookmarks?.length),
    };
  });

  return NextResponse.json({ posts: normalized });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getClientKey(req, "posts"), 20, 60_000);
  if (!rl.allowed) {
    return Response.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } });
  }
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();
    const parsed = postBodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid post", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const mediaInput: Array<{ url: string; width?: number; height?: number; alt?: string }> =
      Array.isArray(json.media) ? json.media.slice(0, 4) : [];

    const hashtags = extractHashtags(parsed.data.text);
    const mentions = extractMentions(parsed.data.text);

    const post = await prisma.post.create({
      data: {
        userId: session.user.id,
        text: parsed.data.text,
        parentId: parsed.data.parentId ?? null,
        quotedPostId: parsed.data.quotedPostId ?? null,
        media: mediaInput.length
          ? {
              create: mediaInput.map((m) => ({
                url: String(m.url),
                width: Number(m.width ?? 800),
                height: Number(m.height ?? 600),
                alt: String(m.alt ?? ""),
              })),
            }
          : undefined,
      },
      include: {
        user: { select: { id: true, name: true, username: true, avatarUrl: true } },
        media: true,
        _count: { select: { likes: true, reposts: true, replies: true } },
      },
    });

    if (hashtags.length > 0) {
      await Promise.all(
        hashtags.map((tag) =>
          prisma.hashtag.upsert({
            where: { tag },
            update: {},
            create: { tag },
          })
        )
      );
    }

    if (parsed.data.parentId) {
      const parent = await prisma.post.findUnique({
        where: { id: parsed.data.parentId },
        select: { userId: true },
      });
      if (parent && parent.userId !== session.user.id) {
        await prisma.notification.create({
          data: {
            userId: parent.userId,
            actorId: session.user.id,
            type: "reply",
            postId: post.id,
          },
        });
      }
    }

    if (mentions.length > 0) {
      const mentionedUsers = await prisma.user.findMany({
        where: { username: { in: mentions }, id: { not: session.user.id } },
        select: { id: true },
      });
      if (mentionedUsers.length > 0) {
        await prisma.notification.createMany({
          data: mentionedUsers.map((u) => ({
            userId: u.id,
            actorId: session.user.id,
            type: "mention",
            postId: post.id,
          })),
        });
      }
    }

    return NextResponse.json(
      {
        post: {
          ...post,
          viewerLiked: false,
          viewerReposted: false,
          viewerBookmarked: false,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
