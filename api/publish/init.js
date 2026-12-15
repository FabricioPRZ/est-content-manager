const { getSession } = require("../../lib/session");

module.exports = async (req, res) => {
  const s = getSession(req);
  if (!s) return res.status(401).json({ error: "Not logged in" });
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { caption = "", privacy_level = "SELF_ONLY", video_size } = req.body || {};
  const MAX_SINGLE = 64 * 1024 * 1024;
  if (!video_size || video_size > MAX_SINGLE) {
    return res.status(400).json({ error: "Video must be between 1 byte and 64 MB" });
  }

  const r = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: { Authorization: "Bearer " + s.access_token, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({
      post_info: { title: String(caption).slice(0, 150), privacy_level, disable_comment: false },
      source_info: { source: "FILE_UPLOAD", video_size, chunk_size: video_size, total_chunk_count: 1 },
    }),
  });
  const j = await r.json();
  if (j.error?.code !== "ok") return res.status(400).json({ error: j.error?.message || "Init failed" });

  res.json({ publish_id: j.data.publish_id, upload_url: j.data.upload_url });
};
