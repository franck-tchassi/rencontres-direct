// vidsnap/src/app/api/user/subscription/route.ts


import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/authOptions';
// @ts-ignore
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
        return new NextResponse('Non autorisé', { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: {
                subscription: true
            }
        });

        if (!user) {
            return new NextResponse('Utilisateur non trouvé', { status: 404 });
        }

        // Vérification rapide de l'abonnement
        let isActive = false;

        if (user.subscription) {
            const now = new Date();
            isActive = user.subscription.status === 'active' && 
                      !user.subscription.canceledAt &&
                      user.subscription.currentPeriodEnd > now;
        }

        // Fallback pour la compatibilité
        if (!isActive && user.isSubscribed && user.subscriptionEndDate) {
            const now = new Date();
            isActive = user.subscriptionEndDate > now;
        }

        // Réponse minimaliste pour performance
        return NextResponse.json({
            isActive,
            plan: user.subscription?.planName || user.subscriptionPlan
        });

    } catch (error: any) {
        console.error('❌ SUBSCRIPTION_CHECK_ERROR:', error);
        // En cas d'erreur, on considère que l'utilisateur n'a pas d'abonnement actif
        return NextResponse.json({ 
            isActive: false,
            plan: null
        });
    } finally {
        await prisma.$disconnect();
    }
}