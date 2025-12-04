import { createUploadthing, type FileRouter } from "uploadthing/next";

// Vérification du token
if (!process.env.UPLOADTHING_TOKEN) {
  throw new Error("UPLOADTHING_TOKEN manquant dans les variables d'environnement");
}

console.log('✅ Configuration UploadThing chargée avec token');

const f = createUploadthing();

export const ourFileRouter = {
  profileImage: f({ 
    image: { 
      maxFileSize: "4MB", 
      maxFileCount: 1 
    }
  })
  .middleware(async () => {
    return { userId: "server" };
  })
  .onUploadComplete(async ({ file }) => {
    console.log("✅ Upload réussi:", file.url);
    return { fileUrl: file.url };
  }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;