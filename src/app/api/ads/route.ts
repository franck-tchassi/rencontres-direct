//api/ads/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { prisma } from '@/lib/prismadb';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, content, intentions, imageUrls } = body;

    // Validation des données
    if (!title || !content || !intentions || !Array.isArray(intentions) || intentions.length === 0) {
      return new NextResponse(
        JSON.stringify({
          error: 'Les champs "title", "content" et au moins une "intention" sont requis.'
        }),
        { status: 400 }
      );
    }

    // Trouver l'utilisateur par email pour obtenir son ID et son abonnement
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true }
    });

    if (!user) {
      return new NextResponse('User not found', { status: 404 });
    }

    // Vérifier l'abonnement actif
    const now = new Date();
    const hasActiveSubscription = !!(user.subscription && user.subscription.status === 'active' && !user.subscription.canceledAt && user.subscription.currentPeriodEnd > now) || (!!user.isSubscribed && user.subscriptionEndDate && user.subscriptionEndDate > now);

    if (!hasActiveSubscription) {
      return new NextResponse(JSON.stringify({ error: 'Vous devez souscrire à un abonnement pour publier une annonce.' }), { status: 403 });
    }

    const planName = (user.subscription?.planName || user.subscriptionPlan || '').toLowerCase();

    // Si plan Essentiel -> limiter à 5 annonces par mois
    if (planName === 'essentiel') {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const recentCount = await prisma.ad.count({
        where: {
          authorId: user.id,
          createdAt: { gte: thirtyDaysAgo }
        }
      });

      if (recentCount >= 5) {
        return new NextResponse(JSON.stringify({ error: 'Votre plan Essentiel permet jusqu\'à 5 annonces par mois. Passez au plan Illimité pour publier davantage.' }), { status: 403 });
      }
    }

    // Créer l'annonce
    const newAd = await prisma.ad.create({
      data: {
        title,
        content,
        intentions,
        imageUrls: imageUrls || [],
        authorId: user.id,
      },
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
    });

    return NextResponse.json(newAd, { status: 201 });

  } catch (error: any) {
    console.error("AD_CREATION_ERROR", error);
    return new NextResponse(
      JSON.stringify({
        error: 'Erreur lors de la création de l\'annonce',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      }),
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const skip = (page - 1) * limit;

    // Récupérer les annonces avec pagination
    const ads = await prisma.ad.findMany({
      skip,
      take: limit,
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

    // Compter le total pour la pagination
    const total = await prisma.ad.count();

    return NextResponse.json({
      ads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalAds: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error: any) {
    console.error("ADS_FETCH_ERROR", error);
    return new NextResponse(
      JSON.stringify({
        error: 'Erreur lors de la récupération des annonces'
      }),
      { status: 500 }
    );
  }
}