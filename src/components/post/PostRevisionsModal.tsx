"use client";

import { useEffect, useState } from "react";

interface Revision {
  id: string;
  text: string;
  createdAt: string;
}

export function PostRevisionsModal({
  postId,
  onClose,
}: {
  postId: string;
  onClose: () => void;
}) {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [currentText, setCurrentText] = useState("");

  useEffect(() => {
    fetch(`/api/posts/${postId}/revisions`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.post) return;
        setCurrentText(d.post.text ?? "");
        setRevisions(d.post.revisions ?? []);
      })
      .catch(() => {});
  }, [postId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
          <h2 className="text-base font-extrabold text-zinc-950">Edit history</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2.5 py-1 text-xs font-bold text-zinc-600 hover:bg-[#16181c]"
          >
            Close
          </button>
        </div>

        <div className="mt-3 max-h-80 space-y-3 overflow-y-auto text-sm">
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3">
            <p className="text-[11px] font-bold uppercase text-sky-700">Current version</p>
            <p className="mt-1 text-zinc-900">{currentText}</p>
          </div>

          {revisions.length === 0 ? (
            <p className="text-xs text-zinc-500">No earlier versions recorded.</p>
          ) : (
            revisions.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-zinc-200 p-3">
                <p className="text-[11px] text-zinc-400">
                  {new Date(rev.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 text-zinc-800">{rev.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
