// vidsnap/src/app/api/user/onboarding/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const body = await request.json();
    const { 
      age, 
      gender, 
      orientation, 
      bio, 
      country, 
      city,
      phoneNumber,
      photoUrl
    } = body;

    // Validation optionnelle des données
    if (age && (age < 18 || age > 100)) {
      return new NextResponse('Age must be between 18 and 100', { status: 400 });
    }

    // Vérifier si le numéro de téléphone est déjà utilisé par un autre utilisateur
    if (phoneNumber) {
      const existingUserWithPhone = await prisma.user.findFirst({
        where: {
          phoneNumber: phoneNumber,
          email: { not: session.user.email } // Exclure l'utilisateur actuel
        }
      });

      if (existingUserWithPhone) {
        return new NextResponse(
          JSON.stringify({ 
            error: 'Ce numéro de téléphone est déjà utilisé par un autre compte' 
          }), 
          { status: 400 }
        );
      }
    }

    // Mise à jour du profil utilisateur
    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: {
        age: age || null,
        gender: gender || null,
        orientation: orientation || null,
        bio: bio || null,
        country: country || null,
        city: city || null,
        phoneNumber: phoneNumber || null,
        image: photoUrl || null,
        hasCompletedOnboarding: true, 
      }
    });

    const { hashedPassword: _, ...userWithoutPassword } = updatedUser;
    return NextResponse.json(userWithoutPassword);

  } catch (error: any) {
    console.error("ONBOARDING_ERROR", error);
    
    // Gestion spécifique des erreurs Prisma
    if (error.code === 'P2002') {
      const target = error.meta?.target;
      if (target?.includes('phoneNumber')) {
        return new NextResponse(
          JSON.stringify({ 
            error: 'Ce numéro de téléphone est déjà utilisé' 
          }), 
          { status: 400 }
        );
      }
    }
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Erreur lors de la mise à jour du profil',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      }), 
      { status: 500 }
    );
  }
}