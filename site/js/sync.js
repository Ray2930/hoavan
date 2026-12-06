/* Họa Vân — đồng bộ với máy chủ.
   - Có máy chủ (/api): dữ liệu thật, dùng chung giữa mọi người dùng; server là nguồn gốc.
   - Không có máy chủ (bản xem trước tĩnh): giao diện chạy như bản demo, lưu trong trình duyệt. */
(function(){
const API = '/api';
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const J = v => JSON.stringify(v === undefined ? null : v);
const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
const replaceIn = (t, src) => { for (const k of Object.keys(t)) delete t[k]; Object.assign(t, src); };

const SY = window.SYNC = {
  online: false, ready: false, cfg: {}, ver: 0, last: null, inflight: false, again: false, timer: null, poll: null, lastShop: undefined,
  snap: null, pendingRender: false
};

/* ---------- Gọi API ---------- */
async function call(method, url, body){
  const r = await fetch(API + url, { method, credentials: 'same-origin', headers: body !== undefined ? { 'Content-Type': 'application/json', 'X-HV': '1' } : { 'X-HV': '1' }, body: body !== undefined ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch(e) {}
  if (!r.ok) { const e = new Error((j && j.error) || ('http_' + r.status)); e.status = r.status; e.data = j; throw e; }
  return j;
}
SY.call = call;
SY.post = (u, b) => call('POST', u, b || {});
SY.get = u => call('GET', u);

/* ---------- Phân chia dữ liệu người bán theo từng shop ---------- */
const SINGLE = new Set(['settings', 'assistant', 'inv', 'invCfg', 'tasks', 'demo']);
const SELLER_LOCAL = new Set(['shop', 'accounts', 'pw']);
const SELLER_PUB = new Set(['stock', 'priceEdit', 'promo', 'hidden', 'preorder', 'added', 'vouchers', 'flash', 'ship', 'decor', 'kolCfg', 'settings', 'assistant', 'replies', 'xtra', 'gifted']);
const ADMIN_LOCAL = new Set(['sess', 'step', 'lock', 'selProd', 'selKyc', 'selCase', 'reveal', 'revealKyc', 'locked', 'users', 'on']);
const ADMIN_PRIV = new Set(['audit', 'disputes', 'payouts', 'fraud', 'ev', 'tpl', 'oms', 'roles']);
const DOC_SKIP = new Set(['stats', 'user', 'users', 'orders', 'myReviews', 'chats', 'shopThreads', 'tickets', 'bookings', 'svcOrders', 'affClicks', 'blogSubs', 'seller', 'admin', 'gem', 'gemLog', 'xu', 'lang', 'cfg', 'myShops', 'isAdmin', 'adminSess', 'online']);
const ITEM_COLLS = ['tickets', 'bookings', 'svcOrders', 'affClicks', 'blogSubs'];

function ctx(){
  const H = window.HGAPP, S = H.S, D = window.HG;
  const shopIds = new Set(D.shops.map(s => s.id).concat((S.seller.accounts || []).map(a => a.id)));
  const pidShop = id => { const p = D.products.find(x => x.id === id) || (S.seller.added || []).find(x => x.id === id); return p ? p.shop : null; };
  const keyShop = k => {
    if (shopIds.has(k)) return k;
    const ps = pidShop(k); if (ps) return ps;
    const r = (S.myReviews || {})[k]; if (r) return r.shop || pidShop(r.pid);
    const m = String(k).match(/^(.+-\d+)-\d+$/); if (m) { const o = (S.orders || []).find(x => x.id === m[1]); if (o) return o.shop; }
    for (const s of shopIds) if (String(k).startsWith(s)) return s;
    return null;
  };
  return { H, S, D, pidShop, keyShop };
}
function splitSeller(seller){
  const { pidShop, keyShop } = ctx(); const cur = seller.shop || null; const out = {};
  const put = (sid, bucket, key) => { out[sid] = out[sid] || { pub: {}, priv: {} }; return out[sid][bucket]; };
  for (const key of Object.keys(seller)) {
    if (SELLER_LOCAL.has(key)) continue;
    const v = seller[key]; const b = SELLER_PUB.has(key) ? 'pub' : 'priv';
    if (v == null) continue;
    if (SINGLE.has(key) || typeof v !== 'object') { if (cur) put(cur, b)[key] = v; continue; }
    if (Array.isArray(v)) { for (const el of v) { const sid = (el && (el.shop || pidShop(el.pid) || pidShop(el.id))) || cur; if (!sid) continue; const o = put(sid, b); (o[key] = o[key] || []).push(el); } continue; }
    for (const [k, x] of Object.entries(v)) { const sid = keyShop(k) || cur; if (!sid) continue; const o = put(sid, b); (o[key] = o[key] || {})[k] = x; }
  }
  return out;
}
function mergeSeller(slices, shops, cur, base){
  const seller = Object.assign(clone(base), { shop: cur, accounts: shops || [], pw: {} });
  for (const [sid, sl] of Object.entries(slices || {})) for (const part of [sl.pub || {}, sl.priv || {}]) for (const [key, v] of Object.entries(part)) {
    if (SINGLE.has(key) || typeof v !== 'object' || v === null) { if (sid === cur) seller[key] = clone(v); continue; }
    if (Array.isArray(v)) seller[key] = (Array.isArray(seller[key]) ? seller[key] : []).concat(clone(v));
    else seller[key] = Object.assign(isObj(seller[key]) ? seller[key] : {}, clone(v));
  }
  return seller;
}
function splitAdmin(admin){
  const pub = {}, priv = {};
  for (const [k, v] of Object.entries(admin || {})) { if (ADMIN_LOCAL.has(k)) continue; (ADMIN_PRIV.has(k) ? priv : pub)[k] = v; }
  return { pub, priv };
}
function docOf(S){ const d = {}; for (const k of Object.keys(S)) if (!DOC_SKIP.has(k) && typeof S[k] !== 'function') d[k] = S[k]; d.sellerShop = S.seller.shop || null; return d; }
const byId = (list, key = 'id') => { const m = {}; (list || []).forEach((x, i) => { if (!x) return; if (x[key] == null) x[key] = (x.k || 'x') + '|' + (x.t || i); m[x[key]] = x; }); return m; };

/* Ảnh chụp trạng thái hiện tại theo từng phần, để so sánh tìm phần thay đổi. */
function parts(){
  const { S } = ctx();
  const p = { doc: docOf(S), orders: byId(S.orders), reviews: S.myReviews || {}, chats: S.chats || {}, shopThreads: {}, seller: splitSeller(S.seller), admin: splitAdmin(S.admin), items: {} };
  for (const [sid, list] of Object.entries(S.shopThreads || {})) { p.shopThreads[sid] = {}; for (const t of list) p.shopThreads[sid][t.buyer] = t.msgs; }
  for (const c of ITEM_COLLS) p.items[c] = byId(S[c]);
  return p;
}

/* So sánh 2 tầng: chỉ gửi khoá con thay đổi (để hai người sửa hai phần khác nhau không ghi đè nhau). */
function diff2(cur, old){
  const out = {}; let n = 0;
  for (const k of new Set(Object.keys(cur || {}).concat(Object.keys(old || {})))) {
    const a = (cur || {})[k], b = (old || {})[k];
    if (J(a) === J(b)) continue; n++;
    if (a === undefined) { out[k] = { $del: 1 }; continue; }
    if (isObj(a) && isObj(b)) { const m = {}; for (const s of new Set(Object.keys(a).concat(Object.keys(b)))) { if (J(a[s]) !== J(b[s])) m[s] = a[s] === undefined ? { $del: 1 } : a[s]; } out[k] = { $merge: m }; }
    else out[k] = a;
  }
  return n ? out : null;
}
function payload(){
  const cur = parts(), old = SY.snap; if (!old) return null;
  const body = {}; let n = 0;
  const d = diff2(cur.doc, old.doc); if (d && SY.last && SY.last.me) { body.doc = d; n++; }
  const os = Object.values(cur.orders).filter(o => J(o) !== J(old.orders[o.id])); if (os.length) { body.orders = os; n++; }
  const rv = {}; for (const k of new Set(Object.keys(cur.reviews).concat(Object.keys(old.reviews)))) if (J(cur.reviews[k]) !== J(old.reviews[k])) rv[k] = cur.reviews[k] === undefined ? null : cur.reviews[k];
  if (Object.keys(rv).length) { body.reviews = rv; n++; }
  const ch = {}; for (const k of Object.keys(cur.chats)) if (J(cur.chats[k]) !== J(old.chats[k])) ch[k] = cur.chats[k]; if (Object.keys(ch).length) { body.chats = ch; n++; }
  const st = {}; for (const [sid, m] of Object.entries(cur.shopThreads)) for (const [b, msgs] of Object.entries(m)) if (J(msgs) !== J((old.shopThreads[sid] || {})[b])) (st[sid] = st[sid] || {})[b] = msgs; if (Object.keys(st).length) { body.shopThreads = st; n++; }
  const sl = {}; for (const sid of new Set(Object.keys(cur.seller).concat(Object.keys(old.seller)))) { const a = cur.seller[sid] || { pub: {}, priv: {} }, b = old.seller[sid] || { pub: {}, priv: {} }; const pu = diff2(a.pub, b.pub), pr = diff2(a.priv, b.priv); if (pu || pr) sl[sid] = Object.assign({}, pu ? { pub: pu } : {}, pr ? { priv: pr } : {}); }
  if (Object.keys(sl).length) { body.seller = sl; n++; }
  const ap = diff2(cur.admin.pub, old.admin.pub), av = diff2(cur.admin.priv, old.admin.priv); if ((ap || av) && SY.last && SY.last.admin) { body.adminDoc = Object.assign({}, ap ? { pub: ap } : {}, av ? { priv: av } : {}); n++; }
  const it = {}; for (const c of ITEM_COLLS) { const a = cur.items[c], b = old.items[c]; for (const id of new Set(Object.keys(a).concat(Object.keys(b)))) if (J(a[id]) !== J(b[id])) (it[c] = it[c] || {})[id] = a[id] === undefined ? null : a[id]; }
  if (Object.keys(it).length) { body.items = it; n++; }
  return n ? body : null;
}

/* ---------- Áp dữ liệu từ server vào giao diện ---------- */
function apply(st){
  const { H, S } = ctx();
  const prevUid = S.user && S.user.uid;
  SY.last = st; SY.ver = st.ver;
  const def = H.defaults();
  S.user = st.me ? Object.assign({}, st.me) : null;
  S.stats = st.stats || {sold:{}};
  S.isAdmin = !!st.admin; S.myShops = st.myShops || []; S.adminSess = st.adminSess || null;
  if (st.me) {
    const doc = st.doc || {};
    for (const k of Object.keys(def)) if (!DOC_SKIP.has(k) && !(k in doc) && k !== 'lang') S[k] = clone(def[k]);
    for (const [k, v] of Object.entries(doc)) if (!DOC_SKIP.has(k) && k !== 'sellerShop') S[k] = clone(v);
    S.gem = st.gem || 0; S.gemLog = st.gemLog || [];
  } else if (prevUid) {
    for (const k of Object.keys(def)) if (!DOC_SKIP.has(k) && k !== 'lang') S[k] = clone(def[k]);
    S.gem = 0; S.gemLog = [];
  }
  S.orders = st.orders || []; S.myReviews = st.reviews || {}; S.chats = st.chats || {}; S.shopThreads = st.shopThreads || {};
  for (const c of ITEM_COLLS) S[c] = (st.items || {})[c] || [];
  let cur = S.seller.shop || (st.doc && st.doc.sellerShop) || null;
  if (cur && !st.admin && !(st.myShops || []).includes(cur)) cur = (st.myShops || [])[0] || null;
  if (!st.me) cur = null;
  replaceIn(S.seller, mergeSeller(st.sellerSlices, st.shops, cur, def.seller));
  SY.lastShop = cur;
  const keep = {}; for (const k of ADMIN_LOCAL) if (k in S.admin) keep[k] = S.admin[k];
  replaceIn(S.admin, Object.assign(clone(def.admin), clone((st.adminDoc || {}).pub || {}), clone((st.adminDoc || {}).priv || {}), keep));
  S.users = S.user ? [S.user] : [];
  try { localStorage.setItem('hoavan-v1', JSON.stringify(S)); } catch(e) {}
  SY.snap = clone(parts());
}
function snapNow(){ SY.snap = clone(parts()); }
function safeRender(){
  const { H } = ctx();
  const busy = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.activeElement.closest('[data-act]');
  const modalOpen = !document.getElementById('modal').hidden;
  if (busy || modalOpen) { SY.pendingRender = true; return; }
  SY.pendingRender = false;
  H.chrome(); H.rerender(true);
}

/* ---------- Gửi thay đổi ---------- */
SY.dirty = () => { if (!SY.online || !SY.ready) return; clearTimeout(SY.timer); SY.timer = setTimeout(() => { SY.timer = null; push(); }, 500); };
async function push(){
  if (!SY.online || !SY.ready) return;
  const { S } = ctx();
  if ((S.seller.shop || null) !== SY.lastShop && SY.last) {
    // Đổi sang shop khác: nạp lại cài đặt riêng của shop mới từ server trước khi so sánh.
    const want = S.seller.shop || null; replaceIn(S.seller, mergeSeller(SY.last.sellerSlices, SY.last.shops, want, ctx().H.defaults().seller)); SY.lastShop = want; snapNow();
  }
  if (SY.inflight) { SY.again = true; return; }
  const body = payload(); if (!body) return;
  SY.inflight = true; SY.again = false;
  try {
    const st = await call('POST', '/sync', body);
    if (!SY.again) { apply(st); if (st.rejected && st.rejected.length) { console.warn('Server từ chối:', st.rejected); safeRender(); } else ctx().H.paintBadges(); }
  } catch (e) { console.warn('Đồng bộ lỗi', e.message); }
  finally { SY.inflight = false; if (SY.again) { SY.again = false; push(); } }
}
SY.flush = async () => { clearTimeout(SY.timer); SY.timer = null; await push(); while (SY.inflight) await new Promise(r => setTimeout(r, 100)); };

/* ---------- Lấy dữ liệu mới định kỳ ---------- */
async function refresh(force){
  if (!SY.online) return;
  if (SY.inflight || SY.timer && !force) return;
  try {
    const { S } = ctx();
    const st = await call('GET', `/state?v=${force ? 0 : SY.ver}&u=${encodeURIComponent((S.user && S.user.uid) || '')}`);
    if (st.same) return;
    if (payload()) { await push(); return; }
    apply(st); safeRender();
  } catch (e) { /* mất mạng tạm thời */ }
}
SY.refresh = () => refresh(true);

/* ---------- Ngọc (điểm thưởng): server quyết định ---------- */
SY.gem = async (n, why) => {
  if (!SY.online || !SY.ready) return;
  try { const r = await call('POST', '/gem', { n, why }); const { S, H } = ctx(); S.gem = r.gem; S.gemLog = r.gemLog; snapNow(); H.paintBadges(); if (r.capped) H.toast(H.V('Đã đạt giới hạn Ngọc nhận trong ngày.', 'Daily gem limit reached.')); } catch (e) {}
};

/* ---------- Đăng nhập / đăng xuất ---------- */
SY.afterAuth = async () => {
  const { S, H } = ctx();
  const guest = { cart: clone(S.cart), favs: clone(S.favs || []), recent: clone(S.recent || []) };
  const st = await call('GET', '/state?v=0');
  apply(st);
  // Gộp giỏ hàng, yêu thích lúc chưa đăng nhập vào tài khoản.
  for (const x of guest.cart || []) { const e = S.cart.find(y => y.pid === x.pid && (y.vi || 0) === (x.vi || 0)); if (e) e.qty = Math.max(e.qty, x.qty); else S.cart.push(x); }
  S.favs = [...new Set((S.favs || []).concat(guest.favs || []))];
  S.recent = [...new Set((guest.recent || []).concat(S.recent || []))].slice(0, 20);
  H.save(); await SY.flush(); H.chrome();
};
SY.logout = async () => { try { await call('POST', '/auth/logout'); } catch (e) {} const st = await call('GET', '/state?v=0'); apply(st); const { H } = ctx(); H.chrome(); };

/* ---------- Khởi động ---------- */
SY.boot = async () => {
  try {
    const r = await fetch(API + '/health', { credentials: 'same-origin' });
    if (!r.ok) throw 0; SY.online = true;
  } catch (e) { SY.online = false; return; }
  document.documentElement.classList.add('hv-online');
  try {
    SY.cfg = await call('GET', '/config');
    const { S } = ctx(); S.cfg = SY.cfg;
    const st = await call('GET', '/state?v=0');
    apply(st); SY.ready = true;
    SY.poll = setInterval(() => { if (document.visibilityState === 'visible') refresh(false); if (SY.pendingRender) safeRender(); }, 12000);
    const { H } = ctx(); try { H.chrome(); H.route(); } catch (e) { console.error(e); }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(false); });
  } catch (e) { console.warn('Không tải được dữ liệu từ máy chủ', e); }
};
})();
