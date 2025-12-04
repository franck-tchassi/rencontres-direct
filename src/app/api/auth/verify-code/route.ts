// src/app/api/auth/verify-code/route.ts

// app/api/auth/verify-code/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email et code requis' },
        { status: 400 }
      );
    }

    // Rechercher le code - NE PAS LE MARQUER COMME UTILISÉ ICI
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        email: email.toLowerCase().trim(),
        code,
        type: 'PASSWORD_RESET',
        used: false, // Toujours vérifier qu'il n'est pas utilisé
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!verificationCode) {
      return NextResponse.json(
        { error: 'Code invalide ou expiré' },
        { status: 400 }
      );
    }

    // NE PAS marquer le code comme utilisé ici
    // On le marquera seulement lors de la réinitialisation du mot de passe

    return NextResponse.json({
      message: 'Code vérifié avec succès',
      valid: true,
    });

  } catch (error) {
    console.error('Verify code error:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}