/* Tính tiền đơn hàng phía server: giá, voucher, phí vận chuyển, Ngọc, chấm điểm rủi ro.
   Công thức giống hệt site/js/app.js để số tiền khách thấy và số tiền server ghi nhận luôn khớp.
   Server KHÔNG tin con số trình duyệt gửi lên — chỉ dùng mã sản phẩm, số lượng và lựa chọn của khách. */
const { D, products: CAT, shops: CATSHOPS } = require('./catalog');

const DAY = 864e5;
const vEnd = d => new Date(Date.now() + d * DAY).toISOString().slice(0, 10);
const today = () => new Date().toISOString().slice(0, 10);

/** Voucher của sàn (đồng bộ với PLATFORM_V trong app.js). */
function platformVouchers() {
  return {
    HG10: { code: 'HG10', type: 'pct', val: 10, max: 30000, min: 150000, end: vEnd(20) },
    FREESHIP: { code: 'FREESHIP', type: 'ship', val: 30000, min: 99000, end: vEnd(9) },
    FS15: { code: 'FS15', type: 'ship', val: 15000, min: 0, end: vEnd(5) },
    TET27: { code: 'TET27', type: 'amt', val: 50000, min: 500000, end: '2027-02-10' },
    NEWGEM: { code: 'NEWGEM', type: 'amt', val: 30000, min: 120000, end: vEnd(30) },
    REF30: { code: 'REF30', type: 'amt', val: 30000, min: 150000, end: vEnd(60) },
    HOA10K: { code: 'HOA10K', type: 'amt', val: 10000, min: 99000, end: vEnd(30) },
    HOA25K: { code: 'HOA25K', type: 'amt', val: 25000, min: 199000, end: vEnd(30) },
    HOASHIP: { code: 'HOASHIP', type: 'ship', val: 25000, min: 0, end: vEnd(30) },
    BLOG20: { code: 'BLOG20', type: 'amt', val: 20000, min: 150000, end: vEnd(45) }
  };
}

const REGION = { hn: 'N', hp: 'N', qn: 'N', nb: 'N', lc: 'N', hue: 'C', dn: 'C', kh: 'C', ld: 'C', dl: 'C', hcm: 'S', ct: 'S', ag: 'S' };
const provRegion = name => (D.provinces.find(p => p[0] === name) || [])[1] || 'S';
const provPlace = name => (D.provinces.find(p => p[0] === name) || [])[2] || null;
const FRAGILE = ['vase', 'plate', 'terra', 'teapot', 'stone', 'lantern', 'lacquer', 'jar', 'bottle'];
const isFragile = p => FRAGILE.includes(p.art) || !!p.fragile;
const netGrams = (p, vi = 0) => {
  const lab = (p.v && p.v[vi] ? p.v[vi][0] : '');
  const s = (typeof lab === 'string' ? lab : (lab && (lab.vi || lab[0])) || '').toLowerCase();
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|lít)/);
  if (m) { const n = parseFloat(m[1].replace(',', '.')); return m[2] === 'kg' || m[2] === 'lít' ? n * 1000 : n; }
  const base = { vase: 1400, plate: 900, terra: 1600, teapot: 1300, stone: 2200, lantern: 400, lacquer: 700, basket: 600, bag: 450, scarf: 220, frame: 1500, embroidery: 1100, bracelet: 60, hat: 300, flower: 250, boat: 900 }[p.art] || 500;
  return Math.round(base * (1 + 0.6 * vi));
};
const packedG = (p, vi = 0) => p.weight ? p.weight : Math.round((netGrams(p, vi) * 1.12 + 120) / 10) * 10;
const unitPrice = (p, vi = 0) => { const d = (p.v && p.v[vi]) ? p.v[vi][1] : 0; return Math.round((p.price + d) * (1 - (p.disc || 0) / 100) / 1000) * 1000; };
const vDisc = (v, sub) => !v || sub < v.min ? 0 : v.type === 'pct' ? Math.min(sub * v.val / 100, v.max || 1e12) : v.type === 'amt' ? v.val : 0;
const kmEst = (shopId, line) => { const h = [...String(line || '') + shopId].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); return +(2.5 + (h % 155) / 10).toFixed(1); };

