import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const providers: NextAuthConfig["providers"] = [
  Credentials({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(raw) {
      const parsed = loginSchema.safeParse(raw);
      if (!parsed.success) return null;

      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email.toLowerCase() },
      });
      if (!user || !user.passwordHash || user.isSuspended) return null;

      const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
      if (!ok) return null;

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.avatarUrl,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.unshift(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  adapter: (() => {
    const baseAdapter = PrismaAdapter(prisma);
    return {
      ...baseAdapter,
      async createUser(user) {
        const base = (user.email?.split("@")[0] || user.name || "user")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "_")
          .slice(0, 14) || "user";
        const suffix = Math.random().toString(36).slice(2, 6);
        const createUserFn = baseAdapter.createUser as unknown as (
          data: Record<string, unknown>
        ) => ReturnType<NonNullable<typeof baseAdapter.createUser>>;
        return createUserFn({
          ...(user as unknown as Record<string, unknown>),
          username: `${base}_${suffix}`,
        });
      },
    };
  })(),
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      if (token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { username: true, isSuspended: true },
        });
        token.username = dbUser?.username;
        token.isSuspended = dbUser?.isSuspended ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.username = token.username as string | undefined;
        session.user.isSuspended = Boolean(token.isSuspended);
      }
      return session;
    },
  },
});
