import { prisma } from "@/lib/prisma";

const DEFAULT_INTERVAL_MS = 60_000;

export function startBackgroundWorker(intervalMs = DEFAULT_INTERVAL_MS): () => void {
  let stopped = false;

  const tick = async () => {
    if (stopped) return;
    try {
      const now = new Date();
      // Publish any scheduled posts whose scheduledAt time has arrived.
      // Safe no-op if the schema uses different column names.
      const postDelegate = prisma.post as unknown as {
        updateMany?: (args: unknown) => Promise<{ count?: number }>;
      };
      if (typeof postDelegate.updateMany === "function") {
        await postDelegate
          .updateMany({
            where: {
              scheduledAt: { lte: now },
              publishedAt: null,
            },
            data: {
              publishedAt: now,
            },
          })
          .catch(() => null);
      }
    } catch {
      // Keep worker resilient during local dev or partial schema states.
    }
  };

  const timer = setInterval(tick, intervalMs);
  timer.unref?.();

  return () => {
    stopped = true;
    clearInterval(timer);
  };
}
