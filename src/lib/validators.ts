import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(8).max(128),
  name: z.string().trim().min(1).max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "3-20 lowercase letters, numbers, or underscores"),
});

export const postBodySchema = z.object({
  text: z.string().trim().min(1).max(280),
  parentId: z.string().cuid().optional().nullable(),
  quotedPostId: z.string().cuid().optional().nullable(),
});
