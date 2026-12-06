/* Đặt hàng và thanh toán. */
const crypto = require('crypto');
const db = require('./db');
const pay = require('./pay');
const mail = require('./mail');
const { makeWorld, quote, riskScore } = require('./pricing');
const { products: CAT } = require('./catalog');
const { getDoc, pushNotif, bump } = require('./state');

async function loadWorld(c = db) {
  const docs = await c.all('SELECT shop_id, pub FROM shop_docs');
  const ad = await c.one('SELECT pub FROM admin_doc WHERE id = 1');
  const shops = await c.all('SELECT id, account, kyc FROM shops');
  return makeWorld(new Map(docs.map(d => [d.shop_id, { pub: d.pub }])), ad ? ad.pub : {}, new Map(shops.map(s => [s.id, Object.assign({}, s.account, { id: s.id, kyc: s.kyc })])));
}

const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const base = req => (process.env.PUBLIC_URL || `${req.headers['x-forwarded-proto'] || req.protocol}://${req.headers.host}`).replace(/\/$/, '');

/** Tạo yêu cầu thanh toán online cho một nhóm đơn. */
async function startPayment(req, grp, method, amount) {
  const n = (await db.one('SELECT count(*)::int AS n FROM payments WHERE grp = $1', [grp])).n;
  const id = grp + (n ? '-' + (n + 1) : '');
  const b = base(req); const info = `Thanh toan don ${grp} tai Hoa Van`;
  if (method === 'qr') {
    if (!pay.BANK.enabled) throw Object.assign(new Error('Sàn chưa cấu hình tài khoản ngân hàng nhận chuyển khoản.'), { status: 400 });
    await db.q('INSERT INTO payments (id, grp, provider, amount) VALUES ($1,$2,$3,$4)', [id, grp, 'bank', amount]);
    return { type: 'qr', id, payload: pay.vietqr(amount, grp), bank: pay.config().bank, amount, memo: grp };
  }
  if (method === 'card' && pay.VNP.enabled) {
    const r = pay.vnpayCreate({ payId: id, amount, info, returnUrl: b + '/api/pay/vnpay/return', ip: (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim() });
    await db.q('INSERT INTO payments (id, grp, provider, amount, request) VALUES ($1,$2,$3,$4,$5)', [id, grp, 'vnpay', amount, r.request]);
    return { type: 'redirect', url: r.url, provider: 'vnpay', sandbox: pay.VNP.sandbox };
  }
  // MoMo: ví MoMo, hoặc thẻ ATM/Visa qua MoMo khi chưa cấu hình VNPAY.
  const r = await pay.momoCreate({ payId: id, amount, info, returnUrl: b + '/api/pay/momo/return', ipnUrl: b + '/api/pay/momo/ipn', method });
  await db.q('INSERT INTO payments (id, grp, provider, amount, request, response) VALUES ($1,$2,$3,$4,$5,$6)', [id, grp, 'momo', amount, r.request, r.response]);
  return { type: 'redirect', url: r.url, provider: 'momo', sandbox: pay.MOMO.sandbox };
}

/** Đánh dấu đã thanh toán (gọi khi cổng thanh toán xác nhận hoặc quản trị xác nhận chuyển khoản). */
async function markPaid(payId, ref, provider) {
  const p = await db.one('SELECT * FROM payments WHERE id = $1', [payId]);
  if (!p || p.status === 'paid') return p;
  await db.q(`UPDATE payments SET status = 'paid', response = response || $2, updated_at = now() WHERE id = $1`, [payId, JSON.stringify({ ref, provider, at: Date.now() })]);
  const os = await db.all(`SELECT id, buyer_id, data FROM orders WHERE grp = $1 AND status = 'unpaid'`, [p.grp]);
  for (const o of os) {
    const d = Object.assign({}, o.data, { paid: true, status: 'pending', payRef: ref || payId });
    d.hist = (d.hist || []).concat({ s: 'pending', t: Date.now(), by: 'pay' });
    await db.q(`UPDATE orders SET data = $2, status = 'pending', paid = true, updated_at = now() WHERE id = $1`, [o.id, d]);
  }
  if (os[0]) await pushNotif(os[0].buyer_id, { k: 'n_placed', p: { id: p.grp }, link: '#account-orders' });
  bump();
  return p;
}

/** POST /api/orders — đặt hàng từ giỏ. */
async function create(req, res) {
  const u = req.user; if (!u) return res.status(401).json({ error: 'login' });
  const b = req.body || {};
  const a = b.addr || {};
  const addr = { name: str(a.name, 80), phone: str(a.phone, 20), prov: str(a.prov, 60), line: str(a.line, 200), ptype: str(a.ptype, 12), pname: str(a.pname, 100), room: str(a.room, 30), proxy: !!a.proxy, pxname: str(a.pxname, 80), pxphone: str(a.pxphone, 20) };
  if (!addr.name || !addr.phone || !addr.prov || !addr.line) return res.status(400).json({ error: 'addr' });
  const payMethod = ['cod', 'qr', 'card', 'momo'].includes(b.pay) ? b.pay : null;
  if (!payMethod) return res.status(400).json({ error: 'pay' });

  const doc = await getDoc(u.id);
  const world = await loadWorld();
  const qt = quote(world, { lines: b.lines, shopV: b.shopV, platformV: b.platformV, method: b.method, prov: addr.prov, line: addr.line, useGem: !!b.useGem }, { gem: doc.gem, myV: (doc.data.myV || []), usedV: doc.used_vouchers || [] });
  if (qt.errors.length) return res.status(409).json({ error: 'quote', errors: qt.errors, quote: { total: qt.total } });
  if (!qt.shops.length) return res.status(400).json({ error: 'empty' });
  if (payMethod === 'cod' && qt.total >= 500000) return res.status(400).json({ error: 'cod_limit' });

  const grp = 'HV' + Date.now().toString(36).toUpperCase().slice(-6) + crypto.randomBytes(1).toString('hex').toUpperCase();
  const mine = (await db.all('SELECT data FROM orders WHERE buyer_id = $1 ORDER BY created_at DESC LIMIT 50', [u.id])).map(r => r.data);
  const now = Date.now();
  const st0 = payMethod === 'cod' ? 'pending' : 'unpaid';
  const orders = qt.shops.map((s, k) => {
    const o = { id: grp + '-' + (k + 1), grp, shop: s.sid, items: s.lines.map(x => ({ pid: x.pid, vi: x.vi, qty: x.qty, price: x.price })), sub: s.sub, shopDisc: s.disc, vShop: s.v ? s.v.code : '', method: s.m, fee: s.fee, note: str((b.notes || {})[s.sid], 300), pay: payMethod, addr, buyer: u.name, buyerUid: u.uid, created: now, status: st0, paid: false, hist: [{ s: st0, t: now }] };
    o.risk = riskScore(o, addr, mine); o.review = o.risk.level === 'low' ? 'auto' : 'hold'; o.hist[0].review = o.review;
    const w = s.sub / (qt.sub || 1);
    o.platDisc = Math.round(qt.pDisc * w); o.shipDisc = Math.round(qt.shipDisc * w); o.gem = Math.round(qt.gemUse * w);
    o.total = o.sub - o.shopDisc - o.platDisc + o.fee - o.shipDisc - o.gem;
    return o;
  });
  // Làm tròn: tổng các đơn phải đúng bằng tổng thanh toán.
  const diff = qt.total - orders.reduce((x, o) => x + o.total, 0); if (diff) { orders[0].total += diff; orders[0].platDisc -= diff; }

  try {
    await db.tx(async c => {
      // Trừ tồn kho trong cùng giao dịch, khoá dòng để hai người mua cùng lúc không bán quá số lượng.
      for (const o of orders) {
        const row = await c.one('SELECT pub FROM shop_docs WHERE shop_id = $1 FOR UPDATE', [o.shop]);
        const pub = row ? row.pub : {}; pub.stock = pub.stock || {};
        for (const it of o.items) {
          const catStock = (CAT.get(it.pid) || (pub.added || []).find(p => p.id === it.pid) || {}).stock;
          const curStock = pub.stock[it.pid] != null ? pub.stock[it.pid] : catStock;
          if (curStock != null) { if (curStock < it.qty) throw Object.assign(new Error('stock'), { pid: it.pid }); pub.stock[it.pid] = curStock - it.qty; }
        }
        await c.q('INSERT INTO shop_docs (shop_id, pub) VALUES ($1,$2) ON CONFLICT (shop_id) DO UPDATE SET pub = EXCLUDED.pub, updated_at = now()', [o.shop, pub]);
        await c.q('INSERT INTO orders (id, grp, buyer_id, shop_id, status, paid, total, data) VALUES ($1,$2,$3,$4,$5,false,$6,$7)', [o.id, grp, u.id, o.shop, o.status, o.total, o]);
      }
      // Dùng Ngọc, dùng voucher sàn (mỗi mã một lần), bỏ sản phẩm đã mua khỏi giỏ.
      const d = await c.one('SELECT * FROM user_docs WHERE user_id = $1 FOR UPDATE', [u.id]);
      const data = d.data || {};
      if (qt.pv) { data.myV = (data.myV || []).filter(x => x !== qt.pv.code); }
      const bought = new Set(orders.flatMap(o => o.items.map(i => i.pid + ':' + i.vi)));
      data.cart = (data.cart || []).filter(x => !bought.has(x.pid + ':' + (x.vi || 0)));
      data.cartPV = ''; data.cartShopV = {};
      const used = (d.used_vouchers || []).concat(qt.pv ? [qt.pv.code] : []);
      let gem = d.gem, log = d.gem_log || [];
      if (qt.gemUse) { if (gem < qt.gemUse) throw new Error('gem'); gem -= qt.gemUse; log = [{ n: -qt.gemUse, why: 'order ' + grp, t: now }].concat(log).slice(0, 40); }
      await c.q('UPDATE user_docs SET data = $2, used_vouchers = $3, gem = $4, gem_log = $5, updated_at = now() WHERE user_id = $1', [u.id, data, JSON.stringify(used), gem, JSON.stringify(log)]);
    });
  } catch (e) {
    if (e.message === 'stock') return res.status(409).json({ error: 'quote', errors: [{ code: 'stock', pid: e.pid }] });
    throw e;
  }
  bump();
  // Báo cho chủ shop có đơn mới.
  const owners = await db.all('SELECT DISTINCT owner_id FROM shops WHERE id = ANY($1) AND owner_id IS NOT NULL', [orders.map(o => o.shop)]);
  for (const ow of owners) await pushNotif(ow.owner_id, { k: 'n_new_order', p: { id: grp }, link: '#seller-orders-all' });
  if (u.email) mail.sendOrder(u.email, grp, qt.total, base(req) + '/#account-orders').catch(() => {});

  let payment = { type: 'cod' };
  if (payMethod !== 'cod') {
    try { payment = await startPayment(req, grp, payMethod, qt.total); }
    catch (e) { payment = { type: 'error', message: e.message }; }
  }
  res.json({ ok: true, grp, orders, total: qt.total, pay: payment });
}

/** POST /api/pay/:grp/retry — thanh toán lại đơn chưa thanh toán. */
async function retry(req, res) {
  const u = req.user; if (!u) return res.status(401).json({ error: 'login' });
  const os = await db.all(`SELECT data FROM orders WHERE grp = $1 AND buyer_id = $2 AND status = 'unpaid'`, [req.params.grp, u.id]);
  if (!os.length) return res.status(404).json({ error: 'not_found' });
  const amount = os.reduce((a, r) => a + r.data.total, 0);
  const method = ['qr', 'card', 'momo'].includes(req.body.pay) ? req.body.pay : os[0].data.pay;
  try { res.json({ ok: true, pay: await startPayment(req, req.params.grp, method, amount) }); }
  catch (e) { res.status(400).json({ error: 'pay', message: e.message }); }
}
/** POST /api/pay/:grp/claim — người mua báo đã chuyển khoản; sàn đối soát rồi xác nhận. */
async function claim(req, res) {
  const u = req.user; if (!u) return res.status(401).json({ error: 'login' });
  const o = await db.one('SELECT 1 FROM orders WHERE grp = $1 AND buyer_id = $2', [req.params.grp, u.id]);
  if (!o) return res.status(404).json({ error: 'not_found' });
  await db.q(`UPDATE payments SET status = 'claimed', updated_at = now() WHERE grp = $1 AND provider = 'bank' AND status = 'pending'`, [req.params.grp]);
  const os = await db.all(`SELECT id, data FROM orders WHERE grp = $1 AND status = 'unpaid'`, [req.params.grp]);
  for (const r of os) await db.q('UPDATE orders SET data = $2 WHERE id = $1', [r.id, Object.assign({}, r.data, { payClaim: Date.now() })]);
  bump();
  res.json({ ok: true });
}

async function momoReturn(req, res) {
  const r = pay.momoVerify(req.query);
  const p = r && await db.one('SELECT grp FROM payments WHERE id = $1', [r.id]);
  if (r && r.ok && p) await markPaid(r.id, r.ref, 'momo');
  res.redirect(p ? (r.ok ? `/#done-${p.grp}` : `/#account-orders?pay=fail`) : '/#account-orders');
}
async function momoIpn(req, res) {
  const r = pay.momoVerify(req.body || {});
  if (r && r.ok) await markPaid(r.id, r.ref, 'momo');
  res.status(204).end();
}
async function vnpayReturn(req, res) {
  const r = pay.vnpayVerify(req.query);
  const p = r && await db.one('SELECT grp, amount FROM payments WHERE id = $1', [r.id]);
  if (r && r.ok && p && +p.amount === r.amount) await markPaid(r.id, r.ref, 'vnpay');
  res.redirect(p ? (r.ok ? `/#done-${p.grp}` : `/#account-orders?pay=fail`) : '/#account-orders');
}
async function vnpayIpn(req, res) {
  const r = pay.vnpayVerify(req.query);
  if (!r) return res.json({ RspCode: '97', Message: 'Invalid signature' });
  const p = await db.one('SELECT * FROM payments WHERE id = $1', [r.id]);
  if (!p) return res.json({ RspCode: '01', Message: 'Order not found' });
  if (+p.amount !== r.amount) return res.json({ RspCode: '04', Message: 'Invalid amount' });
  if (p.status === 'paid') return res.json({ RspCode: '02', Message: 'Order already confirmed' });
  if (r.ok) await markPaid(r.id, r.ref, 'vnpay'); else await db.q(`UPDATE payments SET status = 'failed', updated_at = now() WHERE id = $1`, [r.id]);
  res.json({ RspCode: '00', Message: 'Confirm Success' });
}

/** POST /api/quote — tính thử tổng tiền (để kiểm tra trước khi đặt). */
async function quoteApi(req, res) {
  const u = req.user; const doc = u ? await getDoc(u.id) : { gem: 0, data: {}, used_vouchers: [] };
  const b = req.body || {};
  const qt = quote(await loadWorld(), { lines: b.lines, shopV: b.shopV, platformV: b.platformV, method: b.method, prov: str(b.prov, 60), line: str(b.line, 200), useGem: !!b.useGem }, { gem: doc.gem, myV: doc.data.myV || [], usedV: doc.used_vouchers || [] });
  res.json({ total: qt.total, sub: qt.sub, ship: qt.ship, errors: qt.errors });
}

module.exports = { create, retry, claim, momoReturn, momoIpn, vnpayReturn, vnpayIpn, markPaid, quoteApi, loadWorld };
