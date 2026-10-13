import { storage, storageRef, uploadBytes, getDownloadURL } from '../firebase-storage';
import { deleteObject } from 'firebase/storage';

const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

export type ThemeImageUploadError =
  | 'FILE_TOO_LARGE'
  | 'INVALID_TYPE'
  | 'COMPRESSION_FAILED'
  | 'UPLOAD_FAILED';

export interface ThemeImageUploadResult {
  url: string;
}

/**
 * Compresses an image File to WebP via canvas before uploading.
 * Returns a Blob ready for Firebase Storage.
 */
async function compressImageToWebP(file: File, quality = 0.80): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      // Cap dimensions to 1920×1080 to keep storage costs low
      const maxW = 1920;
      const maxH = 1080;
      let { width, height } = img;
      if (width > maxW || height > maxH) {
        const ratio = Math.min(maxW / width, maxH / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error('canvas context unavailable')); return; }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) { reject(new Error('canvas toBlob returned null')); return; }
          if (blob.type === 'image/webp') { resolve(blob); return; }
          // Safari não gera WebP e devolvia PNG, grande demais para fotos. JPEG mantém o arquivo pequeno (B31).
          canvas.toBlob(
            (jpeg) => (jpeg ? resolve(jpeg) : reject(new Error('canvas toBlob returned null'))),
            'image/jpeg',
            0.82,
          );
        },
        'image/webp',
        quality,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('image load failed'));
    };

    img.src = objectUrl;
  });
}

/**
 * Validates, compresses and uploads a theme background image to Firebase Storage.
 * Returns the public download URL on success, or throws with a ThemeImageUploadError code.
 */
export async function uploadThemeBackground(
  userId: string,
  themeId: string,
  file: File,
): Promise<ThemeImageUploadResult> {
  // Validate type
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    const err = new Error('INVALID_TYPE') as Error & { code: ThemeImageUploadError };
    err.code = 'INVALID_TYPE';
    throw err;
  }

  // Validate size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    const err = new Error('FILE_TOO_LARGE') as Error & { code: ThemeImageUploadError };
    err.code = 'FILE_TOO_LARGE';
    throw err;
  }

  // Compress
  let blob: Blob;
  try {
    blob = await compressImageToWebP(file);
    if (blob.size > MAX_FILE_SIZE_BYTES || !['image/webp', 'image/jpeg', 'image/png'].includes(blob.type)) throw new Error('Invalid compressed image');
  } catch {
    const err = new Error('COMPRESSION_FAILED') as Error & { code: ThemeImageUploadError };
    err.code = 'COMPRESSION_FAILED';
    throw err;
  }

  // Upload
  try {
    // O nome do arquivo segue "bg.webp" por compatibilidade com as regras e fundos já salvos;
    // o tipo real vai no contentType.
    const path = `users/${userId}/themes/${themeId}/bg.webp`;
    const ref = storageRef(storage, path);
    const snapshot = await uploadBytes(ref, blob, { contentType: blob.type });
    const url = await getDownloadURL(snapshot.ref);
    return { url };
  } catch {
    const err = new Error('UPLOAD_FAILED') as Error & { code: ThemeImageUploadError };
    err.code = 'UPLOAD_FAILED';
    throw err;
  }
}

/**
 * Deletes a theme background from Firebase Storage.
 * Silently ignores "not found" errors (the file may never have been uploaded).
 */
export async function deleteThemeBackground(userId: string, themeId: string): Promise<void> {
  try {
    const path = `users/${userId}/themes/${themeId}/bg.webp`;
    const ref = storageRef(storage, path);
    await deleteObject(ref);
  } catch (err: unknown) {
    // storage/object-not-found is safe to ignore
    if ((err as { code?: string })?.code !== 'storage/object-not-found') throw err;
  }
}
