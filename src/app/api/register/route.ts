// vidsnap/src/app/api/register/route.ts

import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { prisma } from '@/lib/prismadb'; // Utilisez votre instance Prisma partagée

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, name, password } = body;

    // Validation de base - SEULEMENT ces 3 champs sont requis
    if (!email || !name || !password) {
      return new NextResponse('Name, email and password are required', { status: 400 });
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new NextResponse('Invalid email format', { status: 400 });
    }

    // Validation du mot de passe
    if (password.length < 6) {
      return new NextResponse('Password must be at least 6 characters', { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return new NextResponse('User with this email already exists', { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Création de l'utilisateur avec SEULEMENT les champs de base
    const user = await prisma.user.create({
      data: {
        email,
        name,
        hashedPassword,
        // Les autres champs restent null ou avec des valeurs par défaut
        hasCompletedOnboarding: false, // L'utilisateur devra compléter son profil
        age: null,
        gender: null,
        orientation: null,
        bio: null,
        country: null,
        city: null,
        image: null,
        phoneNumber: null,
      }
    });

    // Retournez l'utilisateur sans le mot de passe
    const { hashedPassword: _, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword);

  } catch (error: any) {
    console.error("REGISTRATION_ERROR", error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}