import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { queryOne, table } from "./db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      id: "credentials",
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;
        const auditorResult = await queryOne<{ id: string; email: string; password_hash: string; name: string; is_active: boolean }>(
          `SELECT id, email, password_hash, name, is_active FROM ${table("auditor_credentials")} WHERE email = $1 AND is_active = true`,
          [email]
        );
        if (auditorResult) {
          const isValid = await compare(password, auditorResult.password_hash);
          if (isValid) {
            return {
              id: auditorResult.id,
              email: auditorResult.email,
              name: auditorResult.name,
              role: "AUDITOR",
            };
          }
          return null;
        }
        const usersQuery = await queryOne<{ id: string; email: string; name: string; password: string; role: string }>(
          `SELECT id, email, name, password, role FROM ${table("users")} WHERE email = $1`,
          [email]
        );
        if (!usersQuery || !usersQuery.password) {
          return null;
        }

        const isPasswordValid = await compare(password, usersQuery.password);

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: usersQuery.id,
          email: usersQuery.email,
          name: usersQuery.name,
          role: usersQuery.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      const { headers } = await import("next/headers");
      const headerList = await headers();
      const ip = headerList.get("x-forwarded-for")?.split(",")[0] || headerList.get("x-real-ip") || "unknown";
      const ua = headerList.get("user-agent") || "unknown";
      
      const { logLoginHistory } = await import("./audit");
      await logLoginHistory({
        userId: user.id || undefined,
        email: user.email || "unknown",
        eventType: "LOGIN",
        ipAddress: ip,
        userAgent: ua,
        success: true
      });
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});