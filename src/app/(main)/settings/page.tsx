"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";

type CategoryId =
  | "account"
  | "security"
  | "privacy"
  | "chat"
  | "notifications"
  | "accessibility"
  | "appearance"
  | "languages"
  | "data"
  | "resources";

interface Category {
  id: CategoryId;
  label: string;
  icon: string;
  title: string;
  subtitle: string;
}

const CATEGORIES: Category[] = [
  { id: "account", label: "Account", icon: "👤", title: "Your account", subtitle: "Update display name, handle, bio, and session details." },
  { id: "security", label: "Security and access", icon: "🔒", title: "Security and access", subtitle: "Manage sign-in protection, active sessions, and app permissions." },
  { id: "privacy", label: "Privacy and safety", icon: "🛡️", title: "Discoverability and contacts", subtitle: "Control how people find you, block/mute lists, and audience visibility." },
  { id: "chat", label: "Chat", icon: "💬", title: "Chat & direct messages", subtitle: "Configure read receipts, message requests, and inbox notifications." },
  { id: "notifications", label: "Notifications", icon: "🔔", title: "Notifications", subtitle: "Select which alerts, badges, and digests stay enabled." },
  { id: "accessibility", label: "Accessibility", icon: "♿", title: "Accessibility", subtitle: "Tune motion, contrast, and font sizing for comfortable reading." },
  { id: "appearance", label: "Appearance", icon: "🎨", title: "Appearance", subtitle: "Customize surface density, accent highlights, and theme." },
  { id: "languages", label: "Languages", icon: "🌐", title: "Languages", subtitle: "Choose your interface language and translation preference." },
  { id: "data", label: "Data usage", icon: "🗄️", title: "Data usage", subtitle: "Control media autoplay, image quality, and mobile data saving." },
  { id: "resources", label: "Additional resources", icon: "ℹ️", title: "Additional resources", subtitle: "Quick shortcuts to admin moderation, reports, and documentation." },
];

type SettingsState = {
  displayName: string;
  handle: string;
  bio: string;
  twoFactor: boolean;
  loginAlerts: boolean;
  discoverByEmail: boolean;
  discoverByPhone: boolean;
  privateAccount: boolean;
  readReceipts: boolean;
  allowMessageRequests: boolean;
  soundOnMessage: boolean;
  pushNotifications: boolean;
  replyAlerts: boolean;
  emailDigest: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
  compactFeed: boolean;
  accentColor: "sky" | "zinc" | "emerald";
  language: string;
  autoplayMedia: boolean;
  dataSaver: boolean;
};

