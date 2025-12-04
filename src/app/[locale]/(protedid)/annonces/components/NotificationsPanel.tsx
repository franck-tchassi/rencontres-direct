// vidsnap/src/app/[locale]/(protedid)/annonces/components/NotificationsPanel.tsx

"use client";

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChatBubbleLeftRightIcon, XMarkIcon } from '@/components/Icons';
import { BellIcon } from 'lucide-react';

export interface MessageNotification {
    id: string;
    roomId: string;
    adId: string;
    adTitle: string;
    senderName: string;
    senderId: string;
    senderImage?: string;
    message: string;
    timestamp: string;
    isRead: boolean;
}

interface NotificationsPanelProps {
    onNotificationClick: (notification: MessageNotification) => void;
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ onNotificationClick }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Récupérer les notifications avec TanStack Query
    const { data = { notifications: [], unreadCount: 0 }, refetch } = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const response = await fetch('/api/messages/notifications');
            if (!response.ok) throw new Error('Failed to fetch notifications');
            return response.json();
        },
        refetchInterval: 5000, // Rafraîchir toutes les 5 secondes
        staleTime: 0, // Toujours considérer les données comme obsolètes
        retry: 2,
    });

    const { notifications = [], unreadCount = 0 } = data;

    // Marquer une notification comme lue
    const markAsRead = async (notificationId: string) => {
        try {
            const response = await fetch(`/api/messages/notifications/${notificationId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
            });

            if (response.ok) {
                refetch(); // Rafraîchir les données via React Query
            }
        } catch (error) {
            console.error('❌ Erreur marquer comme lu:', error);
        }
    };

    // Marquer toutes les notifications comme lues
    const markAllAsRead = async () => {
        try {
            const response = await fetch('/api/messages/notifications', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
            });

            if (response.ok) {
                refetch(); // Rafraîchir les données via React Query
            }
        } catch (error) {
            console.error('❌ Erreur marquer tout comme lu:', error);
        }
    };

    // Gestionnaire de clic sur une notification
    const handleNotificationClick = (notification: MessageNotification) => {
        // Marquer comme lu si ce n'est pas déjà fait
        if (!notification.isRead) {
            markAsRead(notification.id);
        }

        // Fermer le panel
        setIsOpen(false);

        // Appeler le callback parent
        onNotificationClick(notification);
    };

    // Gestionnaire pour le bouton Actualiser
    const handleRefresh = () => {
        refetch();
    };

    const formatTime = (timestamp: string) => {
        const now = new Date();
        const messageDate = new Date(timestamp);
        const diffInMinutes = (now.getTime() - messageDate.getTime()) / (1000 * 60);
        const diffInHours = diffInMinutes / 60;
        const diffInDays = diffInHours / 24;

        if (diffInMinutes < 1) {
            return 'À l\'instant';
        } else if (diffInMinutes < 60) {
            return `Il y a ${Math.floor(diffInMinutes)} min`;
        } else if (diffInHours < 24) {
            return `Il y a ${Math.floor(diffInHours)}h`;
        } else if (diffInDays < 7) {
            return `Il y a ${Math.floor(diffInDays)}j`;
        } else {
            return messageDate.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short'
            });
        }
    };

    return (
        <div className="relative">
            {/* Bouton de notification */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors shadow-sm"
                aria-label="Notifications"
            >
                <BellIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                {/* Afficher le badge même avec 0 pour tester */}
                <span className={`absolute -top-2 -right-2 text-white text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center border-2 border-white dark:border-slate-700 shadow-lg z-50 transition-all ${unreadCount > 0 ? 'bg-red-500 animate-pulse' : 'bg-gray-400'
                    }`}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            </button>

            {/* Panel des notifications */}
            {isOpen && (
                <>
                    {/* Overlay pour fermer en cliquant à l'extérieur */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    <div className="absolute right-0 top-12 w-96 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 max-h-96 overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <BellIcon className="w-5 h-5" />
                                Notifications
                                {unreadCount > 0 && (
                                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                        {unreadCount} nouveau{unreadCount > 1 ? 'x' : ''}
                                    </span>
                                )}
                            </h3>

                            <div className="flex items-center gap-2">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                    >
                                        Tout lire
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
                                >
                                    <XMarkIcon className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Liste des notifications */}
                        <div className="flex-1 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                                    <ChatBubbleLeftRightIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p className="text-sm">Aucune notification</p>
                                    <p className="text-xs mt-1">Vous serez alerté des nouveaux messages</p>
                                </div>
                            ) : (
                                notifications.map((notification: MessageNotification) => (
                                    <div
                                        key={notification.id}
                                        onClick={() => handleNotificationClick(notification)}
                                        className={`p-4 border-b border-slate-100 dark:border-slate-700 last:border-b-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group ${!notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Avatar de l'expéditeur */}
                                            <div className="shrink-0">
                                                {notification.senderImage ? (
                                                    <img
                                                        src={notification.senderImage}
                                                        alt={notification.senderName}
                                                        className="w-10 h-10 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                                            {notification.senderName?.charAt(0).toUpperCase() || 'U'}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <p className="font-semibold text-slate-900 dark:text-white text-sm">
                                                        {notification.senderName}
                                                    </p>
                                                    <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0 ml-2">
                                                        {formatTime(notification.timestamp)}
                                                    </span>
                                                </div>

                                                <p className="text-slate-600 dark:text-slate-300 text-sm line-clamp-2 mb-1">
                                                    {notification.message}
                                                </p>

                                                <p className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-1">
                                                    <span>Sur:</span>
                                                    <span className="font-medium truncate">{notification.adTitle}</span>
                                                </p>
                                            </div>

                                            {!notification.isRead && (
                                                <div className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-2 animate-pulse"></div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        {notifications.length > 0 && (
                            <div className="p-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30">
                                <button
                                    onClick={handleRefresh}
                                    className="w-full text-center text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 py-1 hover:bg-slate-100 dark:hover:bg-slate-600 rounded transition-colors"
                                >
                                    Actualiser
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationsPanel;