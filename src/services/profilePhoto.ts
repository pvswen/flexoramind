import { storage, storageRef, uploadBytes, getDownloadURL } from '../firebase-storage';
import { isProfilePhotoUrl } from './userDocument';

const MAX_INPUT_BYTES = 5 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 1024 * 1024;

export async function uploadProfilePhoto(uid: string, source: string): Promise<string> {
  if (isProfilePhotoUrl(source)) return source;
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(source) || source.length > MAX_INPUT_BYTES * 1.4) {
    throw new Error('Envie uma imagem JPG, PNG ou WebP de até 5 MB.');
  }
  const input = await (await fetch(source)).blob();
  if (input.size > MAX_INPUT_BYTES) throw new Error('Imagem muito grande. Máximo 5 MB.');
  const bitmap = await createImageBitmap(input);
  try {
    const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível preparar a foto.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      result => result ? resolve(result) : reject(new Error('Não foi possível comprimir a foto.')),
      'image/jpeg', 0.85,
    ));
    if (blob.size > MAX_OUTPUT_BYTES) throw new Error('Foto muito grande após compressão.');
    const reference = storageRef(storage, `profile-photos/${uid}.jpg`);
    await uploadBytes(reference, blob, { contentType: 'image/jpeg', cacheControl: 'private,max-age=3600' });
    return getDownloadURL(reference);
  } finally {
    bitmap.close();
  }
}
