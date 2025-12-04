import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
        }

        const { adId, receiverId, content } = await request.json();

        if (!adId || !receiverId || !content) {
            return NextResponse.json({ error: 'Données manquantes' }, { status: 400 });
        }

        const sender = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { subscription: true }
        });

        if (!sender) {
            return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
        }

        // Vérifier l'abonnement (Essentiel ou Illimité requis pour la messagerie non-live)
        const now = new Date();
        const hasActiveSubscription = !!(sender.subscription && sender.subscription.status === 'active' && !sender.subscription.canceledAt && sender.subscription.currentPeriodEnd > now) || (!!sender.isSubscribed && sender.subscriptionEndDate && sender.subscriptionEndDate > now);

        if (!hasActiveSubscription) {
            return NextResponse.json({ error: 'Vous devez avoir un abonnement actif (Essentiel ou Illimité) pour envoyer un message.' }, { status: 403 });
        }

        // Vérifier que l'annonce existe et appartient au receiver
        const ad = await prisma.ad.findUnique({
            where: { id: adId },
            include: { author: true }
        });

        if (!ad) {
            return NextResponse.json({ error: 'Annonce non trouvée' }, { status: 404 });
        }

        if (ad.authorId !== receiverId) {
            return NextResponse.json({ error: 'Annonce non autorisée' }, { status: 403 });
        }

        // Trouver ou créer une conversation
        let room = await prisma.chatRoom.findFirst({
            where: {
                participant1: sender.id,
                participant2: receiverId,
                adId: adId
            }
        });

        if (!room) {
            // Créer une nouvelle conversation
            room = await prisma.chatRoom.create({
                data: {
                    participant1: sender.id,
                    participant2: receiverId,
                    adId: adId
                }
            });
        }

        // Créer le message
        const message = await prisma.chatMessage.create({
            data: {
                roomId: room.id,
                senderId: sender.id,
                content: content,
                messageType: 'TEXT'
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        image: true
                    }
                }
            }
        });

        return NextResponse.json({
            success: true,
            message,
            roomId: room.id
        });

    } catch (error) {
        console.error('Erreur API envoi message:', error);
        return NextResponse.json(
            { error: 'Erreur interne du serveur' },
            { status: 500 }
        );
    }
}