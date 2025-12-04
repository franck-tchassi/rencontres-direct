// app/api/chat/rooms/[roomId]/route.ts


// app/api/chat/rooms/[roomId]/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
    request: Request,
    { params }: { params: Promise<{ roomId: string }> } // ✅ Déclarer comme Promise
) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return new NextResponse('Non autorisé', { status: 401 });
    }

    try {
        // ✅ CORRECTION : Attendre les params
        const { roomId } = await params;

        if (!roomId) return new NextResponse('roomId manquant', { status: 400 });

        const user = await prisma.user.findUnique({ 
            where: { email: session.user.email }, 
            select: { id: true } 
        });
        if (!user) return new NextResponse('Utilisateur non trouvé', { status: 404 });

        const room = await prisma.chatRoom.findUnique({
            where: { id: roomId },
            include: {
                participant1User: { 
                    select: { 
                        id: true, 
                        name: true, 
                        image: true 
                    } 
                },
                participant2User: { 
                    select: { 
                        id: true, 
                        name: true, 
                        image: true 
                    } 
                },
                ad: { 
                    select: { 
                        id: true, 
                        title: true, 
                        imageUrls: true 
                    } 
                },
                messages: {
                    orderBy: { createdAt: 'asc' },
                    include: { 
                        sender: { 
                            select: { 
                                id: true, 
                                name: true, 
                                image: true 
                            } 
                        } 
                    }
                }
            }
        });

        if (!room) return new NextResponse('Conversation non trouvée', { status: 404 });

        // Vérifier que l'utilisateur est participant
        if (room.participant1 !== user.id && room.participant2 !== user.id) {
            return new NextResponse('Accès refusé', { status: 403 });
        }

        return NextResponse.json(room);
    } catch (error) {
        console.error('CHAT_ROOM_FETCH_ERROR', error);
        return new NextResponse('Erreur serveur', { status: 500 });
    }
}