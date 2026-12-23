import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const demoUsers = [
    { username: "alex_dev", name: "Alex Rivera", bio: "Full-stack builder" },
    { username: "maya_ui", name: "Maya Patel", bio: "Design systems & motion" },
    { username: "dev_ops", name: "Devon Brooks", bio: "Infra & Postgres" },
  ];

  const users = [];
  for (const u of demoUsers) {
    const user = await prisma.user.upsert({
      where: { username: u.username },
      update: { name: u.name, bio: u.bio },
      create: {
        username: u.username,
        email: `${u.username}@example.com`,
        name: u.name,
        bio: u.bio,
      },
    });
    users.push(user);
  }

  for (let i = 0; i < users.length; i++) {
    for (let j = 0; j < users.length; j++) {
      if (i === j) continue;
      await prisma.follow.upsert({
        where: {
          followerId_followingId: {
            followerId: users[i].id,
            followingId: users[j].id,
          },
        },
        update: {},
        create: {
          followerId: users[i].id,
          followingId: users[j].id,
        },
      });
    }
  }

  const seedPosts = [
    { userId: users[0].id, text: "Shipped Phase 2 & 3 on #nextjs with #postgres." },
    { userId: users[1].id, text: "Testing 360px layouts and contrast tokens #design." },
    { userId: users[2].id, text: "Cursor pagination + composite unique indexes keep timelines fast." },
  ];

  for (const item of seedPosts) {
    const existing = await prisma.post.findFirst({
      where: { userId: item.userId, text: item.text },
      select: { id: true },
    });
    const post =
      existing ??
      (await prisma.post.create({
        data: { userId: item.userId, text: item.text },
      }));

    await prisma.like.upsert({
      where: { userId_postId: { userId: users[1].id, postId: post.id } },
      update: {},
      create: { userId: users[1].id, postId: post.id },
    });
  }

  console.log("Seed completed idempotently.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
