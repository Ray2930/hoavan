/* Trạng thái dùng chung của sàn: đọc theo quyền của người dùng và áp dụng thay đổi gửi lên từ giao diện.
   Quy tắc chung:
   - Người mua chỉ thấy đơn, hội thoại, yêu cầu hỗ trợ của chính mình.
   - Chủ shop thấy đơn, hội thoại, dữ liệu riêng của shop mình; dữ liệu công khai của mọi shop ai cũng thấy.
   - Quản trị viên (đã qua 2FA + PIN) thấy và sửa được tất cả.
   - Server tự tính tiền, trừ kho, cộng/trừ Ngọc; các trường này giao diện không sửa được. */
const db = require('./db');
const files = require('./files');
const { isAdmin, publicMe } = require('./auth');
const { products: CAT, shops: CATSHOPS } = require('./catalog');

let VER = Date.now();
const bump = () => { VER += 1; return VER; };
const ver = () => VER;

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const DEL = '$del';
/** Gộp thay đổi 2 tầng: {key: value} hoặc {key: {sub: value | {$del:1}}} */
function merge2(base, patch) {
  const out = Object.assign({}, base || {});
  for (const k of Object.keys(patch || {})) {
    const v = patch[k];
    if (isObj(v) && v.$merge) {
      const cur = isObj(out[k]) ? Object.assign({}, out[k]) : {};
      for (const sk of Object.keys(v.$merge)) { const sv = v.$merge[sk]; if (isObj(sv) && sv[DEL]) delete cur[sk]; else cur[sk] = sv; }
      out[k] = cur;
    } else if (isObj(v) && v[DEL]) delete out[k];
    else out[k] = v;
  }
  return out;
}
const sizeOk = (v, max) => JSON.stringify(v || null).length <= max;

/* Các khoá của S không lưu trong tài liệu cá nhân (đã có bảng riêng hoặc chỉ dùng tại máy). */
const NOT_IN_DOC = new Set(['user', 'users', 'orders', 'myReviews', 'chats', 'shopThreads', 'tickets', 'bookings', 'svcOrders', 'affClicks', 'blogSubs', 'seller', 'admin', 'gem', 'gemLog', 'xu', 'lang', 'cfg', 'online']);
const ITEM_COLLS = ['tickets', 'bookings', 'svcOrders', 'affClicks', 'blogSubs'];
/* Dữ liệu quản trị chỉ lưu tại máy quản trị viên (trạng thái màn hình, phiên) — không đồng bộ. */
const ADMIN_LOCAL = new Set(['sess', 'step', 'lock', 'selProd', 'selKyc', 'selCase', 'reveal', 'revealKyc', 'locked', 'users', 'on']);
const ADMIN_PRIV = new Set(['audit', 'disputes', 'payouts', 'fraud', 'ev', 'tpl', 'oms', 'roles']);

/* ---------------- Quyền với shop ---------------- */
async function myShopIds(user) {
  if (!user) return [];
  return (await db.all('SELECT id FROM shops WHERE owner_id = $1', [user.id])).map(r => r.id);
}
async function ownsShop(req, sid) {
  if (!req.user) return false;
  const r = await db.one('SELECT 1 FROM shops WHERE id = $1 AND owner_id = $2', [sid, req.user.id]);
  return !!r;
}
const canShop = async (req, sid) => isAdmin(req) || await ownsShop(req, sid);

