const crypto = require("crypto");

function key() {
  const k = process.env.SESSION_KEY;
  if (!k || k.length !== 64) throw new Error("SESSION_KEY must be 64 hex chars");
  return Buffer.from(k, "hex");
}

function seal(data) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(JSON.stringify(data), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64url");
}

function open(token) {
  const buf = Buffer.from(token, "base64url");
  const d = crypto.createDecipheriv("aes-256-gcm", key(), buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  const out = Buffer.concat([d.update(buf.subarray(28)), d.final()]);
  return JSON.parse(out.toString("utf8"));
}

function getSession(req) {
  const m = (req.headers.authorization || "").match(/^Bearer (.+)$/);
  if (!m) return null;
  try {
    const s = open(m[1]);
    return s.expires_at > Date.now() ? s : null;
  } catch {
    return null;
  }
}

module.exports = { seal, getSession };
