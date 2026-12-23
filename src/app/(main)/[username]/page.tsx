import { Suspense } from "react";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileClient } from "@/components/profile/ProfileClient";

async function ProfileContent({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const user = await prisma.user.findUnique({
    where: { username: username.toLowerCase() },
    select: {
      id: true,
      name: true,
      username: true,
      bio: true,
      location: true,
      website: true,
      avatarUrl: true,
      bannerUrl: true,
      createdAt: true,
      _count: { select: { followers: true, following: true, posts: true } },
    },
  });

  if (!user) notFound();

  const [
    posts,
    replies,
    repostRows,
    existingFollow,
    existingBlock,
    existingMute,
    suggestions,
    viewerFollows,
  ] = await Promise.all([
    prisma.post.findMany({
      where: { userId: user.id, parentId: null, scheduledAt: null },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { media: { select: { id: true } } },
    }),
    prisma.post.findMany({
      where: { userId: user.id, parentId: { not: null }, scheduledAt: null },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { media: { select: { id: true } } },
    }),
    prisma.repost.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    viewerId && viewerId !== user.id
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: viewerId, followingId: user.id } },
        })
      : Promise.resolve(null),
    viewerId && viewerId !== user.id
      ? prisma.block.findUnique({
          where: { userId_targetId: { userId: viewerId, targetId: user.id } },
        })
      : Promise.resolve(null),
    viewerId && viewerId !== user.id
      ? prisma.mute.findFirst({
          where: { userId: viewerId, targetId: user.id },
          select: { userId: true },
        })
      : Promise.resolve(null),
    prisma.user.findMany({
      where: { id: { not: user.id } },
      take: 5,
      select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
    }),
    viewerId
      ? prisma.follow.findMany({
          where: { followerId: viewerId },
          select: { followingId: true },
        })
      : Promise.resolve([]),
  ]);

  const repostPostIds = repostRows.map((r) => r.postId);
  const repostedPosts = repostPostIds.length
    ? await prisma.post.findMany({
        where: { id: { in: repostPostIds } },
        include: { media: { select: { id: true } } },
      })
    : [];
  const repostPostMap = new Map(repostedPosts.map((p) => [p.id, p]));

  const followedSet = new Set(viewerFollows.map((f) => f.followingId));

  const mapPost = (p: {
    id: string;
    text: string;
    createdAt: Date;
    parentId: string | null;
    media: Array<{ id: string }>;
  }) => ({
    id: p.id,
    text: p.text,
    createdAt: p.createdAt.toISOString(),
    parentId: p.parentId,
    hasMedia: p.media.length > 0,
  });

  const mappedPosts = posts.map(mapPost);
  const mappedReposts = repostRows
    .map((r) => repostPostMap.get(r.postId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map(mapPost);

  return (
    <AppShell>
      <ProfileClient
        profile={{
          id: user.id,
          name: user.name,
          username: user.username,
          bio: user.bio,
          location: user.location,
          website: user.website,
          avatarUrl: user.avatarUrl,
          bannerUrl: user.bannerUrl,
          createdAt: user.createdAt.toISOString(),
          followersCount: user._count.followers,
          followingCount: user._count.following,
          postsCount: user._count.posts,
        }}
        isSelf={viewerId === user.id}
        viewerId={viewerId}
        initialFollowing={Boolean(existingFollow)}
        initialBlocked={Boolean(existingBlock)}
        initialMuted={Boolean(existingMute)}
        posts={mappedPosts}
        replies={replies.map(mapPost)}
        reposts={mappedReposts}
        mediaPosts={mappedPosts.filter((p) => p.hasMedia)}
        whoToFollow={suggestions.map((s) => ({
          id: s.id,
          name: s.name,
          username: s.username,
          bio: s.bio,
          avatarUrl: s.avatarUrl,
          isFollowing: followedSet.has(s.id),
        }))}
      />
    </AppShell>
  );
}

function ProfileFallback() {
  return <p className="p-8 text-center text-sm text-zinc-400">Loading profile...</p>;
}

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileContent params={params} />
    </Suspense>
  );
}
