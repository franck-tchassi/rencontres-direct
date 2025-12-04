import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
        }

        // Récupérer l'utilisateur connecté
        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user) {
            return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
        }

        // Récupérer les conversations où l'utilisateur est participant
        const rooms = await prisma.chatRoom.findMany({
            where: {
                isActive: true,
                OR: [
                    { participant1: user.id },
                    { participant2: user.id }
                ]
            },
            include: {
                ad: { select: { id: true, title: true } },
                messages: {
                    include: { sender: { select: { id: true, name: true, image: true } } },
                    orderBy: { createdAt: 'desc' },
                    take: 10
                },
                participant1User: { select: { id: true, name: true, image: true } },
                participant2User: { select: { id: true, name: true, image: true } }
            }
        });

        // Construire les notifications à partir des messages reçus pour l'utilisateur (participant)
        const notifications = rooms.flatMap(room =>
            room.messages
                .filter(message => message.senderId !== user.id)
                .map(message => ({
                    id: message.id,
                    roomId: room.id,
                    adId: room.ad?.id || null,
                    adTitle: room.ad?.title || null,
                    senderName: message.sender.name || 'Anonyme',
                    senderId: message.sender.id,
                    message: message.content,
                    timestamp: message.createdAt.toISOString(),
                    isRead: message.read,
                    senderImage: message.sender.image
                }))
        )
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 50);

        const unreadCount = notifications.filter(n => !n.isRead).length;

        return NextResponse.json({ notifications, unreadCount });

    } catch (error) {
        console.error('Erreur API notifications:', error);
        return NextResponse.json(
            { error: 'Erreur interne du serveur' },
            { status: 500 }
        );
    }
}

// Marquer toutes les notifications comme lues
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user) {
            return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
        }

        // Marquer tous les messages non lus comme lus pour les conversations où l'utilisateur est participant
        await prisma.chatMessage.updateMany({
            where: {
                read: false,
                senderId: { not: user.id }, // Seulement les messages reçus
                OR: [
                    { room: { participant1: user.id } },
                    { room: { participant2: user.id } }
                ]
            },
            data: {
                read: true,
                readAt: new Date()
            }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Erreur API marquer tout comme lu:', error);
        return NextResponse.json(
            { error: 'Erreur interne du serveur' },
            { status: 500 }
        );
    }
}