/* ---------------- Tài liệu cá nhân & Ngọc ---------------- */
async function getDoc(userId) {
  let r = await db.one('SELECT * FROM user_docs WHERE user_id = $1', [userId]);
  if (!r) { await db.q('INSERT INTO user_docs (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [userId]); r = await db.one('SELECT * FROM user_docs WHERE user_id = $1', [userId]); }
  return r;
}
async function pushNotif(userId, n) {
  if (!userId) return;
  await getDoc(userId);
  await db.q(`UPDATE user_docs SET data = jsonb_set(data, '{notif}', (jsonb_build_array($2::jsonb) || COALESCE(data->'notif', '[]'::jsonb)) - 30), updated_at = now() WHERE user_id = $1`, [userId, JSON.stringify(Object.assign({ t: Date.now(), read: false }, n))]);
}
const GEM_DAY_CAP = +(process.env.GEM_DAY_CAP || 10000);
/** Cộng/trừ Ngọc. Cộng bị giới hạn mỗi ngày để chống gian lận; trừ không được âm. */
async function gemChange(userId, n, why) {
  n = Math.trunc(+n || 0); if (!n) return null;
  const d = await getDoc(userId); const day = new Date().toISOString().slice(0, 10);
  let earned = d.gem_day === day ? d.gem_day_earned : 0;
  if (n > 0) { n = Math.min(n, Math.max(0, GEM_DAY_CAP - earned)); if (!n) return { gem: d.gem, capped: true }; earned += n; }
  if (d.gem + n < 0) return { gem: d.gem, refused: true };
  const log = [{ n, why: String(why || '').slice(0, 120), t: Date.now() }].concat(d.gem_log || []).slice(0, 40);
  const r = await db.one('UPDATE user_docs SET gem = gem + $2, gem_log = $3, gem_day = $4, gem_day_earned = $5, updated_at = now() WHERE user_id = $1 RETURNING gem', [userId, n, JSON.stringify(log), day, earned]);
  return { gem: r.gem, n };
}

/* ---------------- Đọc trạng thái ---------------- */
async function buildState(req) {
  const u = req.user || null; const admin = isAdmin(req);
  const out = { ver: VER, me: publicMe(u), admin: admin };
  if (u && u.role === 'admin') out.adminSess = { twofa: !!req.sess.twofa_ok, pin: !!req.sess.pin_ok, totpOn: !!u.totp_on, hasPin: !!u.pin_hash, role: u.admin_role };
  const shopsRows = await db.all('SELECT id, owner_id, account, kyc FROM shops ORDER BY created_at');
  const mine = u ? shopsRows.filter(s => String(s.owner_id) === String(u.id)).map(s => s.id) : [];
  out.myShops = mine;
  out.shops = shopsRows.map(s => Object.assign({}, s.account, { id: s.id, kyc: s.kyc }));
  const docs = await db.all('SELECT shop_id, pub, priv FROM shop_docs');
  out.sellerSlices = {};
  for (const d of docs) out.sellerSlices[d.shop_id] = admin || mine.includes(d.shop_id) ? { pub: d.pub, priv: d.priv } : { pub: d.pub };
  const ad = await db.one('SELECT pub, priv FROM admin_doc WHERE id = 1');
  out.adminDoc = admin ? { pub: ad.pub, priv: ad.priv } : { pub: ad.pub };
  // Số lượng đã bán thật của từng sản phẩm (đơn không bị huỷ/hoàn, đã xác nhận thanh toán hoặc COD).
  const sold = await db.all(`SELECT it->>'pid' AS pid, SUM((it->>'qty')::int)::int AS n FROM orders, jsonb_array_elements(data->'items') it WHERE status NOT IN ('unpaid','cancelled','refunded') GROUP BY 1`);
  out.stats = { sold: Object.fromEntries(sold.map(r => [r.pid, r.n])) };
  const rv = await db.all('SELECT r.id, r.data, u.uid FROM reviews r LEFT JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT 5000');
  out.reviews = {}; for (const r of rv) out.reviews[r.id] = Object.assign({}, r.data, { uid: r.uid || null });
  if (u) {
    const d = await getDoc(u.id);
    out.doc = d.data; out.gem = d.gem; out.gemLog = d.gem_log;
    const ord = admin ? await db.all('SELECT data FROM orders ORDER BY created_at DESC LIMIT 3000')
      : await db.all('SELECT data FROM orders WHERE buyer_id = $1 OR shop_id = ANY($2) ORDER BY created_at DESC LIMIT 2000', [u.id, mine]);
    out.orders = ord.map(r => r.data);
    const th = await db.all('SELECT shop_id, msgs FROM threads WHERE buyer_id = $1', [u.id]);
    out.chats = {}; for (const t of th) out.chats[t.shop_id] = t.msgs;
    const sth = admin ? await db.all('SELECT t.shop_id, t.msgs, u.uid, u.name FROM threads t JOIN users u ON u.id = t.buyer_id ORDER BY t.updated_at DESC LIMIT 2000')
      : mine.length ? await db.all('SELECT t.shop_id, t.msgs, u.uid, u.name FROM threads t JOIN users u ON u.id = t.buyer_id WHERE t.shop_id = ANY($1) ORDER BY t.updated_at DESC', [mine]) : [];
    out.shopThreads = {}; for (const t of sth) (out.shopThreads[t.shop_id] = out.shopThreads[t.shop_id] || []).push({ buyer: t.uid, name: t.name, msgs: t.msgs });
  } else { out.orders = []; out.chats = {}; out.shopThreads = {}; }
  out.items = {};
  for (const c of ITEM_COLLS) {
    let rows;
    if (admin) rows = await db.all('SELECT id, data FROM items WHERE coll = $1 ORDER BY created_at DESC LIMIT 2000', [c]);
    else if (c === 'blogSubs') rows = await db.all(`SELECT id, data FROM items WHERE coll = $1 AND (data->>'status' = 'approved' OR user_id = $2) ORDER BY created_at DESC LIMIT 500`, [c, u ? u.id : -1]);
    else if (u) rows = await db.all('SELECT id, data FROM items WHERE coll = $1 AND (user_id = $2 OR shop_id = ANY($3)) ORDER BY created_at DESC LIMIT 1000', [c, u.id, mine]);
    else rows = [];
    out.items[c] = rows.map(r => r.data);
  }
  return out;
}

/* ---------------- Đơn hàng: ai được đổi gì ---------------- */
const PROTECTED = ['id', 'grp', 'buyerUid', 'buyer', 'shop', 'items', 'sub', 'shopDisc', 'platDisc', 'shipDisc', 'fee', 'gem', 'total', 'pay', 'paid', 'created', 'risk', 'review', 'vShop', 'method', 'addr', 'payRef'];
const BUYER_T = { unpaid: ['cancelled'], pending: ['cancelled'], delivered: ['done', 'return'], done: ['return'] };
const SELLER_T = { pending: ['toship', 'cancelled'], toship: ['shipping', 'cancelled'], shipping: ['delivered'], delivered: ['done', 'return'], return: ['refunded', 'done', 'delivered'] };

async function patchOrder(req, incoming) {
  const row = await db.one('SELECT * FROM orders WHERE id = $1', [String(incoming.id || '')]);
  if (!row) return;
  const cur = row.data; const admin = isAdmin(req);
  const isBuyer = req.user && String(row.buyer_id) === String(req.user.id);
  const isSeller = await ownsShop(req, row.shop_id);
  if (!admin && !isBuyer && !isSeller) return;
  let next = Object.assign({}, cur, await files.extract(incoming, req.user && req.user.id));
  if (!admin) for (const k of PROTECTED) { if (k in cur) next[k] = cur[k]; else delete next[k]; }
  if (next.status !== cur.status && !admin) {
    const okB = isBuyer && (BUYER_T[cur.status] || []).includes(next.status);
    const okS = isSeller && !['hold', 'rejected'].includes(cur.review) && (SELLER_T[cur.status] || []).includes(next.status);
    if (!okB && !okS) next.status = cur.status;
  }
  if (next.status !== cur.status) {
    next.hist = (cur.hist || []).concat({ s: next.status, t: Date.now(), by: admin ? 'admin' : isSeller ? 'shop' : 'buyer' });
  } else if (!admin) next.hist = cur.hist;
  if (!sizeOk(next, 200000)) return;
  await db.q('UPDATE orders SET data = $2, status = $3, paid = $4, updated_at = now() WHERE id = $1', [row.id, next, next.status, !!next.paid]);
  if (next.status !== cur.status && !(isBuyer && !admin && !isSeller)) await pushNotif(row.buyer_id, { k: 'n_status', p: { id: row.id, s: 'st_' + next.status }, link: '#account-orders' });
  if (admin && cur.review === 'hold' && next.review === 'ok') await pushNotif(row.buyer_id, { k: 'n_status', p: { id: row.id, s: 'st_' + next.status }, link: '#account-orders' });
}

/* ---------------- Hội thoại ---------------- */
const msgKey = m => [m.t, m.me ? 1 : 0, String(m.text || '').slice(0, 40), m.file ? 1 : 0].join('|');
function mergeMsgs(cur, inc, fromBuyer) {
  const map = new Map(cur.map(m => [msgKey(m), m])); const added = [];
  for (const m of inc || []) {
    if (!m || typeof m !== 'object') continue;
    const k = msgKey(m); const ex = map.get(k);
    if (ex) { if (fromBuyer && m.read) ex.read = true; if (!fromBuyer && m.sread) ex.sread = true; if (!fromBuyer && m.seen) ex.seen = true; continue; }
    // Mỗi bên chỉ được thêm tin nhắn của chính mình; tin tự động của shop do server tạo.
    if (fromBuyer !== !!m.me || m.bot) continue;
    const t = Math.min(Date.now() + 5000, +m.t || Date.now());
    const nm = { me: !!m.me, text: String(m.text || '').slice(0, 2000), t, read: false };
    if (m.file) nm.file = m.file; if (m.by) nm.by = String(m.by).slice(0, 60);
    map.set(msgKey(nm), nm); added.push(nm);
  }
  return { msgs: [...map.values()].sort((a, b) => a.t - b.t).slice(-500), added };
}
const nrm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
async function autoReply(sid, msgs, added) {
  if (!added.length) return msgs;
  const d = await db.one('SELECT pub FROM shop_docs WHERE shop_id = $1', [sid]);
  const pub = (d && d.pub) || {}; const st = pub.settings || { autoReply: true }; const as = pub.assistant || { on: true, faq: [] };
  const text = added[added.length - 1].text || '';
  const faq = (as.faq || []).find(f => text && nrm(text).includes(nrm(f.q).split(/\s+/).filter(w => w.length > 3)[0] || '@@'));
  const name = (CATSHOPS.get(sid) || {}).name || ((await db.one('SELECT account FROM shops WHERE id = $1', [sid])) || { account: {} }).account.name || 'Shop';
  let reply = null;
  if (as.on !== false && faq) reply = faq.a;
  else if (st.autoReply !== false && (msgs.filter(m => m.me).length === added.length || st.vacation)) reply = st.vacation ? { k: 'auto_vac' } : (st.greet || { k: 'auto_reply', p: { s: name } });
  if (!reply) return msgs;
  const m = { me: false, bot: true, t: Date.now() + 1, read: false };
  if (typeof reply === 'string') m.text = reply; else { m.k = reply.k; m.p = reply.p; m.text = ''; }
  return msgs.concat(m);
}

/* ---------------- Áp dụng thay đổi ---------------- */
async function applySync(req, body) {
  const u = req.user; const admin = isAdmin(req); const res = { rejected: [] };
  if (!body || typeof body !== 'object') return res;

  if (u && isObj(body.doc)) {
    const d = await getDoc(u.id);
    const clean = merge2(d.data, body.doc);
    for (const k of NOT_IN_DOC) delete clean[k];
    // Thông báo do server thêm (đơn đổi trạng thái…) không bị bản cũ trên máy ghi đè mất.
    if (body.doc.notif && Array.isArray(d.data.notif)) {
      const seen = new Set((clean.notif || []).map(n => n.t + '|' + (n.msg || n.k)));
      clean.notif = (clean.notif || []).concat(d.data.notif.filter(n => !seen.has(n.t + '|' + (n.msg || n.k)) && n.t > Date.now() - 864e5 * 30 && !n.read)).sort((a, b) => b.t - a.t).slice(0, 30);
    }
    if (sizeOk(clean, 400000)) await db.q('UPDATE user_docs SET data = $2, updated_at = now() WHERE user_id = $1', [u.id, clean]);
    else res.rejected.push('doc:size');
  }

  if (u && Array.isArray(body.orders)) for (const o of body.orders.slice(0, 200)) if (isObj(o)) await patchOrder(req, o);

  if (isObj(body.reviews)) for (const [k, v] of Object.entries(body.reviews).slice(0, 100)) {
    const ex = await db.one('SELECT user_id FROM reviews WHERE id = $1', [k]);
    if (v === null) { if (ex && (admin || (u && String(ex.user_id) === String(u.id)))) await db.q('DELETE FROM reviews WHERE id = $1', [k]); continue; }
    if (!u || !isObj(v)) continue;
    if (ex && !admin && String(ex.user_id) !== String(u.id)) continue;
    const pid = String(v.pid || ''); const shop = (CAT.get(pid) || {}).shop || v.shop || null;
    const data = await files.extract({ pid, stars: Math.max(1, Math.min(5, Math.round(+v.stars || 5))), text: String(v.text || '').slice(0, 2000), t: +v.t || Date.now(), name: ex && admin ? v.name : u.name, variant: v.variant ? String(v.variant).slice(0, 80) : '', shop, imgs: Array.isArray(v.imgs) ? v.imgs.slice(0, 6) : undefined }, u.id);
    await db.q('INSERT INTO reviews (id, pid, shop_id, user_id, data) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data', [k.slice(0, 120), pid, shop, ex ? ex.user_id : u.id, data]);
  }

  if (u && isObj(body.chats)) for (const [sid, msgs] of Object.entries(body.chats).slice(0, 50)) {
    if (!Array.isArray(msgs)) continue;
    const id = u.uid + '|' + sid;
    const cur = await db.one('SELECT msgs FROM threads WHERE id = $1', [id]);
    const inc = await files.extract(msgs.slice(-60), u.id);
    let { msgs: m, added } = mergeMsgs(cur ? cur.msgs : [], inc, true);
    m = await autoReply(sid, m, added);
    await db.q('INSERT INTO threads (id, buyer_id, shop_id, msgs) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO UPDATE SET msgs = EXCLUDED.msgs, updated_at = now()', [id, u.id, sid, JSON.stringify(m)]);
  }
  if (u && isObj(body.shopThreads)) for (const [sid, byBuyer] of Object.entries(body.shopThreads).slice(0, 50)) {
    if (!isObj(byBuyer) || !(await canShop(req, sid))) continue;
    for (const [buid, msgs] of Object.entries(byBuyer).slice(0, 200)) {
      const t = await db.one('SELECT t.id, t.msgs FROM threads t JOIN users u ON u.id = t.buyer_id WHERE u.uid = $1 AND t.shop_id = $2', [buid, sid]);
      if (!t || !Array.isArray(msgs)) continue;
      const inc = await files.extract(msgs.slice(-60), u.id);
      const { msgs: m } = mergeMsgs(t.msgs, inc, false);
      await db.q('UPDATE threads SET msgs = $2, updated_at = now() WHERE id = $1', [t.id, JSON.stringify(m)]);
    }
  }

  if (u && isObj(body.seller)) for (const [sid, part] of Object.entries(body.seller).slice(0, 50)) {
    if (!isObj(part)) continue;
    if (!(await canShop(req, sid))) { res.rejected.push('seller:' + sid); continue; }
    const cur = (await db.one('SELECT pub, priv FROM shop_docs WHERE shop_id = $1', [sid])) || { pub: {}, priv: {} };
    let pub = cur.pub, priv = cur.priv;
    if (isObj(part.pub)) {
      const p = await files.extract(part.pub, u.id, 'public');
      // Sản phẩm mới đăng: chỉ quản trị được đặt trạng thái duyệt; luôn gắn đúng mã shop.
      if (p.added && !admin) {
        const old = new Map((pub.added || []).map(x => [x.id, x]));
        p.added = (Array.isArray(p.added) ? p.added : []).filter(isObj).slice(0, 500).map(x => { const o = old.get(x.id); const y = Object.assign({}, x, { shop: sid }); if (o) { y.certStatus = o.certStatus; } else delete y.certStatus; return y; });
      }
      pub = merge2(pub, p);
    }
    if (isObj(part.priv)) priv = merge2(priv, await files.extract(part.priv, u.id, 'shop:' + sid));
    if (!sizeOk(pub, 3000000) || !sizeOk(priv, 3000000)) { res.rejected.push('seller:' + sid + ':size'); continue; }
    await db.q('INSERT INTO shop_docs (shop_id, pub, priv) VALUES ($1,$2,$3) ON CONFLICT (shop_id) DO UPDATE SET pub = EXCLUDED.pub, priv = EXCLUDED.priv, updated_at = now()', [sid, pub, priv]);
  }

  if (isObj(body.adminDoc) && admin) {
    const cur = await db.one('SELECT pub, priv FROM admin_doc WHERE id = 1');
    const strip = o => { const c = Object.assign({}, o || {}); for (const k of ADMIN_LOCAL) delete c[k]; return c; };
    const pub = merge2(cur.pub, strip(body.adminDoc.pub)), priv = merge2(cur.priv, strip(body.adminDoc.priv));
    // Duyệt KYC: cập nhật luôn trạng thái trong bảng shop.
    if (isObj(body.adminDoc.pub) && body.adminDoc.pub.kyc) for (const [sid, st0] of Object.entries(pub.kyc || {})) { const st = st0 === 'approved' ? 'ok' : st0; if (['ok', 'rejected', 'pending'].includes(st)) await db.q('UPDATE shops SET kyc = $2 WHERE id = $1 AND kyc <> $2', [sid, st]); }
    await db.q('UPDATE admin_doc SET pub = $1, priv = $2, updated_at = now() WHERE id = 1', [await files.extract(pub, u.id), await files.extract(priv, u.id, 'shop:admin')]);
  } else if (body.adminDoc) res.rejected.push('admin');

  if (isObj(body.items)) for (const c of ITEM_COLLS) {
    const list = body.items[c]; if (!isObj(list)) continue;
    for (const [id, v] of Object.entries(list).slice(0, 200)) {
      const ex = await db.one('SELECT user_id, shop_id, data FROM items WHERE coll = $1 AND id = $2', [c, id]);
      const mineItem = ex && u && String(ex.user_id) === String(u.id);
      const shopSide = ex && ex.shop_id && await canShop(req, ex.shop_id);
      if (v === null) { if (ex && (admin || mineItem)) await db.q('DELETE FROM items WHERE coll = $1 AND id = $2', [c, id]); continue; }
      if (!isObj(v) || !sizeOk(v, 300000)) continue;
      if (ex) {
        if (!admin && !mineItem && !shopSide) continue;
        let data = Object.assign({}, ex.data, await files.extract(v, u && u.id));
        // Bài blog: chỉ quản trị được duyệt; đặt lịch: tổng tiền do server giữ.
        if (!admin) { if (c === 'blogSubs') data.status = ex.data.status; if (c === 'bookings') data.total = ex.data.total; }
        await db.q('UPDATE items SET data = $3, updated_at = now() WHERE coll = $1 AND id = $2', [c, id, data]);
        // Bài blog của người mua được duyệt: thưởng 2.000 Ngọc + voucher BLOG20 cho tác giả.
        if (admin && c === 'blogSubs' && ex.data.status !== 'approved' && data.status === 'approved' && data.by === 'buyer' && ex.user_id) {
          await gemChange(ex.user_id, 2000, 'Thưởng bài blog');
          await getDoc(ex.user_id);
          await db.q(`UPDATE user_docs SET data = jsonb_set(data, '{myV}', (SELECT to_jsonb(array(SELECT DISTINCT jsonb_array_elements_text(COALESCE(data->'myV','[]'::jsonb) || '["BLOG20"]'::jsonb))))) WHERE user_id = $1`, [ex.user_id]);
          await pushNotif(ex.user_id, { msg: 'Bài blog của bạn đã được duyệt: +2.000 Hoa và voucher BLOG20.', link: '#account-vouchers' });
        }
      } else {
        if (!u && c !== 'tickets' && c !== 'affClicks') continue;
        let data = await files.extract(v, u && u.id);
        if (c === 'blogSubs' && !admin) data.status = 'pending';
        const shopId = data.shop || null;
        if (c === 'bookings') data.by = u.name; if (c === 'affClicks') data.u = u ? u.name : 'guest';
        await db.q('INSERT INTO items (coll, id, user_id, shop_id, data) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [c, String(id).slice(0, 80), u ? u.id : null, shopId, data]);
      }
    }
  }
  bump();
  return res;
}

module.exports = { buildState, applySync, gemChange, getDoc, pushNotif, ownsShop, canShop, myShopIds, bump, ver, merge2 };
