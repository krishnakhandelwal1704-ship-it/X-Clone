import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const CREATORS = [
  {
    email: "alice@xclone.local",
    username: "alice_dev",
    name: "Alice Verma",
    bio: "Full-stack engineer building with Next.js, TypeScript, and PostgreSQL.",
    location: "Bengaluru, India",
    posts: [
      {
        text: "Shipping cursor-based pagination in #NextJS with #PostgreSQL makes infinite feeds super fast. Clean #Tech architecture matters!",
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
      },
      {
        text: "Exploring #AI developer workflows and live code previews inside VS Code today.",
        image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80",
      },
    ],
  },
  {
    email: "rohan@xclone.local",
    username: "rohan_sys",
    name: "Rohan Mehta",
    bio: "Distributed systems & backend architect. Writing about #SystemDesign, #Stocks & #Redis.",
    location: "Delhi NCR",
    posts: [
      {
        text: "Watching how fintech #Stocks & #Economy dashboards scale with #Redis counters and Postgres read replicas.",
        image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
      },
      {
        text: "Morning #Health & #Fitness run before diving into distributed systems architecture logs.",
        image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80",
      },
    ],
  },
  {
    email: "priya@xclone.local",
    username: "priya_ui",
    name: "Priya Nair",
    bio: "Product designer & frontend dev. Obsessed with #Fashion, typography & clean UI/UX.",
    location: "Mumbai, India",
    posts: [
      {
        text: "Minimalist street #Fashion meets crisp light-mode design palettes this season.",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=80",
      },
      {
        text: "Weekend #Travel inspiration from Jaipur—the architecture and colour harmony are unreal.",
        image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80",
      },
    ],
  },
  {
    email: "kabir@xclone.local",
    username: "kabir_ai",
    name: "Kabir Sharma",
    bio: "Building AI tools & covering #Sports analytics and #Tech.",
    location: "Jaipur, India",
    posts: [
      {
        text: "What a thrilling #Sports weekend! Built a quick live match tracker using Socket.io.",
        image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80",
      },
    ],
  },
];

async function main() {
  const passwordHash = await bcrypt.hash("DemoPass123!", 10);

  for (const c of CREATORS) {
    const user = await prisma.user.upsert({
      where: { username: c.username },
      update: { name: c.name, bio: c.bio, location: c.location },
      create: {
        email: c.email,
        username: c.username,
        name: c.name,
        bio: c.bio,
        location: c.location,
        passwordHash,
      },
    });

    for (const p of c.posts) {
      const exists = await prisma.post.findFirst({
        where: { userId: user.id, text: p.text },
        select: { id: true },
      });
      if (!exists) {
        await prisma.post.create({
          data: {
            userId: user.id,
            text: p.text,
            media: {
              create: {
                url: p.image,
                width: 1000,
                height: 667,
                alt: c.name,
              },
            },
          },
        });
      }
    }
  }

  console.log("✅ Seeded rich creators + photo posts.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
