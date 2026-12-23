import { Suspense } from "react";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { PostDetailClient } from "@/components/post/PostDetailClient";

async function PostDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, username: true, avatarUrl: true } },
      media: { select: { id: true, url: true, alt: true } },
      _count: { select: { likes: true, reposts: true, bookmarks: true, replies: true, quotes: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        take: 50,
        include: {
          user: { select: { id: true, name: true, username: true, avatarUrl: true } },
          _count: { select: { likes: true, reposts: true, bookmarks: true, replies: true, quotes: true } },
        },
      },
    },
  });

  if (!post) notFound();

  return (
    <Suspense fallback={<div className="p-6 text-sm text-zinc-400">Loading shell...</div>}>
      <AppShell>
        <PostDetailClient
          viewerId={viewerId}
          post={{
            id: post.id,
            text: post.text,
            createdAt: post.createdAt.toISOString(),
            editedAt: post.editedAt ? post.editedAt.toISOString() : null,
            user: post.user,
            media: post.media,
            counts: post._count,
          }}
          initialReplies={post.replies.map((r) => ({
            id: r.id,
            text: r.text,
            createdAt: r.createdAt.toISOString(),
            editedAt: r.editedAt ? r.editedAt.toISOString() : null,
            user: r.user,
            counts: r._count,
          }))}
        />
      </AppShell>
    </Suspense>
  );
}

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-zinc-400">Loading thread...</div>}>
      <PostDetailContent params={params} />
    </Suspense>
  );
}
