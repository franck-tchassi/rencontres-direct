// vidsnap/src/app/api/messages/notifications/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> } // ✅ Déclarer comme Promise
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
        }

        // ✅ CORRECTION : Attendre les params
        const { id: messageId } = await params;

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user) {
            return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
        }

        // Vérifier que l'utilisateur est participant de la conversation et n'est pas l'expéditeur
        const message = await prisma.chatMessage.findUnique({
            where: { id: messageId },
            include: { room: true }
        });

        if (!message) {
            return NextResponse.json({ error: 'Message non trouvé' }, { status: 404 });
        }

        const room = await prisma.chatRoom.findUnique({
            where: { id: message.roomId }
        });

        if (!room) {
            return NextResponse.json({ error: 'Conversation non trouvée' }, { status: 404 });
        }

        const isParticipant = room.participant1 === user.id || room.participant2 === user.id;

        if (!isParticipant) {
            return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
        }

        if (message.senderId === user.id) {
            return NextResponse.json({ error: 'Impossible de marquer son propre message comme lu' }, { status: 400 });
        }

        // Marquer le message comme lu
        await prisma.chatMessage.update({
            where: { id: messageId },
            data: {
                read: true,
                readAt: new Date()
            }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Erreur API marquer comme lu:', error);
        return NextResponse.json(
            { error: 'Erreur interne du serveur' },
            { status: 500 }
        );
    }
}