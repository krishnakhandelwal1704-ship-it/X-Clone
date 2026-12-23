import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const urlOrPathSchema = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) => v === "" || v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://"),
    "Invalid image URL"
  );

const profileSchema = z.object({
  name: z.string().trim().min(1).max(60),
  bio: z.string().trim().max(160).optional().default(""),
  location: z.string().trim().max(60).optional().default(""),
  website: z.string().trim().max(120).optional().default(""),
  avatarUrl: urlOrPathSchema.optional().default(""),
  bannerUrl: urlOrPathSchema.optional().default(""),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();
    const parsed = profileSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile fields" }, { status: 400 });
    }

    const data = {
      name: parsed.data.name,
      bio: parsed.data.bio || null,
      location: parsed.data.location || null,
      website: parsed.data.website || null,
      avatarUrl: parsed.data.avatarUrl || null,
      bannerUrl: parsed.data.bannerUrl || null,
    };

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data,
      select: {
        id: true,
        name: true,
        username: true,
        bio: true,
        location: true,
        website: true,
        avatarUrl: true,
        bannerUrl: true,
      },
    });

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
