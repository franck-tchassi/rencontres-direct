//vidsnap/src/app/[locale]/(protedid)/layout.tsx

// app/[locale]/(protected)/layout.tsx
import { requireAuth } from '@/lib/auth-utils';
import ProtectedLayoutClient from './ProtectedLayoutClient';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth();
  
  return (
    <ProtectedLayoutClient session={session}>
      {children}
    </ProtectedLayoutClient>
  );
}