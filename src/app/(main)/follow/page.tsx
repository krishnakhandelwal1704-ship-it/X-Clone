"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FollowButton } from "@/components/profile/FollowButton";
import { AppShell } from "@/components/layout/AppShell";

interface FollowAccount {
  id: string;
  name: string;
  username: string;
  bio?: string | null;
  avatarUrl?: string | null;
  verified?: boolean;
  followersCount?: number;
  postsCount?: number;
}

const DEFAULT_AVATAR = "/images/default-avatar.svg";
const SILHOUETTE_DATA_URI =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#cfd9de"/><circle cx="64" cy="48" r="22" fill="#536471"/><path d="M22 118c4-22 21-36 42-36s38 14 42 36" fill="#536471"/></svg>'
  );

function FollowPageInner() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "creators" ? "creators" : "who-to-follow";

  const [accounts, setAccounts] = useState<FollowAccount[]>([]);
  const [followedIds, setFollowedIds] = useState<string[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const endpoint =
      tab === "creators"
        ? "/api/users/suggestions?tab=creators"
        : "/api/users/suggestions";

    Promise.all([
      fetch(endpoint, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/auth/me", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([suggestionsData, meData]) => {
        if (!active) return;
        const list: FollowAccount[] = Array.isArray(suggestionsData?.users)
          ? suggestionsData.users
          : Array.isArray(suggestionsData)
          ? suggestionsData
          : [];
        setAccounts(list);

        const me = meData?.user ?? meData ?? null;
        setCurrentUserId(me?.id ?? null);

        if (Array.isArray(suggestionsData?.followingIds)) {
          setFollowedIds(suggestionsData.followingIds);
        }
      })
      .catch(() => {
        if (active) setAccounts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tab]);

  const followedSet = new Set(followedIds);

  return (
    <AppShell>
      <div className="min-h-screen bg-black text-[#e7e9ea]">
      <div className="sticky top-0 z-10 border-b border-[#2f3336] bg-black/85 backdrop-blur">
          <div className="grid grid-cols-2 border-t border-[#2f3336] text-sm">
          <Link
            href="/follow"
            className={`relative py-3 text-center transition hover:bg-[#16181c] ${
              tab === "who-to-follow" ? "font-bold text-white" : "text-[#71767b]"
            }`}
          >
            Who to follow
            {tab === "who-to-follow" && (
              <span className="absolute inset-x-10 bottom-0 h-1 rounded-full bg-[#1d9bf0]" />
            )}
          </Link>
          <Link
            href="/follow?tab=creators"
            className={`relative py-3 text-center transition hover:bg-[#16181c] ${
              tab === "creators" ? "font-bold text-white" : "text-[#71767b]"
            }`}
          >
            Creators for you
            {tab === "creators" && (
              <span className="absolute inset-x-10 bottom-0 h-1 rounded-full bg-[#1d9bf0]" />
            )}
          </Link>
        </div>
        </div>

      <div className="border-b border-[#2f3336] px-4 py-3">
        <h2 className="text-base font-extrabold text-white">
          {tab === "creators" ? "Creators for you" : "Suggested for you"}
        </h2>
        <p className="text-xs text-[#71767b]">
          Live PostgreSQL follow graph with instant notifications.
        </p>
      </div>

      {loading ? (
        <div className="divide-y divide-[#2f3336]">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-[#16181c]" />
                <div className="space-y-2">
                  <div className="h-3.5 w-28 rounded bg-[#16181c]" />
                  <div className="h-3 w-20 rounded bg-[#16181c]" />
                </div>
              </div>
              <div className="h-8 w-20 rounded-full bg-[#16181c]" />
            </div>
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <div className="px-4 py-12 text-center text-sm text-[#71767b]">
          No suggestions available right now.
        </div>
      ) : (
        <div className="divide-y divide-[#2f3336]">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="flex items-start justify-between gap-3 px-4 py-3.5 transition hover:bg-[#16181c]"
            >
              <div className="flex min-w-0 gap-3">
                <Link
                  href={`/${acc.username}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#2f3336] bg-[#cfd9de]"
                >
                  <img
                    src={acc.avatarUrl || DEFAULT_AVATAR}
                    alt={acc.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      const el = e.currentTarget;
                      if (el.dataset.fb === "1") {
                        el.src = SILHOUETTE_DATA_URI;
                        return;
                      }
                      el.dataset.fb = "1";
                      el.src = DEFAULT_AVATAR;
                    }}
                  />
                </Link>

                <div className="min-w-0">
                  <Link href={`/${acc.username}`} className="group block">
                    <div className="flex items-center gap-1 truncate text-[15px] font-bold text-white group-hover:underline">
                      <span className="truncate">{acc.name}</span>
                      {acc.verified && (
                        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1d9bf0] text-[10px] text-white">
                          ✓
                        </span>
                      )}
                    </div>
                    <div className="truncate text-sm text-[#71767b]">@{acc.username}</div>
                  </Link>

                  {acc.bio && (
                    <p className="mt-1 line-clamp-2 text-sm text-[#e7e9ea]">{acc.bio}</p>
                  )}

                  <div className="mt-1 flex items-center gap-2 text-xs text-[#71767b]">
                    <span>{acc.followersCount ?? 0} followers</span>
                    <span>·</span>
                    <span>{acc.postsCount ?? 0} posts</span>
                  </div>
                </div>
              </div>

              {currentUserId ? (
                <FollowButton
                  targetUserId={acc.id}
                  initialFollowing={followedSet.has(acc.id)}
                  onCountChange={() => { setFollowedIds((prev) => prev.includes(acc.id) ? prev : [...prev, acc.id]); }}
                />
              ) : (
                <Link
                  href="/login"
                  className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black hover:bg-[#e7e9ea]"
                >
                  Follow
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
    </AppShell>
  );
}

export default function FollowPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black text-[#71767b] p-4 text-sm">Loading...</div>}>
      <FollowPageInner />
    </Suspense>
  );
}
