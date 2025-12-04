// vidsnap/src/app/[locale]/(protedid)/page.tsx

// app/[locale]/(protected)/annonces/page.tsx
import { requireOnboarding } from '@/lib/auth-utils';
import { prisma } from '@/lib/prismadb';
import AnnoncesClient from './AnnoncesClient';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AnnoncesPage(props: PageProps) {
  // Await the searchParams promise
  const searchParams = await props.searchParams;
  
  // Vérification côté serveur - redirige automatiquement si échec
  const { user } = await requireOnboarding();

  // Récupérer les données nécessaires côté serveur
  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
    select: {
      status: true,
      planName: true,
      currentPeriodEnd: true,
    }
  });

  const hasActiveSubscription = subscription?.status === 'active' && 
    new Date(subscription.currentPeriodEnd) > new Date();

  // Passer les données au client component
  return (
    <AnnoncesClient 
      user={user}
      hasActiveSubscription={hasActiveSubscription}
      createAdFromParams={searchParams.create === 'true'}
    />
  );
}