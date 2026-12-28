import crypto from "crypto";
import NextAuth, { DefaultSession } from "next-auth";
import authConfig from "./auth.config";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "./lib/prisma";
import {
  getTwoFactorConfirmationByUserId,
  getUserById,
} from "./utils/authUtils";
import { UserRole } from "./app/generated/prisma/enums";

export type ExtendedUser = DefaultSession["user"] & {
  role: UserRole;
};

declare module "next-auth" {
  interface Session {
    user: ExtendedUser;
  }
}

// Changes whenever the password changes, so older sessions stop matching
const getPasswordFingerprint = (passwordHash: string | null) =>
  crypto
    .createHash("sha256")
    .update(passwordHash ?? "")
    .digest("hex");

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: {
    signIn: "/login",
    error: "/error",
  },
  events: {
    async linkAccount({ user }) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: new Date(),
        },
      });
    },
  },
  callbacks: {
    async signIn({ user, account }) {
      // so the question was why we have to write here when we already handled this in loginAction. Because we have to match it that was the code handled by us but when we write here it is handled by the AUTH.js which protects from the login through apis

      if (!user || !user.id) return false;
      //Allow Oauth without email verification
      if (account?.provider !== "credentials") return true;

      const existingUser = await getUserById(user.id);
      // prevent signin without email verification
      if (!existingUser?.emailVerified) return false;
      // add 2fa check
      if (existingUser.isTwoFactorEnabled) {
        const twoFactorConfirmation = await getTwoFactorConfirmationByUserId(
          existingUser.id,
        );
        if (!twoFactorConfirmation) return false;

        //delete two factor confirmation for next sign in
        await prisma.twoFactorConfirmation.delete({
          where: { id: twoFactorConfirmation.id },
        });
      }

      return true;
    },

    async session({ token, session }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      if (token.role && session.user) {
        session.user.role = token.role as UserRole;
      }
      return session;
    },
    // Runs at login and every time a session is read. Returning null ends the session.
    async jwt({ token, user }) {
      if (!token.sub) return null;

      const existingUser = await prisma.user.findUnique({
        where: { id: token.sub },
        select: { role: true, password: true },
      });
      if (!existingUser) return null;

      const passwordFingerprint = getPasswordFingerprint(existingUser.password);
      const isLoggingIn = Boolean(user);
      if (isLoggingIn) {
        token.passwordFingerprint = passwordFingerprint;
      } else if (token.passwordFingerprint !== passwordFingerprint) {
        return null;
      }

      token.role = existingUser.role;
      return token;
    },
  },
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  ...authConfig,
});
