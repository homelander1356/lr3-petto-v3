import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';

export default function LostAnimal() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const photo = data.get('photo');
    setMessage('');
    setSaved(false);
    if (photo.size > 4 * 1024 * 1024) {
      setMessage('Фотография должна быть не больше 4 МБ.');
      return;
    }
    setSaving(true);
    try {
      const response = await fetch('/api/cards', { method: 'POST', body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      form.reset();
      setSaved(true);
    } catch (error) {
      setMessage(error.message || 'Не удалось сохранить объявление.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Head><title>Добавить объявление</title></Head>
      <Link href="/">К объявлениям</Link>
      <h1>Добавить объявление</h1>
      <form className="fields" onSubmit={submit}>
        <label>
          Кличка
          <input name="name" required maxLength={70} />
        </label>
        <label>
          Где потерялось
          <input name="place" required maxLength={160} />
        </label>
        <label>
          Email владельца (необязательно)
          <input type="email" name="email" maxLength={254} />
        </label>
        <label>
          Фотография
          <input
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp"
            required
          />
        </label>
        <button disabled={saving}>{saving ? 'Сохранение…' : 'Добавить'}</button>
      </form>
      {message && <p role="alert">{message}</p>}
      {saved && <p role="status">Объявление добавлено.</p>}
    </>
  );
}
