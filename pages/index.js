import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import examples from '../public/animals.json';

export default function Home() {
  const [cards, setCards] = useState(examples);
  const [position, setPosition] = useState(0);
  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const currentName = localStorage.getItem('nickname') || '';
    setName(currentName);
    setSavedName(currentName);
    fetch('/api/cards')
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(added => setCards([...added, ...examples]))
      .catch(() => setError('Не удалось загрузить добавленные объявления.'));
  }, []);

  function saveName(event) {
    event.preventDefault();
    const value = name.trim();
    if (!value) return;
    localStorage.setItem('nickname', value);
    setSavedName(value);
  }

  function signOut() {
    localStorage.removeItem('nickname');
    setSavedName('');
    setName('');
  }

  function turnCard(step) {
    setPosition(index => (index + step + cards.length) % cards.length);
  }

  const card = cards[position];
  let ownerLink = '';
  if (card.email) {
    const recipient = encodeURIComponent(card.email).replace('%40', '@');
    const subject = encodeURIComponent('Потерянное животное: ' + card.name);
    let message = 'Здравствуйте! Кажется, я нашёл вашего питомца.';
    if (savedName) message += '\n' + savedName;
    ownerLink = 'mailto:' + recipient + '?subject=' + subject;
    ownerLink += '&body=' + encodeURIComponent(message);
  }

  return (
    <>
      <Head><title>Пропавшие животные</title></Head>
      <h1>Пропавшие животные</h1>
      <p>Соколов Вадим Дмитриевич, 23ВВИ1</p>
      <p className="inline">
        <Link href="/lost-animal">Добавить объявление</Link>
        <Link href="/content">Индикатор загрузки</Link>
      </p>
      {savedName ? (
        <p>{savedName} <button type="button" onClick={signOut}>Выйти</button></p>
      ) : (
        <form className="inline" onSubmit={saveName}>
          <label>
            Ваше имя{' '}
            <input
              value={name}
              onChange={event => setName(event.target.value)}
              required
              maxLength={70}
            />
          </label>
          <button>Сохранить</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      <article className="notice">
        <img src={card.photo} alt={card.name} />
        <h2>{card.name}</h2>
        <p>{card.place}</p>
        {ownerLink && <a href={ownerLink}>Написать владельцу</a>}
      </article>
      <div className="inline">
        <button type="button" onClick={() => turnCard(-1)}>Назад</button>
        <span>{position + 1} из {cards.length}</span>
        <button type="button" onClick={() => turnCard(1)}>Далее</button>
      </div>
    </>
  );
}
