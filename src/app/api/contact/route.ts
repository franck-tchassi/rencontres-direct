// app/api/contact/route.ts

// app/api/contact/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { sendEmail } from '@/lib/nodemailer';
import { prisma } from '@/lib/prismadb';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return new NextResponse('Non autorisé', { status: 401 });
    }

    // ✅ VÉRIFICATION SIMPLIFIÉE
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        email: true,
        isSubscribed: true,
        subscriptionPlan: true,
        subscriptionEndDate: true,
        subscription: {
          where: {
            OR: [
              { status: 'active' },
              { status: 'trialing' }
            ],
            currentPeriodEnd: {
              gte: new Date()
            }
          }
        }
      }
    });

    if (!user) {
      return new NextResponse('Utilisateur non trouvé', { status: 404 });
    }

    // ✅ VÉRIFICATION ULTRA SIMPLE
    const now = new Date();
    let hasValidSubscription = false;

    // Cas 1: Abonnement via modèle Subscription
    if (user.subscription) {
      console.log('📦 Abonnement via modèle:', user.subscription);
      hasValidSubscription = true;
    }
    // Cas 2: Abonnement via champs legacy
    else if (user.isSubscribed && user.subscriptionPlan) {
      console.log('📦 Abonnement via legacy:', user.subscriptionPlan);
      hasValidSubscription = true;
    }
    // Cas 3: Aucun des deux
    else {
      console.log('❌ Aucun abonnement détecté');
      hasValidSubscription = false;
    }

    console.log('🔍 Résultat final:', { hasValidSubscription });

    if (!hasValidSubscription) {
      return new NextResponse(
        JSON.stringify({ 
          error: 'Abonnement requis'
        }),
        { status: 403 }
      );
    }

    const body = await request.json();
    const { 
      adId, 
      recipientName, 
      subject, 
      message, 
      senderEmail,
      senderName 
    } = body;

    // Validation des données
    if (!adId || !subject || !message || !senderEmail) {
      return new NextResponse(
        JSON.stringify({ error: 'Tous les champs obligatoires doivent être remplis' }),
        { status: 400 }
      );
    }

    // Récupérer l'annonce et l'email du propriétaire
    const ad = await prisma.ad.findUnique({
      where: { id: adId },
      include: {
        author: {
          select: {
            email: true,
            name: true
          }
        }
      }
    });

    if (!ad) {
      return new NextResponse(
        JSON.stringify({ error: 'Annonce non trouvée' }),
        { status: 404 }
      );
    }

    const recipientEmail = ad.author.email;

    // Template HTML pour l'email
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              line-height: 1.6; 
              color: #333; 
              max-width: 600px; 
              margin: 0 auto; 
              padding: 20px;
            }
            .header { 
              background: linear-gradient(135deg, #ef4444, #dc2626);
              color: white; 
              padding: 30px; 
              text-align: center; 
              border-radius: 10px 10px 0 0;
            }
            .content { 
              background: #f8fafc; 
              padding: 30px; 
              border-radius: 0 0 10px 10px;
              border: 1px solid #e2e8f0;
            }
            .message { 
              background: white; 
              padding: 20px; 
              border-radius: 8px; 
              border-left: 4px solid #ef4444;
              margin: 20px 0;
            }
            .footer { 
              text-align: center; 
              margin-top: 30px; 
              color: #64748b; 
              font-size: 14px;
            }
            .button { 
              display: inline-block; 
              background: #ef4444; 
              color: white; 
              padding: 12px 24px; 
              text-decoration: none; 
              border-radius: 6px; 
              margin: 10px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📧 Nouveau message de Rencontre Directe</h1>
            <p>Quelqu'un est intéressé par votre annonce !</p>
          </div>
          
          <div class="content">
            <h2>Bonjour ${ad.author.name} 👋</h2>
            <p>Vous avez reçu un nouveau message concernant votre annonce :</p>
            
            <div class="message">
              <p><strong>De:</strong> ${senderName} (${senderEmail})</p>
              <p><strong>Sujet:</strong> ${subject}</p>
              <p><strong>Message:</strong></p>
              <p style="white-space: pre-wrap;">${message}</p>
            </div>

            <div style="background: #f1f5f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>⚠️ Conseils de sécurité :</strong></p>
              <p>• Ne partagez jamais vos informations personnelles sensibles</p>
              <p>• Rencontrez-vous dans des lieux publics pour la première fois</p>
              <p>• Signalez tout comportement suspect à notre équipe</p>
            </div>

            <p>Pour répondre à ${senderName}, répondez simplement à cet email.</p>
            
            <a href="${process.env.NEXTAUTH_URL}/annonces" class="button">
              📋 Voir mes annonces
            </a>
          </div>
          
          <div class="footer">
            <p>© 2024 Rencontre Directe. Tous droits réservés.</p>
            <p><a href="${process.env.NEXTAUTH_URL}/privacy" style="color: #64748b;">Politique de confidentialité</a></p>
          </div>
        </body>
      </html>
    `;

    // Texte brut pour les clients email simples
    const emailText = `
Nouveau message de Rencontre Directe

Bonjour ${ad.author.name},

Vous avez reçu un nouveau message concernant votre annonce.

De: ${senderName} (${senderEmail})
Sujet: ${subject}

Message:
${message}

---
⚠️ Conseils de sécurité :
• Ne partagez jamais vos informations personnelles sensibles
• Rencontrez-vous dans des lieux publics pour la première fois
• Signalez tout comportement suspect à notre équipe

Pour répondre à ${senderName}, répondez simplement à cet email.

© 2024 Rencontre Directe. Tous droits réservés.
    `;

    // Envoi de l'email
    const result = await sendEmail({
      from: {
        name: 'Rencontre Directe',
        address: process.env.SMTP_FROM_EMAIL || 'noreply@rencontredirecte.com'
      },
      to: recipientEmail,
      subject: `📧 ${subject} - Rencontre Directe`,
      text: emailText,
      html: emailHtml,
      replyTo: senderEmail,
    });

    console.log('✅ Email envoyé avec succès:', {
      to: recipientEmail,
      from: senderEmail,
      adId: adId,
      messageId: result.messageId,
      subscriptionType: user.subscription ? 'model' : 'legacy',
      subscriptionPlan: user.subscription?.planName || user.subscriptionPlan
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Email envoyé avec succès',
      messageId: result.messageId
    });

  } catch (error: any) {
    console.error('❌ Erreur envoi email:', error);
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Erreur lors de l\'envoi de l\'email',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      }), 
      { status: 500 }
    );
  }
}