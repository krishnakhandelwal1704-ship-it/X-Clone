"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { AppShell, type SessionUser } from "@/components/layout/AppShell";
import { ComposeBox, type ComposeBoxHandle } from "@/components/post/ComposeBox";
import { PostCard, type FeedPost } from "@/components/post/PostCard";

interface TopicOption {
  id: string;
  label: string;
  icon: string;
  keywords: string[];
}

const ALL_TOPICS: TopicOption[] = [
  { id: "tech", label: "Technology", icon: "💻", keywords: ["tech", "nextjs", "prisma", "postgres", "redis", "docker", "ai", "systemdesign"] },
  { id: "fashion", label: "Fashion", icon: "👕", keywords: ["fashion", "style", "design", "ui", "ux"] },
  { id: "health", label: "Health", icon: "❤️", keywords: ["health", "fitness", "wellness", "sleep", "run"] },
  { id: "stocks", label: "Stocks & Economy", icon: "📈", keywords: ["stocks", "economy", "finance", "market", "invest", "startup"] },
  { id: "sports", label: "Sports", icon: "⚽", keywords: ["sports", "cricket", "football", "soccer", "match"] },
  { id: "politics", label: "Politics", icon: "🏛️", keywords: ["politics", "policy", "india", "parliament", "news"] },
  { id: "ai", label: "AI & ML", icon: "🤖", keywords: ["ai", "llm", "gpt", "model", "automation"] },
  { id: "travel", label: "Travel", icon: "✈️", keywords: ["travel", "jaipur", "mumbai", "trip", "explore"] },
];

const DEFAULT_PINNED = ["tech", "fashion", "health"];
const STORAGE_KEY = "pulsex_pinned_topics";

export default function HomePage() {
  const composerRef = useRef<ComposeBoxHandle | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [tab, setTab] = useState<string>("for-you");
  const [pinnedIds, setPinnedIds] = useState<string[]>(DEFAULT_PINNED);
  const [modalOpen, setModalOpen] = useState(false);
  const [topicQuery, setTopicQuery] = useState("");
  const [viewer, setViewer] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPinnedIds(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetch("/api/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setViewer(d.user);
      })
      .catch(() => {});
  }, []);

  function togglePin(id: string) {
    setPinnedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      if (exists && tab === id) {
        setTab("for-you");
      }
      return next;
    });
  }

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = tab === "following" ? "/api/timeline" : "/api/posts";
      const res = await fetch(endpoint);
      if (res.ok) {
        const data = await res.json();
        const list: FeedPost[] = data.posts ?? [];
        if (tab === "for-you" || tab === "following") {
          setPosts(list);
        } else {
          const topic = ALL_TOPICS.find((t) => t.id === tab);
          if (topic) {
            const filtered = list.filter((p) => {
              const lower = p.text.toLowerCase();
              return topic.keywords.some((kw) => lower.includes(kw));
            });
            setPosts(filtered);
          } else {
            setPosts(list);
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const pinnedTopics = pinnedIds
    .map((id) => ALL_TOPICS.find((t) => t.id === id))
    .filter((t): t is TopicOption => Boolean(t));

  const unpinnedTopics = ALL_TOPICS.filter(
    (t) =>
      !pinnedIds.includes(t.id) &&
      t.label.toLowerCase().includes(topicQuery.trim().toLowerCase())
  );

  const filteredPinnedInModal = pinnedTopics.filter((t) =>
    t.label.toLowerCase().includes(topicQuery.trim().toLowerCase())
  );

  return (
    <AppShell
      user={viewer}
      onFocusComposer={() => composerRef.current?.focusComposer()}
    >
      <header className="sticky top-0 z-20 border-b border-zinc-200/90 bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/85">
        <div className="flex items-center overflow-x-auto text-[15px] font-semibold">
          <button
            type="button"
            onClick={() => setTab("for-you")}
            className={`relative shrink-0 px-5 py-3.5 transition hover:bg-[#16181c] ${
              tab === "for-you" ? "font-bold text-zinc-950" : "text-zinc-500"
            }`}
          >
            For you
            {tab === "for-you" && (
              <span className="absolute inset-x-4 bottom-0 h-1 rounded-full bg-sky-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab("following")}
            className={`relative shrink-0 px-5 py-3.5 transition hover:bg-[#16181c] ${
              tab === "following" ? "font-bold text-zinc-950" : "text-zinc-500"
            }`}
          >
            Following
            {tab === "following" && (
              <span className="absolute inset-x-4 bottom-0 h-1 rounded-full bg-sky-500" />
            )}
          </button>

          {pinnedTopics.map((topic) => {
            const active = tab === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setTab(topic.id)}
                className={`relative shrink-0 px-4 py-3.5 transition hover:bg-[#16181c] ${
                  active ? "font-bold text-zinc-950" : "text-zinc-500"
                }`}
              >
                {topic.label.split(" ")[0]}
                {active && (
                  <span className="absolute inset-x-4 bottom-0 h-1 rounded-full bg-sky-500" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="ml-auto mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl font-medium text-zinc-700 transition hover:bg-[#16181c]"
            title="Customize timelines"
            aria-label="Customize timelines"
          >
            +
          </button>
        </div>
      </header>

      <ComposeBox
        ref={composerRef}
        onCreated={loadPosts}
        userName={viewer?.name || "Demo Recruiter"}
      />

      <div>
        {loading ? (
          <p className="p-8 text-center text-sm text-zinc-400">Loading timeline...</p>
        ) : posts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-bold text-zinc-900">
              No posts found for this topic yet.
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Switch to <strong>For you</strong> or post something with this topic!
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={viewer?.id}
              onDeleted={(id) => setPosts((prev) => prev.filter((item) => item.id !== id))}
            />
          ))
        )}
      </div>

      {/* Timelines Modal (Reference SS 1) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
          <div className="max-h-[85vh] w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <h2 className="text-lg font-extrabold text-zinc-950">Timelines</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-[#16181c]"
              >
                ✕
              </button>
            </div>

            <div className="px-5 py-3">
              <input
                value={topicQuery}
                onChange={(e) => setTopicQuery(e.target.value)}
                placeholder="Search topics..."
                className="w-full rounded-full border border-[#2f3336] bg-[#16181c] px-4 py-2 text-sm text-[#e7e9ea] placeholder-[#71767b] outline-none focus:border-[#1d9bf0]"
              />
            </div>

            <div className="max-h-[55vh] overflow-y-auto px-5 pb-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
                Pinned
              </p>
              <div className="space-y-1.5">
                {filteredPinnedInModal.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between rounded-xl border border-[#2f3336] bg-[#16181c] px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTab(topic.id);
                        setModalOpen(false);
                      }}
                      className="flex items-center gap-3 text-sm font-semibold text-zinc-900"
                    >
                      <span>{topic.icon}</span>
                      <span>{topic.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePin(topic.id)}
                      className="rounded-full px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      Unpin
                    </button>
                  </div>
                ))}
              </div>

              <p className="mt-5 mb-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
                Topics
              </p>
              <div className="space-y-1.5">
                {unpinnedTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 transition hover:bg-[#16181c]"
                  >
                    <div className="flex items-center gap-3 text-sm font-medium text-zinc-800">
                      <span>{topic.icon}</span>
                      <span>{topic.label}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePin(topic.id)}
                      className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-bold text-zinc-900 transition hover:bg-zinc-900 hover:text-white"
                    >
                      Pin
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
