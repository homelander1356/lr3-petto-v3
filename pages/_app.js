import Head from 'next/head';
import '../styles.css';

export default function App({ Component, pageProps }) {
  return (
    <main>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Component {...pageProps} />
    </main>
  );
}
