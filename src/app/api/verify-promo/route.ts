// vidsnap/src/app/api/verify-promo/route.ts

import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as any,
});

export async function POST(request: Request) {
  try {
    const { promoCode } = await request.json();

    if (!promoCode) {
      return NextResponse.json({ valid: false });
    }

    // Recherche du code promotionnel dans Stripe
    const promotionCodes = await stripe.promotionCodes.list({
      code: promoCode,
      active: true,
      limit: 1,
    });

    if (promotionCodes.data.length === 0) {
      return NextResponse.json({ valid: false });
    }

    // Cast to any to avoid "Property 'coupon' does not exist on type 'PromotionCode'" error
    const promo = promotionCodes.data[0] as any;

    return NextResponse.json({ 
      valid: true,
      couponId: promo.coupon?.id,
      percentOff: promo.coupon?.percent_off,
      amountOff: promo.coupon?.amount_off
    });

  } catch (error) {
    console.error('Error verifying promo code:', error);
    return NextResponse.json({ valid: false }, { status: 500 });
  }
}