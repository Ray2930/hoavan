/* Kiểm thử API đầu-cuối. Chạy: BASE=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... node --test test/
   Cần server đang chạy với cơ sở dữ liệu thử (không chạy trên dữ liệu thật). */
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');

const BASE = process.env.BASE || 'http://localhost:3000';
function client() {
  let cookie = '';
  const call = async (method, url, body) => {
    const r = await fetch(BASE + '/api' + url, { method, headers: Object.assign({ 'X-HV': '1' }, body ? { 'Content-Type': 'application/json' } : {}, cookie ? { Cookie: cookie } : {}), body: body ? JSON.stringify(body) : undefined, redirect: 'manual' });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, body: j };
  };
  return { call, post: (u, b) => call('POST', u, b || {}), get: u => call('GET', u) };
}
// TOTP giống server, để giả lập ứng dụng xác thực.
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function totp(secret) {
  let bits = 0, val = 0; const out = [];
  for (const c of secret) { val = (val << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = crypto.createHmac('sha1', Buffer.from(out)).update(msg).digest(); const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
const rnd = crypto.randomBytes(3).toString('hex');

test('luồng mua hàng, người bán và quản trị', async () => {
  const buyer = client();
  assert.equal((await buyer.get('/health')).body.ok, true);
  // Chặn yêu cầu thiếu header chống CSRF
  const raw = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(raw.status, 403);

  // Đăng ký
  const email = `mua${rnd}@test.vn`;
  const otp = await buyer.post('/auth/otp', { email, phone: '0912345678', cc: '+84', purpose: 'register' });
  assert.equal(otp.status, 200); assert.ok(otp.body.dev, 'chế độ thử phải trả mã');
  assert.equal((await buyer.post('/auth/otp/verify', { id: otp.body.id, code: '000000', purpose: 'register' })).body.ok, false);
  assert.equal((await buyer.post('/auth/otp/verify', { id: otp.body.id, code: otp.body.dev, purpose: 'register' })).body.ok, true);
  const weak = await buyer.post('/auth/register', { otpId: otp.body.id, name: 'Nguoi Mua ' + rnd, pw: 'abc' });
  assert.equal(weak.status, 400);
  const reg = await buyer.post('/auth/register', { otpId: otp.body.id, name: 'Nguoi Mua ' + rnd, pw: 'matkhau123' });
  assert.equal(reg.status, 200, JSON.stringify(reg.body));
  let st = (await buyer.get('/state')).body;
  assert.equal(st.me.email, email);
  assert.ok(st.doc.myV.includes('HG10'));

  // Báo giá & đặt hàng: server tự tính tiền, không tin giá gửi lên
  const lines = [{ pid: 'gombt', vi: 0, qty: 1, price: 1 }];
  const q = (await buyer.post('/quote', { lines, prov: 'Hà Nội', line: '12 Hàng Bạc, Hoàn Kiếm' })).body;
  assert.ok(q.total > 1000);
  const ord = await buyer.post('/orders', { lines, addr: { name: 'Nguoi Mua', phone: '0912345678', prov: 'Hà Nội', line: '12 Hàng Bạc, Hoàn Kiếm' }, pay: 'cod', platformV: 'HG10', shopV: {}, method: {} });
  assert.equal(ord.status, 200, JSON.stringify(ord.body));
  assert.equal(ord.body.pay.type, 'cod');
  const grp = ord.body.grp; const o = ord.body.orders[0];
  st = (await buyer.get('/state')).body;
  assert.ok(!st.doc.myV.includes('HG10'), 'voucher sàn dùng 1 lần');
  assert.equal(st.orders.length, 1);
  // Người mua không tự đổi được tổng tiền hay đánh dấu đã giao
  await buyer.post('/sync', { orders: [Object.assign({}, st.orders[0], { total: 1, status: 'delivered', paid: true })] });
  st = (await buyer.get('/state')).body;
  assert.equal(st.orders[0].total, o.total); assert.equal(st.orders[0].status, o.status); assert.ok(!st.orders[0].paid);

  // Ngọc: không vượt giới hạn ngày
  const g = await buyer.post('/gem', { n: 999999, why: 'thử gian lận' });
  assert.ok(g.body.gem <= 10000);

  // Đánh giá công khai, tên lấy từ tài khoản
  await buyer.post('/sync', { reviews: { ['p-gombt-' + rnd]: { pid: 'gombt', stars: 5, text: 'Đẹp lắm', name: 'Giả mạo' } } });
  const pub = (await client().get('/state')).body;
  assert.equal(pub.reviews['p-gombt-' + rnd].name, 'Nguoi Mua ' + rnd);
  assert.equal(pub.orders.length, 0, 'khách vãng lai không thấy đơn');

  // Chat với shop: server tự trả lời
  await buyer.post('/sync', { chats: { 's-batrang': [{ me: true, text: 'Shop ơi còn hàng không?', t: Date.now() }] } });
  st = (await buyer.get('/state')).body;
  assert.ok(st.chats['s-batrang'].length >= 2 && st.chats['s-batrang'].some(m => m.bot));

  // Mở shop
  const sotp = await buyer.post('/auth/otp', { email, purpose: 'shop' });
  await buyer.post('/auth/otp/verify', { id: sotp.body.id, code: sotp.body.dev, purpose: 'shop' });
  const shop = await buyer.post('/shops', { otpId: sotp.body.id, account: { name: 'Xưởng Thử ' + rnd, pl: 'hn', kind: 'hkd' }, profile: { idno: '012345678901' }, docs: { front: 'data:image/png;base64,' + Buffer.alloc(80).toString('base64') }, pin: '2580' });
  assert.equal(shop.status, 200, JSON.stringify(shop.body));
  const sid = shop.body.id;
  st = (await buyer.get('/state')).body;
  assert.ok(st.myShops.includes(sid));
  assert.match(st.sellerSlices[sid].priv.docs[sid].front, /^\/api\/files\//);
  // Khách khác không xem được giấy tờ KYC
  const other = client();
  assert.equal((await other.get(st.sellerSlices[sid].priv.docs[sid].front.replace('/api', ''))).status, 403);
  assert.ok(!(await other.get('/state')).body.sellerSlices[sid].priv);
  // Không sửa được shop của người khác
  await buyer.post('/sync', { seller: { 's-batrang': { pub: { priceEdit: { $merge: { gombt: 1000 } } } } } });
  assert.ok(!((await other.get('/state')).body.sellerSlices['s-batrang'] || { pub: {} }).pub.priceEdit, 'không ghi được vào shop mẫu');
  // Chủ shop đăng sản phẩm (chờ duyệt)
  await buyer.post('/sync', { seller: { [sid]: { pub: { added: [{ id: 'sp' + rnd, shop: sid, name: 'Bình gốm thử', price: 150000, stock: 3, cat: 'hc', certStatus: 'ok' }] } } } });
  st = (await buyer.get('/state')).body;
  assert.equal(st.sellerSlices[sid].pub.added[0].certStatus, undefined, 'người bán không tự duyệt được');

  // Quản trị: mật khẩu → 2FA → PIN
  const ad = client();
  const lg = await ad.post('/auth/login', { id: process.env.ADMIN_EMAIL, pw: process.env.ADMIN_PASSWORD });
  assert.equal(lg.status, 200);
  assert.equal((await ad.get('/state')).body.admin, false, 'chưa 2FA thì chưa có quyền');
  let secret;
  if (lg.body.needTotpSetup) secret = (await ad.post('/auth/totp/setup')).body.secret; else secret = process.env.ADMIN_TOTP;
  assert.equal((await ad.post('/auth/totp/verify', { code: totp(secret) })).status, 200);
  assert.equal((await ad.post('/auth/pin', { pin: '1234' })).status, lg.body.hasPin ? 401 : 400, 'PIN dễ đoán bị từ chối');
  assert.equal((await ad.post('/auth/pin', { pin: '2468' })).status, 200);
  st = (await ad.get('/state')).body;
  assert.equal(st.admin, true);
  assert.ok(st.orders.some(x => x.grp === grp));
  assert.ok(st.adminDoc.pub.kyc[sid] === 'pending');
  // Duyệt KYC và sản phẩm
  await ad.post('/sync', { adminDoc: { pub: { kyc: { $merge: { [sid]: 'approved' } }, mod: { $merge: { ['sp' + rnd]: 'ok' } } } } });
  // Đơn hàng chuyển trạng thái do quản trị (shop mẫu thuộc sàn): người mua nhận thông báo
  const ao = st.orders.find(x => x.grp === grp);
  await ad.post('/sync', { orders: [Object.assign({}, ao, { status: 'toship' })] });
  st = (await buyer.get('/state')).body;
  assert.equal(st.orders[0].status, 'toship');
  assert.ok((st.doc.notif || []).some(n => n.k === 'n_status'));
  // Người mua đặt sản phẩm của shop mới, chủ shop thấy đơn
  const ord2 = await buyer.post('/orders', { lines: [{ pid: 'sp' + rnd, vi: 0, qty: 2 }], addr: { name: 'Nguoi Mua', phone: '0912345678', prov: 'Hà Nội', line: '12 Hàng Bạc, Hoàn Kiếm' }, pay: 'cod' });
  assert.equal(ord2.status, 200, JSON.stringify(ord2.body));
  const ord3 = await buyer.post('/orders', { lines: [{ pid: 'sp' + rnd, vi: 0, qty: 2 }], addr: { name: 'Nguoi Mua', phone: '0912345678', prov: 'Hà Nội', line: '12 Hàng Bạc, Hoàn Kiếm' }, pay: 'cod' });
  assert.equal(ord3.status, 409, 'hết hàng thì không bán quá');
  // MoMo sandbox: tạo link thanh toán (cần mạng ra ngoài)
  if (process.env.TEST_MOMO) {
    const om = await buyer.post('/orders', { lines: [{ pid: 'omai', vi: 0, qty: 1 }], addr: { name: 'Nguoi Mua', phone: '0912345678', prov: 'Huế', line: '1 Lê Lợi, Huế' }, pay: 'momo' });
    assert.equal(om.body.pay.type, 'redirect', JSON.stringify(om.body.pay));
  }
});
