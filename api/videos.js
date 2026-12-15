const { getSession } = require("../lib/session");

module.exports = async (req, res) => {
  const s = getSession(req);
  if (!s) return res.status(401).json({ error: "Not logged in" });

  const r = await fetch(
    "https://open.tiktokapis.com/v2/video/list/?fields=id,title,view_count,like_count,comment_count,share_count",
    {
      method: "POST",
      headers: { Authorization: "Bearer " + s.access_token, "Content-Type": "application/json" },
      body: JSON.stringify({ max_count: 20 }),
    }
  );
  const j = await r.json();
  if (j.error?.code !== "ok") return res.status(502).json({ error: j.error?.message || "TikTok error" });
  res.json({ videos: j.data.videos || [] });
};
