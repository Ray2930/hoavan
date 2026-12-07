/* Họa Vân — máy chủ web: phục vụ giao diện (thư mục site/) và API (/api/...). */
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const compression = require('compression');
const db = require('./db');
const A = require('./auth');
const S = require('./state');
const O = require('./orders');
const pay = require('./pay');
const mail = require('./mail');
const files = require('./files');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(compression());

/* ---------- Bảo mật chung ---------- */
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  res.setHeader('Content-Security-Policy', "object-src 'none'; base-uri 'self'; frame-ancestors 'self'; upgrade-insecure-requests");
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  next();
});

/* Cổng thanh toán gọi về (không có cookie, không có header riêng) — đặt trước kiểm tra CSRF. */
app.get('/api/pay/momo/return', wrap(O.momoReturn));
app.post('/api/pay/momo/ipn', express.json({ limit: '64kb' }), wrap(O.momoIpn));
app.get('/api/pay/vnpay/return', wrap(O.vnpayReturn));
app.get('/api/pay/vnpay/ipn', wrap(O.vnpayIpn));

app.use('/api', express.json({ limit: '15mb' }));
app.use('/api', A.loadUser);
/* Chống CSRF: mọi yêu cầu thay đổi dữ liệu phải kèm header X-HV (trình duyệt không cho trang lạ gửi header này). */
app.use('/api', (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  if (req.headers['x-hv'] !== '1') return res.status(403).json({ error: 'csrf' });
  next();
});

function wrap(fn) { return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next); }
const ip = req => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
const needUser = (req, res) => { if (!req.user) { res.status(401).json({ error: 'login' }); return false; } return true; };
const needAdmin = (req, res) => { if (!A.isAdmin(req)) { res.status(403).json({ error: 'admin' }); return false; } return true; };
const audit = (req, action, detail = {}) => db.q('INSERT INTO audit (user_id, who, action, detail) VALUES ($1,$2,$3,$4)', [req.user ? req.user.id : null, req.user ? req.user.email || req.user.name : ip(req), action, detail]).catch(() => {});
const emailOk = e => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(String(e || ''));

/* ---------- Thông tin chung ---------- */
app.get('/api/health', wrap(async (req, res) => { await db.q('SELECT 1'); res.json({ ok: true, ver: S.ver() }); }));
app.get('/api/config', (req, res) => res.json({ pay: pay.config(), google: process.env.GOOGLE_CLIENT_ID || null, mail: mail.enabled, devOtp: !mail.enabled, demo: process.env.DEMO_DATA === '1' }));
app.get('/api/state', wrap(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.query.v && +req.query.v === S.ver() && req.query.u === (req.user ? req.user.uid : '')) return res.json({ same: true, ver: S.ver() });
  res.json(await S.buildState(req));
}));
app.post('/api/sync', wrap(async (req, res) => {
  const r = await S.applySync(req, req.body);
  const st = await S.buildState(req); st.rejected = r.rejected;
  res.json(st);
}));
app.post('/api/gem', wrap(async (req, res) => {
  if (!needUser(req, res)) return;
  if (A.limited('gem:' + req.user.id, 60, 36e5)) return res.status(429).json({ error: 'rate' });
  const r = await S.gemChange(req.user.id, req.body.n, req.body.why); S.bump();
  const d = await S.getDoc(req.user.id);
  res.json(Object.assign({ gem: d.gem, gemLog: d.gem_log }, r || {}));
}));
app.get('/api/files/:id', wrap((req, res) => files.serve(req, res, { ownsShop: S.ownsShop, isAdmin: A.isAdmin })));

