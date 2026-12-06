/* Đăng nhập, phiên làm việc, OTP email, 2FA (TOTP) và PIN quản trị. */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('./db');

const COOKIE = 'hv_sess';
const SESSION_DAYS = 30;
const sha256 = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const rid = (n = 16) => crypto.randomBytes(n).toString('base64url');
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim().replace(/\s+/g, ' ');
const newUid = () => 'u_' + crypto.randomBytes(5).toString('hex');

/* ---------- Giới hạn số lần thử (chống dò mật khẩu) ---------- */
const hits = new Map();
/** true nếu vượt quá `max` lần trong `win` mili giây cho khoá `key`. */
function limited(key, max, win) {
  const now = Date.now(); const h = (hits.get(key) || []).filter(t => now - t < win);
  h.push(now); hits.set(key, h);
  return h.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 36e5)) hits.delete(k); }, 6e5).unref();

/* ---------- Mật khẩu ---------- */
const hashPw = pw => bcrypt.hash(String(pw), 11);
const checkPw = (pw, h) => h ? bcrypt.compare(String(pw), h) : Promise.resolve(false);
const pwOk = pw => typeof pw === 'string' && pw.length >= 8 && pw.length <= 128 && /[A-Za-z]/.test(pw) && /\d/.test(pw);

/* ---------- Phiên ---------- */
function cookieOpts(req) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure ? '; Secure' : ''}`;
}
async function startSession(req, res, user) {
  const tok = rid(32);
  await db.q('INSERT INTO sessions (token, user_id, expires_at, ua) VALUES ($1,$2, now() + $3::interval, $4)', [sha256(tok), user.id, SESSION_DAYS + ' days', String(req.headers['user-agent'] || '').slice(0, 200)]);
  await db.q('UPDATE users SET last_login = now() WHERE id = $1', [user.id]);
  res.setHeader('Set-Cookie', `${COOKIE}=${tok}; ${cookieOpts(req)}`);
}
async function endSession(req, res) {
  const tok = readCookie(req);
  if (tok) await db.q('DELETE FROM sessions WHERE token = $1', [sha256(tok)]);
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}
function readCookie(req) {
  const c = req.headers.cookie || ''; const m = c.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  return m ? m[1] : null;
}
/** Middleware: gắn req.user và req.sess nếu có phiên hợp lệ. */
async function loadUser(req, res, next) {
  try {
    const tok = readCookie(req);
    if (tok) {
      const r = await db.one(`SELECT s.token, s.twofa_ok, s.pin_ok, s.last_seen, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = $1 AND s.expires_at > now()`, [sha256(tok)]);
      if (r) {
        req.sess = { token: r.token, twofa_ok: r.twofa_ok, pin_ok: r.pin_ok, last_seen: r.last_seen };
        req.user = r;
        // Phiên quản trị tự khoá PIN sau 15 phút không thao tác.
        if (r.role === 'admin' && r.pin_ok && Date.now() - new Date(r.last_seen).getTime() > 15 * 60e3) {
          req.sess.pin_ok = false; await db.q('UPDATE sessions SET pin_ok = false WHERE token = $1', [r.token]);
        }
        if (Date.now() - new Date(r.last_seen).getTime() > 60e3) db.q('UPDATE sessions SET last_seen = now() WHERE token = $1', [r.token]).catch(() => {});
      }
    }
    next();
  } catch (e) { next(e); }
}
/** Quản trị viên đã qua đủ 2 lớp (mật khẩu + mã 2FA) và đã mở khoá PIN. */
const isAdmin = req => !!(req.user && req.user.role === 'admin' && req.user.admin_status === 'active' && req.sess && req.sess.twofa_ok && req.sess.pin_ok);

/** Thông tin tài khoản trả cho giao diện (không bao giờ kèm mật khẩu, khoá 2FA, PIN). */
const publicMe = u => u && ({ uid: u.uid, name: u.name, email: u.email, phone: u.phone, cc: u.cc, mkt: u.mkt, via: u.via, created: new Date(u.created_at).getTime(), role: u.role, adminRole: u.admin_role || null });

/* ---------- OTP email ---------- */
async function createOtp(target, purpose, data = {}) {
  const code = String(crypto.randomInt(100000, 1000000));
  const id = rid(12);
  await db.q(`DELETE FROM otps WHERE expires_at < now() - interval '1 day'`);
  await db.q('INSERT INTO otps (id, target, purpose, code_hash, data, expires_at) VALUES ($1,$2,$3,$4,$5, now() + interval \'10 minutes\')', [id, target, purpose, sha256(id + code), data]);
  return { id, code };
}
/** Kiểm tra mã; tối đa 5 lần nhập sai. Trả về bản ghi nếu đúng. */
async function checkOtp(id, code, purpose) {
  const r = await db.one('SELECT * FROM otps WHERE id = $1 AND purpose = $2', [String(id || ''), purpose]);
  if (!r || new Date(r.expires_at) < new Date() || r.tries >= 5) return null;
  if (sha256(r.id + String(code || '').trim()) !== r.code_hash) { await db.q('UPDATE otps SET tries = tries + 1 WHERE id = $1', [r.id]); return null; }
  await db.q('UPDATE otps SET verified = true WHERE id = $1', [r.id]);
  return r;
}
/** Dùng mã đã xác minh đúng một lần (ví dụ để tạo tài khoản). */
async function consumeOtp(id, purpose) {
  const r = await db.one('DELETE FROM otps WHERE id = $1 AND purpose = $2 AND verified = true AND expires_at > now() - interval \'20 minutes\' RETURNING *', [String(id || ''), purpose]);
  return r;
}

/* ---------- 2FA theo chuẩn TOTP (Google Authenticator, Microsoft Authenticator…) ---------- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32enc(buf) { let bits = 0, val = 0, out = ''; for (const b of buf) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } } if (bits > 0) out += B32[(val << (5 - bits)) & 31]; return out; }
function b32dec(s) { let bits = 0, val = 0; const out = []; for (const c of s.replace(/=+$/, '').toUpperCase()) { const i = B32.indexOf(c); if (i < 0) continue; val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } } return Buffer.from(out); }
function totpAt(secret, step) {
  const key = b32dec(secret); const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', key).update(msg).digest(); const o = h[h.length - 1] & 15;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1e6)).padStart(6, '0');
}
const newTotpSecret = () => b32enc(crypto.randomBytes(20));
function totpOk(secret, code) {
  const c = String(code || '').replace(/\s/g, ''); if (!/^\d{6}$/.test(c) || !secret) return false;
  const s = Math.floor(Date.now() / 30000);
  return [-1, 0, 1].some(d => crypto.timingSafeEqual(Buffer.from(totpAt(secret, s + d)), Buffer.from(c)));
}
const totpUrl = (secret, email) => `otpauth://totp/${encodeURIComponent('Họa Vân:' + email)}?secret=${secret}&issuer=${encodeURIComponent('Họa Vân')}&digits=6&period=30`;

module.exports = { COOKIE, sha256, rid, norm, newUid, limited, hashPw, checkPw, pwOk, startSession, endSession, loadUser, isAdmin, publicMe, createOtp, checkOtp, consumeOtp, newTotpSecret, totpOk, totpUrl, totpAt };
