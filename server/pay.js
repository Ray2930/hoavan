/* Cổng thanh toán: MoMo, VNPAY (chế độ sandbox hoặc thật tuỳ cấu hình) và VietQR chuyển khoản ngân hàng. */
const crypto = require('crypto');

const env = process.env;
const hmac = (alg, key, s) => crypto.createHmac(alg, key).update(s, 'utf8').digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || '')); return x.length === y.length && crypto.timingSafeEqual(x, y); };

/* ---------------- MoMo ----------------
   Mặc định dùng thông tin thử nghiệm công khai mà MoMo cung cấp cho nhà phát triển (không phát sinh tiền thật).
   Khi có hợp đồng với MoMo: đặt MOMO_ENDPOINT=https://payment.momo.vn và điền MOMO_PARTNER_CODE / MOMO_ACCESS_KEY / MOMO_SECRET_KEY thật. */
const MOMO = {
  endpoint: env.MOMO_ENDPOINT || 'https://test-payment.momo.vn',
  partnerCode: env.MOMO_PARTNER_CODE || 'MOMO',
  accessKey: env.MOMO_ACCESS_KEY || 'F8BBA842ECF85',
  secretKey: env.MOMO_SECRET_KEY || 'K951B6PE1waDMi640xX08PD3vg6EkVlz'
};
MOMO.sandbox = MOMO.endpoint.includes('test-payment');

async function momoCreate({ payId, amount, info, returnUrl, ipnUrl, method }) {
  const requestType = method === 'card' ? 'payWithMethod' : 'captureWallet';
  const b = { partnerCode: MOMO.partnerCode, partnerName: 'Họa Vân', storeId: 'HoaVan', requestId: payId, amount: String(amount), orderId: payId, orderInfo: info, redirectUrl: returnUrl, ipnUrl, lang: 'vi', requestType, extraData: '', autoCapture: true };
  const raw = `accessKey=${MOMO.accessKey}&amount=${b.amount}&extraData=${b.extraData}&ipnUrl=${b.ipnUrl}&orderId=${b.orderId}&orderInfo=${b.orderInfo}&partnerCode=${b.partnerCode}&redirectUrl=${b.redirectUrl}&requestId=${b.requestId}&requestType=${b.requestType}`;
  b.signature = hmac('sha256', MOMO.secretKey, raw);
  const r = await fetch(MOMO.endpoint + '/v2/gateway/api/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(30000) });
  const j = await r.json();
  if (j.resultCode !== 0 || !j.payUrl) throw Object.assign(new Error('MoMo: ' + (j.message || 'lỗi tạo giao dịch')), { detail: j });
  return { url: j.payUrl, request: b, response: j };
}
/** Kiểm tra chữ ký kết quả MoMo gửi về (qua trình duyệt hoặc IPN). */
function momoVerify(p) {
  const raw = `accessKey=${MOMO.accessKey}&amount=${p.amount}&extraData=${p.extraData || ''}&message=${p.message}&orderId=${p.orderId}&orderInfo=${p.orderInfo}&orderType=${p.orderType}&partnerCode=${p.partnerCode}&payType=${p.payType}&requestId=${p.requestId}&responseTime=${p.responseTime}&resultCode=${p.resultCode}&transId=${p.transId}`;
  return safeEq(hmac('sha256', MOMO.secretKey, raw), p.signature) ? { id: p.orderId, ok: String(p.resultCode) === '0', amount: +p.amount, ref: String(p.transId || '') } : null;
}

/* ---------------- VNPAY ----------------
   Cần VNPAY_TMN_CODE và VNPAY_HASH_SECRET (đăng ký sandbox miễn phí tại https://sandbox.vnpayment.vn/devreg/). */
const VNP = {
  url: env.VNPAY_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  tmn: env.VNPAY_TMN_CODE || '',
  secret: env.VNPAY_HASH_SECRET || ''
};
VNP.enabled = !!(VNP.tmn && VNP.secret);
VNP.sandbox = VNP.url.includes('sandbox');
const vnTime = d => { const t = new Date(d.getTime() + 7 * 3600e3); return t.toISOString().replace(/[-:T]/g, '').slice(0, 14); };
function vnSign(params) {
  const keys = Object.keys(params).filter(k => k.startsWith('vnp_') && k !== 'vnp_SecureHash' && k !== 'vnp_SecureHashType' && params[k] !== '' && params[k] != null).sort();
  const data = keys.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k]).replace(/%20/g, '+')}`).join('&');
  return { data, hash: hmac('sha512', VNP.secret, data) };
}
function vnpayCreate({ payId, amount, info, returnUrl, ip }) {
  const now = new Date();
  const p = { vnp_Version: '2.1.0', vnp_Command: 'pay', vnp_TmnCode: VNP.tmn, vnp_Amount: String(amount * 100), vnp_CurrCode: 'VND', vnp_TxnRef: payId, vnp_OrderInfo: info, vnp_OrderType: 'other', vnp_Locale: 'vn', vnp_ReturnUrl: returnUrl, vnp_IpAddr: ip || '127.0.0.1', vnp_CreateDate: vnTime(now), vnp_ExpireDate: vnTime(new Date(now.getTime() + 15 * 60e3)) };
  const { data, hash } = vnSign(p);
  return { url: `${VNP.url}?${data}&vnp_SecureHash=${hash}`, request: p };
}
function vnpayVerify(q) {
  const { hash } = vnSign(q);
  if (!safeEq(hash.toLowerCase(), String(q.vnp_SecureHash || '').toLowerCase())) return null;
  return { id: q.vnp_TxnRef, ok: q.vnp_ResponseCode === '00' && (q.vnp_TransactionStatus == null || q.vnp_TransactionStatus === '00'), amount: Math.round(+q.vnp_Amount / 100), ref: String(q.vnp_TransactionNo || '') };
}

/* ---------------- VietQR (chuyển khoản ngân hàng) ----------------
   BANK_BIN: mã ngân hàng theo NAPAS (ví dụ Vietcombank 970436, MB 970422, Techcombank 970407, BIDV 970418, ACB 970416).
   Sàn xác nhận đã nhận tiền trong trang quản trị (hoặc nối webhook ngân hàng sau). */
const BANK = { bin: env.BANK_BIN || '', account: env.BANK_ACCOUNT || '', holder: env.BANK_HOLDER || '', name: env.BANK_NAME || '' };
BANK.enabled = !!(BANK.bin && BANK.account);
const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
function crc16(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function vietqr(amount, memo) {
  const acc = tlv('00', 'A000000727') + tlv('01', tlv('00', BANK.bin) + tlv('01', BANK.account)) + tlv('02', 'QRIBFTTA');
  let s = tlv('00', '01') + tlv('01', '12') + tlv('38', acc) + tlv('53', '704') + tlv('54', String(amount)) + tlv('58', 'VN') + tlv('62', tlv('08', memo));
  s += '6304';
  return s + crc16(s);
}

function config() {
  return {
    momo: { on: true, sandbox: MOMO.sandbox },
    vnpay: { on: VNP.enabled, sandbox: VNP.sandbox },
    bank: BANK.enabled ? { on: true, name: BANK.name, account: BANK.account, holder: BANK.holder } : { on: false }
  };
}

module.exports = { momoCreate, momoVerify, vnpayCreate, vnpayVerify, vietqr, config, MOMO, VNP, BANK };
