const { getSession } = require("../lib/session");

module.exports = async (req, res) => {
  const s = getSession(req);
  if (!s) return res.status(401).json({ error: "Not logged in" });

  const r = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=display_name,avatar_url", {
    headers: { Authorization: "Bearer " + s.access_token },
  });
  const j = await r.json();
  if (!r.ok || j.error?.code !== "ok") return res.status(401).json({ error: "TikTok session invalid" });
  res.json({ display_name: j.data.user.display_name, avatar_url: j.data.user.avatar_url });
};
