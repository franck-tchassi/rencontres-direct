// vidsnap/src/app/api/confirm-subscription/route.ts


import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getServerSession } from "next-auth/next";
// @ts-ignore
import { PrismaClient } from '@prisma/client';
import { authOptions } from '@/lib/authOptions';

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-11-17.clover' as any,
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    return new NextResponse('Non autorisé', { status: 401 });
  }

  try {
    const { setupIntentId, priceId, planName = 'Essentiel', promoCode } = await request.json();

    console.log('🔄 Finalisation de l\'abonnement pour:', session.user.email, 'Promo:', promoCode);

    // Récupérer le Setup Intent
    const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);
    
    if (!setupIntent.payment_method) {
      throw new Error('Aucune méthode de paiement attachée au Setup Intent');
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user || !user.stripeCustomerId) {
      throw new Error('Utilisateur ou customer Stripe non trouvé');
    }

    // Mettre à jour le customer Stripe
    await stripe.customers.update(user.stripeCustomerId, {
      email: session.user.email,
      name: user.name || session.user.name || 'Client',
      invoice_settings: {
        default_payment_method: setupIntent.payment_method as string,
      },
      metadata: {
        userId: String(user.id),
        userEmail: session.user.email
      }
    });

    // Attacher la méthode de paiement au client
    await stripe.paymentMethods.attach(setupIntent.payment_method as string, {
      customer: user.stripeCustomerId,
    });

    // Configuration de l'abonnement de base
    const subscriptionData: any = {
      customer: user.stripeCustomerId,
      items: [{ price: priceId }],
      payment_settings: {
        payment_method_types: ['card'],
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        planName: planName,
        userId: String(user.id),
        userEmail: session.user.email,
        promoCode: promoCode || ''
      }
    };

    // LOGIQUE CORRIGÉE POUR APPLICATION IMMÉDIATE DU CODE PROMO
    if (promoCode && planName === 'Illimité') {
      try {
        // L'ID de votre Promotion Code Stripe
        const specificPromoCodeId = 'promo_1SWJDLAkgFpt9TxPbgCMO4hT';
        
        // On récupère l'objet PromotionCode pour obtenir l'ID du Coupon sous-jacent
        // CAST 'AS ANY' AJOUTÉ ICI POUR CORRIGER L'ERREUR TS
        const promotionCodeObj = await stripe.promotionCodes.retrieve(specificPromoCodeId) as any;
        
        if (promotionCodeObj.coupon && promotionCodeObj.active) {
             // IMPORTANT : On utilise 'discounts' avec l'ID du coupon.
             // Cela force Stripe à appliquer la réduction sur la facture immédiate (le premier mois).
             subscriptionData.discounts = [{ coupon: promotionCodeObj.coupon.id }];
             console.log('🎯 Coupon appliqué immédiatement:', promotionCodeObj.coupon.id);
        } else {
             // Fallback
             subscriptionData.promotion_code = specificPromoCodeId;
        }
      } catch (e) {
        console.error('Erreur lors de la récupération du coupon:', e);
        // Fallback simple si la récupération échoue
        subscriptionData.promotion_code = 'promo_1SWJDLAkgFpt9TxPbgCMO4hT';
      }
    }

    const subscriptionResponse = await stripe.subscriptions.create(subscriptionData);
    const subscription = subscriptionResponse as any;

    console.log('✅ Abonnement Stripe créé:', subscription.id, 'Avec promo:', !!promoCode);

    // Sécurisation des dates pour éviter "Invalid Date"
    const startTime = subscription.current_period_start 
      ? new Date(subscription.current_period_start * 1000) 
      : new Date();
    
    const endTime = subscription.current_period_end 
      ? new Date(subscription.current_period_end * 1000) 
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // +30 jours par défaut

    // 1. Créer l'enregistrement Subscription en base
    await prisma.subscription.create({
      data: {
        userId: user.id,
        stripeSubscriptionId: subscription.id,
        stripeCustomerId: user.stripeCustomerId,
        status: subscription.status,
        planName: planName,
        priceId: priceId,
        currentPeriodStart: startTime,
        currentPeriodEnd: endTime,
        cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
        promoCode: promoCode // Enregistrer quel code a été utilisé
      }
    });

    // 2. Mettre à jour l'User
    if (subscription.status === 'active') {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          isSubscribed: true,
          subscriptionPlan: planName,
          stripeSubscriptionId: subscription.id,
          subscriptionEndDate: endTime,
          promoCode: promoCode
        }
      });
      console.log('✅ Utilisateur et Subscription mis à jour');
    }

    return NextResponse.json({
      subscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodEnd: subscription.current_period_end,
      customerEmail: session.user.email,
      withPromo: !!promoCode
    });

  } catch (error: any) {
    console.error("❌ CONFIRM_SUBSCRIPTION_ERROR:", error);
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Erreur lors de la confirmation de l\'abonnement',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      }), 
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}