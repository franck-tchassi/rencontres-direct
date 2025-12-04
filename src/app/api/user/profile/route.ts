// vidsnap/src/app/api/user/profile/route.ts


import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

// GET - Récupérer le profil utilisateur
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return new NextResponse('Non autorisé', { status: 401 });
    }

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
        emailVerified: true,
        hasCompletedOnboarding: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    if (!user) {
      return new NextResponse('Utilisateur non trouvé', { status: 404 });
    }

    return NextResponse.json(user);

  } catch (error: any) {
    console.error("ERREUR_RECUPERATION_PROFIL", error);
    return new NextResponse('Erreur interne du serveur', { status: 500 });
  }
}

// PUT - Mettre à jour le profil utilisateur
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return new NextResponse('Non autorisé', { status: 401 });
    }

    const body = await request.json();
    const { 
      name, 
      age, 
      bio, 
      gender, 
      orientation, 
      country, 
      city 
    } = body;

    // Validation des données
    if (!name || !age || !gender || !orientation || !country || !city) {
      return new NextResponse('Tous les champs sont requis', { status: 400 });
    }

    if (age < 18 || age > 99) {
      return new NextResponse('L\'âge doit être entre 18 et 99 ans', { status: 400 });
    }

    // Mettre à jour l'utilisateur
    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: {
        name,
        age: parseInt(age, 10),
        bio: bio || '',
        gender,
        orientation,
        country,
        city,
        hasCompletedOnboarding: true, // Marquer comme onboarding complété
      },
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
        emailVerified: true,
        hasCompletedOnboarding: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    return NextResponse.json(updatedUser);

  } catch (error: any) {
    console.error("ERREUR_MISE_A_JOUR_PROFIL", error);
    
    if (error.code === 'P2025') {
      return new NextResponse('Utilisateur non trouvé', { status: 404 });
    }
    
    return new NextResponse('Erreur interne du serveur', { status: 500 });
  }
}