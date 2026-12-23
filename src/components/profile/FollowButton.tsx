"use client";

import { useState } from "react";

export function FollowButton({
  targetUserId,
  initialFollowing,
  onCountChange,
}: {
  targetUserId: string;
  initialFollowing: boolean;
  onCountChange?: (count: number) => void;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setFollowing(Boolean(data.following));
      if (typeof data.followersCount === "number") {
        onCountChange?.(data.followersCount);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
        following
          ? "border border-zinc-300 bg-white text-zinc-900 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
          : "bg-zinc-900 text-white hover:bg-zinc-800"
      }`}
    >
      {loading ? "..." : following ? "Following" : "Follow"}
    </button>
  );
}
