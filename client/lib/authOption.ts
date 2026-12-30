import { NextAuthOptions, SessionStrategy } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@db/src/prisma/db.ts";
import bcrypt from "bcryptjs";

interface User {
  user_id: string;
  name: string | null;
  email: string;
  password: string | null;
  image: string | null;
  googleId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials: any, req): Promise<any> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Fill required fields properly");
        }
        const user = await db.orm.public.User
          .where({ email: credentials.email })
          .select('user_id', 'password', 'name')
          .first();
        if (!user || !user.password) {
          throw new Error("User not found");
        }

        const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordCorrect) {
          throw new Error("Invalid credentials");
        }
        return user;
      }
    }),
  ],

  callbacks: {
    async signIn({ account, profile, user}) {
      if (account?.provider === "google") {
        const email = profile?.email;
        if (!email) return false;

        const users = db.orm.public.User.select('user_id');
        const existingUser = await users.where({ email }).first();
        if (!existingUser) {
          const dbuser = await users.create({
            email,
            name: profile?.name ?? null,
            image: profile?.image ?? null,
            googleId: profile?.sub ?? null,
          });
          user.user_id = dbuser.user_id;
        } else {
          user.user_id = existingUser.user_id;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.user_id = user.user_id;
        token.name = user.name;
        token.email = user.email;
        token.image = user.image;
      }
      return token;
    }, 

    async session({ session, token}) { 
      if (token) {
        session.user = {
          ...session.user,
          user_id: token.user_id as string,
          name: token.name,
          email: token.email,
          image: token.image as string,
        };
      }
      return session;
    },
    
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt" as SessionStrategy,
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // Update session every 24 hours
  },
  secret: process.env.JWT_SECRET,
} satisfies NextAuthOptions;