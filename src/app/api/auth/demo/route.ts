import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const email = "demo@xclone.local";
  const passwordHash = await bcrypt.hash("DemoPass123!", 10);

  const demoUser = await prisma.user.upsert({
    where: { email },
    update: { isSuspended: false, passwordHash },
    create: {
      email,
      username: "demo_user",
      name: "Demo Recruiter",
      bio: "Seeded account for instant 10-second review.",
      passwordHash,
    },
    select: { id: true, email: true, username: true },
  });

  return NextResponse.json({ demoUser });
}
