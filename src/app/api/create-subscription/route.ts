// vidsnap/src/app/api/create-subscription/route.ts

import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getServerSession } from "next-auth/next";
import { authOptions } from '@/lib/authOptions';
// @ts-ignore
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as any,
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    return new NextResponse('Non autorisé', { status: 401 });
  }

  try {
    const { planName } = await request.json();

    console.log('🚀 Début création abonnement pour:', session.user.email, 'Plan:', planName);

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return new NextResponse('Utilisateur non trouvé', { status: 404 });
    }

    const priceId = planName === 'Illimité' 
        ? process.env.STRIPE_PRICE_ID_UNLIMITED 
        : process.env.STRIPE_PRICE_ID_ESSENTIAL;

    if (!priceId) {
      return new NextResponse('Configuration Stripe manquante', { status: 500 });
    }

    let stripeCustomerId = user.stripeCustomerId;
    if (!stripeCustomerId) {
      console.log('👤 Création nouveau client Stripe');
      const customer = await stripe.customers.create({
        email: session.user.email,
        name: session.user.name || '',
        metadata: { userId: String(user.id) }
      });
      stripeCustomerId = customer.id;

      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId }
      });
    }

    console.log('🔄 Création du Setup Intent...');
    const setupIntent = await stripe.setupIntents.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      metadata: {
        planName,
        userId: String(user.id)
      }
    });

    return NextResponse.json({
        setupIntentId: setupIntent.id,
        clientSecret: setupIntent.client_secret,
        customerId: stripeCustomerId,
        priceId: priceId
    });

  } catch (error: any) {
    console.error("❌ STRIPE_ERROR:", error);
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Erreur lors de la création de l\'abonnement',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      }), 
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}