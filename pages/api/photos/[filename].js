import { readPhoto } from '../../../lib/cards';
import { photoTypes } from '../../../lib/photo';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.setHeader('Allow', 'GET, HEAD').status(405).end();
  }
  const { filename } = req.query;
  if (typeof filename !== 'string' || !/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(filename)) {
    return res.status(404).end();
  }

  try {
    const photo = await readPhoto(filename);
    res.setHeader('Content-Type', photoTypes[filename.split('.').pop()]);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).end(req.method === 'HEAD' ? undefined : photo);
  } catch (error) {
    return res.status(error.code === 'ENOENT' ? 404 : 500).end();
  }
}
