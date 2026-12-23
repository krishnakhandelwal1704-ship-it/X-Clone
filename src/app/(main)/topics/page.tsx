"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";

type TopicCategory =
  | "Politics"
  | "Economics"
  | "Fashion"
  | "Sports"
  | "Entertainment"
  | "Tech";

interface TopicItem {
  id: string;
  name: string;
  query: string;
  category: TopicCategory;
  description: string;
  postsCount: string;
}

const TOPICS: TopicItem[] = [
  {
    id: "politics-india",
    name: "Indian Politics",
    query: "#Politics",
    category: "Politics",
    description: "Parliament debates, policy shifts, elections, and governance updates.",
    postsCount: "42.6K posts",
  },
  {
    id: "global-policy",
    name: "Geopolitics & Diplomacy",
    query: "#Geopolitics",
    category: "Politics",
    description: "Trade pacts, summits, foreign relations, and global affairs.",
    postsCount: "19.2K posts",
  },
  {
    id: "markets-economy",
    name: "Markets & Economy",
    query: "#Economics",
    category: "Economics",
    description: "Inflation, RBI & central bank moves, GDP trends, and bond yields.",
    postsCount: "31.8K posts",
  },
  {
    id: "startups-vc",
    name: "Startups & Venture Capital",
    query: "#Startups",
    category: "Economics",
    description: "Funding rounds, unit economics, IPOs, and founder playbooks.",
    postsCount: "16.5K posts",
  },
  {
    id: "streetwear-fashion",
    name: "Streetwear & Style",
    query: "#Fashion",
    category: "Fashion",
    description: "Runway capsules, sneaker drops, silhouettes, and seasonal looks.",
    postsCount: "24.1K posts",
  },
  {
    id: "luxury-design",
    name: "Luxury & Editorial",
    query: "#Style",
    category: "Fashion",
    description: "Fashion weeks, creative directors, textiles, and brand archives.",
    postsCount: "11.4K posts",
  },
  {
    id: "cricket-football",
    name: "Cricket & Football",
    query: "#Sports",
    category: "Sports",
    description: "Match analysis, transfer news, tournaments, and live score threads.",
    postsCount: "58.9K posts",
  },
  {
    id: "cinema-music",
    name: "Cinema, OTT & Music",
    query: "#Entertainment",
    category: "Entertainment",
    description: "Releases, reviews, award seasons, and creator breakdowns.",
    postsCount: "37.0K posts",
  },
  {
    id: "ai-engineering",
    name: "AI & Software Engineering",
    query: "#NextJS",
    category: "Tech",
    description: "LLMs, system design, Next.js, PostgreSQL, and developer tools.",
    postsCount: "29.7K posts",
  },
];

const CATEGORIES: ("All" | TopicCategory)[] = [
  "All",
  "Politics",
  "Economics",
  "Fashion",
  "Sports",
  "Entertainment",
  "Tech",
];

export default function TopicsPage() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | TopicCategory>("All");
  const [filter, setFilter] = useState("");
  const [followed, setFollowed] = useState<string[]>(["politics-india", "markets-economy"]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("xclone_followed_topics_v2");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setFollowed(parsed);
      }
    } catch {}
  }, []);

  function toggleTopic(id: string) {
    setFollowed((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("xclone_followed_topics_v2", JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  const visibleTopics = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return TOPICS.filter((t) => {
      const matchesCat = selectedCategory === "All" || t.category === selectedCategory;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, filter]);

  return (
    <AppShell>
      <div className="sticky top-[53px] z-10 border-b border-[#2f3336]/80 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-2.5">
          <p className="text-xs font-bold text-zinc-600">{followed.length} topics followed</p>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter topics..."
            className="w-48 rounded-full border border-[#2f3336] bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-950 outline-none focus:border-zinc-950 focus:bg-[#16181c] sm:w-60"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto px-4 pb-3">
          {CATEGORIES.map((cat) => {
            const active = cat === selectedCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-zinc-950 text-white"
                    : "bg-[#16181c] text-[#e7e9ea] hover:bg-[#16181c]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-zinc-100">
        {visibleTopics.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No matching topics found.</p>
        ) : (
          visibleTopics.map((topic) => {
            const isFollowed = followed.includes(topic.id);
            return (
              <div
                key={topic.id}
                className="flex items-start justify-between gap-4 px-4 py-4 transition hover:bg-[#16181c]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/search?q=${encodeURIComponent(topic.query)}`}
                      className="text-[15px] font-extrabold text-[#e7e9ea] hover:underline"
                    >
                      {topic.name}
                    </Link>
                    <span className="inline-flex items-center rounded-full border border-[#2f3336] bg-[#16181c] px-2.5 py-0.5 text-xs font-medium text-[#e7e9ea]">{topic.category}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">{topic.description}</p>
                  <p className="mt-1.5 text-[11px] font-semibold text-zinc-400">
                    {topic.postsCount}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleTopic(topic.id)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    isFollowed
                      ? "border border-[#2f3336] bg-[#16181c] text-[#e7e9ea] hover:border-rose-500/60 hover:bg-[#2a1215] hover:text-rose-300"
                      : "bg-white text-black hover:bg-[#e7e9ea]"
                  }`}
                >
                  {isFollowed ? "Following" : "Follow"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </AppShell>
  );
}
