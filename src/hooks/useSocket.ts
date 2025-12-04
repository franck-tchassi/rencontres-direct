// hooks/useSocket.ts

// hooks/useSocket.ts
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socketInitializer = async () => {
      try {
        // Initialiser la connexion - IMPORTANT: utiliser le bon chemin
        await fetch('/api/socket.io');
        
        const socketInstance = io({
          path: '/api/socket.io', // Chemin corrigé
          addTrailingSlash: false,
          transports: ['websocket', 'polling'],
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000
        });

        socketInstance.on('connect', () => {
          console.log('✅ Connected to Socket.io server');
          setIsConnected(true);
        });

        socketInstance.on('disconnect', () => {
          console.log('❌ Disconnected from Socket.io server');
          setIsConnected(false);
        });

        socketInstance.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
          setIsConnected(false);
        });

        setSocket(socketInstance);

      } catch (error) {
        console.error('Failed to initialize socket:', error);
      }
    };

    socketInitializer();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  const authenticateSocket = (token: string) => {
    if (socket) {
      socket.auth = { token };
      if (socket.connected) {
        socket.disconnect().connect();
      }
    }
  };

  const joinChatRoom = (roomId: string) => {
    if (socket && isConnected) {
      socket.emit('join_chat_room', { roomId });
    }
  };

  const sendMessage = (data: any) => {
    if (socket && isConnected) {
      socket.emit('send_message', data);
    }
  };

  const startConversation = (adId: string, initialMessage: string) => {
    if (socket && isConnected) {
      socket.emit('start_conversation', { adId, initialMessage });
    }
  };

  return {
    socket,
    isConnected,
    authenticateSocket,
    joinChatRoom,
    sendMessage,
    startConversation
  };
};