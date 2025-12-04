// src/app/api/auth/reset-password/route.ts

// app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prismadb';
import bcrypt from 'bcrypt';

export async function POST(request: NextRequest) {
  try {
    const { email, code, newPassword } = await request.json();

    if (!email || !code || !newPassword) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 6 caractères' },
        { status: 400 }
      );
    }

    // Vérifier le code (il ne doit pas être marqué comme utilisé)
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        email: email.toLowerCase().trim(),
        code,
        type: 'PASSWORD_RESET',
        used: false, // Important : vérifier qu'il n'est pas encore utilisé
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

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Mettre à jour le mot de passe
    await prisma.user.update({
      where: { email: email.toLowerCase().trim() },
      data: { hashedPassword },
    });

    // MAINTENANT marquer le code comme utilisé
    await prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { used: true },
    });

    // Marquer tous les autres codes pour cet email comme utilisés (nettoyage)
    await prisma.verificationCode.updateMany({
      where: {
        email: email.toLowerCase().trim(),
        type: 'PASSWORD_RESET',
        used: false,
        id: { not: verificationCode.id } // Exclure le code actuel
      },
      data: { used: true },
    });

    return NextResponse.json({
      message: 'Mot de passe réinitialisé avec succès',
    });

  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}