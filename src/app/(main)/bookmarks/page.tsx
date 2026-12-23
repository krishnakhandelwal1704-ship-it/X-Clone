import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { RichText } from "@/components/post/RichText";

async function BookmarksContent() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      post: {
        include: {
          user: { select: { name: true, username: true } },
        },
      },
    },
  });

  if (bookmarks.length === 0) {
    return (
      <p className="p-8 text-center text-sm text-zinc-500">
        No bookmarks yet. Click Save on any post in Home.
      </p>
    );
  }

  return (
    <div>
      {bookmarks.map((b) => (
        <article key={b.postId} className="border-b border-zinc-200 p-4 hover:bg-[#16181c]">
          <div className="flex items-center gap-2 text-sm">
            <Link href={`/${b.post.user.username}`} className="font-bold text-zinc-900 hover:underline">
              {b.post.user.name}
            </Link>
            <span className="text-zinc-500">@{b.post.user.username}</span>
          </div>
          <div className="mt-1.5 text-zinc-800">
            <RichText text={b.post.text} />
          </div>
        </article>
      ))}
    </div>
  );
}

export default function BookmarksPage() {
  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 p-4 backdrop-blur">
        <h1 className="text-lg font-extrabold tracking-tight text-zinc-900">Bookmarks</h1>
      </header>
      <Suspense fallback={<p className="p-8 text-center text-sm text-zinc-400">Loading bookmarks...</p>}>
        <BookmarksContent />
      </Suspense>
    </AppShell>
  );
}
