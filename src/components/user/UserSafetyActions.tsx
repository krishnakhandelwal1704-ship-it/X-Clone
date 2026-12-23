"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface UserSafetyActionsProps {
  targetUserId: string;
  username: string;
  initialBlocked?: boolean;
  initialMuted?: boolean;
  onStatusChange?: (next: { blocked: boolean; muted: boolean }) => void;
}

export function UserSafetyActions({
  targetUserId,
  username,
  initialBlocked = false,
  initialMuted = false,
  onStatusChange,
}: UserSafetyActionsProps) {
  const router = useRouter();
  const [blocked, setBlocked] = useState(initialBlocked);
  const [muted, setMuted] = useState(initialMuted);
  const [loading, setLoading] = useState<"block" | "mute" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggleMute() {
    setLoading("mute");
    setError(null);
    try {
      const res = await fetch("/api/mute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not update mute status");
      }
      const data = await res.json();
      const nextMuted = typeof data.muted === "boolean" ? data.muted : !muted;
      setMuted(nextMuted);
      onStatusChange?.({ blocked, muted: nextMuted });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mute failed");
    } finally {
      setLoading(null);
    }
  }

  async function toggleBlock() {
    if (!blocked) {
      const confirmed = window.confirm(
        `Block @${username}? They won't be able to see your profile or interact with your posts.`
      );
      if (!confirmed) return;
    }

    setLoading("block");
    setError(null);
    try {
      const res = await fetch("/api/block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not update block status");
      }
      const data = await res.json();
      const nextBlocked = typeof data.blocked === "boolean" ? data.blocked : !blocked;
      setBlocked(nextBlocked);
      onStatusChange?.({ blocked: nextBlocked, muted });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Block failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          disabled={loading !== null}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            muted
              ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
              : "border-zinc-300 bg-white text-zinc-800 hover:bg-[#16181c]"
          } disabled:opacity-50`}
        >
          {loading === "mute" ? "..." : muted ? "Muted" : "Mute"}
        </button>

        <button
          type="button"
          onClick={toggleBlock}
          disabled={loading !== null}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            blocked
              ? "border-red-600 bg-red-600 text-white hover:bg-red-700"
              : "border-red-200 bg-white text-red-600 hover:bg-red-50"
          } disabled:opacity-50`}
        >
          {loading === "block" ? "..." : blocked ? "Blocked" : "Block"}
        </button>
      </div>
      {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}
    </div>
  );
}
