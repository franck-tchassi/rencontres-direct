import { User } from "@prisma/client";

// types/chat.ts
export interface ChatMessage {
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

export interface SendMessageData {
  roomId: string;
  content: string;
  messageType?: 'TEXT' | 'IMAGE' | 'SYSTEM';
  imageUrl?: string;
  adData?: {
    id: string;
    title: string;
    imageUrls: string[];
    link: string;
  };
}