import { PrismaAdapter } from "@auth/prisma-adapter";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "~/server/db";
import { verifyOTP } from "./otp";
import { type Role, UserStatus } from "@prisma/client";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: Role;
      status: UserStatus;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    status: UserStatus;
  }
}

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 */
export const authConfig = {
  providers: [
    Credentials({
      name: "OTP",
      credentials: {
        email: { label: "Email", type: "email" },
        code: { label: "OTP Code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.code) return null;

        const email = credentials.email as string;
        const code = credentials.code as string;

        const isValid = await verifyOTP(email, code, "SIGNIN");

        if (isValid) {
          const user = await db.user.findUnique({
            where: { email },
          });

          if (user?.status === UserStatus.DEACTIVATED) {
            return null;
          }

          return user;
        }

        return null;
      },
    }),
  ],
  adapter: PrismaAdapter(db),
  events: {
    async signIn({ user }) {
      if (user.id) {
        await db.$transaction([
          db.loginLog.create({
            data: {
              userId: user.id,
              // Note: NextAuth events don't easily provide request objects for IP/UserAgent
              // but we can track the timestamp and userId reliably.
            },
          }),
          db.user.update({
            where: { id: user.id },
            data: { lastActive: new Date() },
          }),
        ]);
      }
    },
  },
  callbacks: {
    session: ({ session, token }) => ({
      ...session,
      user: {
        ...session.user,
        id: token.sub!,
        role: token.role as Role,
        status: token.status as UserStatus,
      },
    }),
    jwt: ({ token, user }) => {
      if (user) {
        token.role = user.role;
        token.status = user.status;
      }
      return token;
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
  },
} satisfies NextAuthConfig;
