// types.d.ts ou en haut de LoomRecorder.tsx
declare class ImageCapture {
  constructor(videoTrack: MediaStreamTrack);
  grabFrame(): Promise<ImageBitmap>;
}
