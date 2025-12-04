// vidsnap/src/app/[locale]/ChatProvider.tsx

'use client';

import { createContext, useContext, useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useSession } from 'next-auth/react';

const SocketContext = createContext<any>(null);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: session } = useSession();
  const { socket, isConnected, authenticateSocket } = useSocket();

  useEffect(() => {
    if (session && socket) {
      // Authentifier le socket avec le token de session
      authenticateSocket(session.accessToken || session.user?.id);
    }
  }, [session, socket, authenticateSocket]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useChat = () => useContext(SocketContext);