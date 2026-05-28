export default async function handler(req, res) {
  // Redirect permanently (308) to the new clean detail endpoint
  const target = req.url.replace('/anime-detail', '/detail');
  res.writeHead(308, { 'Location': target, 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'moved', message: `Endpoint dipindahkan ke ${target}` }));
}
