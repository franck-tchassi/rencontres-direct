// vidsnap/src/lib/uploadthing.ts
import { createUploadthing, type FileRouter } from "uploadthing/next";

// Vérification des variables d'environnement
if (!process.env.UPLOADTHING_SECRET) {
  throw new Error("UPLOADTHING_SECRET manquant dans les variables d'environnement");
}

if (!process.env.UPLOADTHING_APP_ID) {
  throw new Error("UPLOADTHING_APP_ID manquant dans les variables d'environnement");
}

const f = createUploadthing();

export const ourFileRouter = {
  profileImage: f({ 
    image: { 
      maxFileSize: "4MB", 
      maxFileCount: 1 
    }
  })
  .middleware(async () => {
    console.log('🔑 Clés utilisées:', {
      appId: process.env.UPLOADTHING_APP_ID,
      secretPresent: !!process.env.UPLOADTHING_SECRET
    });
    return { userId: "user" };
  })
  .onUploadComplete(async ({ file }) => {
    console.log("✅ Upload réussi avec App ID:", process.env.UPLOADTHING_APP_ID);
    console.log("📁 URL fichier:", file.url);
    return { fileUrl: file.url };
  }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;