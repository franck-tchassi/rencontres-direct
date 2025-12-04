// vidsnap/src/app/api/ads/my-ads/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return new NextResponse('Non autorisé', { status: 401 });
    }

    // Récupérer l'utilisateur connecté
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });

    if (!user) {
      return new NextResponse('Utilisateur non trouvé', { status: 404 });
    }

    // Récupérer les annonces de l'utilisateur
    const userAds = await prisma.ad.findMany({
      where: { authorId: user.id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            age: true,
            gender: true,
            orientation: true,
            bio: true,
            image: true,
            country: true,
            city: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Transformer les données pour correspondre au type Ad
    const formattedAds = userAds.map(ad => ({
      id: ad.id,
      title: ad.title,
      content: ad.content,
      intentions: ad.intentions,
      imageUrls: ad.imageUrls,
      createdAt: ad.createdAt.toISOString(),
      profile: {
        id: ad.author.id,
        name: ad.author.name || 'Anonyme',
        age: ad.author.age || 25,
        gender: ad.author.gender || 'Non spécifié',
        orientation: ad.author.orientation || 'Non spécifié',
        bio: ad.author.bio || 'Aucune bio disponible.',
        photoUrl: ad.author.image || '/default-avatar.png',
        isVerified: false, // À adapter selon votre logique
        country: ad.author.country || 'France',
        city: ad.author.city || 'Ville inconnue',
        distance: 0,
        latitude: 0,
        longitude: 0,
      }
    }));

    return NextResponse.json({ ads: formattedAds });

  } catch (error: any) {
    console.error('❌ Erreur récupération annonces utilisateur:', error);
    return new NextResponse(
      JSON.stringify({ 
        error: 'Erreur lors de la récupération de vos annonces'
      }), 
      { status: 500 }
    );
  }
}