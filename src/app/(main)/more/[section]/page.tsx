import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";

const SECTIONS: Record<
  string,
  {
    title: string;
    subtitle: string;
    badge: string;
    cards: Array<{ title: string; desc: string; meta: string; cta?: string; href?: string }>;
  }
> = {
  lists: {
    title: "Lists",
    subtitle: "Curate focused timelines without cluttering your main feed.",
    badge: "Custom Feeds",
    cards: [
      {
        title: "Full-Stack Builders",
        desc: "Next.js, TypeScript, Prisma 7, and PostgreSQL engineers.",
        meta: "5 members · Public",
        cta: "Open Explore",
        href: "/search?q=%23NextJS",
      },
      {
        title: "System Design & Scale",
        desc: "Caching, Redis counters, queues, and database indexing.",
        meta: "3 members · Public",
        cta: "Discover Creators",
        href: "/follow",
      },
    ],
  },
  communities: {
    title: "Communities",
    subtitle: "Join topic-based spaces for engineering, design, and startups.",
    badge: "Groups",
    cards: [
      {
        title: "Next.js India",
        desc: "App Router patterns, Suspense streaming, and deployment tips.",
        meta: "1.2K members",
        cta: "View Posts",
        href: "/search?q=%23NextJS",
      },
      {
        title: "UI/UX & Product Design",
        desc: "Light-mode layouts, micro-interactions, and responsive grids.",
        meta: "840 members",
        cta: "View Posts",
        href: "/search?q=%23Fashion",
      },
    ],
  },
  "creator-studio": {
    title: "Creator Studio",
    subtitle: "Track engagement, reach, and post performance across your account.",
    badge: "Analytics",
    cards: [
      {
        title: "Timeline Impressions",
        desc: "Real-time reads backed by PostgreSQL & Redis caching.",
        meta: "12.4K impressions (demo snapshot)",
      },
      {
        title: "Engagement Rate",
        desc: "Likes, reposts, replies, and bookmarks across your posts.",
        meta: "4.8% avg engagement (demo snapshot)",
      },
    ],
  },
  articles: {
    title: "Articles",
    subtitle: "Long-form engineering notes and product updates.",
    badge: "Publishing",
    cards: [
      {
        title: "Building a Production-Grade X Clone",
        desc: "Architecture overview: App Router, Prisma 7, Redis, Socket.io.",
        meta: "6 min read",
        cta: "Go to Home",
        href: "/home",
      },
    ],
  },
  premium: {
    title: "Premium",
    subtitle: "Unlock verified badge, longer posts, analytics, and priority replies.",
    badge: "Plans",
    cards: [
      {
        title: "Basic",
        desc: "Edit posts, bookmark folders, and custom timeline tabs.",
        meta: "₹215/month (demo UI)",
        cta: "Back to Home",
        href: "/home",
      },
      {
        title: "Premium+",
        desc: "Full creator analytics, verified checkmark, and ad-free feeds.",
        meta: "₹1,090/month (demo UI)",
        cta: "Manage Profile",
        href: "/demo_user",
      },
    ],
  },
  business: {
    title: "Business",
    subtitle: "Showcase your brand, verified affiliates, and recruiter-ready links.",
    badge: "Organizations",
    cards: [
      {
        title: "Verified Organization Badge",
        desc: "Highlight official accounts and team handles across timelines.",
        meta: "Demo ready",
      },
    ],
  },
  ads: {
    title: "Ads Manager",
    subtitle: "Launch promoted posts and measure click-through conversions.",
    badge: "Campaigns",
    cards: [
      {
        title: "Demo Campaign",
        desc: "Promote your flagship portfolio project or hiring post.",
        meta: "Draft · 0 spend",
      },
    ],
  },
  spaces: {
    title: "Create your Space",
    subtitle: "Host live audio rooms with your followers and creators.",
    badge: "Live Audio",
    cards: [
      {
        title: "Start a Live Room",
        desc: "Schedule tech talks, mock interviews, or founder AMAs.",
        meta: "Audio room setup ready",
        cta: "Invite Followers",
        href: "/follow",
      },
    ],
  },
  settings: {
    title: "Settings and privacy",
    subtitle: "Manage your account profile, sessions, and feed preferences.",
    badge: "Account",
    cards: [
      {
        title: "Profile & Bio",
        desc: "Update display name, bio, location, and website.",
        meta: "DB-backed PATCH /api/profile",
        cta: "Open Profile",
        href: "/demo_user",
      },
      {
        title: "Authentication & Switch Account",
        desc: "Sign out or switch between demo and Google/credentials accounts.",
        meta: "NextAuth Session",
        cta: "Account Login",
        href: "/login",
      },
    ],
  },
};

async function MoreContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const data = SECTIONS[section];
  if (!data) notFound();

  return (
    <AppShell>
      <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-zinc-200/80 bg-white/90 px-4 py-3 backdrop-blur">
        <Link
          href="/home"
          className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-zinc-800 hover:bg-[#16181c]"
        >
          ←
        </Link>
        <div>
          <h1 className="text-lg font-extrabold text-zinc-950">{data.title}</h1>
          <p className="text-xs text-zinc-500">{data.badge}</p>
        </div>
      </header>

      <div className="p-5">
        <p className="text-sm text-zinc-600">{data.subtitle}</p>

        <div className="mt-5 space-y-3">
          {data.cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-sky-200 hover:bg-[#16181c]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-bold text-zinc-950">{card.title}</h2>
                  <p className="mt-1 text-sm text-zinc-600">{card.desc}</p>
                  <p className="mt-2 text-xs font-medium text-zinc-400">{card.meta}</p>
                </div>
                {card.href && card.cta && (
                  <Link
                    href={card.href}
                    className="shrink-0 rounded-full bg-zinc-950 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-zinc-800"
                  >
                    {card.cta}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export default function MoreSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-sm text-zinc-400">Loading...</p>}>
      <MoreContent params={params} />
    </Suspense>
  );
}
