import { checkCredentials } from "@/lib/auth/checkCredentials";
import { loginSchema } from "@/types/authTypes";
import Credentials from "next-auth/providers/credentials";
import { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
export default {
  // Configure one or more authentication providers
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { prompt: "select_account" } },
    }),
    Credentials({
      async authorize(credentials, request) {
        const validatedField = loginSchema.safeParse(credentials);
        if (validatedField.success) {
          const { email, password } = validatedField.data;
          const result = await checkCredentials(
            email,
            password,
            request.headers,
          );
          if (result.status === "valid") return result.user;
        }
        return null;
      },
    }),
  ],
} satisfies NextAuthConfig;
