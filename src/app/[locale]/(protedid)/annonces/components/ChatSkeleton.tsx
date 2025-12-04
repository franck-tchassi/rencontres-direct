// components/ChatSkeleton.tsx
"use client";

export default function ChatSkeleton() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                {/* Header Skeleton */}
                <div className="mb-6">
                    <div className="inline-flex items-center space-x-2 mb-4">
                        <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse"></div>
                        <div className="w-24 h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse"></div>
                            <div>
                                <div className="w-32 h-6 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mb-2"></div>
                                <div className="w-48 h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Chat Box Skeleton */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg h-[70vh] flex flex-col">
                    {/* Messages Area Skeleton */}
                    <div className="flex-1 p-6 overflow-y-auto space-y-4">
                        {/* Message bubble 1 */}
                        <div className="flex justify-start">
                            <div className="w-48 h-12 bg-slate-100 dark:bg-slate-700 rounded-2xl rounded-bl-none animate-pulse"></div>
                        </div>

                        {/* Message bubble 2 */}
                        <div className="flex justify-end">
                            <div className="w-56 h-12 bg-red-100 dark:bg-red-900/20 rounded-2xl rounded-br-none animate-pulse"></div>
                        </div>

                        {/* Message bubble 3 */}
                        <div className="flex justify-start">
                            <div className="w-40 h-12 bg-slate-100 dark:bg-slate-700 rounded-2xl rounded-bl-none animate-pulse"></div>
                        </div>
                    </div>

                    {/* Input Area Skeleton */}
                    <div className="border-t border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-750">
                        <div className="flex gap-3">
                            <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
                            <div className="flex-1 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
                            <div className="w-24 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