/**
 * "Thế giới" hiện tại của sàn: danh mục gốc + chỉnh sửa của từng shop (giá, tồn kho, khuyến mãi, ẩn, sản phẩm mới)
 * + quyết định kiểm duyệt của quản trị.
 * @param {Map<string,{pub:object}>} shopDocs  shop_id → tài liệu shop
 * @param {object} adminPub
 * @param {Map<string,object>} dbShops        shop do người bán đăng ký
 */
function makeWorld(shopDocs, adminPub, dbShops) {
  const mod = (adminPub && adminPub.mod) || {};
  const pubOf = sid => (shopDocs.get(sid) || {}).pub || {};
  const added = [];
  for (const [sid, d] of shopDocs) for (const p of ((d.pub || {}).added || [])) if (p && p.id) added.push(Object.assign({}, p, { shop: p.shop || sid }));
  const addedById = new Map(added.map(p => [p.id, p]));
  const rawProduct = id => CAT.get(id) || addedById.get(id) || null;
  const shopOfPid = id => { const p = rawProduct(id); return p ? p.shop : null; };

  /** Sản phẩm đang bán (đã áp giá sửa, khuyến mãi, tồn kho); null nếu bị ẩn, bị cấm hoặc chưa được duyệt. */
  function product(id) {
    const base = rawProduct(id); if (!base) return null;
    const pub = pubOf(base.shop);
    if (CAT.has(id)) { if ((pub.hidden || {})[id] || mod['ban-' + id]) return null; }
    else {
      if (base.hidden || mod[id] === 'reject' || mod['ban-' + id]) return null;
      // Sàn thật: sản phẩm mới chỉ được bán khi quản trị đã duyệt và shop đã qua KYC.
      if (process.env.DEMO_DATA !== '1') { const sh = dbShops.get(base.shop); if (mod[id] !== 'ok' || (sh && sh.kyc !== 'ok')) return null; }
    }
    const pr = (pub.promo || {})[id], pe = (pub.priceEdit || {})[id], st = (pub.stock || {})[id];
    return Object.assign({}, base, pr != null ? { disc: pr } : {}, pe != null ? { price: pe } : {}, st != null ? { stock: st } : {});
  }
  const shopById = id => CATSHOPS.get(id) || dbShops.get(id) || null;
  function shopVouchers(sid) {
    const t = today();
    return [{ code: 'SHOP15K', shop: sid, type: 'amt', val: 15000, min: 150000 }, { code: 'SHOP5', shop: sid, type: 'pct', val: 5, max: 20000, min: 99000 }]
      .concat((pubOf(sid).vouchers || []).filter(v => v.shop === sid && v.on !== false && v.disp !== 'hidden' && (!v.start || v.start <= t) && (!v.end || v.end >= t)));
  }
  function cityFee(method, shopId, line) {
    const km = kmEst(shopId, line); const sh = shopById(shopId) || { pl: 'hcm' }; const big = sh.pl === 'hn' || sh.pl === 'hcm';
    if (method === 'exp') return Math.round(((big ? 11636 + Math.max(0, km - 2) * 4000 : 12364 + Math.max(0, km - 3) * 4000)) / 1000) * 1000;
    return Math.round((17000 + Math.max(0, km - 3) * 3500) / 1000) * 1000;
  }
  function shipFee(shopId, prov, method, items, line) {
    if (method === 'pick') return 0;
    const sh = shopById(shopId) || { pl: 'hcm' }; const same = provPlace(prov) === sh.pl, r1 = REGION[sh.pl], r2 = provRegion(prov);
    let fee = same ? cityFee(method === 'exp' ? 'exp' : 'spx', shopId, line) : (r1 === r2 ? 22000 : 32000);
    const cfg = (pubOf(shopId).ship || {})[shopId] || pubOf(shopId).shipCfg || { fragile: true, bulky: true };
    if (items && items.length) {
      if (cfg.fragile !== false && items.some(isFragile)) fee += 10000;
      const kg = items.reduce((a, p) => a + packedG(p, p._vi || 0) * (p._q || 1), 0) / 1000;
      if (cfg.bulky !== false && kg > 10) fee += Math.ceil(kg - 10) * 5000;
    }
    return fee;
  }
  return { product, rawProduct, shopOfPid, shopById, shopVouchers, shipFee, unitPrice, pubOf, added };
}

