"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { RichText } from "@/components/post/RichText";

interface MemberUser {
  id: string;
  name: string;
  username: string;
  avatarUrl: string | null;
}

interface CustomListItem {
  id: string;
  name: string;
  _count: { members: number };
  members: Array<{ member: MemberUser }>;
}

interface ListPost {
  id: string;
  text: string;
  createdAt: string;
  user: MemberUser;
}

export default function CustomListsPage() {
  const [lists, setLists] = useState<CustomListItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [posts, setPosts] = useState<ListPost[]>([]);
  const [name, setName] = useState("");
  const [memberUsername, setMemberUsername] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const loadLists = useCallback(async () => {
    const res = await fetch("/api/custom-lists", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const rows: CustomListItem[] = data.lists ?? [];
    setLists(rows);
    if (!selectedId && rows[0]?.id) setSelectedId(rows[0].id);
  }, [selectedId]);

  const loadTimeline = useCallback(async (id: string) => {
    const res = await fetch(`/api/custom-lists/${id}/timeline`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setPosts(data.posts ?? []);
  }, []);

  useEffect(() => {
    void loadLists();
  }, [loadLists]);

  useEffect(() => {
    if (selectedId) void loadTimeline(selectedId);
  }, [selectedId, loadTimeline]);

  async function createList(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await fetch("/api/custom-lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setName("");
      setSelectedId(data.list.id);
      setStatus("List created.");
      await loadLists();
    }
  }

  async function toggleMember(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !memberUsername.trim()) return;
    setStatus(null);
    const clean = memberUsername.trim().replace(/^@/, "");
    const uRes = await fetch(`/api/users/${encodeURIComponent(clean)}`);
    if (!uRes.ok) {
      setStatus("User not found.");
      return;
    }
    const uData = await uRes.json();
    const memberId = uData.user?.id ?? uData.id;
    if (!memberId) {
      setStatus("User ID missing.");
      return;
    }
    const res = await fetch(`/api/custom-lists/${selectedId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId }),
    });
    if (res.ok) {
      setMemberUsername("");
      setStatus("List membership updated.");
      await loadLists();
      await loadTimeline(selectedId);
    }
  }

  const activeList = lists.find((l) => l.id === selectedId) ?? null;

  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur">
        <h1 className="text-lg font-extrabold text-zinc-950">Lists</h1>
        <p className="text-xs text-zinc-500">Custom timelines showing only member posts</p>
      </header>

      <div className="space-y-4 p-4">
        <form onSubmit={createList} className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New list name..."
            className="flex-1 rounded-full border border-zinc-300 px-4 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-full bg-zinc-950 px-5 py-2 text-xs font-bold text-white"
          >
            Create
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {lists.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setSelectedId(l.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                l.id === selectedId
                  ? "bg-sky-500 text-white"
                  : "border border-zinc-200 text-zinc-700 hover:bg-[#16181c]"
              }`}
            >
              {l.name} ({l._count.members})
            </button>
          ))}
        </div>

        {activeList && (
          <form onSubmit={toggleMember} className="flex gap-2">
            <input
              value={memberUsername}
              onChange={(e) => setMemberUsername(e.target.value)}
              placeholder="Add/remove member @username..."
              className="flex-1 rounded-full border border-zinc-300 px-4 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-bold text-zinc-900 hover:bg-[#16181c]"
            >
              Toggle member
            </button>
          </form>
        )}

        {status && <p className="text-xs font-semibold text-emerald-700">{status}</p>}
      </div>

      <div className="divide-y divide-zinc-100 border-t border-zinc-200">
        {posts.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-400">
            No member posts in this list yet.
          </p>
        ) : (
          posts.map((p) => (
            <Link key={p.id} href={`/post/${p.id}`} className="block px-4 py-3.5 hover:bg-[#16181c]">
              <p className="text-xs font-bold text-zinc-900">
                {p.user.name} <span className="font-normal text-zinc-500">@{p.user.username}</span>
              </p>
              <div className="mt-1 text-sm text-zinc-800">
                <RichText text={p.text} />
              </div>
            </Link>
          ))
        )}
      </div>
    </AppShell>
  );
}