/* ---------- Tài khoản ---------- */
app.post('/api/auth/otp', wrap(async (req, res) => {
  const purpose = ['register', 'shop', 'reset'].includes(req.body.purpose) ? req.body.purpose : 'register';
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!emailOk(email)) return res.status(400).json({ error: 'email' });
  if (A.limited('otp-ip:' + ip(req), 12, 36e5) || A.limited('otp:' + email, 5, 36e5)) return res.status(429).json({ error: 'rate' });
  const taken = await db.one('SELECT id FROM users WHERE email = $1', [email]);
  if (purpose === 'register' && taken) return res.status(409).json({ error: 'acc_exists' });
  if (purpose === 'reset' && !taken) return res.json({ id: crypto.randomBytes(12).toString('base64url') }); // không tiết lộ email có tồn tại hay không
  const { id, code } = await A.createOtp(email, purpose, { phone: String(req.body.phone || '').replace(/[^\d]/g, '').slice(0, 15), cc: String(req.body.cc || '+84').slice(0, 5) });
  let sent = false;
  try { sent = await mail.sendOtp(email, code, purpose); } catch (e) { console.error('Gửi email lỗi:', e.message); }
  res.json({ id, sent, dev: sent ? undefined : code });
}));
app.post('/api/auth/otp/verify', wrap(async (req, res) => {
  const r = await A.checkOtp(req.body.id, req.body.code, req.body.purpose || 'register');
  res.json({ ok: !!r });
}));
app.post('/api/auth/register', wrap(async (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim().replace(/\s+/g, ' ');
  if (name.length < 3 || name.length > 30) return res.status(400).json({ error: 'name' });
  if (!A.pwOk(b.pw)) return res.status(400).json({ error: 'pw_rule' });
  const pend = await db.one(`SELECT target FROM otps WHERE id = $1 AND purpose = 'register' AND verified = true`, [String(b.otpId || '')]);
  if (!pend) return res.status(400).json({ error: 'otp' });
  const dup = await db.one('SELECT 1 FROM users WHERE name_norm = $1 OR email = $2', [A.norm(name), pend.target]);
  if (dup) return res.status(409).json({ error: 'acc_exists' });
  const otp = await A.consumeOtp(b.otpId, 'register');
  if (!otp) return res.status(400).json({ error: 'otp' });
  const email = otp.target;
  const u = await db.one('INSERT INTO users (uid, name, name_norm, email, phone, cc, pw_hash, mkt) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
    [A.newUid(), name, A.norm(name), email, (otp.data.cc || '+84') + ' ' + (otp.data.phone || ''), otp.data.cc || '+84', await A.hashPw(b.pw), !!b.mkt]);
  const myV = ['HG10', 'FREESHIP', 'TET27', 'NEWGEM', 'FS15'];
  const data = { myV, ref: { code: '', used: '' } };
  const rc = String(b.ref || '').trim().toUpperCase();
  let refOk = false;
  if (/^HV[A-Z0-9]{3,10}$/.test(rc)) { const owner = await db.one(`SELECT user_id FROM user_docs WHERE data->'ref'->>'code' = $1`, [rc]); if (owner) { refOk = true; data.ref.used = rc; myV.push('REF30'); } }
  await db.q('INSERT INTO user_docs (user_id, data) VALUES ($1,$2)', [u.id, data]);
  if (refOk) await S.gemChange(u.id, 2000, 'Mã giới thiệu ' + rc);
  await A.startSession(req, res, u);
  S.bump();
  res.json({ ok: true, me: A.publicMe(u), refOk });
}));
async function findLogin(id) {
  const s = String(id || '').trim(); const digits = s.replace(/\D/g, '').replace(/^0/, '').replace(/^84/, '');
  return (await db.one('SELECT * FROM users WHERE name_norm = $1 OR email = $2', [A.norm(s), s.toLowerCase()]))
    || (digits.length >= 8 ? await db.one(`SELECT * FROM users WHERE regexp_replace(phone, '\\D', '', 'g') LIKE $1 ORDER BY id LIMIT 1`, ['%' + digits]) : null);
}
app.post('/api/auth/login', wrap(async (req, res) => {
  const id = String(req.body.id || '').trim();
  if (A.limited('login-ip:' + ip(req), 30, 15 * 60e3) || A.limited('login:' + A.norm(id), 8, 15 * 60e3)) return res.status(429).json({ error: 'login_locked' });
  const u = await findLogin(id);
  if (!u) return res.status(401).json({ error: 'login_nouser' });
  if (!u.pw_hash || !(await A.checkPw(req.body.pw, u.pw_hash))) { audit(req, 'login_fail', { id }); return res.status(401).json({ error: 'login_badpw' }); }
  if (u.role === 'admin' && u.admin_status !== 'active') return res.status(403).json({ error: 'disabled' });
  await A.startSession(req, res, u);
  S.bump();
  res.json({ ok: true, me: A.publicMe(u), needTotp: u.role === 'admin' && u.totp_on, needTotpSetup: u.role === 'admin' && !u.totp_on, needPin: u.role === 'admin', hasPin: !!u.pin_hash });
}));
app.post('/api/auth/logout', wrap(async (req, res) => { await A.endSession(req, res); res.json({ ok: true }); }));
app.post('/api/auth/google', wrap(async (req, res) => {
  const cid = process.env.GOOGLE_CLIENT_ID; if (!cid) return res.status(400).json({ error: 'google_off' });
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(String(req.body.credential || '')), { signal: AbortSignal.timeout(10000) });
  const t = await r.json();
  if (!r.ok || t.aud !== cid || String(t.email_verified) !== 'true' || !emailOk(t.email)) return res.status(401).json({ error: 'google_bad' });
  const email = t.email.toLowerCase();
  let u = await db.one('SELECT * FROM users WHERE email = $1', [email]);
  if (!u) {
    let name = String(t.name || email.split('@')[0]).trim().slice(0, 30); if (name.length < 3) name = email.split('@')[0].slice(0, 30);
    if (await db.one('SELECT 1 FROM users WHERE name_norm = $1', [A.norm(name)])) name = (name.slice(0, 24) + ' ' + crypto.randomInt(100, 999));
    u = await db.one(`INSERT INTO users (uid, name, name_norm, email, via) VALUES ($1,$2,$3,$4,'google') RETURNING *`, [A.newUid(), name, A.norm(name), email]);
    await db.q('INSERT INTO user_docs (user_id, data) VALUES ($1,$2)', [u.id, { myV: ['HG10', 'FREESHIP', 'TET27', 'NEWGEM', 'FS15'] }]);
  }
  if (u.role === 'admin') return res.status(403).json({ error: 'admin_password_only' });
  await A.startSession(req, res, u); S.bump();
  res.json({ ok: true, me: A.publicMe(u) });
}));
app.post('/api/auth/reset', wrap(async (req, res) => {
  const otp = await A.consumeOtp(req.body.otpId, 'reset');
  if (!otp) return res.status(400).json({ error: 'otp' });
  if (!A.pwOk(req.body.pw)) return res.status(400).json({ error: 'pw_rule' });
  const u = await db.one('UPDATE users SET pw_hash = $2 WHERE email = $1 RETURNING id', [otp.target, await A.hashPw(req.body.pw)]);
  if (u) await db.q('DELETE FROM sessions WHERE user_id = $1', [u.id]);
  res.json({ ok: !!u });
}));
app.post('/api/auth/password', wrap(async (req, res) => {
  if (!needUser(req, res)) return;
  if (req.user.pw_hash && !(await A.checkPw(req.body.old, req.user.pw_hash))) return res.status(401).json({ error: 'login_badpw' });
  if (!A.pwOk(req.body.pw)) return res.status(400).json({ error: 'pw_rule' });
  await db.q('UPDATE users SET pw_hash = $2 WHERE id = $1', [req.user.id, await A.hashPw(req.body.pw)]);
  await db.q('DELETE FROM sessions WHERE user_id = $1 AND token <> $2', [req.user.id, req.sess.token]);
  res.json({ ok: true });
}));
app.post('/api/auth/delete', wrap(async (req, res) => {
  if (!needUser(req, res)) return;
  if (req.user.role === 'admin') return res.status(400).json({ error: 'admin' });
  if (req.user.pw_hash && !(await A.checkPw(req.body.pw, req.user.pw_hash))) return res.status(401).json({ error: 'login_badpw' });
  const open = await db.one(`SELECT count(*)::int AS n FROM orders WHERE buyer_id = $1 AND status IN ('pending','toship','shipping','return')`, [req.user.id]);
  if (open.n) return res.status(409).json({ error: 'open_orders', n: open.n });
  await db.q(`UPDATE orders SET data = jsonb_set(data, '{buyer}', '"(đã xoá)"') WHERE buyer_id = $1`, [req.user.id]);
  await db.q('DELETE FROM users WHERE id = $1', [req.user.id]);
  await A.endSession(req, res); S.bump();
  res.json({ ok: true });
}));
app.patch('/api/me', wrap(async (req, res) => {
  if (!needUser(req, res)) return;
  const b = req.body || {}; const sets = []; const vals = [req.user.id];
  if (b.phone != null) { vals.push(String(b.phone).replace(/[^\d+ ]/g, '').slice(0, 20)); sets.push('phone = $' + vals.length); }
  if (b.cc != null) { vals.push(String(b.cc).slice(0, 5)); sets.push('cc = $' + vals.length); }
  if (b.mkt != null) { vals.push(!!b.mkt); sets.push('mkt = $' + vals.length); }
  if (sets.length) await db.q(`UPDATE users SET ${sets.join(', ')} WHERE id = $1`, vals);
  S.bump();
  res.json({ ok: true, me: A.publicMe(await db.one('SELECT * FROM users WHERE id = $1', [req.user.id])) });
}));

