// app/api/chat/rooms/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return new NextResponse('Non autorisé', { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });

    if (!user) {
      return new NextResponse('Utilisateur non trouvé', { status: 404 });
    }

    // Récupérer toutes les conversations de l'utilisateur
    const rooms = await prisma.chatRoom.findMany({
      where: {
        OR: [
          { participant1: user.id },
          { participant2: user.id }
        ],
        isActive: true
      },
      include: {
        participant1User: { select: { id: true, name: true, image: true } },
        participant2User: { select: { id: true, name: true, image: true } },
        ad: { select: { id: true, title: true, imageUrls: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { sender: { select: { id: true, name: true } } }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json(rooms);
  } catch (error) {
    console.error('Error fetching chat rooms:', error);
    return new NextResponse('Erreur serveur', { status: 500 });
  }
}

// Créer ou récupérer une room de conversation pour une annonce donnée
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return new NextResponse('Non autorisé', { status: 401 });
  }

  try {
    const body = await request.json();
    const { adId } = body as { adId?: string };

    if (!adId) {
      return new NextResponse(JSON.stringify({ error: 'adId manquant' }), { status: 400 });
    }

    // Récupérer l'utilisateur connecté et son abonnement
    const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { subscription: true } });
    if (!user) return new NextResponse('Utilisateur non trouvé', { status: 404 });

    // Vérifier l'abonnement Illimité requis pour démarrer une conversation en tchat direct
    const now = new Date();
    const hasActiveSub = !!(user.subscription && user.subscription.status === 'active' && !user.subscription.canceledAt && user.subscription.currentPeriodEnd > now) || (!!user.isSubscribed && user.subscriptionEndDate && user.subscriptionEndDate > now);
    const planName = (user.subscription?.planName || user.subscriptionPlan || '').toLowerCase();
    const isIllimite = planName.includes('illim');

    if (!hasActiveSub || !isIllimite) {
      return new NextResponse(JSON.stringify({ error: 'Le tchat en direct est réservé aux abonnés Illimité. Veuillez souscrire.' }), { status: 403 });
    }

    // Récupérer l'annonce
    const ad = await prisma.ad.findUnique({ where: { id: adId }, select: { id: true, authorId: true, title: true } });
    if (!ad) return new NextResponse('Annonce non trouvée', { status: 404 });

    // Empêcher l'utilisateur de démarrer une conversation avec lui-même
    if (user.id === ad.authorId) {
      return new NextResponse(JSON.stringify({ error: 'Vous ne pouvez pas démarrer une conversation avec vous-même' }), { status: 400 });
    }

    // Vérifier si l'un des deux s'est bloqué
    const isBlocked = await prisma.userBlock.findFirst({
      where: {
        OR: [
          { blockerId: ad.authorId, blockedId: user.id },
          { blockerId: user.id, blockedId: ad.authorId }
        ]
      }
    });

    if (isBlocked) {
      return new NextResponse(JSON.stringify({ error: 'Accès refusé' }), { status: 403 });
    }

    // Chercher une room existante
    let room = await prisma.chatRoom.findFirst({
      where: {
        adId: ad.id,
        OR: [
          { participant1: user.id, participant2: ad.authorId },
          { participant1: ad.authorId, participant2: user.id }
        ],
        isActive: true
      }
    });

    if (!room) {
      room = await prisma.chatRoom.create({
        data: {
          participant1: user.id,
          participant2: ad.authorId,
          adId: ad.id
        }
      });
    }

    return NextResponse.json({ roomId: room.id });
  } catch (error: any) {
    console.error('CHAT_ROOM_CREATE_ERROR', error);
    return new NextResponse(JSON.stringify({ error: 'Erreur serveur' }), { status: 500 });
  }
}