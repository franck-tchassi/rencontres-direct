
// vidsnap/src/app/api/ads/[id]/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prismadb';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(
  request: Request,
  context: RouteContext  // ✅ Utiliser context au lieu de destructuring direct
) {
  try {
    // ✅ CORRECTION : Attendre les params
    const { id } = await context.params;
    
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return new NextResponse('Non autorisé', { status: 401 });
    }

    const adId = id;

    // Vérifier que l'annonce appartient à l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });

    if (!user) {
      return new NextResponse('Utilisateur non trouvé', { status: 404 });
    }

    const ad = await prisma.ad.findUnique({
      where: { id: adId },
      select: { authorId: true }
    });

    if (!ad) {
      return new NextResponse('Annonce non trouvée', { status: 404 });
    }

    if (ad.authorId !== user.id) {
      return new NextResponse('Non autorisé à supprimer cette annonce', { status: 403 });
    }

    // Supprimer l'annonce
    await prisma.ad.delete({
      where: { id: adId }
    });

    console.log('✅ Annonce supprimée:', adId);

    return NextResponse.json({
      success: true,
      message: 'Annonce supprimée avec succès'
    });

  } catch (error: any) {
    console.error('❌ Erreur suppression annonce:', error);
    return new NextResponse(
      JSON.stringify({
        error: 'Erreur lors de la suppression de l\'annonce'
      }),
      { status: 500 }
    );
  }
}

export async function GET(
  request: Request,
  context: RouteContext  // ✅ Même correction pour GET
) {
  try {
    // ✅ CORRECTION : Attendre les params
    const { id } = await context.params;
    
    const adId = id;

    const ad = await prisma.ad.findUnique({
      where: { id: adId },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            age: true,
            gender: true,
            orientation: true,
            bio: true,
            image: true,
            country: true,
            city: true,
            emailVerified: true,
          }
        }
      }
    });

    if (!ad) return new NextResponse('Annonce non trouvée', { status: 404 });

    return NextResponse.json(ad);
  } catch (error: any) {
    console.error('❌ Erreur fetching ad by id:', error);
    return new NextResponse(JSON.stringify({ error: 'Erreur lors de la récupération de l\'annonce' }), { status: 500 });
  }
}