// vidsnap/src/types/next-auth.d.ts

import NextAuth from "next-auth"

declare module "next-auth" {
  interface User {
    id: string
    age?: number
    gender?: string
    orientation?: string
    bio?: string
    country?: string
    city?: string
  }

  interface Session {
    user: {
      id: string
      email: string
      name?: string
      image?: string
      age?: number
      gender?: string
      orientation?: string
      bio?: string
      country?: string
      city?: string
    }
    accessToken?: string
    provider?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    accessToken?: string
    provider?: string
    age?: number
    gender?: string
    orientation?: string
    bio?: string
    country?: string
    city?: string
  }
}