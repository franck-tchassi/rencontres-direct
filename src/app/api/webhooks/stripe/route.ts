// vidsnap/src/app/api/webhooks/stripe/route.ts



import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
// @ts-ignore
import { PrismaClient } from '@prisma/client';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as any ,
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
const prisma = new PrismaClient();

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature') as string;

  let event: Stripe.Event;

  try {
    if (!signature || !webhookSecret) return new NextResponse('Missing signature or secret', { status: 400 });
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error: any) {
    console.error(`Webhook Error: ${error.message}`);
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = (invoice as any).subscription as string;

        if (subscriptionId) {
          const subscriptionResponse = await stripe.subscriptions.retrieve(subscriptionId);
          const subscription = subscriptionResponse as any;

          const userId = subscription.metadata.userId;
          const planName = subscription.metadata.planName || 'Essentiel';

          // Sécurisation des dates
          const startTime = subscription.current_period_start 
            ? new Date(subscription.current_period_start * 1000) 
            : new Date();
          
          const endTime = subscription.current_period_end 
            ? new Date(subscription.current_period_end * 1000) 
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // +30 jours par défaut

          if (userId) {
            // Mise à jour ou création du modèle Subscription
            await prisma.subscription.upsert({
              where: { stripeSubscriptionId: subscriptionId },
              create: {
                userId: userId,
                stripeSubscriptionId: subscriptionId,
                stripeCustomerId: (invoice as any).customer as string,
                status: subscription.status,
                planName: planName,
                priceId: subscription.items.data[0]?.price.id || '',
                currentPeriodStart: startTime,
                currentPeriodEnd: endTime,
                cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
              },
              update: {
                status: subscription.status,
                currentPeriodStart: startTime,
                currentPeriodEnd: endTime,
                cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
              }
            });

            // Mise à jour de l'User
            await prisma.user.update({
              where: { id: userId },
              data: {
                isSubscribed: true,
                subscriptionPlan: planName,
                stripeSubscriptionId: subscriptionId,
                subscriptionEndDate: endTime
              }
            });
            console.log(`✅ [Webhook] Abonnement activé/renouvelé pour User ${userId}`);
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as any;
        const userId = subscription.metadata.userId;

        if (userId) {
          // Sécurisation des dates
          const startTime = subscription.current_period_start 
            ? new Date(subscription.current_period_start * 1000) 
            : new Date();
          
          const endTime = subscription.current_period_end 
            ? new Date(subscription.current_period_end * 1000) 
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

          // Mise à jour du modèle Subscription
          await prisma.subscription.update({
            where: { stripeSubscriptionId: subscription.id },
            data: {
              status: subscription.status,
              planName: subscription.metadata.planName || 'Essentiel',
              currentPeriodStart: startTime,
              currentPeriodEnd: endTime,
              cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
            }
          });

          // Mise à jour de l'User (si besoin de refléter un changement de plan)
          await prisma.user.update({
            where: { id: userId },
            data: {
              isSubscribed: subscription.status === 'active',
              subscriptionPlan: subscription.metadata.planName,
              subscriptionEndDate: endTime
            }
          });
          console.log(`🔄 [Webhook] Abonnement mis à jour pour User ${userId}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        const userId = subscription.metadata.userId;

        if (userId) {
          // Mise à jour du modèle Subscription
          await prisma.subscription.update({
            where: { stripeSubscriptionId: subscription.id },
            data: {
              status: 'canceled',
              canceledAt: new Date(),
            }
          });

          // Mise à jour de l'User
          await prisma.user.update({
            where: { id: userId },
            data: {
              isSubscribed: false,
              subscriptionPlan: null,
            }
          });
          console.log(`❌ [Webhook] Abonnement résilié pour User ${userId}`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = (invoice as any).subscription as string;
        
        if (subscriptionId) {
           const subscriptionResponse = await stripe.subscriptions.retrieve(subscriptionId);
           const subscription = subscriptionResponse as any;
           const userId = subscription.metadata.userId;
           
           if (userId) {
             // Mettre à jour le statut dans Subscription
             await prisma.subscription.update({
                where: { stripeSubscriptionId: subscriptionId },
                data: { status: subscription.status } // souvent 'past_due' ou 'unpaid'
             });
             
             // Mettre à jour l'User
             await prisma.user.update({
                where: { id: userId },
                data: { isSubscribed: false }
             });
             console.log(`⚠️ [Webhook] Paiement échoué pour User ${userId}`);
           }
        }
        break;
      }
    }
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}