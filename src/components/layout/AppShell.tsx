"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { NotificationBadge } from "@/components/layout/NotificationBadge";
import { MessageBadge } from "@/components/layout/MessageBadge";

export interface SessionUser {
  id: string;
  name?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
}

interface AppShellProps {
  children: React.ReactNode;
  user?: SessionUser | null;
  initialUnread?: number;
  onFocusComposer?: () => void;
}

const MORE_ITEMS = [
  { href: "/more/lists", label: "Lists", icon: "📋" },
  { href: "/more/communities", label: "Communities", icon: "👥" },
  { href: "/more/creator-studio", label: "Creator Studio", icon: "📊" },
  { href: "/more/articles", label: "Articles", icon: "📝" },
  { href: "/more/premium", label: "Premium", icon: "✔" },
  { href: "/more/business", label: "Business", icon: "🏢" },
  { href: "/more/ads", label: "Ads", icon: "📣" },
  { href: "/more/spaces", label: "Create your Space", icon: "🎙️" },
  { href: "/more/settings", label: "Settings and privacy", icon: "⚙️" },
];

function MonoNavIcon({ href, active, handle }: { href: string; active: boolean; handle?: string }) {
  const cls = `h-[19px] w-[19px] shrink-0 transition-colors ${active ? "stroke-[2.3] text-zinc-950" : "stroke-[1.75] text-zinc-600 group-hover:text-zinc-950"}`;
  const key = (href || "").toLowerCase();
  if (handle && key === `/${handle.toLowerCase()}`) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <circle cx="12" cy="8" r="4" stroke="currentColor" />
        <path d="M4 20a8 8 0 0 1 16 0" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === "/home" || key === "/") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key.startsWith("/search") || key.startsWith("/explore")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <circle cx="11" cy="11" r="7" stroke="currentColor" />
        <path d="M20 20l-3.6-3.6" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.startsWith("/bookmarks")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.5L6 21V4z" stroke="currentColor" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key.startsWith("/notifications")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2h16l-2-2z" stroke="currentColor" strokeLinejoin="round" />
        <path d="M10 20a2 2 0 0 0 4 0" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.startsWith("/messages") || key.startsWith("/chat")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <path d="M21 12c0 4.4-4 8-9 8a9.8 9.8 0 0 1-4.2-.9L3 20l1.2-3.6A7.5 7.5 0 0 1 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" stroke="currentColor" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key.startsWith("/follow")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <circle cx="9" cy="8" r="3.5" stroke="currentColor" />
        <path d="M3 19a6 6 0 0 1 12 0" stroke="currentColor" strokeLinecap="round" />
        <path d="M17 9v6M14 12h6" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.startsWith("/topics")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.startsWith("/history")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 3v5h5M12 7v5l3 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" />
      <path d="M4 20a8 8 0 0 1 16 0" stroke="currentColor" strokeLinecap="round" />
    </svg>
  );
}

