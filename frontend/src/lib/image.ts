const MAX_EDGE = 2400;
const KEEP_BELOW = 1.5 * 1024 * 1024;

/**
 * Shrinks a photo before upload. Phone cameras produce 5–12 MB files, which are over
 * the API's 5 MB limit and the 4.5 MB request limit of serverless hosts.
 */
export async function prepareImage(file: File): Promise<File> {
  if (file.size <= KEEP_BELOW) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.86));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    // Let the API judge a file the browser cannot read.
    return file;
  }
}
