"use client";

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';

interface ChatMessage {
  id: string;
  content: string;
  senderId: string;
  read: boolean;
  messageType: string;
  createdAt: string;
  sender: {
    name: string;
    image: string;
  };
}

export default function MessagesPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [roomInfo, setRoomInfo] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const roomId = searchParams.get('room');
  const adId = searchParams.get('ad');
  const userId = searchParams.get('user');

  useEffect(() => {
    if (roomId) {
      fetchMessages();
      fetchRoomInfo();
    }
  }, [roomId]);

  const fetchRoomInfo = async () => {
    try {
      const response = await fetch(`/api/messages/room/${roomId}`);
      if (response.ok) {
        const data = await response.json();
        setRoomInfo(data.room);
      }
    } catch (error) {
      console.error('Erreur chargement info room:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/messages/conversation?room=${roomId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
        
        // Marquer les messages comme lus
        markMessagesAsRead();
      }
    } catch (error) {
      console.error('Erreur chargement messages:', error);
    }
  };

  const markMessagesAsRead = async () => {
    try {
      await fetch(`/api/messages/room/${roomId}/read`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      console.error('Erreur marquer messages comme lus:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !roomId) return;

    setLoading(true);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          content: newMessage
        })
      });

      if (response.ok) {
        setNewMessage('');
        fetchMessages(); // Recharger les messages
      }
    } catch (error) {
      console.error('Erreur envoi message:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!roomId) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-16">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Conversation non trouvée
          </h1>
          <button
            onClick={() => router.push('/annonces')}
            className="bg-red-500 text-white px-6 py-2 rounded-xl hover:bg-red-600 transition-colors"
          >
            Retour aux annonces
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-[600px] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {roomInfo?.participant2User?.name || 'Utilisateur'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {roomInfo?.ad?.title || 'Annonce'}
            </p>
          </div>
          <button
            onClick={() => router.push('/annonces')}
            className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Fermer
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(message => (
            <div
              key={message.id}
              className={`flex ${message.senderId === session?.user?.id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                  message.senderId === session?.user?.id
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p className={`text-xs mt-1 ${
                  message.senderId === session?.user?.id
                    ? 'text-red-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {new Date(message.createdAt).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Tapez votre message..."
              className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 dark:bg-slate-700 dark:text-white"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !newMessage.trim()}
              className="px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Envoi...' : 'Envoyer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}