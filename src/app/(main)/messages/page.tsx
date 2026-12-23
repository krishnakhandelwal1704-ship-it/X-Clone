"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";

interface Peer {
  id: string;
  name: string;
  username: string;
}

interface Msg {
  id: string;
  senderId: string;
  receiverId: string;
  body: string;
  createdAt: string;
}

export default function MessagesPage() {
  const [peers, setPeers] = useState<Peer[]>([]);
  const [activePeerId, setActivePeerId] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [body, setBody] = useState("");

  useEffect(() => {
    fetch("/api/users/suggestions")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list: Peer[] = d?.users ?? [];
        setPeers(list);
        if (list[0]) setActivePeerId(list[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activePeerId) return;
    fetch(`/api/messages?peerId=${encodeURIComponent(activePeerId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMessages(d?.messages ?? []))
      .catch(() => {});
  }, [activePeerId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!activePeerId || !body.trim()) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: activePeerId, body: body.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => [...prev, data.message]);
      setBody("");
    }
  }

  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur">
        <h1 className="text-lg font-extrabold text-zinc-950">Direct Messages</h1>
      </header>

      <div className="grid min-h-[calc(100vh-53px)] grid-cols-1 divide-y divide-[#2f3336] sm:grid-cols-[240px_minmax(0,1fr)] sm:divide-x sm:divide-y-0">
        {/* Left: Conversations list */}
        <aside className="flex max-h-[calc(100vh-53px)] flex-col overflow-y-auto bg-black">
          <div className="sticky top-0 z-10 border-b border-[#2f3336] bg-black/85 px-4 py-3 backdrop-blur-md">
            <h2 className="text-sm font-semibold tracking-wide text-[#e7e9ea]">Direct Messages</h2>
          </div>

          <div className="divide-y divide-[#2f3336]/60">
            {peers.map((peer) => {
              const active = activePeerId === peer.id;
              return (
                <button
                  key={peer.id}
                  type="button"
                  data-active={active ? "true" : "false"}
                  onClick={() => setActivePeerId(peer.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                    active
                      ? "bg-[#16181c] border-r-2 border-r-[#1d9bf0]"
                      : "bg-black hover:bg-[#0d0f12]"
                  }`}
                >
                  <img src="/images/default-avatar.svg" alt={peer.name || peer.username || "User"} className="h-10 w-10 shrink-0 rounded-full border border-[#2f3336] object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#f4f4f5]">
                      {peer.name}
                    </p>
                    <p className="truncate text-xs text-[#8b98a5]">@{peer.username}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Full-height active chat thread */}
        <section className="flex h-[calc(100vh-56px)] min-h-0 min-w-0 flex-1 flex-col bg-black">
          {/* Thread header */}
          {(() => {
            const activePeer = peers.find((peer) => peer.id === activePeerId);
            return (
              <div className="flex items-center gap-3 border-b border-[#2f3336] bg-black/85 px-5 py-3 backdrop-blur-md">
                <img src="/images/default-avatar.svg" alt={activePeer?.name || activePeer?.username || "User"} className="h-9 w-9 shrink-0 rounded-full border border-[#2f3336] object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#e7e9ea]">
                    {activePeer?.name || "Select a conversation"}
                  </p>
                  {activePeer?.username && (
                    <p className="truncate text-xs text-[#8b98a5]">@{activePeer.username}</p>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Messages scroll area */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="text-base font-semibold text-[#e7e9ea]">No messages yet</p>
                <p className="mt-1 text-sm text-[#71767b]">Send a direct message to start the conversation.</p>
              </div>
            ) : (
              messages.map((m) => {
                const mine = m.receiverId === activePeerId;
                return (
                  <div
                    key={m.id}
                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        mine
                          ? "rounded-br-sm bg-[#1d9bf0] text-white"
                          : "rounded-bl-sm border border-[#2f3336] bg-[#16181c] text-[#e7e9ea]"
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Docked composer */}
          <form
            data-dm-composer="true"
            onSubmit={send}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) auto",
              alignItems: "center",
              gap: 12,
              width: "100%",
            }}
          >
            <input
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Start a new message"
              style={{ width: "100%", minWidth: 0 }}
              className="rounded-full border border-[#2f3336] bg-[#16181c] px-4 py-2.5 text-sm text-[#e7e9ea] placeholder-[#71767b] outline-none focus:border-[#1d9bf0]"
            />
            <button
              type="submit"
              className="shrink-0 whitespace-nowrap rounded-full bg-[#1d9bf0] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1a8cd8] disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
