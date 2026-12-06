/* Ảnh/tệp tải lên: giao diện gửi ảnh dạng data URL; server tách ra lưu riêng và thay bằng đường dẫn /api/files/<id>. */
const crypto = require('crypto');
const db = require('./db');

const MAX = 6 * 1024 * 1024;                 // tối đa 6 MB mỗi tệp
const OK_MIME = /^(image\/(png|jpe?g|webp|gif)|application\/pdf)$/;

/** Duyệt sâu một object, lưu mọi data URL thành tệp và thay bằng đường dẫn. */
async function extract(value, ownerId, scope = 'public', depth = 0) {
  if (depth > 12 || value == null) return value;
  if (typeof value === 'string') {
    if (value.length < 64 || !value.startsWith('data:')) return value;
    const m = value.match(/^data:([a-z0-9.+\/-]+);base64,(.+)$/i);
    if (!m || !OK_MIME.test(m[1].toLowerCase())) return '';
    const bytes = Buffer.from(m[2], 'base64');
    if (bytes.length > MAX) return '';
    const id = crypto.createHash('sha256').update(bytes).digest('base64url').slice(0, 24);
    await db.q('INSERT INTO files (id, owner_id, scope, mime, bytes) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING', [id, ownerId || null, scope, m[1].toLowerCase(), bytes]);
    return '/api/files/' + id;
  }
  if (Array.isArray(value)) { const out = []; for (const v of value) out.push(await extract(v, ownerId, scope, depth + 1)); return out; }
  if (typeof value === 'object') { const out = {}; for (const k of Object.keys(value)) out[k] = await extract(value[k], ownerId, scope, depth + 1); return out; }
  return value;
}

/** GET /api/files/:id — tệp riêng của shop (giấy tờ KYC) chỉ chủ shop và quản trị xem được. */
async function serve(req, res, { ownsShop, isAdmin }) {
  const f = await db.one('SELECT mime, scope, bytes FROM files WHERE id = $1', [req.params.id]);
  if (!f) return res.status(404).end();
  if (f.scope !== 'public') {
    const sid = f.scope.replace(/^shop:/, '');
    if (!isAdmin(req) && !(await ownsShop(req, sid))) return res.status(403).end();
    res.setHeader('Cache-Control', 'private, max-age=600');
  } else res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Content-Type', f.mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(f.bytes);
}

module.exports = { extract, serve };
