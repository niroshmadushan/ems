import { PrismaAdapter } from "@auth/prisma-adapter";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "~/server/db";
import { verifyOTP } from "./otp";
import { type user_role, type user_status } from "@prisma/client";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: user_role;
      status: user_status;
    } & DefaultSession["user"];
  }

  interface User {
    role: user_role;
    status: user_status;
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
        try {
          if (!credentials?.email || !credentials?.code) {
            console.log("Authorize: Missing credentials");
            return null;
          }

          const email = credentials.email as string;
          const code = credentials.code as string;

          console.log("Authorize: Verifying OTP for", email);
          const isValid = await verifyOTP(email, code, "SIGNIN");

          if (isValid) {
            const user = await db.user.findUnique({
              where: { email },
              select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
                // Explicitly NOT selecting the 'image' field to avoid 431 bloat
              }
            });

            if (!user) {
              console.log("Authorize: User not found for email", email);
              return null;
            }

            console.log(`Authorize: User authenticated. Role: ${user.role}, Status: ${user.status}`);

            if (user.status === "DEACTIVATED") {
              console.log("Authorize: User is deactivated");
              return null;
            }

            return user;
          }

          console.log("Authorize: Invalid OTP");
          return null;
        } catch (error) {
          console.error("Authorize: Error during authorization", error);
          return null;
        }
      },
    }),
  ],
  adapter: PrismaAdapter(db),
  events: {
    async signIn({ user }) {
      if (user.id) {
        try {
          await db.$transaction([
            db.loginlog.create({
              data: {
                userId: user.id,
              },
            }),
            db.user.update({
              where: { id: user.id },
              data: { lastActive: new Date() },
            }),
          ]);
        } catch (e) {
          console.error("SignIn Event: Error logging login", e);
        }
      }
    },
  },
  callbacks: {
    session: ({ session, token }) => {
      // console.log("Session Callback:", { userId: token.sub, role: token.role });
      return {
        ...session,
        user: {
          id: token.sub!,
          name: token.name,
          email: token.email,
          image: token.picture,
          role: token.role as user_role,
          status: token.status as user_status,
        },
      };
    },
    jwt: ({ token, user }) => {
      if (user) {
        console.log(`JWT Callback: Setting token for user ${user.id} with role ${user.role}`);
        token.role = user.role;
        token.status = user.status;
        // Explicitly remove picture if it's too large or just always to be safe
        // If it's a base64 string, it will definitely cause 431
        token.picture = undefined;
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