const DEFAULT_STATE: SettingsState = {
  displayName: "Demo Recruiter",
  handle: "demo_user",
  bio: "Building full-stack apps with Next.js, Prisma, and PostgreSQL.",
  twoFactor: true,
  loginAlerts: true,
  discoverByEmail: true,
  discoverByPhone: false,
  privateAccount: false,
  readReceipts: true,
  allowMessageRequests: true,
  soundOnMessage: true,
  pushNotifications: true,
  replyAlerts: true,
  emailDigest: false,
  reduceMotion: false,
  highContrast: true,
  compactFeed: false,
  accentColor: "sky",
  language: "English (India)",
  autoplayMedia: true,
  dataSaver: false,
};

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="text-[15px] font-bold text-[#e7e9ea]">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-[#8b98a5]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-zinc-950" : "bg-zinc-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-black shadow transition ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function ActionLink({ href, label, hint }: { href: string; label: string; hint: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl border border-[#2f3336] px-4 py-3 transition hover:bg-[#16181c]"
    >
      <div>
        <p className="text-sm font-bold text-[#e7e9ea]">{label}</p>
        <p className="text-xs text-[#8b98a5]">{hint}</p>
      </div>
      <span className="text-lg font-bold text-[#8b98a5]">›</span>
    </Link>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [active, setActive] = useState<CategoryId>("privacy");
  const [query, setQuery] = useState("");
  const [state, setState] = useState<SettingsState>(DEFAULT_STATE);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("xclone_settings_v2");
      if (raw) {
        setState((prev) => ({ ...prev, ...JSON.parse(raw) }));
      }
    } catch {}
  }, []);

  function save(next: SettingsState, message = "Saved") {
    setState(next);
    try {
      localStorage.setItem("xclone_settings_v2", JSON.stringify(next));
      setToast(message);
      setTimeout(() => setToast(null), 1800);
    } catch {}
  }

  function flip(key: keyof SettingsState) {
    const nextVal = !state[key];
    save({ ...state, [key]: nextVal }, `${key} updated`);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(
      (c) => c.label.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
    );
  }, [query]);

  const current = CATEGORIES.find((c) => c.id === active) ?? CATEGORIES[2];

  return (
    <AppShell>
      <div className="flex min-h-screen flex-col md:flex-row">
        {/* Left Settings Menu */}
        <aside className="w-full border-b border-[#2f3336] bg-black md:w-72 md:shrink-0 md:border-b-0 md:border-r">
          <div className="sticky top-0 z-10 bg-black p-3 backdrop-blur">
            <div className="flex items-center gap-2 rounded-full border border-[#2f3336] bg-[#16181c] px-3.5 py-2">
              <span className="text-xs text-[#8b98a5]">🔍</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search settings"
                className="w-full bg-transparent text-sm font-medium text-[#e7e9ea] outline-none placeholder:text-[#8b98a5]"
              />
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto px-2 pb-3 md:flex-col md:overflow-visible">
            {filtered.map((item) => {
              const isActive = item.id === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(item.id)}
                  className={`flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                    isActive
                      ? "bg-[#16181c] font-extrabold text-[#e7e9ea]"
                      : "font-semibold text-[#e7e9ea] hover:bg-[#16181c]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-5 text-center text-base">{item.icon}</span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                  <span className="hidden text-xs text-[#8b98a5] md:inline">›</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Detail Panel */}
        <section className="flex-1 bg-black">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2f3336]/80 bg-black px-4 py-3 backdrop-blur">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex h-8 w-8 items-center justify-center rounded-full text-base font-bold text-[#e7e9ea] hover:bg-[#16181c]"
                aria-label="Back"
              >
                ←
              </button>
              <h1 className="text-base font-extrabold tracking-tight text-[#e7e9ea]">
                {current.title}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              {toast && (
                <span className="rounded-full bg-zinc-950 px-3 py-1 text-xs font-bold text-white">
                  {toast}
                </span>
              )}
              <Link
                href="/home"
                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-[#e7e9ea] hover:bg-[#16181c]"
                aria-label="Close settings"
              >
                ✕
              </Link>
            </div>
          </header>

          <div className="divide-y divide-zinc-100 px-5 py-4">
            <p className="pb-3 text-xs font-medium text-[#8b98a5]">{current.subtitle}</p>

            {active === "account" && (
              <div className="space-y-4 py-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#8b98a5]">
                    Display name
                  </label>
                  <input
                    value={state.displayName}
                    onChange={(e) => setState({ ...state, displayName: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-[#2f3336] px-3.5 py-2.5 text-sm font-semibold text-[#e7e9ea] outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#8b98a5]">
                    Username
                  </label>
                  <input
                    value={state.handle}
                    onChange={(e) => setState({ ...state, handle: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-[#2f3336] px-3.5 py-2.5 text-sm font-semibold text-[#e7e9ea] outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#8b98a5]">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={state.bio}
                    onChange={(e) => setState({ ...state, bio: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-[#2f3336] px-3.5 py-2.5 text-sm text-[#e7e9ea] outline-none focus:border-zinc-950"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => save(state, "Profile preferences saved")}
                    className="rounded-full bg-zinc-950 px-5 py-2 text-sm font-bold text-white hover:bg-zinc-800"
                  >
                    Save changes
                  </button>
                  <ActionLink
                    href={`/${state.handle || "demo_user"}`}
                    label="View public profile"
                    hint="Inspect how others see your account"
                  />
                </div>
              </div>
            )}

            {active === "security" && (
              <>
                <ToggleRow
                  title="Two-factor authentication"
                  description="Require an extra verification step when signing in from a new device."
                  checked={state.twoFactor}
                  onChange={() => flip("twoFactor")}
                />
                <ToggleRow
                  title="Unrecognized login alerts"
                  description="Get notified whenever a new session accesses your account."
                  checked={state.loginAlerts}
                  onChange={() => flip("loginAlerts")}
                />
                <div className="space-y-2.5 pt-4">
                  <ActionLink href="/login" label="Switch account or sign out" hint="Open authentication screen" />
                </div>
              </>
            )}

            {active === "privacy" && (
              <>
                <ToggleRow
                  title="Let people who have your email address find you on X Clone"
                  description="Decide whether people who have your email can connect with you."
                  checked={state.discoverByEmail}
                  onChange={() => flip("discoverByEmail")}
                />
                <ToggleRow
                  title="Let people who have your phone number find you on X Clone"
                  description="Let people who have your phone number discover your profile."
                  checked={state.discoverByPhone}
                  onChange={() => flip("discoverByPhone")}
                />
                <ToggleRow
                  title="Protect your posts"
                  description="Only approved followers can view your posts and replies."
                  checked={state.privateAccount}
                  onChange={() => flip("privateAccount")}
                />
                <div className="space-y-2.5 pt-4">
                  <ActionLink href="/follow" label="Manage contacts & suggestions" hint="Browse Who to follow and Creators" />
                  <ActionLink href="/admin" label="Reports & moderation queue" hint="Review submitted user reports" />
                </div>
              </>
            )}

            {active === "chat" && (
              <>
                <ToggleRow
                  title="Show read receipts"
                  description="Let others know when you have opened their direct messages."
                  checked={state.readReceipts}
                  onChange={() => flip("readReceipts")}
                />
                <ToggleRow
                  title="Allow message requests"
                  description="Receive direct message requests from people you do not follow."
                  checked={state.allowMessageRequests}
                  onChange={() => flip("allowMessageRequests")}
                />
                <ToggleRow
                  title="Unread badge & sound cue"
                  description="Keep live unread counters active on the Chat sidebar item."
                  checked={state.soundOnMessage}
                  onChange={() => flip("soundOnMessage")}
                />
                <div className="pt-4">
                  <ActionLink href="/messages" label="Open Chat inbox" hint="Reply to threads and clear unread badges" />
                </div>
              </>
            )}

            {active === "notifications" && (
              <>
                <ToggleRow
                  title="Live unread badges"
                  description="Show real-time counts on Notifications and Chat."
                  checked={state.pushNotifications}
                  onChange={() => flip("pushNotifications")}
                />
                <ToggleRow
                  title="Replies, reposts & mentions"
                  description="Highlight activity on threads you participate in."
                  checked={state.replyAlerts}
                  onChange={() => flip("replyAlerts")}
                />
                <ToggleRow
                  title="Email digest"
                  description="Receive a periodic summary of missed activity."
                  checked={state.emailDigest}
                  onChange={() => flip("emailDigest")}
                />
              </>
            )}

            {active === "accessibility" && (
              <>
                <ToggleRow
                  title="Reduce motion"
                  description="Limit transitions and hover animations across timelines."
                  checked={state.reduceMotion}
                  onChange={() => flip("reduceMotion")}
                />
                <ToggleRow
                  title="High contrast typography"
                  description="Keep navigation and body text dark and crisp."
                  checked={state.highContrast}
                  onChange={() => flip("highContrast")}
                />
              </>
            )}

            {active === "appearance" && (
              <div className="space-y-4 py-4">
                <ToggleRow
                  title="Compact timeline spacing"
                  description="Fit more posts per screen on desktop."
                  checked={state.compactFeed}
                  onChange={() => flip("compactFeed")}
                />
                <div>
                  <p className="text-sm font-bold text-[#e7e9ea]">Accent highlight</p>
                  <div className="mt-2.5 flex gap-2.5">
                    {(["sky", "zinc", "emerald"] as const).map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => save({ ...state, accentColor: tone }, `Accent: ${tone}`)}
                        className={`rounded-full border px-4 py-1.5 text-xs font-bold capitalize ${
                          state.accentColor === tone
                            ? "border-zinc-950 bg-zinc-950 text-white"
                            : "border-[#2f3336] bg-black text-[#e7e9ea] hover:bg-[#16181c]"
                        }`}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {active === "languages" && (
              <div className="py-4">
                <label className="block text-sm font-bold text-[#e7e9ea]">Display language</label>
                <select
                  value={state.language}
                  onChange={(e) => save({ ...state, language: e.target.value }, "Language updated")}
                  className="mt-2 w-full max-w-xs rounded-xl border border-[#2f3336] bg-black px-3.5 py-2.5 text-sm font-semibold text-[#e7e9ea] outline-none focus:border-zinc-950"
                >
                  <option>English (India)</option>
                  <option>English (US)</option>
                  <option>हिन्दी (Hindi)</option>
                </select>
              </div>
            )}

            {active === "data" && (
              <>
                <ToggleRow
                  title="Autoplay media"
                  description="Automatically play GIFs and videos in feeds."
                  checked={state.autoplayMedia}
                  onChange={() => flip("autoplayMedia")}
                />
                <ToggleRow
                  title="Data saver"
                  description="Reduce image bandwidth on slower connections."
                  checked={state.dataSaver}
                  onChange={() => flip("dataSaver")}
                />
              </>
            )}

            {active === "resources" && (
              <div className="space-y-2.5 py-4">
                <ActionLink href="/home" label="Home timeline" hint="Return to main feed" />
                <ActionLink href="/explore" label="Explore trends" hint="Browse topics and hashtags" />
                <ActionLink href="/bookmarks" label="Bookmarks" hint="View saved posts" />
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
