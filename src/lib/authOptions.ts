// lib/authOptions.ts

import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { prisma } from "@/lib/prismadb";
import bcrypt from "bcrypt";

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile"
        }
      },
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
          // Champs supplémentaires avec valeurs par défaut
          age: undefined,
          gender: undefined,
          orientation: undefined,
          bio: undefined,
          country: undefined,
          city: undefined,
        };
      }
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email et mot de passe requis");
        }

        // Rechercher l'utilisateur
        const user = await prisma.user.findUnique({
          where: { 
            email: credentials.email.toLowerCase().trim() 
          },
        });

        if (!user) {
          throw new Error("Aucun compte trouvé avec cet email");
        }

        if (!user.hashedPassword) {
          throw new Error("Ce compte utilise une connexion Google. Veuillez vous connecter avec Google.");
        }

        // Vérifier le mot de passe
        const isValid = await bcrypt.compare(
          credentials.password,
          user.hashedPassword
        );

        if (!isValid) {
          throw new Error("Mot de passe incorrect");
        }

        // Retourner les informations utilisateur (format compatible avec User type)
        return {
          id: user.id,
          email: user.email,
          name: user.name || null,
          image: user.image || null,
          age: user.age || undefined,
          gender: user.gender || undefined,
          orientation: user.orientation || undefined,
          bio: user.bio || undefined,
          country: user.country || undefined,
          city: user.city || undefined,
        };
      },
    }),
  ],
  
  // Pages personnalisées - CORRIGÉ : pas de signUp
  pages: {
    signIn: "/auth",
    error: "/auth/error",
  },
  
  // Configuration de la session
  session: { 
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 jours
  },
  
  // Secrets
  secret: process.env.NEXTAUTH_SECRET,
  
  // Debug en développement
  debug: process.env.NODE_ENV === "development",
  
  // Callbacks
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        // Autoriser toutes les connexions OAuth
        if (account?.provider !== "credentials") {
          return true;
        }
        
        // Pour les credentials, vérifier que l'utilisateur existe
        if (user.email) {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
          });
          return !!existingUser;
        }
        
        return false;
      } catch (error) {
        console.error("SignIn callback error:", error);
        return false;
      }
    },
    
    async redirect({ url, baseUrl }) {
      // Rediriger vers la page d'onboarding après connexion
      if (url.startsWith(baseUrl)) {
        return `${baseUrl}/onboarding-completing`;
      }
      // Autoriser les URLs relatives
      else if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }
      return baseUrl;
    },

    async jwt({ token, user, account, trigger, session }) {
      try {
        // Premier signin - ajouter les données utilisateur et account
        if (account && user) {
          token.id = user.id;
          token.accessToken = account.access_token;
          token.provider = account.provider;
          
          // Ajouter les champs personnalisés de l'utilisateur
          if (user.age) token.age = user.age;
          if (user.gender) token.gender = user.gender;
          if (user.orientation) token.orientation = user.orientation;
          if (user.bio) token.bio = user.bio;
          if (user.country) token.country = user.country;
          if (user.city) token.city = user.city;
        }

        // Mise à jour de la session côté client
        if (trigger === "update" && session) {
          // Mettre à jour les champs de base
          if (session.user?.name) token.name = session.user.name;
          if (session.user?.email) token.email = session.user.email;
          if (session.user?.image) token.image = session.user.image;
          
          // Mettre à jour les champs personnalisés
          if (session.user?.age !== undefined) token.age = session.user.age;
          if (session.user?.gender) token.gender = session.user.gender;
          if (session.user?.orientation) token.orientation = session.user.orientation;
          if (session.user?.bio) token.bio = session.user.bio;
          if (session.user?.country) token.country = session.user.country;
          if (session.user?.city) token.city = session.user.city;
        }

        // Récupérer les données fraîches de la base de données périodiquement
        const lastRefreshed = token.lastRefreshed as number | undefined;
        const shouldRefreshUserData = 
          !lastRefreshed || 
          Date.now() - lastRefreshed > 5 * 60 * 1000; // 5 minutes

        if (shouldRefreshUserData && token.id) {
          try {
            const dbUser = await prisma.user.findUnique({
              where: { id: token.id as string },
              select: {
                name: true,
                email: true,
                image: true,
                age: true,
                gender: true,
                orientation: true,
                bio: true,
                country: true,
                city: true,
                hasCompletedOnboarding: true,
              },
            });

            if (dbUser) {
              token.name = dbUser.name;
              token.email = dbUser.email;
              token.image = dbUser.image;
              token.age = dbUser.age || undefined;
              token.gender = dbUser.gender || undefined;
              token.orientation = dbUser.orientation || undefined;
              token.bio = dbUser.bio || undefined;
              token.country = dbUser.country || undefined;
              token.city = dbUser.city || undefined;
              token.hasCompletedOnboarding = dbUser.hasCompletedOnboarding;
              token.lastRefreshed = Date.now();
            }
          } catch (error) {
            console.error("Error refreshing user data:", error);
          }
        }

        return token;
      } catch (error) {
        console.error("JWT callback error:", error);
        return token;
      }
    },
    
    async session({ session, token }) {
      try {
        // Envoyer les propriétés au client
        if (session.user) {
          session.user.id = token.id as string;
          session.user.name = token.name as string;
          session.user.email = token.email as string;
          session.user.image = token.image as string;
          
          // Champs personnalisés
          session.user.age = token.age as number | undefined;
          session.user.gender = token.gender as string | undefined;
          session.user.orientation = token.orientation as string | undefined;
          session.user.bio = token.bio as string | undefined;
          session.user.country = token.country as string | undefined;
          session.user.city = token.city as string | undefined;
        }

        // Token d'accès et provider
        session.accessToken = token.accessToken as string;
        session.provider = token.provider as string;

        return session;
      } catch (error) {
        console.error("Session callback error:", error);
        return session;
      }
    },
  },

  // Événements
  events: {
    async createUser({ user }) {
      try {
        // Log de création d'utilisateur
        console.log("New user created:", user.email);
      } catch (error) {
        console.error("Create user event error:", error);
      }
    },
    async signIn({ user, account, isNewUser }) {
      try {
        if (isNewUser && account?.provider === "google") {
          console.log("New Google user:", user.email);
        }
      } catch (error) {
        console.error("SignIn event error:", error);
      }
    },
  },
};