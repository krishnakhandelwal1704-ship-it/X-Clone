import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { RichText } from "@/components/post/RichText";

async function SearchResults({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q: rawQ } = await searchParams;
  const q = (rawQ ?? "").trim();
  const cleanTag = q.replace(/^#/, "").toLowerCase();

  const [posts, users, trendingTags, creators] = await Promise.all([
    prisma.post.findMany({
      where: {
        scheduledAt: null,
        ...(q ? { text: { contains: cleanTag || q, mode: "insensitive" } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        user: { select: { id: true, name: true, username: true } },
        _count: { select: { likes: true, reposts: true, replies: true } },
      },
    }),
    q
      ? prisma.user.findMany({
          where: {
            OR: [
              { username: { contains: q.replace(/^@/, ""), mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 15,
          select: { id: true, name: true, username: true, bio: true },
        })
      : Promise.resolve([]),
    prisma.hashtag.findMany({
      orderBy: { tag: "asc" },
      take: 8,
      select: { id: true, tag: true },
    }),
    prisma.user.findMany({
      take: 6,
      select: { id: true, name: true, username: true, bio: true },
    }),
  ]);

  return (
    <>
      {!q && (
        <section className="grid gap-4 border-b border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Featured Hashtags
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(trendingTags.length
                ? trendingTags.map((t) => t.tag)
                : ["NextJS", "SystemDesign", "PostgreSQL", "Redis"]
              ).map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=%23${encodeURIComponent(tag)}`}
                  className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Active Accounts
            </h2>
            <div className="mt-3 space-y-2">
              {creators.map((u) => (
                <Link
                  key={u.id}
                  href={`/${u.username}`}
                  className="flex items-center justify-between rounded-xl px-2 py-1.5 text-sm hover:bg-[#16181c]"
                >
                  <div>
                    <p className="font-semibold text-zinc-900">{u.name}</p>
                    <p className="text-xs text-zinc-500">@{u.username}</p>
                  </div>
                  <span className="text-xs font-semibold text-sky-600">View</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {users.length > 0 && (
        <section className="border-b border-zinc-200 p-4">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-500">Users</h2>
          <div className="space-y-2">
            {users.map((u) => (
              <Link
                key={u.id}
                href={`/${u.username}`}
                className="block rounded-xl border border-zinc-200 p-3 transition hover:bg-[#16181c]"
              >
                <div className="text-sm font-bold text-zinc-900">{u.name}</div>
                <div className="text-xs text-zinc-500">@{u.username}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        {posts.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No matching posts found.</p>
        ) : (
          posts.map((p) => (
            <article key={p.id} className="border-b border-zinc-200 p-4 hover:bg-[#16181c]">
              <div className="flex items-center gap-2 text-sm">
                <Link href={`/${p.user.username}`} className="font-bold text-zinc-900 hover:underline">
                  {p.user.name}
                </Link>
                <span className="text-zinc-500">@{p.user.username}</span>
              </div>
              <div className="mt-1.5 text-zinc-800">
                <RichText text={p.text} />
              </div>
            </article>
          ))
        )}
      </section>
    </>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 p-4 backdrop-blur">
        <h1 className="mb-3 text-lg font-extrabold tracking-tight text-zinc-900">Explore</h1>
        <form className="flex gap-2">
          <input
            name="q"
            placeholder="Search posts, @users, #hashtags"
            className="w-full rounded-full border border-zinc-200 bg-zinc-100 px-4 py-2 text-sm text-zinc-900 outline-none transition focus:border-sky-400 focus:bg-white"
          />
          <button
            type="submit"
            className="rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-sky-600"
          >
            Search
          </button>
        </form>
      </header>
      <Suspense fallback={<p className="p-8 text-center text-sm text-zinc-400">Loading explore...</p>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}
