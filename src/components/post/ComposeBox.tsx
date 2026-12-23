"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";

export interface ComposeBoxHandle {
  focusComposer: () => void;
}

const EMOJIS = ["🚀", "🔥", "💡", "👏", "🎯", "✨", "💻", "📈"];
const GIF_PRESETS = [
  {
    label: "Launch",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
  },
  {
    label: "Design",
    url: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1000&q=80",
  },
];

export const ComposeBox = forwardRef<
  ComposeBoxHandle,
  { onCreated?: () => void; userName?: string }
>(function ComposeBox({ onCreated, userName = "Demo Recruiter" }, ref) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [text, setText] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [showGifBar, setShowGifBar] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const [pollOptionA, setPollOptionA] = useState("");
  const [pollOptionB, setPollOptionB] = useState("");
  const [locationTag, setLocationTag] = useState("");
  const [scheduleNote, setScheduleNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    focusComposer: () => {
      textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      textareaRef.current?.focus();
    },
  }));

  const remaining = 280 - text.length;
  const tooLong = remaining < 0;

  function insertText(snippet: string) {
    setText((prev) => (prev ? `${prev} ${snippet}` : snippet).slice(0, 280));
    textareaRef.current?.focus();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || tooLong) return;

    const pollSuffix =
      pollOpen && (pollOptionA.trim() || pollOptionB.trim())
        ? `\n[Poll: ${pollOptionA.trim() || "Option 1"} vs ${pollOptionB.trim() || "Option 2"}]`
        : "";
    const locSuffix = locationTag.trim() ? ` · 📍 ${locationTag.trim()}` : "";
    const finalText = `${trimmed}${locSuffix}${pollSuffix}`.slice(0, 280);

    setLoading(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = { text: finalText };
      if (mediaUrl.trim()) {
        payload.mediaUrls = [mediaUrl.trim()];
      }
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Post failed");
        return;
      }
      setText("");
      setMediaUrl("");
      setShowMediaInput(false);
      setShowEmojiBar(false);
      setShowGifBar(false);
      setPollOpen(false);
      setPollOptionA("");
      setPollOptionB("");
      setLocationTag("");
      setScheduleNote("");
      onCreated?.();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 border-b border-zinc-200/80 px-4 py-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-sm font-bold text-zinc-800">
        {userName.slice(0, 1).toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's happening?"
          rows={2}
          className="w-full resize-none bg-transparent pt-1.5 text-[17px] text-zinc-900 placeholder:text-zinc-500 outline-none"
        />

        {showMediaInput && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
            <input
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="Paste image URL (https://...)"
              className="w-full bg-transparent text-xs text-zinc-800 outline-none"
            />
            {mediaUrl && (
              <button
                type="button"
                onClick={() => setMediaUrl("")}
                className="text-xs font-semibold text-rose-600"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {mediaUrl.trim() && (
          <div className="mt-2 overflow-hidden rounded-2xl border border-zinc-200">
            <img
              src={mediaUrl.trim()}
              alt="Composer preview"
              className="max-h-60 w-full object-cover"
            />
          </div>
        )}

        {showGifBar && (
          <div className="mt-2 flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5">
            {GIF_PRESETS.map((g) => (
              <button
                key={g.label}
                type="button"
                onClick={() => {
                  setMediaUrl(g.url);
                  setShowMediaInput(true);
                  setShowGifBar(false);
                }}
                className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-zinc-800 shadow-sm ring-1 ring-zinc-200 hover:bg-sky-50"
              >
                + {g.label} visual
              </button>
            ))}
          </div>
        )}

        {showEmojiBar && (
          <div className="mt-2 flex flex-wrap gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
            {EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => insertText(em)}
                className="rounded-lg px-2 py-1 text-sm hover:bg-[#16181c]"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {pollOpen && (
          <div className="mt-2 space-y-2 rounded-2xl border border-zinc-200/90 bg-zinc-50/80 p-3.5">
            <input
              value={pollOptionA}
              onChange={(e) => setPollOptionA(e.target.value)}
              placeholder="Choice 1"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-sky-500"
            />
            <input
              value={pollOptionB}
              onChange={(e) => setPollOptionB(e.target.value)}
              placeholder="Choice 2"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-sky-500"
            />
          </div>
        )}

        {scheduleNote && (
          <p className="mt-2 text-xs font-medium text-sky-600">
            Scheduled draft note: {scheduleNote}
          </p>
        )}

        {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
          <div className="flex flex-wrap items-center gap-0.5 text-sky-500">
            <button
              type="button"
              onClick={() => {
                setShowMediaInput((v) => !v);
                setShowGifBar(false);
              }}
              className="rounded-full px-2.5 py-1 text-sm hover:bg-sky-50"
              title="Attach media URL"
              aria-label="Media"
            >
              🖼️
            </button>
            <button
              type="button"
              onClick={() => {
                setShowGifBar((v) => !v);
                setShowEmojiBar(false);
              }}
              className="rounded-full px-2.5 py-1 text-[11px] font-extrabold hover:bg-sky-50"
              title="GIF presets"
            >
              GIF
            </button>
            <button
              type="button"
              onClick={() => {
                setShowEmojiBar((v) => !v);
                setShowGifBar(false);
              }}
              className="rounded-full px-2.5 py-1 text-sm hover:bg-sky-50"
              title="Insert emoji"
              aria-label="Emoji"
            >
              ☺
            </button>
            <button
              type="button"
              onClick={() => setPollOpen((v) => !v)}
              className={`rounded-full px-2.5 py-1 text-xs font-bold hover:bg-sky-50 ${
                pollOpen ? "bg-sky-50 text-sky-700" : ""
              }`}
              title="Create poll"
            >
              ☰
            </button>
            <button
              type="button"
              onClick={() =>
                setScheduleNote((prev) =>
                  prev ? "" : "Queued for next recruiter review slot"
                )
              }
              className="rounded-full px-2.5 py-1 text-sm hover:bg-sky-50"
              title="Schedule note"
            >
              🗓️
            </button>
            <button
              type="button"
              onClick={() =>
                setLocationTag((prev) => (prev ? "" : "Jodhpur, India"))
              }
              className={`rounded-full px-2.5 py-1 text-sm hover:bg-sky-50 ${
                locationTag ? "bg-sky-50 text-sky-700" : ""
              }`}
              title="Toggle location"
            >
              📍
            </button>
            <button
              type="button"
              onClick={() => insertText("#Tech")}
              className="rounded-full px-2 py-1 text-xs font-semibold hover:bg-sky-50"
            >
              #Tech
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-medium ${
                tooLong ? "text-rose-600" : remaining <= 20 ? "text-amber-600" : "text-zinc-400"
              }`}
            >
              {remaining}
            </span>
            <button
              type="submit"
              disabled={loading || !text.trim() || tooLong}
              className="rounded-full bg-zinc-950 px-5 py-1.5 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Posting..." : "Post"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
});
