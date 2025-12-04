// src/app/api/auth/forgot-password/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';
import { sendEmail } from '@/lib/nodemailer';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email requis' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      // Pour la sécurité, on ne révèle pas si l'email existe
      return NextResponse.json({
        message: 'Si un compte existe avec cet email, vous recevrez un code de réinitialisation.'
      });
    }

    // Générer un code de 6 chiffres
    const code = crypto.randomInt(100000, 999999).toString();

    // Définir l'expiration (15 minutes)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Supprimer les anciens codes pour cet email
    await prisma.verificationCode.deleteMany({
      where: {
        email: email.toLowerCase().trim(),
        type: 'PASSWORD_RESET',
      },
    });

    // Créer le nouveau code
    await prisma.verificationCode.create({
      data: {
        email: email.toLowerCase().trim(),
        code,
        type: 'PASSWORD_RESET',
        expiresAt,
      },
    });

    // Envoyer l'email
    try {
      await sendEmail({
        to: email,
        from: process.env.SMTP_FROM_EMAIL,
        subject: 'Réinitialisation de votre mot de passe - Sexe Intense',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #dc2626, #ef4444); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .code { font-size: 32px; font-weight: bold; text-align: center; color: #dc2626; margin: 20px 0; }
              .warning { background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 5px; margin: 20px 0; }
              .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Sexe Intense</h1>
                <p>Réinitialisation de mot de passe</p>
              </div>
              <div class="content">
                <h2>Bonjour,</h2>
                <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
                <p>Utilisez le code de vérification suivant :</p>
                <div class="code">${code}</div>
                <p>Ce code expirera dans 15 minutes.</p>
                
                <div class="warning">
                  <strong>⚠️ Sécurité :</strong>
                  <p>Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email.</p>
                </div>
                
                <p>Cordialement,<br>L'équipe Sexe Intense</p>
              </div>
              <div class="footer">
                <p>© 2024 Sexe Intense. Tous droits réservés.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      });
    } catch (emailError) {
      console.error('Erreur envoi email:', emailError);
      // On ne révèle pas l'erreur d'envoi à l'utilisateur
    }

    return NextResponse.json({
      message: 'Si un compte existe avec cet email, vous recevrez un code de réinitialisation.'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}