/* ---------- Quản trị: 2FA, PIN, nhân sự ---------- */
app.post('/api/auth/totp/setup', wrap(async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'admin' });
  if (req.user.totp_on) return res.status(400).json({ error: 'already' });
  const secret = A.newTotpSecret();
  await db.q('UPDATE users SET totp_secret = $2 WHERE id = $1', [req.user.id, secret]);
  res.json({ secret, url: A.totpUrl(secret, req.user.email) });
}));
app.post('/api/auth/totp/verify', wrap(async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'admin' });
  if (A.limited('totp:' + req.user.id, 6, 10 * 60e3)) return res.status(429).json({ error: 'rate' });
  const u = await db.one('SELECT totp_secret, totp_on FROM users WHERE id = $1', [req.user.id]);
  if (!A.totpOk(u.totp_secret, req.body.code)) { audit(req, '2fa_fail'); return res.status(401).json({ error: '2fa' }); }
  if (!u.totp_on) await db.q('UPDATE users SET totp_on = true WHERE id = $1', [req.user.id]);
  await db.q('UPDATE sessions SET twofa_ok = true WHERE token = $1', [req.sess.token]);
  audit(req, 'admin_login'); S.bump();
  res.json({ ok: true, hasPin: !!req.user.pin_hash });
}));
app.post('/api/auth/pin', wrap(async (req, res) => {
  if (!req.user || req.user.role !== 'admin' || !req.sess.twofa_ok) return res.status(403).json({ error: 'admin' });
  const pin = String(req.body.pin || '');
  if (!/^\d{4}$/.test(pin)) return res.status(400).json({ error: 'pin' });
  if (A.limited('pin:' + req.user.id, 5, 15 * 60e3)) { await db.q('DELETE FROM sessions WHERE token = $1', [req.sess.token]); return res.status(429).json({ error: 'pin_locked' }); }
  if (!req.user.pin_hash) {
    if (/^(\d)\1{3}$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin)) return res.status(400).json({ error: 'pin_easy' });
    await db.q('UPDATE users SET pin_hash = $2 WHERE id = $1', [req.user.id, await A.hashPw(pin)]);
  } else if (!(await A.checkPw(pin, req.user.pin_hash))) return res.status(401).json({ error: 'pin_bad' });
  await db.q('UPDATE sessions SET pin_ok = true, last_seen = now() WHERE token = $1', [req.sess.token]);
  S.bump();
  res.json({ ok: true });
}));
app.post('/api/auth/lock', wrap(async (req, res) => { if (req.sess) await db.q('UPDATE sessions SET pin_ok = false WHERE token = $1', [req.sess.token]); res.json({ ok: true }); }));
app.get('/api/auth/session', wrap(async (req, res) => {
  const u = req.user; res.setHeader('Cache-Control', 'no-store');
  res.json({ me: A.publicMe(u), admin: u && u.role === 'admin' ? { twofa: !!req.sess.twofa_ok, totpOn: !!u.totp_on, pin: !!req.sess.pin_ok, hasPin: !!u.pin_hash, role: u.admin_role } : null });
}));
const ADMIN_ROLES = ['super', 'ops', 'cs', 'mkt', 'fin'];
app.get('/api/admin/users', wrap(async (req, res) => {
  if (!needAdmin(req, res)) return;
  res.json(await db.all(`SELECT uid, name, email, admin_role AS role, admin_status AS st, totp_on, created_at, last_login FROM users WHERE role = 'admin' ORDER BY id`));
}));
app.post('/api/admin/users', wrap(async (req, res) => {
  if (!needAdmin(req, res) || req.user.admin_role !== 'super') return res.headersSent || res.status(403).json({ error: 'super' });
  const email = String(req.body.email || '').trim().toLowerCase(); const name = String(req.body.name || '').trim().slice(0, 30);
  const role = ADMIN_ROLES.includes(req.body.role) ? req.body.role : 'cs';
  if (!emailOk(email) || name.length < 3) return res.status(400).json({ error: 'input' });
  if (await db.one('SELECT 1 FROM users WHERE email = $1 OR name_norm = $2', [email, A.norm(name)])) return res.status(409).json({ error: 'acc_exists' });
  const temp = crypto.randomBytes(9).toString('base64url') + '7a';
  const u = await db.one(`INSERT INTO users (uid, name, name_norm, email, pw_hash, role, admin_role) VALUES ($1,$2,$3,$4,$5,'admin',$6) RETURNING uid`, [A.newUid(), name, A.norm(name), email, await A.hashPw(temp), role]);
  audit(req, 'admin_user_add', { email, role }); S.bump();
  res.json({ ok: true, uid: u.uid, tempPassword: temp });
}));
app.patch('/api/admin/users/:uid', wrap(async (req, res) => {
  if (!needAdmin(req, res) || req.user.admin_role !== 'super') return res.headersSent || res.status(403).json({ error: 'super' });
  if (req.params.uid === req.user.uid) return res.status(400).json({ error: 'self' });
  const b = req.body || {};
  if (b.role && ADMIN_ROLES.includes(b.role)) await db.q(`UPDATE users SET admin_role = $2 WHERE uid = $1 AND role = 'admin'`, [req.params.uid, b.role]);
  if (b.st && ['active', 'disabled'].includes(b.st)) { await db.q(`UPDATE users SET admin_status = $2 WHERE uid = $1 AND role = 'admin'`, [req.params.uid, b.st]); if (b.st === 'disabled') await db.q('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE uid = $1)', [req.params.uid]); }
  if (b.reset2fa) await db.q(`UPDATE users SET totp_on = false, totp_secret = NULL, pin_hash = NULL WHERE uid = $1 AND role = 'admin'`, [req.params.uid]);
  audit(req, 'admin_user_edit', Object.assign({ uid: req.params.uid }, b)); S.bump();
  res.json({ ok: true });
}));
app.get('/api/admin/audit', wrap(async (req, res) => {
  if (!needAdmin(req, res)) return;
  res.json(await db.all('SELECT who, action, detail, at FROM audit ORDER BY id DESC LIMIT 300'));
}));
app.get('/api/admin/payments', wrap(async (req, res) => {
  if (!needAdmin(req, res)) return;
  res.json(await db.all('SELECT id, grp, provider, amount, status, created_at, updated_at FROM payments ORDER BY created_at DESC LIMIT 500'));
}));
app.post('/api/admin/pay/:grp/confirm', wrap(async (req, res) => {
  if (!needAdmin(req, res)) return;
  let p = await db.one(`SELECT id FROM payments WHERE grp = $1 AND provider = 'bank' AND status <> 'paid' ORDER BY created_at DESC LIMIT 1`, [req.params.grp]);
  if (!p) { const os = await db.all(`SELECT total FROM orders WHERE grp = $1 AND status = 'unpaid'`, [req.params.grp]); if (!os.length) return res.status(404).json({ error: 'not_found' }); p = await db.one(`INSERT INTO payments (id, grp, provider, amount) VALUES ($1,$1,'bank',$2) ON CONFLICT (id) DO UPDATE SET provider = 'bank' RETURNING id`, [req.params.grp + '-bank', os.reduce((a, r) => a + +r.total, 0)]); }
  await O.markPaid(p.id, 'admin:' + req.user.email, 'bank');
  audit(req, 'pay_confirm', { grp: req.params.grp });
  res.json({ ok: true });
}));

