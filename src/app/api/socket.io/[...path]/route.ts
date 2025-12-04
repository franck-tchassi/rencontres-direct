// app/api/socket.io/[...path]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const activeSockets = new Map<string, string>();
let io: Server | null = null;

// Handler pour toutes les routes socket.io (GET, POST, etc.)
export async function GET(req: NextRequest) {
  try {
    if (!io) {
      console.log('🚀 Initializing Socket.io server...');
      
      io = new Server({
        cors: {
          origin: process.env.NEXTAUTH_URL || "http://localhost:3000",
          methods: ["GET", "POST"],
          credentials: true
        }
      });

      // Configuration de Socket.io
      configureSocketIO(io);
      console.log('✅ Socket.io server initialized');
    }

    return NextResponse.json({ 
      status: 'Socket.io ready',
      activeConnections: activeSockets.size 
    });
    
  } catch (error) {
    console.error('Error initializing Socket.io:', error);
    return NextResponse.json({ error: 'Failed to initialize' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return NextResponse.json({ status: 'POST received' });
}

// VOTRE LOGIQUE EXISTANTE - Copiez tout depuis votre ancien fichier
function configureSocketIO(io: Server) {
  // Middleware d'authentification
  io.use(async (socket: any, next: any) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        console.warn('Socket auth: no token provided');
        return next(new Error("Authentication error: no token"));
      }

      let user: any = null;

      if (typeof token === 'string') {
        try {
          const { verify } = await import('jsonwebtoken');
          user = verify(token, process.env.JWT_SECRET!);
        } catch (err: any) {
          console.warn('JWT verify failed:', err?.message || err);
          user = null;
        }
      }

      if (!user && typeof token === 'object') {
        const payload = token;
        const id = payload.id || payload.sub || (payload.user && payload.user.id);
        const email = payload.email || (payload.user && payload.user.email);
        const name = payload.name || (payload.user && payload.user.name);

        if (id) {
          user = { 
            id: String(id), 
            email: String(email || ''), 
            name: String(name || '') 
          };

          const dbUser = await prisma.user.findUnique({ 
            where: { id: user.id }, 
            select: { id: true } 
          });
          
          if (!dbUser) {
            console.warn('Socket auth: db user not found for id', user.id);
            if (email) {
              const dbByEmail = await prisma.user.findUnique({ 
                where: { email }, 
                select: { id: true } 
              });
              if (dbByEmail) {
                console.log('Socket auth: matched user by email fallback', email);
                user.id = dbByEmail.id;
              } else {
                return next(new Error('Authentication error: user not found'));
              }
            } else {
              return next(new Error('Authentication error: user not found'));
            }
          }
        } else {
          console.warn('Socket auth: object token missing id/sub');
        }
      }

      if (!user) {
        console.warn('Socket auth failed: no valid user extracted');
        return next(new Error('Authentication error: invalid token'));
      }

      socket.data.user = user;
      next();
    } catch (error) {
      console.error('Socket auth error:', error);
      next(new Error("Authentication error"));
    }
  });

  // Gestion des connexions
  io.on("connection", async (socket: any) => {
    const user = socket.data.user;
    console.log(`✅ User connected: ${user.name} (${user.id})`);

    activeSockets.set(socket.id, user.id);

    // Rejoindre une room de chat
    socket.on("join_chat_room", async (data: { roomId: string }) => {
      try {
        const room = await prisma.chatRoom.findFirst({
          where: {
            id: data.roomId,
            OR: [
              { participant1: user.id },
              { participant2: user.id }
            ],
            isActive: true
          },
          include: {
            participant1User: { select: { id: true, name: true, image: true } },
            participant2User: { select: { id: true, name: true, image: true } },
            ad: { select: { id: true, title: true, imageUrls: true } }
          }
        });

        if (!room) {
          socket.emit("error", { message: "Conversation non trouvée ou accès refusé" });
          return;
        }

        const isBlocked = await prisma.userBlock.findFirst({
          where: {
            OR: [
              { blockerId: room.participant1, blockedId: user.id },
              { blockerId: room.participant2, blockedId: user.id }
            ]
          }
        });

        if (isBlocked) {
          socket.emit("error", { message: "Vous ne pouvez pas accéder à cette conversation" });
          return;
        }

        socket.join(data.roomId);
        console.log(`👥 ${user.name} a rejoint la room: ${data.roomId}`);

        // Charger l'historique des messages
        const messages = await prisma.chatMessage.findMany({
          where: { roomId: data.roomId },
          include: { sender: { select: { id: true, name: true, image: true } } },
          orderBy: { createdAt: 'asc' }
        });

        socket.emit("chat_history", messages);

      } catch (error) {
        console.error('Error joining room:', error);
        socket.emit("error", { message: "Erreur lors de l'accès à la conversation" });
      }
    });

    // Démarrer une nouvelle conversation
    socket.on("start_conversation", async (data: { adId: string; initialMessage: string }) => {
      try {
        const ad = await prisma.ad.findUnique({
          where: { id: data.adId },
          include: { author: true }
        });

        // Vérifier l'abonnement
        try {
          const dbUser = await prisma.user.findUnique({ 
            where: { id: user.id }, 
            include: { subscription: true } 
          });
          const now = new Date();
          const hasActiveSub = !!(dbUser?.subscription && dbUser.subscription.status === 'active' && !dbUser.subscription.canceledAt && dbUser.subscription.currentPeriodEnd > now) || (!!dbUser?.isSubscribed && dbUser?.subscriptionEndDate && dbUser.subscriptionEndDate > now);
          const planName = (dbUser?.subscription?.planName || dbUser?.subscriptionPlan || '').toLowerCase();
          const isIllimite = planName.includes('illim');

          if (!hasActiveSub || !isIllimite) {
            socket.emit('error', { message: 'Tchat en direct réservé au plan Illimité. Veuillez souscrire pour accéder au tchat en temps réel.' });
            return;
          }
        } catch (e) {
          console.warn('Erreur vérification abonnement socket start_conversation', e);
        }

        if (!ad) {
          socket.emit("error", { message: "Annonce non trouvée" });
          return;
        }

        if (user.id === ad.authorId) {
          socket.emit("error", { message: "Vous ne pouvez pas démarrer une conversation avec vous-même" });
          return;
        }

        const isBlocked = await prisma.userBlock.findFirst({
          where: {
            OR: [
              { blockerId: ad.authorId, blockedId: user.id },
              { blockerId: user.id, blockedId: ad.authorId }
            ]
          }
        });

        if (isBlocked) {
          socket.emit("error", { message: "Vous ne pouvez pas contacter cet utilisateur" });
          return;
        }

        let room = await prisma.chatRoom.findFirst({
          where: {
            adId: data.adId,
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
              adId: data.adId
            }
          });
        }

        // Envoyer un message système avec l'annonce
        const adMessage = await prisma.chatMessage.create({
          data: {
            roomId: room.id,
            senderId: user.id,
            content: `🏷️ **Annonce concernée**\n**${ad.title}**\n\nCette conversation concerne l'annonce ci-dessus.`,
            messageType: "SYSTEM"
          },
          include: { sender: { select: { id: true, name: true, image: true } } }
        });

        io.to(room.id).emit("new_message", adMessage);

        // Envoyer le message initial si fourni
        if (data.initialMessage) {
          const userMessage = await prisma.chatMessage.create({
            data: {
              roomId: room.id,
              senderId: user.id,
              content: data.initialMessage,
              messageType: "TEXT"
            },
            include: { sender: { select: { id: true, name: true, image: true } } }
          });

          io.to(room.id).emit("new_message", userMessage);
        }

        socket.emit("conversation_started", { roomId: room.id });

      } catch (error) {
        console.error('Error starting conversation:', error);
        socket.emit("error", { message: "Erreur lors du démarrage de la conversation" });
      }
    });

    // Envoyer un message
    socket.on("send_message", async (data: any) => {
      try {
        // Vérifier l'abonnement
        try {
          const dbUser = await prisma.user.findUnique({ 
            where: { id: user.id }, 
            include: { subscription: true } 
          });
          const now = new Date();
          const hasActiveSub = !!(dbUser?.subscription && dbUser.subscription.status === 'active' && !dbUser.subscription.canceledAt && dbUser.subscription.currentPeriodEnd > now) || (!!dbUser?.isSubscribed && dbUser?.subscriptionEndDate && dbUser.subscriptionEndDate > now);
          const planName = (dbUser?.subscription?.planName || dbUser?.subscriptionPlan || '').toLowerCase();
          const isIllimite = planName.includes('illim');

          if (!hasActiveSub || !isIllimite) {
            socket.emit('error', { message: 'Tchat en direct réservé au plan Illimité. Vous ne pouvez pas envoyer de messages en temps réel.' });
            return;
          }
        } catch (e) {
          console.warn('Erreur vérification abonnement socket send_message', e);
        }

        const room = await prisma.chatRoom.findFirst({
          where: {
            id: data.roomId,
            OR: [
              { participant1: user.id },
              { participant2: user.id }
            ],
            isActive: true
          },
          include: {
            ad: true
          }
        });

        if (!room) {
          socket.emit("error", { message: "Action non autorisée" });
          return;
        }

        // Préparer le contenu du message
        let messageContent = data.content;
        let messageType = data.messageType || "TEXT";

        // Si c'est un message d'annonce, formater le contenu
        if (data.adData && room.ad) {
          messageContent = `🏷️ **Annonce partagée**\n**${room.ad.title}**\n\n${data.content || "Découvrez cette annonce!"}`;
          messageType = "SYSTEM";
        }

        const message = await prisma.chatMessage.create({
          data: {
            roomId: data.roomId,
            senderId: user.id,
            content: messageContent,
            messageType: messageType,
            imageUrl: data.imageUrl
          },
          include: { sender: { select: { id: true, name: true, image: true } } }
        });

        console.log(`💬 Message de ${user.name} dans ${data.roomId}`);

        // Ajouter les données d'annonce au message si nécessaire
        const messageWithExtras = {
          ...message,
          adData: data.adData || null
        };

        io.to(data.roomId).emit("new_message", messageWithExtras);

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit("error", { message: "Erreur lors de l'envoi du message" });
      }
    });

    // Marquer un message comme lu
    socket.on("mark_as_read", async (data: { messageId: string }) => {
      try {
        await prisma.chatMessage.update({
          where: { id: data.messageId },
          data: {
            read: true,
            readAt: new Date()
          }
        });

        socket.emit("message_read", { messageId: data.messageId });
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    // Déconnexion
    socket.on("disconnect", () => {
      console.log(`❌ User disconnected: ${user.name} (${user.id})`);
      activeSockets.delete(socket.id);
    });
  });
}