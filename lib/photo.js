import sharp from 'sharp';

export const photoTypes = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function detectPhoto(buffer) {
  try {
    const image = sharp(buffer, { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    const extension = format === 'jpeg' ? 'jpg' : format;
    if (!Object.hasOwn(photoTypes, extension)) return null;
    await image.stats();
    return { extension, type: photoTypes[extension] };
  } catch {
    return null;
  }
}
