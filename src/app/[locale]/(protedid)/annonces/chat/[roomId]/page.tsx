// app/[locale]/(protected)/annonces/chat/[roomId]/page.tsx

"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import Image from 'next/image';
import {
  ArrowLeft,
  Send,
  Image as ImageIcon,
  MoreVertical,
  Trash2,
  Check,
  CheckCheck,
  AlertCircle,
  ShieldCheck,
  Tag
} from 'lucide-react';
import ChatSkeleton from '@/app/[locale]/(protedid)/annonces/components/ChatSkeleton';

interface User {
  id: string;
  name: string | null;
  image: string | null;
}

interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  sender: User;
  content: string;
  messageType: 'TEXT' | 'IMAGE' | 'SYSTEM';
  imageUrl?: string;
  read: boolean;
  readAt?: Date;
  createdAt: Date;
  adData?: {
    id: string;
    title: string;
    imageUrls: string[];
    link: string;
  };
}

interface ChatRoom {
  id: string;
  participant1: string;
  participant2: string;
  participant1User: User;
  participant2User: User;
  ad: {
    id: string;
    title: string;
    imageUrls: string[];
  };
  messages: ChatMessage[];
}

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const { data: session, status } = useSession();
  const roomId = params.roomId as string;

  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);
  const [isSubscriptionLoading, setIsSubscriptionLoading] = useState(true);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalTitle, setUpgradeModalTitle] = useState('');
  const [upgradeModalMessage, setUpgradeModalMessage] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Charger les données de la room avec React Query
  const { data: roomData, isError, error } = useQuery<ChatRoom>({
    queryKey: ['chat-room', roomId],
    queryFn: async () => {
      const response = await fetch(`/api/chat/rooms/${roomId}`);
      if (!response.ok) throw new Error('Failed to load room');
      return response.json();
    },
    enabled: !!roomId && status === 'authenticated',
    staleTime: 0,
    retry: 1,
  });

  const [otherUser, setOtherUser] = useState<User | null>(null);

  // Déterminer l'autre utilisateur et charger les messages initiaux
  useEffect(() => {
    const userId = (session?.user as any)?.id;
    if (roomData && userId) {
      const other = roomData.participant1 === userId
        ? roomData.participant2User
        : roomData.participant1User;
      setOtherUser(other);
      setMessages(roomData.messages || []);
    }
  }, [roomData, session]);

  // Charger le plan d'abonnement de l'utilisateur pour autorisations (tchat en direct)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/user/subscription');
        if (!res.ok) throw new Error('Failed to fetch subscription');
        const data = await res.json();
        if (mounted) setSubscriptionPlan(data.plan || null);
      } catch (e) {
        console.warn('Unable to fetch subscription', e);
      } finally {
        if (mounted) setIsSubscriptionLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, []);

  // WebSocket: connexion et gestion des événements
  useEffect(() => {
    if (status === 'loading' || !session || !roomId) return;

    const newSocket = io(process.env.NEXT_PUBLIC_WS_SERVER || 'http://localhost:3000', {
      auth: {
        token: (session as any).accessToken || (session as any).user?.accessToken
      }
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      newSocket.emit('join_chat_room', { roomId });
    });

    newSocket.on('chat_history', (history: ChatMessage[]) => {
      setMessages(history);
    });

    newSocket.on('new_message', (message: ChatMessage) => {
      setMessages(prev => [...prev, message]);
      if (message.senderId !== (session.user as any).id) {
        newSocket.emit('mark_as_read', { messageId: message.id });
      }
    });

    // Écoute de la suppression de message
    newSocket.on('message_deleted', ({ messageId }: { messageId: string }) => {
      setMessages(prev => prev.filter(m => m.id !== messageId));
      setSelectedMessageId(null); // Fermer le menu si ouvert
    });

    newSocket.on('message_read', ({ messageId }: { messageId: string }) => {
      setMessages(prev => prev.map(m =>
        m.id === messageId ? { ...m, read: true } : m
      ));
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [session, status, roomId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || !socket || !roomData) return;

    socket.emit('send_message', {
      roomId: roomId,
      content: newMessage.trim()
    });

    setNewMessage('');
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!socket) return;
    if (confirm("Voulez-vous vraiment supprimer ce message ?")) {
      socket.emit('delete_message', { messageId, roomId });
    }
    setSelectedMessageId(null);
  };

  const uploadImage = async (file: File) => {
    if (!socket || !roomData) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const { fileUrl } = await response.json();
        socket.emit('send_message', {
          roomId: roomId,
          content: '',
          imageUrl: fileUrl,
          messageType: 'IMAGE'
        });
      } else {
        alert('Erreur lors du téléchargement');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image trop volumineuse (max 5MB)');
        return;
      }
      uploadImage(file);
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Conversation inaccessible</h2>
        <button onClick={() => router.back()} className="mt-6 text-red-500 font-medium hover:underline">Retour</button>
      </div>
    );
  }

  if (!roomData) return <ChatSkeleton />;

  return (
    // CONTAINER PRINCIPAL FIXE : Empêche le scroll de la page entière, crée un cadre applicatif.
    <div className="fixed inset-0 flex flex-col bg-slate-50 dark:bg-slate-950 z-50">

      {/* HEADER - Reste en haut grâce au flex-col */}
      <header className="flex-shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm z-20">
        <div className="flex items-center justify-between max-w-3xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/annonces')}
              className="p-2 cursor-pointer -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>

            <div className="relative">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 relative">
                <Image
                  src={otherUser?.image || '/default-avatar.png'}
                  alt={otherUser?.name || 'User'}
                  fill
                  className="object-cover"
                />
              </div>
              <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${isConnected ? 'bg-green-500' : 'bg-slate-400'}`}></div>
            </div>

            <div className="flex flex-col">
              <span className="font-bold text-slate-900 dark:text-white leading-tight">
                {otherUser?.name || 'Utilisateur'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                {isConnected ? 'En ligne' : 'Hors ligne'}
                {roomData.ad && <span className="truncate max-w-[150px]"> • {roomData.ad.title}</span>}
              </span>
            </div>
          </div>

          {/* Menu Options */}
          <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ZONE DE MESSAGES - Prend tout l'espace restant et scroll indépendamment */}
      <div
        className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-950 scroll-smooth overscroll-contain"
        ref={chatContainerRef}
        onClick={() => setSelectedMessageId(null)}
      >
        <div className="max-w-3xl mx-auto flex flex-col gap-3 pb-4 min-h-full justify-end">

          <div className="flex justify-center mb-6 mt-2">
            <div className="bg-slate-100 dark:bg-slate-900/50 text-slate-500 text-xs px-4 py-2 rounded-full flex items-center gap-2 shadow-sm border border-slate-200 dark:border-slate-800">
              <ShieldCheck className="w-3 h-3" />
              <span>Conversation chiffrée et sécurisée.</span>
            </div>
          </div>

          {messages.map((msg, index) => {
            const isMe = msg.senderId === (session?.user as any)?.id;
            const isSystem = msg.messageType === 'SYSTEM';
            const showAvatar = !isMe && (index === 0 || messages[index - 1].senderId !== msg.senderId);
            const isSelected = selectedMessageId === msg.id;

            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 text-xs px-4 py-2 rounded-xl border border-blue-100 dark:border-blue-800/30 max-w-[85%] text-center shadow-sm">
                    {msg.content.replace(/\*\*/g, '')}
                    {msg.adData && (
                      <div className="mt-2 p-2 bg-white dark:bg-slate-900 rounded-lg border border-blue-100 dark:border-blue-800 flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" onClick={() => router.push(msg.adData!.link)}>
                        {msg.adData.imageUrls?.[0] && (
                          <div className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0">
                            <Image src={msg.adData.imageUrls[0]} alt="Ad" fill className="object-cover" />
                          </div>
                        )}
                        <div className="text-left overflow-hidden">
                          <p className="font-bold text-slate-800 dark:text-white truncate text-xs">{msg.adData.title}</p>
                          <p className="text-[10px] text-blue-500">Voir l'annonce</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} group relative`}
              >
                {!isMe && (
                  <div className="w-8 h-8 mr-2 flex-shrink-0 flex flex-col justify-end">
                    {showAvatar ? (
                      <div className="relative w-8 h-8 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
                        <Image src={msg.sender.image || '/default-avatar.png'} alt="Avatar" fill className="object-cover" />
                      </div>
                    ) : <div className="w-8" />}
                  </div>
                )}

                <div
                  className={`relative max-w-[75%] sm:max-w-[65%] transition-all duration-200 ${isSelected ? 'z-10 scale-[1.02]' : ''}`}
                  onClick={(e) => {
                    if (isMe) {
                      e.stopPropagation();
                      setSelectedMessageId(isSelected ? null : msg.id);
                    }
                  }}
                >
                  {isSelected && isMe && (
                    <div className="absolute -top-10 right-0 bg-slate-800 text-white text-xs rounded-lg py-1.5 px-3 shadow-xl animate-in fade-in zoom-in-95 flex items-center gap-2 cursor-pointer hover:bg-red-600 transition-colors z-20 whitespace-nowrap" onClick={() => handleDeleteMessage(msg.id)}>
                      <Trash2 className="w-3 h-3" />
                      Supprimer
                    </div>
                  )}

                  <div className={`
                    px-4 py-2.5 shadow-sm text-sm break-words relative
                    ${isMe
                      ? 'bg-gradient-to-br from-red-600 to-pink-600 text-white rounded-2xl rounded-tr-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-2xl rounded-tl-sm border border-slate-100 dark:border-slate-700'
                    }
                    ${msg.messageType === 'IMAGE' ? 'p-1 bg-transparent border-none shadow-none' : ''}
                  `}>

                    {msg.messageType === 'IMAGE' && msg.imageUrl ? (
                      <div className="relative w-64 h-64 max-w-full rounded-xl overflow-hidden bg-black">
                        <Image src={msg.imageUrl} alt="Image partagée" fill className="object-contain" />
                      </div>
                    ) : (
                      msg.content
                    )}

                    <div className={`text-[10px] flex items-center justify-end gap-1 mt-1 opacity-70 ${isMe ? 'text-red-100' : 'text-slate-400'}`}>
                      <span>{formatTime(msg.createdAt)}</span>
                      {isMe && (
                        <span>
                          {msg.read ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ZONE DE SAISIE - Reste en bas grâce au flex-col */}
      <div className="flex-shrink-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-3 md:p-4 z-20">
        <div className="max-w-3xl mx-auto">
          {roomData.ad && messages.length < 2 && (
            <div className="mb-3 flex justify-center">
              <div className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 py-1 px-3 rounded-full flex items-center gap-1">
                <Tag className="w-3 h-3" />
                Sujet : {roomData.ad.title}
              </div>
            </div>
          )}

          {(!isSubscriptionLoading && !(subscriptionPlan || '').toLowerCase().includes('illim')) ? (
            <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-sm text-yellow-800 dark:text-yellow-200 max-w-3xl mx-auto">
              Le tchat en direct est réservé aux abonnés <strong>Illimité</strong>. <button onClick={() => router.push('/annonces/subscription')} className="underline ml-1">Voir les offres</button>
            </div>
          ) : (
            <form
              onSubmit={sendMessage}
              className="flex items-end gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-[26px] border border-transparent focus-within:border-slate-300 dark:focus-within:border-slate-700 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all shadow-sm"
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage || !isConnected}
                className="p-2.5 cursor-pointer rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex-shrink-0"
              >
                {uploadingImage ? (
                  <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ImageIcon className="w-5 cursor-pointer h-5" />
                )}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />

              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Écrivez votre message..."
                className="flex-1 max-h-32 py-3 px-2 bg-transparent border-none focus:ring-0 text-sm text-slate-900 dark:text-white placeholder-slate-400 resize-none scrollbar-hide"
                rows={1}
                style={{ minHeight: '44px' }}
              />

              <button
                type="submit"
                disabled={!newMessage.trim() || !isConnected}
                className={`p-2.5 cursor-pointer rounded-full flex-shrink-0 transition-all duration-200 transform ${newMessage.trim()
                  ? 'bg-red-500 text-white shadow-md hover:scale-105 hover:bg-red-600'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
              >
                <Send className="w-5 h-5 ml-0.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}