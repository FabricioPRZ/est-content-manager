const { seal } = require("../../lib/session");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { code, redirect_uri } = req.body || {};
  if (!code || !redirect_uri) return res.status(400).json({ error: "Missing code" });

  const r = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY,
      client_secret: process.env.TIKTOK_CLIENT_SECRET,
      code,
      grant_type: "authorization_code",
      redirect_uri,
    }),
  });
  const t = await r.json();
  if (!r.ok || !t.access_token) {
    return res.status(400).json({ error: t.error_description || t.error || "Token exchange failed" });
  }

  const session = seal({
    access_token: t.access_token,
    open_id: t.open_id,
    expires_at: Date.now() + t.expires_in * 1000 - 60000,
  });
  res.status(200).json({ session });
};
