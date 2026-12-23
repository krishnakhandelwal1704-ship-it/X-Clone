"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";

interface ReportItem {
  id: string;
  reason: string;
  status: string;
  createdAt: string;
  reporter?: { username: string; name: string };
  post?: { id: string; text: string } | null;
}

export default function AdminPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);

  async function load() {
    const res = await fetch("/api/reports");
    if (res.ok) {
      const data = await res.json();
      setReports(data.reports ?? []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(id: string, status: "RESOLVED" | "DISMISSED") {
    const res = await fetch("/api/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) void load();
  }

  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur">
        <h1 className="text-lg font-extrabold text-zinc-950">Reports &amp; Admin Queue</h1>
        <p className="text-xs text-zinc-500">Moderation workflow for recruiter demo</p>
      </header>

      <div className="divide-y divide-zinc-100 p-4">
        {reports.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500">No open reports right now.</p>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="space-y-2 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-bold text-zinc-800">
                  {r.status}
                </span>
                <span className="text-xs text-zinc-400">by @{r.reporter?.username ?? "user"}</span>
              </div>
              <p className="text-sm font-semibold text-zinc-900">{r.reason}</p>
              {r.post && (
                <p className="rounded-xl bg-zinc-50 p-2.5 text-xs text-zinc-600">
                  Post: {r.post.text}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, "RESOLVED")}
                  className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                >
                  Resolve
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, "DISMISSED")}
                  className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-semibold text-zinc-700"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
