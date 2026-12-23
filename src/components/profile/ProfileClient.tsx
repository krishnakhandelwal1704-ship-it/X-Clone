"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FollowButton } from "@/components/profile/FollowButton";
import { UserSafetyActions } from "@/components/user/UserSafetyActions";
import { RichText } from "@/components/post/RichText";

export interface ProfilePost {
  id: string;
  text: string;
  createdAt: string;
  parentId: string | null;
  hasMedia: boolean;
}

export interface SuggestedUser {
  id: string;
  name: string;
  username: string;
  bio: string | null;
  avatarUrl?: string | null;
  isFollowing: boolean;
}

export interface ProfileUser {
  id: string;
  name: string;
  username: string;
  bio: string | null;
  location: string | null;
  website: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  createdAt: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

export function ProfileClient({
  profile,
  isSelf,
  viewerId,
  initialFollowing,
  initialBlocked = false,
  initialMuted = false,
  posts,
  replies,
  reposts,
  mediaPosts,
  whoToFollow,
}: {
  profile: ProfileUser;
  isSelf: boolean;
  viewerId: string | null;
  initialFollowing: boolean;
  initialBlocked?: boolean;
  initialMuted?: boolean;
  posts: ProfilePost[];
  replies: ProfilePost[];
  reposts: ProfilePost[];
  mediaPosts: ProfilePost[];
  whoToFollow: SuggestedUser[];
}) {
  const router = useRouter();
  const [user, setUser] = useState(profile);
  const [tab, setTab] = useState<"posts" | "replies" | "reposts" | "media">("posts");
  const [showVerifiedBanner, setShowVerifiedBanner] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<"avatar" | "banner" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [location, setLocation] = useState(profile.location ?? "");
  const [website, setWebsite] = useState(profile.website ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [bannerUrl, setBannerUrl] = useState(profile.bannerUrl ?? "");

  const joinedLabel = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const followingDone = Math.min(5, user.followingCount);
  const profileComplete = Boolean(user.bio && user.location && user.avatarUrl);

  const activeList =
    tab === "replies"
      ? replies
      : tab === "reposts"
        ? reposts
        : tab === "media"
          ? mediaPosts
          : posts;

  async function uploadPhoto(file: File, target: "avatar" | "banner") {
    setUploadingField(target);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed");
        return;
      }
      if (target === "avatar") {
        setAvatarUrl(data.url);
      } else {
        setBannerUrl(data.url);
      }
    } finally {
      setUploadingField(null);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, location, website, avatarUrl, bannerUrl }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not save profile");
        return;
      }
      const data = await res.json();
      setUser((prev) => ({
        ...prev,
        name: data.user.name,
        bio: data.user.bio,
        location: data.user.location,
        website: data.user.website,
        avatarUrl: data.user.avatarUrl,
        bannerUrl: data.user.bannerUrl,
      }));
      setEditOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
{/* Cover Photo + Avatar */}
      <div>
        <div className="relative h-48 w-full overflow-hidden bg-zinc-200">
          {user.bannerUrl ? (
            <img
              src={user.bannerUrl}
              alt={`${user.name} cover`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-zinc-950 via-slate-900 to-sky-950" />
          )}
        </div>

        <div className="px-4 pb-3">
          <div className="-mt-16 flex items-end justify-between">
            <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full ring-4 ring-white shadow-md bg-zinc-200 text-5xl font-bold text-zinc-700 shadow-sm">
              <img src={user.avatarUrl || "/images/default-avatar.svg"}
                  alt={user.name}
                  className="h-full w-full object-cover"
                 onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/images/default-avatar.svg"; }} />
            </div>

            {isSelf ? (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-sm font-bold text-zinc-950 transition hover:bg-[#16181c]"
              >
                Edit profile
              </button>
            ) : (
              viewerId && (
                <div className="flex items-center gap-2">
                  <UserSafetyActions
                    targetUserId={user.id}
                    username={user.username}
                    initialBlocked={initialBlocked}
                    initialMuted={initialMuted}
                  />
                  <FollowButton
                    targetUserId={user.id}
                    initialFollowing={initialFollowing}
                    onCountChange={(count) =>
                      setUser((prev) => ({ ...prev, followersCount: count }))
                    }
                  />
                </div>
              )
            )}
          </div>

          <div className="mt-3">
            <h2 className="text-xl font-black tracking-tight text-zinc-950">{user.name}</h2>
            <p className="text-sm text-zinc-500">@{user.username}</p>
          </div>

          {user.bio && <p className="mt-2.5 text-[15px] text-zinc-800">{user.bio}</p>}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500">
            {user.location && <span>📍 {user.location}</span>}
            <span>📅 Joined {joinedLabel}</span>
            {user.website && (
              <a
                href={user.website.startsWith("http") ? user.website : `https://${user.website}`}
                target="_blank"
                rel="noreferrer"
                className="text-sky-600 hover:underline"
              >
                🔗 {user.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>

          <div className="mt-3 flex gap-5 text-sm">
            <span>
              <strong className="font-extrabold tabular-nums text-zinc-950">{user.followingCount}</strong>{" "}
              <span className="text-zinc-500">Following</span>
            </span>
            <span>
              <strong className="font-extrabold tabular-nums text-zinc-950">{user.followersCount}</strong>{" "}
              <span className="text-zinc-500">Followers</span>
            </span>
          </div>

          {isSelf && showVerifiedBanner && (
            <div className="mt-4 rounded-2xl border border-zinc-200/90 bg-zinc-50/80 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[15px] font-extrabold text-zinc-950">
                    You aren&apos;t verified yet <span className="text-sky-500">◔</span>
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    Get verified for boosted replies, analytics, ad-free browsing, and more.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditOpen(true)}
                    className="mt-3 rounded-full bg-zinc-950 px-4 py-1.5 text-sm font-bold text-white hover:bg-zinc-800"
                  >
                    Set up profile
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVerifiedBanner(false)}
                  className="rounded-full px-2 py-1 text-xs text-zinc-400 hover:bg-[#16181c] hover:text-zinc-700"
                  aria-label="Dismiss"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 border-b border-zinc-200 text-sm font-semibold">
          {(
            [
              ["posts", "Posts"],
              ["replies", "Replies"],
              ["reposts", "Reposts"],
              ["media", "Media"],
            ] as const
          ).map(([key, label]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`relative py-3 text-center transition hover:bg-[#16181c] ${
                  active ? "font-bold text-zinc-950" : "text-zinc-500"
                }`}
              >
                {label}
                {active && (
                  <span className="absolute inset-x-6 bottom-0 h-1 rounded-full bg-sky-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {isSelf && (
        <div className="grid grid-cols-1 gap-3 border-b border-zinc-200 p-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 p-4 text-left text-white transition hover:opacity-95"
          >
            <span className="text-xl">👤</span>
            <div className="mt-6 flex items-center justify-between gap-2">
              <span className="text-sm font-bold">Complete your profile</span>
              {profileComplete && (
                <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                  DONE
                </span>
              )}
            </div>
          </button>

          <Link
            href="/follow"
            className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 p-4 text-white transition hover:opacity-95"
          >
            <div className="flex items-start justify-between">
              <span className="text-xl">👥</span>
              <span className="rounded-md bg-black/25 px-2 py-0.5 text-[11px] font-semibold">
                {Math.max(0, 5 - followingDone)} left
              </span>
            </div>
            <span className="mt-6 text-sm font-bold">Follow 5 accounts</span>
          </Link>

          <Link
            href="/notifications"
            className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 p-4 text-white transition hover:opacity-95"
          >
            <span className="text-xl">🔔</span>
            <div className="mt-6 flex items-center justify-between gap-2">
              <span className="text-sm font-bold">Turn on notifications</span>
              <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                DONE
              </span>
            </div>
          </Link>
        </div>
      )}

      <div>
        {activeList.length === 0 ? (
          <div className="border-b border-zinc-200 px-6 py-10 text-center">
            <p className="text-base font-bold text-zinc-900">No {tab} yet</p>
            <p className="mt-1 text-sm text-zinc-500">
              Head to <Link href="/home" className="text-sky-600 hover:underline">Home</Link> to
              publish your first post.
            </p>
          </div>
        ) : (
          activeList.map((item) => (
            <div
              key={item.id}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a, button")) return;
                router.push(`/post/${item.id}`);
              }}
              className="block cursor-pointer border-b border-zinc-200 px-4 py-3.5 hover:bg-[#16181c]"
            >
              <RichText text={item.text} />
            </div>
          ))
        )}
      </div>

      <section className="p-4">
        <h3 className="text-lg font-extrabold text-zinc-950">Who to follow</h3>
        <div className="mt-3 divide-y divide-zinc-100">
          {whoToFollow.map((acc) => (
            <div key={acc.id} className="flex items-start justify-between gap-3 py-3">
              <div className="flex min-w-0 gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-sm font-bold text-zinc-800">
                  <img src={acc.avatarUrl || "/images/default-avatar.svg"} alt={acc.name} className="h-full w-full object-cover"  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/images/default-avatar.svg"; }} />
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/${acc.username}`}
                    className="block truncate text-sm font-bold text-zinc-950 hover:underline"
                  >
                    {acc.name} <span className="text-sky-500">◔</span>
                  </Link>
                  <p className="truncate text-xs text-zinc-500">@{acc.username}</p>
                  {acc.bio && <p className="mt-1 line-clamp-2 text-xs text-zinc-700">{acc.bio}</p>}
                </div>
              </div>
              {viewerId && viewerId !== acc.id && (
                <FollowButton targetUserId={acc.id} initialFollowing={acc.isFollowing} />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Edit Profile Modal with Cover + Avatar Upload */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-zinc-950">Edit profile</h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-full px-2.5 py-1 text-sm text-zinc-500 hover:bg-[#16181c]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={saveProfile} className="mt-4 space-y-4">
              {/* Banner + Avatar Live Preview */}
              <div>
                <div className="relative h-32 w-full overflow-hidden rounded-2xl bg-zinc-200">
                  {bannerUrl ? (
                    <img src={bannerUrl} alt="Banner preview" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-r from-zinc-950 via-slate-900 to-sky-950" />
                  )}
                  <label className="absolute right-3 bottom-3 cursor-pointer rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white hover:bg-black">
                    {uploadingField === "banner" ? "Uploading..." : "Upload Cover"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadPhoto(f, "banner");
                      }}
                    />
                  </label>
                </div>

                <div className="-mt-10 ml-4 flex items-end justify-between pr-2">
                  <label className="relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-4 ring-white shadow-md bg-zinc-200 text-2xl font-bold text-zinc-700 shadow">
                    <img src={avatarUrl || "/images/default-avatar.svg"} alt="Avatar preview" className="h-full w-full object-cover"  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/images/default-avatar.svg"; }} />
                    <span className="absolute inset-x-0 bottom-0 bg-black/65 py-0.5 text-center text-[10px] font-bold text-white">
                      {uploadingField === "avatar" ? "..." : "Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadPhoto(f, "avatar");
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Profile photo URL (optional)"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-sky-500"
                />
                <input
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  placeholder="Cover photo URL (optional)"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-sky-500"
                />
              </div>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Display name"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-sky-500"
                required
              />
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Bio"
                rows={3}
                className="w-full resize-none rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-sky-500"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-sky-500"
              />
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="Website (https://...)"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-sky-500"
              />
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-semibold text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingField !== null}
                  className="rounded-full bg-zinc-950 px-5 py-1.5 text-sm font-bold text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
