// vidsnap/src/app/api/upload/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { UTApi } from 'uploadthing/server';

const utapi = new UTApi();

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return new NextResponse('Non autorisé', { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return new NextResponse('Fichier manquant', { status: 400 });
    }

    // Upload vers UploadThing
    const response = await utapi.uploadFiles(file);
    
    // La réponse peut être un objet unique ou un tableau (même pour un seul fichier parfois)
    const result = Array.isArray(response) ? response[0] : response;

    if (result.error) {
      console.error('UTApi Error:', result.error);
      throw new Error(result.error.message);
    }

    if (!result.data?.url) {
      console.error('UTApi Response missing URL:', result);
      throw new Error('Erreur lors de l\'upload: URL manquante');
    }

    return NextResponse.json({ 
      success: true, 
      fileUrl: result.data.url,
      fileName: result.data.name
    });

  } catch (error: any) {
    console.error('❌ UPLOAD_ERROR:', error);
    return new NextResponse(
      JSON.stringify({ 
        error: 'Erreur lors de l\'upload de l\'image',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      }), 
      { status: 500 }
    );
  }
}