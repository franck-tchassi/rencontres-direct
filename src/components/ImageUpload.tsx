// vidsnap/src/components/ImageUpload.tsx

"use client";

import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { generateReactHelpers } from '@uploadthing/react';
import { CameraIcon, XMarkIcon } from '@/components/Icons';
import type { OurFileRouter } from '@/lib/uploadthing-client'; // Utilise la version CLIENT

const { useUploadThing } = generateReactHelpers<OurFileRouter>();

interface ImageUploadProps {
  onImageUpload: (url: string) => void;
  currentImage?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload, currentImage }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImage || null);
  
  const { startUpload, isUploading } = useUploadThing("profileImage", {
    onClientUploadComplete: (res) => {
      console.log('🎉 Upload réussi:', res);
      if (res && res[0]?.url) {
        onImageUpload(res[0].url);
      }
    },
    onUploadError: (error: Error) => {
      console.error('❌ Erreur upload:', error);
      setPreviewUrl(currentImage || null);
      alert(`Erreur: ${error.message}`);
    },
  });

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    try {
      await startUpload([file]);
    } catch (error) {
      console.error('💥 Erreur:', error);
      setPreviewUrl(currentImage || null);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 1,
    maxSize: 4 * 1024 * 1024,
  });

  const removeImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewUrl(null);
    onImageUpload('');
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all
          ${isDragActive 
            ? 'border-red-500 bg-red-50 dark:bg-red-900/20' 
            : 'border-slate-300 dark:border-slate-600 hover:border-red-400 dark:hover:border-red-500'
          }
          ${isUploading ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        {previewUrl ? (
          <div className="relative">
            <img 
              src={previewUrl} 
              alt="Preview" 
              className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-white dark:border-slate-800 shadow-lg"
            />
            {!isUploading && (
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto">
              <CameraIcon className="w-8 h-8 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isUploading ? 'Upload en cours...' : 'Ajouter une photo'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                PNG, JPG, WEBP jusqu'à 4MB
              </p>
            </div>
          </div>
        )}

        {isUploading && (
          <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 rounded-2xl flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto"></div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Upload...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;