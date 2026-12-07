import { del, list, put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const cards = path.join(process.cwd(), 'data', 'cards');
const uploads = path.join(process.cwd(), 'data', 'uploads');

function useBlob() {
  const configured = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  if (process.env.VERCEL && !configured) {
    throw new Error('Для проекта не подключён Vercel Blob');
  }
  return configured;
}

export async function listCards() {
  if (!useBlob()) {
    await mkdir(cards, { recursive: true });
    const files = (await readdir(cards)).filter(file => file.endsWith('.json'));
    const values = await Promise.all(files.map(async filename => {
      const contents = await readFile(path.join(cards, filename), 'utf8');
      return JSON.parse(contents);
    }));
    return values.sort(newestFirst);
  }

  const values = [];
  let cursor;
  do {
    const page = await list({ prefix: 'sokolov-lr3/cards/', cursor });
    const entries = await Promise.all(page.blobs.map(async blob => {
      const response = await fetch(blob.url, { cache: 'no-store' });
      if (!response.ok) throw new Error('Не удалось прочитать объявление');
      return response.json();
    }));
    values.push(...entries);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return values.sort(newestFirst);
}

function newestFirst(left, right) {
  return right.createdAt.localeCompare(left.createdAt);
}

export async function addCard(details, photo, format) {
  const id = randomUUID();
  const filename = id + '.' + format.extension;
  const entry = { id, ...details, createdAt: new Date().toISOString() };
  if (useBlob()) {
    const uploaded = await put('sokolov-lr3/photos/' + filename, photo, {
      access: 'public', contentType: format.type
    });
    entry.photo = uploaded.url;
    try {
      await put('sokolov-lr3/cards/' + id + '.json', JSON.stringify(entry), {
        access: 'public', contentType: 'application/json'
      });
    } catch (error) {
      await del(uploaded.url).catch(console.error);
      throw error;
    }
  } else {
    await mkdir(cards, { recursive: true });
    await mkdir(uploads, { recursive: true });
    const imagePath = path.join(uploads, filename);
    const temporary = path.join(cards, id + '.tmp');
    entry.photo = '/api/photos/' + filename;
    try {
      await writeFile(imagePath, photo, { flag: 'wx' });
      await writeFile(temporary, JSON.stringify(entry, null, 2), { flag: 'wx' });
      await rename(temporary, path.join(cards, id + '.json'));
    } catch (error) {
      await Promise.allSettled([
        rm(temporary, { force: true }),
        rm(imagePath, { force: true })
      ]);
      throw error;
    }
  }
  return entry;
}

export function readPhoto(filename) {
  return readFile(path.join(uploads, filename));
}
