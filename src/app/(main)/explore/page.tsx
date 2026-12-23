import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { RichText } from "@/components/post/RichText";

async function ExploreContent() {
  await connection();
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [recentPosts, popularPosts, suggestions] = await Promise.all([
    prisma.post.findMany({
      where: { createdAt: { gte: since24h }, scheduledAt: null },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { text: true },
    }),
    prisma.post.findMany({
      where: { scheduledAt: null },
      orderBy: [
        { likes: { _count: "desc" } },
        { reposts: { _count: "desc" } },
        { createdAt: "desc" },
      ],
      take: 15,
      include: {
        user: { select: { id: true, name: true, username: true, avatarUrl: true } },
        _count: { select: { likes: true, reposts: true, replies: true } },
      },
    }),
    prisma.user.findMany({
      take: 5,
      select: { id: true, name: true, username: true, bio: true },
    }),
  ]);

  const tagCounts = new Map<string, number>();
  for (const p of recentPosts) {
    const matches = p.text.match(/#[A-Za-z0-9_]+/g) ?? [];
    for (const raw of matches) {
      const tag = raw.toLowerCase();
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }
  const trends = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <main className="mx-auto min-h-screen max-w-2xl border-x border-zinc-200 bg-white">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div>
          <h1 className="text-lg font-extrabold text-zinc-950">Explore</h1>
          <p className="text-xs text-zinc-500">24h trends, popular posts & who to follow</p>
        </div>
        <Link
          href="/login"
          className="rounded-full bg-zinc-950 px-4 py-1.5 text-xs font-bold text-white"
        >
          Sign in
        </Link>
      </header>

      <section className="border-b border-zinc-200 p-4">
        <h2 className="text-sm font-extrabold text-zinc-900">Trending (24h)</h2>
        {trends.length === 0 ? (
          <p className="mt-2 text-xs text-zinc-500">No hashtag trends in the last 24 hours.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {trends.map(([tag, count]) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-semibold text-zinc-800 hover:bg-[#16181c]"
              >
                {tag} <span className="text-zinc-400">({count})</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="border-b border-zinc-200 p-4">
        <h2 className="text-sm font-extrabold text-zinc-900">Who to follow</h2>
        <div className="mt-2 divide-y divide-zinc-100">
          {suggestions.map((u) => (
            <Link
              key={u.id}
              href={`/${u.username}`}
              className="flex items-center justify-between py-2.5 hover:bg-[#16181c]"
            >
              <div>
                <p className="text-sm font-bold text-zinc-900">{u.name}</p>
                <p className="text-xs text-zinc-500">@{u.username}</p>
              </div>
              <span className="text-xs font-semibold text-sky-600">View</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="divide-y divide-zinc-100">
        {popularPosts.map((post) => (
          <Link key={post.id} href={`/post/${post.id}`} className="block px-4 py-3.5 hover:bg-[#16181c]">
            <p className="text-xs font-bold text-zinc-900">
              {post.user.name}{" "}
              <span className="font-normal text-zinc-500">@{post.user.username}</span>
            </p>
            <div className="mt-1 text-sm text-zinc-800">
              <RichText text={post.text} />
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              {post._count.likes} likes · {post._count.reposts} reposts · {post._count.replies} replies
            </p>
          </Link>
        ))}
      </section>
    </main>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Loading Explore...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
