// vidsnap/src/app/api/user/check-onboarding/route.ts


import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        hasCompletedOnboarding: true,
      }
    });

    if (!user) {
      return new NextResponse('User not found', { status: 404 });
    }

    // Retourner simplement le statut
    return NextResponse.json({ 
      hasCompletedOnboarding: user.hasCompletedOnboarding 
    });

  } catch (error: any) {
    console.error("CHECK_ONBOARDING_ERROR", error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}