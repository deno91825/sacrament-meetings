import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { timingSafeEqual } from "node:crypto";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Bishopric Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (
          !adminEmail ||
          !adminPassword ||
          typeof credentials?.email !== "string" ||
          typeof credentials?.password !== "string"
        ) {
          return null;
        }

        const email = credentials.email.trim().toLowerCase();
        const password = credentials.password;

        const expected = Buffer.from(adminPassword);
        const supplied = Buffer.from(password);

        const passwordMatches =
          expected.length === supplied.length &&
          timingSafeEqual(expected, supplied);

        if (
          email !== adminEmail.trim().toLowerCase() ||
          !passwordMatches
        ) {
          return null;
        }

        return {
          id: "bishopric-admin",
          name: "Bishopric Administrator",
          email: adminEmail,
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});
