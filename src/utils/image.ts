/** Scales width × height down to fit within maxEdge on the long side; never scales up. */
export const fitWithin = (width: number, height: number, maxEdge: number): { width: number; height: number } => {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
};

/**
 * A photo file → a JPEG data URL with its long edge at most maxEdge. Throws if the browser can't decode the file
 * (for example HEIC outside Safari).
 */
export const downscaleImage = async (file: File, maxEdge = 1600, quality = 0.82): Promise<string> => {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const { width, height } = fitWithin(bitmap.width, bitmap.height, maxEdge);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
};
