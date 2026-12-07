import formidable from 'formidable';
import { createWriteStream } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { addCard, listCards } from '../../lib/cards';
import { detectPhoto } from '../../lib/photo';

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    try {
      return res.json(await listCards());
    } catch (error) {
      console.error(error);
      return res.status(503).json({ error: 'Не удалось загрузить объявления.' });
    }
  }
  if (req.method !== 'POST') {
    return res.setHeader('Allow', 'GET, POST').status(405).end();
  }
  if (!req.headers['content-type']?.startsWith('multipart/form-data;')) {
    return res.status(415).json({ error: 'Загрузите фотографию через форму.' });
  }

  const directory = await mkdtemp(path.join(tmpdir(), 'lost-animal-'));
  const filename = path.join(directory, 'photo');
  try {
    let fields;
    let files;
    try {
      const form = formidable({
        maxFiles: 1,
        maxFileSize: 4 * 1024 * 1024,
        maxFields: 3,
        maxFieldsSize: 2048,
        fileWriteStreamHandler: () => createWriteStream(filename)
      });
      [fields, files] = await form.parse(req);
    } catch (error) {
      const status = error.httpCode === 413 ? 413 : 400;
      return res.status(status).json({
        error: 'Проверьте поля и размер фотографии (до 4 МБ).'
      });
    }
    const name = fields.name?.[0]?.trim();
    const place = fields.place?.[0]?.trim();
    const email = fields.email?.[0]?.trim();
    if (!name || name.length > 70 || !place || place.length > 160 || !files.photo?.[0]) {
      return res.status(400).json({
        error: 'Введите кличку, место пропажи и добавьте фотографию.'
      });
    }
    if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      return res.status(400).json({ error: 'Проверьте email владельца.' });
    }

    const photo = await readFile(filename);
    const format = await detectPhoto(photo);
    if (!format) {
      return res.status(400).json({
        error: 'Не удалось прочитать фото. Выберите JPEG, PNG или WebP до 50 Мп.'
      });
    }
    const details = email ? { name, place, email } : { name, place };
    return res.status(201).json(await addCard(details, photo, format));
  } catch (error) {
    console.error(error);
    return res.status(503).json({ error: 'Не удалось сохранить объявление.' });
  } finally {
    await rm(directory, { recursive: true, force: true }).catch(console.error);
  }
}