/* ---------- Người bán: mở shop ---------- */
app.post('/api/shops', wrap(async (req, res) => {
  if (!needUser(req, res)) return;
  const b = req.body || {};
  const otp = await A.consumeOtp(b.otpId, 'shop');
  if (!otp && req.user.role !== 'admin') return res.status(400).json({ error: 'otp' });
  const n = (await db.one('SELECT count(*)::int AS n FROM shops WHERE owner_id = $1', [req.user.id])).n;
  if (n >= 3) return res.status(409).json({ error: 'max_shops' });
  const a = b.account || {};
  const name = String(a.name || '').trim().slice(0, 60);
  if (name.length < 3 || /chính hãng|official|mall/i.test(name)) return res.status(400).json({ error: 'name' });
  const id = 'u-' + Date.now().toString(36) + crypto.randomBytes(2).toString('hex');
  const account = { pl: String(a.pl || 'hcm').slice(0, 10), name, kind: ['hkd', 'dn', 'htx'].includes(a.kind) ? a.kind : 'hkd', owner: String(a.owner || '').slice(0, 80), since: new Date().getFullYear(), follow: 0, resp: 100, rate: 5.0, addr: String(a.addr || '').slice(0, 200) };
  await db.q('INSERT INTO shops (id, owner_id, account) VALUES ($1,$2,$3)', [id, req.user.id, account]);
  const priv = await files.extract({ profile: { [id]: Object.assign({}, b.profile || {}, { email: otp ? otp.target : (b.profile || {}).email }) }, docs: { [id]: Object.assign({}, b.docs || {}, { t: Date.now() }) }, pin: { [id]: String(b.pin || '').slice(0, 6) } }, req.user.id, 'shop:' + id);
  const pub = await files.extract(b.logo ? { decor: { [id]: { logo: b.logo } } } : {}, req.user.id, 'public');
  await db.q('INSERT INTO shop_docs (shop_id, pub, priv) VALUES ($1,$2,$3)', [id, pub, priv]);
  await db.q(`UPDATE admin_doc SET pub = jsonb_set(pub, '{kyc}', COALESCE(pub->'kyc','{}'::jsonb) || jsonb_build_object($1::text, 'pending'))`, [id]);
  audit(req, 'shop_create', { id, name }); S.bump();
  res.json({ ok: true, id, account: Object.assign({ id }, account) });
}));