/** Điểm rủi ro đơn hàng (giống riskScore trong app.js): đơn rủi ro thấp được tự duyệt, còn lại chờ sàn kiểm tra. */
function riskScore(o, a, mine) {
  const n = mine.length || 0; const bad = mine.filter(x => ['cancelled', 'return', 'refunded'].includes(x.status)).length;
  const r = []; let sc = 0; const val = o.sub - (o.shopDisc || 0);
  if (n >= 3 && bad / n >= .3) { sc += 40; r.push('r_cancel_rate'); }
  if (val >= 2000000) { sc += 30; r.push('r_high_value'); } else if (val >= 1000000) { sc += 15; r.push('r_mid_value'); }
  if (o.pay === 'cod' && val >= 500000) { sc += 15; r.push('r_cod_big'); }
  if (!/^(\+?84|0)\d{8,10}$/.test(String(a.phone || '').replace(/\s/g, ''))) { sc += 20; r.push('r_phone'); }
  if (String(a.line || '').trim().length < 8) { sc += 15; r.push('r_addr'); }
  if (mine.filter(x => Date.now() - x.created < 36e5).length >= 3) { sc += 25; r.push('r_burst'); }
  return { score: Math.min(100, sc), level: sc >= 50 ? 'high' : sc >= 25 ? 'mid' : 'low', reasons: r };
}

/**
 * Tính toàn bộ một lần đặt hàng.
 * @param world  kết quả makeWorld()
 * @param input  { lines:[{pid,vi,qty}], shopV:{sid:code}, platformV, method:{sid:m}, prov, line, pay, useGem }
 * @param ctx    { gem, myV:[], usedV:[] }
 */
function quote(world, input, ctx) {
  const errors = [];
  const groups = new Map();
  for (const l of input.lines || []) {
    const qty = Math.max(1, Math.min(999, parseInt(l.qty, 10) || 1));
    const vi = Math.max(0, parseInt(l.vi, 10) || 0);
    const p = world.product(String(l.pid));
    if (!p) { errors.push({ code: 'unavailable', pid: l.pid }); continue; }
    if (p.v && p.v.length && !p.v[vi]) { errors.push({ code: 'variant', pid: l.pid }); continue; }
    if (p.stock != null && p.stock < qty) { errors.push({ code: 'stock', pid: l.pid, left: p.stock }); continue; }
    if (!groups.has(p.shop)) groups.set(p.shop, []);
    groups.get(p.shop).push({ pid: p.id, vi, qty, p, price: world.unitPrice(p, vi) });
  }
  const shops = [];
  let sub = 0, shopDisc = 0;
  for (const [sid, lines] of groups) {
    const s = lines.reduce((a, x) => a + x.price * x.qty, 0);
    const code = (input.shopV || {})[sid]; const v = world.shopVouchers(sid).find(x => x.code === code) || null;
    const disc = Math.round(vDisc(v, s));
    shops.push({ sid, lines, sub: s, disc, v: v && s >= v.min ? v : null });
    sub += s; shopDisc += disc;
  }
  const PV = platformVouchers();
  const pv = input.platformV && (ctx.myV || []).includes(input.platformV) && !(ctx.usedV || []).includes(input.platformV) ? PV[input.platformV] || null : null;
  if (input.platformV && !pv) errors.push({ code: 'voucher', v: input.platformV });
  const pOk = !!pv && sub - shopDisc >= pv.min;
  const pDisc = pOk && pv.type !== 'ship' ? Math.round(vDisc(pv, sub - shopDisc)) : 0;
  let ship = 0;
  for (const s of shops) {
    const sh = world.shopById(s.sid) || { pl: 'hcm' };
    let m = (input.method || {})[s.sid] || 'std';
    if (!['std', 'exp', 'pick'].includes(m)) m = 'std';
    if (m === 'exp' && provPlace(input.prov) !== sh.pl) m = 'std';
    s.m = m;
    s.fee = world.shipFee(s.sid, input.prov, m, s.lines.map(x => Object.assign({}, x.p, { _vi: x.vi, _q: x.qty })), input.line || '');
    ship += s.fee;
  }
  const shipDisc = pOk && pv.type === 'ship' ? Math.min(pv.val, ship) : 0;
  let total = sub - shopDisc - pDisc + ship - shipDisc;
  const gemUse = input.useGem ? Math.max(0, Math.min(ctx.gem || 0, Math.floor(total * .5))) : 0;
  total -= gemUse;
  return { shops, sub, shopDisc, pv: pOk ? pv : null, pDisc, ship, shipDisc, gemUse, total, errors };
}

module.exports = { makeWorld, quote, riskScore, platformVouchers, provPlace, unitPrice };
