// app/[locale]providers.tsx

"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProviderClient } from '@/locales/client';
import { SessionProvider } from "next-auth/react";
import React, { PropsWithChildren, useState } from 'react';
import { AuthProvider } from '@/context/context/AuthContext';
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/lib/uploadthing-client";
import { ChatProvider } from './ChatProvider'; // Import ajouté

const Providers = (props: PropsWithChildren<{ locale: string }>) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: false,
          },
        },
      })
  );

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProviderClient locale={props.locale}>
          <NextSSRPlugin
            routerConfig={extractRouterConfig(ourFileRouter)}
          />
          <AuthProvider>
            <ChatProvider> {/* ChatProvider ajouté ici */}
              {props.children}
            </ChatProvider>
          </AuthProvider>
        </I18nProviderClient>
      </QueryClientProvider>
    </SessionProvider>
  );
};

export default Providers;