/* ---------- Đặt hàng & thanh toán ---------- */
app.post('/api/quote', wrap(O.quoteApi));
app.post('/api/orders', wrap(async (req, res) => {
  if (req.user && A.limited('order:' + req.user.id, 20, 36e5)) return res.status(429).json({ error: 'rate' });
  return O.create(req, res);
}));
app.post('/api/pay/:grp/retry', wrap(O.retry));
app.post('/api/pay/:grp/claim', wrap(O.claim));

/* ---------- Giao diện tĩnh ---------- */
const SITE = path.join(__dirname, '..', 'site');
app.use((req, res, next) => { if (req.path === '/' || req.path.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); next(); });
app.use(express.static(SITE, { maxAge: '1h', setHeaders: (res, p) => { if (/\.(jpg|png|webp|woff2|json|glb)$/.test(p)) res.setHeader('Cache-Control', 'public, max-age=604800'); } }));
app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return;
  res.status(err.status || 500).json({ error: 'server', message: process.env.NODE_ENV === 'production' ? undefined : err.message });
});

/* ---------- Khởi động ---------- */
async function bootstrapAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase(); const pw = process.env.ADMIN_PASSWORD || '';
  if (!email || !pw) return;
  const ex = await db.one('SELECT id FROM users WHERE email = $1', [email]);
  if (ex) return;
  let name = 'Quản trị Họa Vân'; if (await db.one('SELECT 1 FROM users WHERE name_norm = $1', [A.norm(name)])) name += ' ' + crypto.randomInt(10, 99);
  await db.q(`INSERT INTO users (uid, name, name_norm, email, pw_hash, role, admin_role) VALUES ($1,$2,$3,$4,$5,'admin','super')`, [A.newUid(), name, A.norm(name), email, await A.hashPw(pw)]);
  console.log('Đã tạo tài khoản quản trị cấp cao:', email);
}
(async () => {
  await db.migrate();
  await bootstrapAdmin();
  const port = +(process.env.PORT || 3000);
  app.listen(port, () => console.log(`Họa Vân đang chạy tại cổng ${port}`));
})().catch(e => { console.error(e); process.exit(1); });

module.exports = app;
