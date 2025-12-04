// lib/auth-utils.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prismadb";

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect('/');
  }

  return session;
}

export async function requireOnboarding() {
  const session = await requireAuth();
  
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { 
      id: true,
      name: true,
      email: true,
      image: true,
      age: true,
      gender: true,
      orientation: true,
      bio: true,
      country: true,
      city: true,
      phoneNumber: true,
      hasCompletedOnboarding: true,
      createdAt: true,
      updatedAt: true,
    }
  });

  if (!user?.hasCompletedOnboarding) {
    redirect('/onboarding-completing');
  }

  return { session, user };
}