export function AppShell({
  children,
  user: propUser,
  initialUnread = 0,
  onFocusComposer,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const moreRef = useRef<HTMLDivElement | null>(null);

  const [quickSearch, setQuickSearch] = useState("");
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(propUser ?? null);
  const [unreadCount, setUnreadCount] = useState(initialUnread);
  const [signingOut, setSigningOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (propUser) {
      setSessionUser(propUser);
      return;
    }
    let active = true;
    fetch("/api/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.user) setSessionUser(data.user);
        if (typeof data.unreadCount === "number") setUnreadCount(data.unreadCount);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [propUser]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handle = sessionUser?.username || "demo_user";
  const displayName = sessionUser?.name || "Demo Recruiter";

  const primaryNav = [
    { href: "/home", label: "Home", short: "Home", icon: "⌂" },
    { href: "/search", label: "Explore", short: "Explore", icon: "⌕" },
    { href: "/bookmarks", label: "Bookmarks", short: "Saved", icon: "🔖" },
    { href: `/${handle}`, label: "Profile", short: "Profile", icon: "◉" },
  ];

  const secondaryNav = [
    { href: "/follow", label: "Follow", icon: "👥" },
    { href: "/topics", label: "Topics", icon: "✦" },
    { href: "/history", label: "History", icon: "↺" },
  ];

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = quickSearch.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  async function handleLogout() {
    setSigningOut(true);
    try {
      await signOut({ redirect: false });
      window.location.replace("/login");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-white pb-16 text-zinc-900 md:pb-0">
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 md:grid-cols-[228px_minmax(0,1fr)] lg:grid-cols-[244px_minmax(0,600px)_340px] lg:gap-6 lg:px-4">
        {/* Left Sidebar */}
        <aside className="sticky top-0 hidden h-screen flex-col justify-between px-3 py-4 md:flex">
          <div className="space-y-1.5">
            <Link
              href="/home"
              className="mb-1 inline-flex h-12 w-12 items-center justify-center rounded-full text-2xl font-black text-zinc-950 transition transition-colors hover:bg-[#16181c] active:scale-[0.99]"
              aria-label="Home"
            >
              𝕏
            </Link>

            <nav className="flex flex-col gap-0.5">
              {primaryNav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-4 rounded-full px-4 py-2 text-[17px] tracking-tight transition ${
                      active
                        ? "font-extrabold text-zinc-950"
                        : "font-semibold text-zinc-950 transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                    }`}
                  >
                    <MonoNavIcon href={item.href} active={pathname === item.href || pathname.startsWith(item.href + "/")} handle={handle} />
                    <span>{item.label}</span>
                    {item.href === "/messages" && <MessageBadge userId={sessionUser?.id} />}
                  </Link>
                );
              })}

              <Link
                href="/notifications"
                className={`flex items-center justify-between rounded-full px-4 py-2 text-[17px] transition ${
                  pathname === "/notifications" ? "font-extrabold text-zinc-950" : "font-semibold text-zinc-950 transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                }`}
              >
                <span className="flex items-center gap-4">
                  <span className="flex w-6 items-center justify-center"><svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px] shrink-0 stroke-[1.85] text-zinc-700" aria-hidden="true"><path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2h16l-2-2z" stroke="currentColor" strokeLinejoin="round" /><path d="M10 20a2 2 0 0 0 4 0" stroke="currentColor" strokeLinecap="round" /></svg></span>
                  <NotificationBadge userId={sessionUser?.id} initialUnread={unreadCount} inline />
                </span>
              </Link>

              <Link
                href="/messages"
                className={`flex items-center justify-between rounded-full px-4 py-2 text-[17px] tracking-tight transition ${
                  pathname === "/messages"
                    ? "font-extrabold text-zinc-950"
                    : "font-semibold text-zinc-950 transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                }`}
              >
                <span className="flex items-center gap-4">
                  <span className="flex w-6 items-center justify-center"><svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px] shrink-0 stroke-[1.85] text-zinc-700" aria-hidden="true"><path d="M21 12c0 4.4-4 8-9 8a9.8 9.8 0 0 1-4.2-.9L3 20l1.2-3.6A7.5 7.5 0 0 1 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" stroke="currentColor" strokeLinejoin="round" /></svg></span>
                  <span>Chat</span>
                </span>
                <MessageBadge userId={sessionUser?.id} />
              </Link>

              {secondaryNav.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-4 rounded-full px-4 py-2 text-[17px] tracking-tight transition ${
                    pathname === item.href
                      ? "font-extrabold text-zinc-950"
                      : "font-semibold text-zinc-950 transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                  }`}
                >
                  <MonoNavIcon href={item.href} active={pathname === item.href || pathname.startsWith(item.href + "/")} handle={handle} />
                  <span>{item.label}</span>
                    {item.href === "/messages" && <MessageBadge userId={sessionUser?.id} />}
                  </Link>
              ))}

              {/* More Popover Menu */}
              <div ref={moreRef} className="relative">
                {moreOpen && (
                  <div className="absolute bottom-12 left-0 z-40 w-64 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
                    {MORE_ITEMS.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-center gap-3.5 px-4 py-2.5 text-[15px] font-semibold transition transition-colors hover:bg-[#16181c] active:scale-[0.99] ${
                            active ? "bg-zinc-50 text-sky-600" : "text-zinc-900"
                          }`}
                        >
                          <MonoNavIcon href={item.href} active={pathname === item.href || pathname.startsWith(item.href + "/")} handle={handle} />
                          <span>{item.label}</span>
                    {item.href === "/messages" && <MessageBadge userId={sessionUser?.id} />}
                  </Link>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setMoreOpen((o) => !o)}
                  className={`flex w-full items-center gap-4 rounded-full px-4 py-2 text-[17px] transition ${
                    pathname.startsWith("/more")
                      ? "font-bold text-zinc-950"
                      : "font-normal text-zinc-800 transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px] shrink-0 text-zinc-700" aria-hidden="true"><circle cx="6" cy="12" r="1.6" fill="currentColor" /><circle cx="12" cy="12" r="1.6" fill="currentColor" /><circle cx="18" cy="12" r="1.6" fill="currentColor" /></svg>
                  <span>More</span>
                </button>
              </div>
            </nav>

            <div className="pt-2 pr-2">
              {pathname === "/home" && onFocusComposer ? (
                <button
                  type="button"
                  onClick={onFocusComposer}
                  className="w-full rounded-full bg-zinc-950 shadow-xs py-3 text-[15px] font-bold text-white shadow-sm transition hover:bg-zinc-800"
                >
                  Post
                </button>
              ) : (
                <Link
                  href="/home"
                  className="block w-full rounded-full bg-zinc-950 shadow-xs py-3 text-center text-[15px] font-bold text-white shadow-sm transition hover:bg-zinc-800"
                >
                  Post
                </Link>
              )}
            </div>
          </div>

          {/* Bottom User Footer + Account Popover */}
          <div className="relative">
            {menuOpen && (
              <div className="mb-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                >
                  Switch account / Sign up
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="block w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                >
                  {signingOut ? "Signing out..." : `Log out @${handle}`}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex w-full items-center justify-between gap-2 rounded-full p-2.5 text-left transition transition-colors hover:bg-[#16181c] active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-sm font-bold text-zinc-800">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-950">{displayName}</p>
                  <p className="truncate text-xs text-zinc-500">@{handle}</p>
                </div>
              </div>
              <span className="px-1 text-zinc-600">•••</span>
            </button>
          </div>
        </aside>

        {/* Center Column */}
        <main className="min-h-screen border-x border-zinc-200/80 bg-white">
          {pathname !== "/home" && (
            <div
              data-shared-topbar="1"
              className="sticky top-0 z-20 flex h-13 w-full items-center justify-between border-b border-zinc-200/80 bg-white/95 px-4 backdrop-blur-md"
            >
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base font-bold text-zinc-950 transition transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                  aria-label="Back"
                >
                  ←
                </button>
                <span className="truncate text-[17px] font-extrabold tracking-tight text-zinc-950">
                  {pathname === "/explore"
                    ? "Explore"
                    : pathname === "/search"
                      ? "Search"
                      : pathname === "/topics"
                        ? "Topics"
                        : pathname === "/bookmarks"
                          ? "Bookmarks"
                          : pathname === "/notifications"
                            ? "Notifications"
                            : pathname === "/messages"
                              ? "Chat"
                              : pathname === "/follow"
                                ? "Follow"
                                : pathname === "/settings"
                                  ? "Settings"
                                  : pathname.replace(/^\//, "@")}
                </span>
              </div>
              <Link
                href="/settings"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base text-zinc-950 transition transition-colors hover:bg-[#16181c] active:scale-[0.99]"
                aria-label="Settings"
              >
                ⚙
              </Link>
            </div>
          )}{children}</main>

        {/* Right Rail */}
        <aside className="sticky top-0 hidden h-screen flex-col gap-4 py-3 lg:flex">
          <form onSubmit={onSearchSubmit}>
            <div className="flex items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-100/80 px-4 py-2.5 focus-within:border-sky-500 focus-within:bg-white">
              <span className="text-sm text-zinc-400">⌕</span>
              <input
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search"
                className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 outline-none"
              />
            </div>
          </form>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <h2 className="text-[17px] font-extrabold text-zinc-950">Recruiter Demo Mode</h2>
            <p className="mt-1 text-sm leading-snug text-zinc-600">
              Test cursor timelines, Redis counters, Socket.io alerts, and Prisma 7 persistence.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex rounded-full bg-sky-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-sky-600"
              >
                Demo Pass
              </Link>
              <Link
                href="/search"
                className="inline-flex rounded-full border border-zinc-200 px-3.5 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-[#16181c]"
              >
                Explore
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-extrabold text-zinc-950">Today&apos;s Highlights</h2>
              <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                Live
              </span>
            </div>
            <div className="mt-3 space-y-3 text-sm">
              <Link href="/search?q=%23NextJS" className="block rounded-xl p-1.5 hover:bg-[#16181c]">
                <p className="font-bold text-zinc-900">Next.js 16 App Router &amp; Suspense streaming</p>
                <p className="text-xs text-zinc-500">Engineering · Active</p>
              </Link>
              <Link href="/search?q=%23SystemDesign" className="block rounded-xl p-1.5 hover:bg-[#16181c]">
                <p className="font-bold text-zinc-900">Fan-out on read + composite cursor pagination</p>
                <p className="text-xs text-zinc-500">Architecture · Trending</p>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <h2 className="text-[17px] font-extrabold text-zinc-950">What&apos;s happening</h2>
            <div className="mt-3 space-y-3 text-sm">
              <Link href="/search?q=%23PostgreSQL" className="block rounded-xl p-1.5 hover:bg-[#16181c]">
                <p className="text-xs text-zinc-500">Database · Trending</p>
                <p className="font-bold text-zinc-900">#PostgreSQL</p>
              </Link>
              <Link href="/alice_dev" className="block rounded-xl p-1.5 hover:bg-[#16181c]">
                <p className="text-xs text-zinc-500">Creator spotlight</p>
                <p className="font-bold text-zinc-900">@alice_dev</p>
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-zinc-200 bg-white/95 py-2 backdrop-blur md:hidden">
        {primaryNav.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                active ? "bg-zinc-950 text-white" : "text-zinc-700"
              }`}
            >
              {item.short}
            </Link>
          );
        })}
        <Link
          href="/more/settings"
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            pathname.startsWith("/more") ? "bg-zinc-950 text-white" : "text-zinc-700"
          }`}
        >
          More
        </Link>
      </nav>
    </div>
  );
}
