export default async function handler(req, res) {
  if (req.method !== 'GET') return res.setHeader('Allow', 'GET').status(405).end();
  await new Promise(resolve => setTimeout(resolve, 1200));
  res.setHeader('Cache-Control', 'no-store').json({ time: new Date().toISOString() });
}
