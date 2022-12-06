export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ pong: true, url: req.url, time: new Date().toISOString() });
}
