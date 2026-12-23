import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";

async function NotificationsContent() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await prisma.notification.updateMany({
    where: { userId: session.user.id, read: false },
    data: { read: true },
  });

  const items = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 40,
    include: {
      actor: { select: { name: true, username: true } },
    },
  });

  if (items.length === 0) {
    return <p className="p-8 text-center text-sm text-zinc-500">No notifications yet.</p>;
  }

  return (
    <div>
      {items.map((n) => (
        <div key={n.id} className="border-b border-zinc-200 p-4 text-sm hover:bg-[#16181c]">
          <Link href={`/${n.actor.username}`} className="font-bold text-zinc-900 hover:underline">
            {n.actor.name}
          </Link>{" "}
          <span className="text-zinc-600">({n.type})</span>
          {n.postId && (
            <Link href={`/post/${n.postId}`} className="ml-2 font-medium text-sky-600 hover:underline">
              View post
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 p-4 backdrop-blur">
        <h1 className="text-lg font-extrabold tracking-tight text-zinc-900">Notifications</h1>
      </header>
      <Suspense fallback={<p className="p-8 text-center text-sm text-zinc-400">Loading notifications...</p>}>
        <NotificationsContent />
      </Suspense>
    </AppShell>
  );
}
