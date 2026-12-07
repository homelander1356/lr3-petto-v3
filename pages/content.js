import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Oval } from 'react-loader-spinner';

export default function Content() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/server-time', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(data => setResult({ time: data.time }))
      .catch(error => {
        if (error.name !== 'AbortError') setResult({ error: true });
      });
    return () => controller.abort();
  }, [attempt]);

  function reload() {
    setResult(null);
    setAttempt(value => value + 1);
  }

  return (
    <>
      <Head><title>Загрузка</title></Head>
      <Link href="/">К объявлениям</Link>
      <h1>Загрузка</h1>
      <button type="button" disabled={!result} onClick={reload}>Загрузить ещё раз</button>
      <div aria-live="polite">
        {!result && (
          <div className="inline loading">
            <Oval
              width={30}
              height={30}
              color="#315e9d"
              secondaryColor="#e0e9f4"
              ariaLabel="Загрузка"
            />
            <span>Загрузка…</span>
          </div>
        )}
        {result?.time && (
          <p>Время сервера: {new Date(result.time).toLocaleTimeString('ru-RU')}</p>
        )}
        {result?.error && <p>Ошибка загрузки.</p>}
      </div>
    </>
  );
}
