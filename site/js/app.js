window.HV_CONTACT = window.HV_CONTACT || {phone:'0983 182 346', tel:'+84983182346', zalo:'https://zalo.me/0983182346', email:'hoavanvietnam@gmail.com'};
/* Họa Vân — sàn đặc sản & thủ công làng nghề. Phía khách hàng. */
{
const D = window.HG, A = window.ART;
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOCALE = {vi:'vi-VN',en:'en-US',zh:'zh-CN',tw:'zh-TW',ko:'ko-KR',ru:'ru-RU'};
const KEY = 'hoavan-v1';

/* ---------------- Trạng thái ---------------- */
function defaults(){
  const nav = (navigator.language||'vi').toLowerCase();
  const lang = nav.startsWith('vi')?'vi':nav.startsWith('zh-tw')||nav.startsWith('zh-hk')?'tw':nav.startsWith('zh')?'zh':nav.startsWith('ko')?'ko':nav.startsWith('ru')?'ru':nav.startsWith('en')?'en':'vi';
  return {lang, user:null, users:[], cart:[], orders:[], gem:0, gemLog:[], myV:['HG10','FREESHIP','TET27','NEWGEM','FS15'], savedShopV:[], follows:[], chats:{}, myReviews:{}, tickets:[], notif:[], addrs:[], recent:[], searches:[], ref:{code:'', used:''}, games:{day:'', earned:0},
    seller:{shop:null, accounts:[], added:[], vouchers:[], promo:{}, flash:[], kol:{}, bank:null, profile:{}, decor:{}, settings:{autoReply:true, vacation:false, greet:''}, assistant:{on:true, faq:[]}, replies:{}, inv:{connected:false}, tasks:{}, stock:{}, priceEdit:{}, complaints:{}, gifted:{}, ship:{}, pin:{}, unlocked:{}, hidden:{}},
    admin:{on:false, kyc:{}, mod:{}, disputes:{}, payouts:{}, banners:{}, fraud:{}, audit:[], roles:{}, campaigns:[], penalties:{}}};
}
let S;
try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY)||'{}')); const d = defaults(); S.seller = Object.assign(d.seller, S.seller||{}); S.admin = Object.assign(d.admin, S.admin||{}); if (S.xu && !S.gem) { S.gem = S.xu; delete S.xu; } } catch(e){ S = defaults(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} if (window.SYNC) SYNC.dirty(); };
const ONLINE = () => !!(window.SYNC && SYNC.online && SYNC.ready);
/* Sàn chạy thật (không bật dữ liệu mẫu): lượt bán, đánh giá chỉ lấy từ đơn và đánh giá thật */
const REAL = () => ONLINE() && !((S.cfg||{}).demo);
/* Thông báo lỗi từ máy chủ, theo ngôn ngữ đang chọn */
const apiErr = e => { const c = (e && e.message) || ''; const m = {acc_exists:t('acc_exists'), pw_rule:t('pw_rule'), login_nouser:t('login_nouser'), login_badpw:t('login_badpw'), login_locked:t('login_locked'), otp:t('otp_wrong'), '2fa':V('Mã 2FA không đúng','Wrong 2FA code'), rate:V('Bạn thao tác quá nhiều lần, thử lại sau ít phút.','Too many attempts, try again in a few minutes.'), email:V('Email không hợp lệ.','Invalid email.'), name:V('Tên không hợp lệ (3–30 ký tự).','Invalid name (3–30 characters).'), cod_limit:t('pay_cod_no'), open_orders:V('Bạn còn đơn đang xử lý, chưa thể xoá tài khoản.','You still have open orders.'), max_shops:V('Mỗi tài khoản mở tối đa 3 shop.','Max 3 shops per account.'), google_off:V('Đăng nhập Google chưa được bật.','Google sign-in is not enabled.'), login:t('login_to_buy'), csrf:V('Phiên làm việc hết hạn, tải lại trang.','Session expired, reload the page.')}[c]; return m || (e && e.data && e.data.message) || V('Có lỗi xảy ra, vui lòng thử lại.','Something went wrong, please try again.'); };

/* ---------------- Ngôn ngữ ---------------- */
const staffMode = () => document.body && (document.body.classList.contains('seller-mode') || document.body.classList.contains('admin-mode'));
const t = (k, v) => { const e = D.ui[k]; const lg = (staffMode() && S.lang!=='vi') ? 'en' : S.lang; let s = e ? (e[lg] ?? e.en ?? e.vi) : k; if (v) for (const x in v) s = s.split('{'+x+'}').join(v[x]); return s; };
const L = o => o ? (o[S.lang] ?? o.en ?? o.vi ?? '') : '';
const VL = s => { if (S.lang==='vi') return s; const e = D.vars[s]; return e ? (e[S.lang] ?? e.en ?? s) : s; };
const V = (vi, en) => (S.lang==='vi' ? vi : en); // dùng cho Kênh người bán & quản trị (vi/en)
const money = n => Math.round(n).toLocaleString('vi-VN') + '₫';
const num = n => Number(n).toLocaleString(LOCALE[S.lang]);
const short = n => n >= 1000 ? (S.lang==='vi'?(n/1000).toFixed(n>=10000?0:1).replace('.',',')+'k':(n/1000).toFixed(n>=10000?0:1)+'k') : String(n);
const dt = (ts, o={dateStyle:'medium',timeStyle:'short'}) => new Intl.DateTimeFormat(LOCALE[S.lang], o).format(new Date(ts));
const today = () => new Date().toISOString().slice(0,10);

/* ---------------- Dữ liệu ---------------- */
const placeById = id => D.places.find(p => p.id === id);
const shopById = id => D.shops.find(s => s.id === id) || (S.seller.accounts.find(a => a.id === id));
/* Sản phẩm người bán đăng: bổ sung giá trị mặc định để giao diện luôn vẽ được */
const fixAdded = p => (p.c && p.art && p.pl) ? p : Object.assign({c:['#9E2A1B','#F2B632'], art:p.cat==='fb'?'box':'vase', pl:(shopById(p.shop)||{}).pl||'hcm', v:[], cert:[], sold:0, rc:0, ra:0, sus:3, disc:0, stock:0, price:0, name:''}, p);
const realStats = p => REAL() ? Object.assign({}, p, {sold:((S.stats||{}).sold||{})[p.id]||0, rc:0, ra:0}) : p;
const allProducts = () => {
  const base = D.products.filter(p => !S.seller.hidden[p.id] && !S.admin.mod['ban-'+p.id]).concat(S.seller.added.map(fixAdded).filter(p => !p.hidden && S.admin.mod[p.id] !== 'reject' && (!REAL() || (S.admin.mod[p.id]==='ok' && ['ok','approved'].includes(((S.seller.accounts||[]).find(a=>a.id===p.shop)||{}).kyc||S.admin.kyc[p.shop])))));
  return base.map(p => {
    const pr = S.seller.promo[p.id], pe = S.seller.priceEdit[p.id], st = S.seller.stock[p.id];
    if (pr == null && pe == null && st == null) return realStats(p);
    return realStats(Object.assign({}, p, pr != null ? {disc: pr} : {}, pe != null ? {price: pe} : {}, st != null ? {stock: st} : {}));
  });
};
const prodById = id => allProducts().find(p => p.id === id) || D.products.find(p=>p.id===id) || (x => x && fixAdded(x))(S.seller.added.find(p=>p.id===id));
const pName = p => p.n ? L(p.n) : p.name;
const pStory = p => p.s ? L(p.s) : (p.desc||'');
const MEAN = D.products.reduce((a,p)=>a+p.ra,0)/D.products.length, PRIOR = 60;
const bayes = p => { const my = Object.values(S.myReviews).filter(r=>r.pid===p.id); const rc = (p.rc||0) + my.length, sum = (p.ra||0)*(p.rc||0) + my.reduce((a,r)=>a+r.stars,0); return (PRIOR*MEAN + sum)/(PRIOR + rc); };
const rcount = p => (p.rc||0) + Object.values(S.myReviews).filter(r=>r.pid===p.id).length;
const unitPrice = (p, vi=0) => { const d = (p.v && p.v[vi]) ? p.v[vi][1] : 0; return Math.round((p.price + d) * (1 - (p.disc||0)/100) / 1000) * 1000; };
const basePrice = (p, vi=0) => p.price + ((p.v && p.v[vi]) ? p.v[vi][1] : 0);
const REGION = {hn:'N',hp:'N',qn:'N',nb:'N',lc:'N',hue:'C',dn:'C',kh:'C',ld:'C',dl:'C',hcm:'S',ct:'S',ag:'S'};
const provRegion = name => (D.provinces.find(p=>p[0]===name)||[])[1] || 'S';
const provPlace = name => (D.provinces.find(p=>p[0]===name)||[])[2] || null;
const pProv = p => p.prov || (D.provinces.find(x=>x[2]===p.pl)||[])[0] || '';
const FRAGILE = ['vase','plate','terra','teapot','stone','lantern','lacquer','jar','bottle'];
const isFragile = p => FRAGILE.includes(p.art) || !!p.fragile;
const netGrams = (p, vi=0) => { const lab = (p.v&&p.v[vi]?p.v[vi][0]:'').toLowerCase(); let m = lab.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|lít)/); if (m) { const n = parseFloat(m[1].replace(',','.')); return m[2]==='kg'||m[2]==='lít' ? n*1000 : n; } const base = {vase:1400,plate:900,terra:1600,teapot:1300,stone:2200,lantern:400,lacquer:700,basket:600,bag:450,scarf:220,frame:1500,embroidery:1100,bracelet:60,hat:300,flower:250,boat:900}[p.art] || 500; return Math.round(base*(1+0.6*vi)); };
const packedG = (p, vi=0) => p.weight ? p.weight : Math.round((netGrams(p,vi)*1.12+120)/10)*10;
const wikiUrl = p => p.wiki ? 'https://vi.wikipedia.org/wiki/' + encodeURIComponent(p.wiki.replace(/ /g,'_')) : '';
const credit = k => (D.credits||[]).find(c=>c[0]===k);

/* ---------------- Voucher ---------------- */
const DAY = 864e5, NOW = Date.now();
const vEnd = d => new Date(NOW + d*DAY).toISOString().slice(0,10);
const PLATFORM_V = {
  HG10:{code:'HG10', type:'pct', val:10, max:30000, min:150000, end:vEnd(20), tag:'all', left:62},
  FREESHIP:{code:'FREESHIP', type:'ship', val:30000, min:99000, end:vEnd(9), tag:'ship', left:38},
  FS15:{code:'FS15', type:'ship', val:15000, min:0, end:vEnd(5), tag:'ship', left:81},
  TET27:{code:'TET27', type:'amt', val:50000, min:500000, end:'2027-02-10', tag:'all', left:90},
  NEWGEM:{code:'NEWGEM', type:'amt', val:30000, min:120000, end:vEnd(30), tag:'new', left:100},
  REF30:{code:'REF30', type:'amt', val:30000, min:150000, end:vEnd(60), tag:'all', left:100},
  HOA10K:{code:'HOA10K', type:'amt', val:10000, min:99000, end:vEnd(30), tag:'gem', left:100},
  HOA25K:{code:'HOA25K', type:'amt', val:25000, min:199000, end:vEnd(30), tag:'gem', left:100},
  HOASHIP:{code:'HOASHIP', type:'ship', val:25000, min:0, end:vEnd(30), tag:'ship', left:100},
  BLOG20:{code:'BLOG20', type:'amt', val:20000, min:150000, end:vEnd(45), tag:'blog', left:100}
};
const GEM_REWARDS = [['HOA10K',8000],['HOASHIP',15000],['HOA25K',20000]];
const shopVouchers = sid => [{code:'SHOP15K', shop:sid, type:'amt', val:15000, min:150000, builtin:true, end:vEnd(14)}, {code:'SHOP5', shop:sid, type:'pct', val:5, max:20000, min:99000, builtin:true, end:vEnd(7)}]
  .concat(S.seller.vouchers.filter(v => v.shop === sid && v.on !== false && v.disp !== 'hidden' && (!v.start || v.start <= today()) && (!v.end || v.end >= today())));
const vText = v => v.type==='pct' ? t('v_pct',{n:v.val, max:short(v.max||0)}) : v.type==='ship' ? t('v_ship',{n:short(v.val)}) : v.type==='coin' ? `+${v.val}% ${t('gem')}` : t('v_amt',{n:short(v.val)});
const vDisc = (v, sub) => !v || sub < v.min ? 0 : v.type==='pct' ? Math.min(sub*v.val/100, v.max||1e12) : v.type==='amt' ? v.val : 0;

/* ---------------- Tiện ích UI ---------------- */
const stars = r => { const f = Math.round(r*2)/2; let h=''; for(let i=1;i<=5;i++) h += `<span class="st ${f>=i?'on':f>=i-.5?'half':''}">★</span>`; return `<span class="stars" aria-label="${r.toFixed(1)}/5">${h}</span>`; };
const toast = (msg, act) => { const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${act?`<a class="btn sm gold" href="${act.href}">${esc(act.label)}</a>`:''}`; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(()=>el.classList.remove('on'), act?4500:3200); };
const notifText = n => n.msg || t(n.k||'', Object.fromEntries(Object.entries(n.p||{}).map(([k,v])=>[k, typeof v==='string'&&v.startsWith('st_')?t(v):v])));
const notify = (msg, link) => { S.notif.unshift({msg, link, t:Date.now(), read:false}); S.notif = S.notif.slice(0,30); save(); paintBadges(); };
const addGem = (n, why) => { if (ONLINE()) { S.gem = Math.max(0, S.gem + n); S.gemLog.unshift({n, why, t:Date.now()}); paintBadges(); SYNC.gem(n, why); return; } S.gem += n; S.gemLog.unshift({n, why, t:Date.now()}); S.gemLog = S.gemLog.slice(0,40); save(); };
function modal(html, cls=''){ const m = $('#modal'); m.innerHTML = `<div class="mbox ${cls}" role="dialog" aria-modal="true"><button class="mclose" data-act="close-modal" aria-label="${t('close')}">${A.icon('close')}</button>${html}</div>`; m.hidden = false; setTimeout(()=>{ const f=$('input,select,textarea,button:not(.mclose)', m); f && f.focus(); },30); }
const closeModal = () => { clearInterval(GW.timer); $('#modal').hidden = true; $('#modal').innerHTML=''; };

function card(p, opt={}){
  const pl = placeById(p.pl), price = unitPrice(p), old = basePrice(p);
  return `<a class="pc" href="#p-${p.id}">
    <div class="pc-art">${A.product(p,{alt:pName(p)})}${p.ocop?A.seal(p.ocop):''}${p.disc?`<span class="pc-off">-${p.disc}%</span>`:''}${opt.rank?`<span class="pc-rank">${opt.rank}</span>`:''}${p.stock<=0?`<span class="pc-out">${t('sold_out')}</span>`:''}</div>
    <div class="pc-body"><h3>${esc(pName(p))}</h3>
      <div class="pc-price"><b>${money(price)}</b>${p.disc?`<s>${money(old)}</s>`:''}</div>
      <div class="pc-meta">${rcount(p)?stars(bayes(p)):`<small class="muted">${V('Chưa có đánh giá','No reviews yet')}</small>`}<span>${t('sold_n',{n:short(p.sold||0)})}</span></div>
      <div class="pc-place">${pl?esc(L(pl.n)):esc(pProv(p))}</div>${opt.why?`<div class="pc-why">${esc(opt.why)}</div>`:''}</div></a>`;
}
const grid = (list, opt={}) => list.length ? `<div class="grid ${opt.cls||''}">${list.map((p,i)=>card(p,{rank:opt.rank?i+1:0, why:opt.why&&opt.why[p.id]})).join('')}</div>` : `<p class="empty">${t('no_results')}</p>`;
const section = (title, sub, body, more, cls='') => `<section class="band sec ${cls}"><div class="wrap"><div class="sec-head"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div>${more?`<a class="lnk" href="${more}">${t('see_more')}</a>`:''}</div>${body}</div></section>`;

/* ---------------- Khung trang ---------------- */
const NAV = [['explore','nav_journey'],['cat-fb','nav_food'],['cat-hc','nav_craft'],['blog','nav_blog']];
const LOGOS = {vietqr:'VietQR',momo:'MoMo',zalopay:'ZaloPay',vnpay:'VNPAY',napas:'NAPAS',visa:'Visa',mastercard:'Mastercard',jcb:'JCB',spx:'SPX Express',grab:'GrabExpress',ghn:'Giao Hàng Nhanh',viettelpost:'Viettel Post',vnpost:'Vietnam Post',ahamove:'Ahamove',sapo:'Sapo'};
const logo = (k, cls='') => `<span class="lgo ${cls}" title="${LOGOS[k]}"><img src="img/logo/${k}.png" alt="${LOGOS[k]}" loading="lazy" decoding="async"></span>`;
function chrome(){
  $('#hdr').innerHTML = `
  <div class="topbar"><div class="wrap tb">
    <div class="tb-l"><a href="#sell">${t('seller_channel')}</a><span class="sep"></span><a href="#admin">${t('admin')}</a><span class="sep"></span><a href="#help">${t('help_center')}</a></div>
    <div class="tb-r">
      <label class="langsel">${A.icon('globe')}<select id="langsel" aria-label="${t('language')}">${D.langs.map(l=>`<option value="${l[0]}" ${l[0]===S.lang?'selected':''}>${l[1]}</option>`).join('')}</select></label>
      <a href="#account-notif" class="tb-bell">${A.icon('bell')}<span>${t('notifications')}</span><i class="badge" id="b-notif"></i></a>
      ${S.user?`<a href="#account" class="tb-user">${A.icon('user')}${esc(S.user.name)}</a><span class="sep"></span><button class="tb-out" data-act="logout">${t('logout')}</button>`:`<a href="#register">${t('register')}</a><span class="sep"></span><a href="#login">${t('login')}</a>`}
    </div></div></div>
  <div class="mainbar"><div class="wrap mb">
    <a class="brand" href="#home" aria-label="Họa Vân">${A.logo()}<span><b>Họa Vân</b><small>${t('brand_sub')}</small></span></a>
    <form class="search" data-form="search" role="search">
      <select name="scope" aria-label="${t('category')}"><option value="">${t('all')}</option><option value="fb">${t('cat_fb')}</option><option value="hc">${t('cat_hc')}</option></select>
      <input name="q" type="search" autocomplete="off" placeholder="${t('search_ph')}" aria-label="${t('search')}" value="${esc(Q.q)}">
      <button aria-label="${t('search')}">${A.icon('search')}</button>
      <div class="sugg" id="sugg" hidden></div>
    </form>
    <a class="cartbtn" href="#cart" aria-label="${t('cart')}">${A.basket()}<i class="badge" id="b-cart"></i></a>
  </div>
  <nav class="catnav" aria-label="Menu"><div class="wrap navrow">${NAV.map(([h,k])=>`<a href="#${h}" data-nav="${h}">${t(k)}</a>`).join('')}</div></nav></div>`;
  $('#ftr').innerHTML = `<div class="wrap fgrid">
    <div><h4>${t('f_care')}</h4><a href="#help">${t('help_center')}</a><a href="#account-orders">${t('track_order')}</a><a href="#policy-refund">${t('refund_policy')}</a><a href="#help">${t('contact_us')}</a><p class="fcontact"><a href="tel:${HV_CONTACT.tel}">${A.icon('phone')} ${HV_CONTACT.phone}</a><a href="${HV_CONTACT.zalo}" target="_blank" rel="noopener"><img class="zl-ic sm" src="img/zalo-w.png" alt="Zalo" width="18" height="18"> ${HV_CONTACT.phone}</a><a href="mailto:${HV_CONTACT.email}">${A.icon('mail')} ${HV_CONTACT.email}</a></p></div>
    <div><h4>${t('f_about')}</h4><a href="#about">${t('about_us')}</a><a href="#policy-terms">${t('terms')}</a><a href="#policy-privacy">${t('privacy')}</a><a href="#sell">${t('sell_with_us')}</a><a href="#blog">${t('nav_blog')}</a></div>
    <div><h4>${t('f_paylogos')}</h4><div class="logos">${['vietqr','momo','vnpay','napas','visa','mastercard','jcb'].map(k=>logo(k)).join('')}<span class="lgo cod" title="${t('pay_cod')}">${A.icon('wallet')}<b>COD</b></span></div>
      <h4>${t('f_ship')}</h4><div class="logos">${['spx','grab'].map(k=>logo(k)).join('')}</div></div>
    <div><h4>${t('f_news')}</h4><p class="muted">${t('f_news_p')}</p><form data-form="newsletter" class="nl"><input type="email" required placeholder="email@example.com" aria-label="Email"><button class="btn">${t('subscribe')}</button></form></div>
  </div><div class="wrap fbot"><span>© 2026 Họa Vân</span><span>${t('f_tag')}</span></div>`;
  paintBadges();
}
function paintBadges(){
  const c = S.cart.reduce((a,x)=>a+x.qty,0), n = S.notif.filter(x=>!x.read).length;
  ['#b-cart','#b-cart2'].forEach(s=>{ const b=$(s); if (b){ b.textContent = c||''; b.hidden = !c; } });
  const bn = $('#b-notif'); if (bn) { bn.textContent = n||''; bn.hidden = !n; }
  const cb = $('#b-chat'); if (cb){ const u = Object.values(S.chats).reduce((a,m)=>a+m.filter(x=>!x.me&&!x.read).length,0); cb.textContent=u||''; cb.hidden=!u; }
}

/* ---------------- Tìm kiếm ---------------- */
const Q = {q:'', scope:'', pl:[], prov:'', taste:[], func:[], mood:[], min:'', max:'', ocop:0, rate:0, sort:'rel'};
const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const hay = p => { const pl = placeById(p.pl); return norm([p.n?Object.values(p.n).join(' '):p.name, pl?Object.values(pl.n).join(' '):'', p.o||'', pProv(p), (shopById(p.shop)||{}).name].join(' ')); };
const qMatch = (p, q) => { const h = hay(p); return q.split(/\s+/).filter(Boolean).every(w => h.includes(w)); };
const pOrigin = p => { const pl = placeById(p.pl); return (pl ? L(pl.n) : pProv(p)) + (p.o && (!pl || norm(p.o)!==norm(L(pl.n))) ? ' · ' + p.o : ''); };
function searchList(){
  const q = norm(Q.q).trim();
  let list = allProducts().filter(p => {
    if (Q.scope && p.cat !== Q.scope) return false;
    if (Q.pl.length && !Q.pl.includes(p.pl)) return false;
    if (Q.prov && pProv(p) !== Q.prov) return false;
    if (Q.taste.length && !(p.taste||[]).some(x=>Q.taste.includes(x))) return false;
    if (Q.func.length && !(p.func||[]).some(x=>Q.func.includes(x))) return false;
    if (Q.mood.length && !(p.mood||[]).some(x=>Q.mood.includes(x))) return false;
    const pr = unitPrice(p);
    if (Q.min && pr < +Q.min) return false; if (Q.max && pr > +Q.max) return false;
    if (Q.ocop && (p.ocop||0) < Q.ocop) return false;
    if (Q.rate && bayes(p) < Q.rate) return false;
    if (q) return qMatch(p, q);
    return true;
  });
  const by = {rel:(a,b)=>bayes(b)*Math.log(b.sold+2)-bayes(a)*Math.log(a.sold+2), new:(a,b)=>(b.created||0)-(a.created||0)||b.id.localeCompare(a.id), top:(a,b)=>b.sold-a.sold, asc:(a,b)=>unitPrice(a)-unitPrice(b), desc:(a,b)=>unitPrice(b)-unitPrice(a)}[Q.sort];
  return list.sort(by);
}

/* ---------------- Gợi ý cá nhân ---------------- */
function recommend(n=10){
  const P = allProducts(); const seen = S.recent.map(prodById).filter(Boolean);
  const terms = S.searches.slice(0,6).map(norm);
  const top = () => [...P].sort((a,b)=>bayes(b)*Math.log10(b.sold+10)-bayes(a)*Math.log10(a.sold+10));
  if (!seen.length && !terms.length) {
    const g = S.geo && S.geo.pl ? placeById(S.geo.pl) : null;
    if (g) { const why = {}; const reg = REGION[g.id]; const list = top().map(p=>({p, s:(p.pl===g.id?3:REGION[p.pl]===reg?1.5:0)+bayes(p)*.2})).sort((a,b)=>b.s-a.s).slice(0,n).map(x=>{ why[x.p.id] = x.p.pl===g.id ? t('reco_near',{p:L(g.n)}) : REGION[x.p.pl]===reg ? t('reco_region') : ''; return x.p; }); return {list, why, cold:true, geo:g}; }
    return {list:top().slice(0,5), why:{}, cold:true, top5:true};
  }
  const why = {};
  const scored = P.filter(p=>!S.recent.slice(0,2).includes(p.id)).map(p => {
    let s = 0, src = null;
    seen.forEach((q,i) => { const w = 1/(1+i*.35); let k = 0;
      if (q.pl===p.pl) k += 3; if (q.cat===p.cat) k += 2; if (q.shop===p.shop) k += 1;
      k += (p.mood||[]).filter(x=>(q.mood||[]).includes(x)).length*1.2 + (p.taste||[]).filter(x=>(q.taste||[]).includes(x)).length + (p.func||[]).filter(x=>(q.func||[]).includes(x)).length;
      if (k*w > (src?src[1]:0)) src = [q, k*w]; s += k*w; });
    const h = hay(p); terms.forEach(w => { if (w && w.split(/\s+/).every(x=>h.includes(x))) s += 5; });
    s += bayes(p)*.4;
    if (src) why[p.id] = t('reco_because',{p:pName(src[0])});
    return {p, s};
  }).sort((a,b)=>b.s-a.s).slice(0,n).map(x=>x.p);
  return {list:scored, why};
}

function geoInit(){ if (S.geo) return; if (!navigator.geolocation) { S.geo = {denied:1}; save(); return; } S.geo = {asked:Date.now()}; save(); geoAsk(); }
function geoAsk(){ if (!navigator.geolocation) return toast(t('geo_no'));
  navigator.geolocation.getCurrentPosition(pos => { const la = pos.coords.latitude, lo = pos.coords.longitude; const pl = D.places.map(p=>[p,(p.lat-la)**2+((p.lon-lo)*Math.cos(la*Math.PI/180))**2]).sort((a,b)=>a[1]-b[1])[0][0];
    S.geo = {pl:pl.id, t:Date.now()}; save(); toast(t('geo_ok',{p:L(pl.n)})); if (LAST==='home') rerender(true); },
    () => { S.geo = {denied:1, t:Date.now()}; save(); if (LAST==='home') rerender(true); }, {timeout:10000, maximumAge:36e5}); }
/* ---------------- Trang chủ ---------------- */
const SLIDES = [['hn','#explore'],['dn','#place-dn'],['lc','#place-lc'],['ct','#place-ct'],['brand','#policy-refund']];
function vHome(){
  const P = allProducts();
  const score = p => bayes(p) * Math.log10((p.sold||0)+10);
  const top = [...P].sort((a,b)=>score(b)-score(a)).slice(0,5);
  const topFb = P.filter(p=>p.cat==='fb').sort((a,b)=>b.sold-a.sold).slice(0,5);
  const gems = P.filter(p=>p.cat==='hc').sort((a,b)=>a.sold-b.sold).slice(0,5);
  const topHc = P.filter(p=>p.cat==='hc').sort((a,b)=>score(b)-score(a)).slice(0,5);
  const rc = recommend(10);
  if (rc.top5) { const used = new Set([...topHc, ...topFb, ...gems].map(p=>p.id)); const seen = new Set(); const pick = [];
    for (const p of [...P].sort((a,b)=>bayes(b)-bayes(a))) { if (used.has(p.id) || seen.has(p.pl)) continue; seen.add(p.pl); pick.push(p); if (pick.length===5) break; }
    if (pick.length===5) { rc.list = pick; rc.top5 = false; rc.why = null; rc.fresh = true; } }
  const SL = SLIDES.map((x,k)=>[x[0],x[1],k]).filter(x=>S.admin.banners[x[2]]!==false);
  const sprod = pid => (pid==='hn' ? top.slice(0,3) : pid==='brand' ? P.filter(p=>p.cat==='hc').sort((a,b)=>score(b)-score(a)).slice(0,3) : P.filter(p=>p.pl===pid).sort((a,b)=>score(b)-score(a)).slice(0,3));
  const custom = (S.admin.bannersUp||[]).filter(b=>b.on!==false);
  const slides = SL.map(([pid,href,k]) => `<div class="slide ${pid==='brand'?'brandslide':''}" id="slide-${k}">${pid==='brand'?`<div class="bs-art" aria-hidden="true">${A.logo()}</div>`:`<img src="img/B_${pid}.jpg" alt="" loading="${k?'lazy':'eager'}" decoding="async">`}
      <div class="slide-txt wrap"><span class="brandmark">${A.logo()}<b>Họa Vân</b><i>${t('brand_sub')}</i></span><h1>${t('b'+k+'_h')}</h1><p>${t('b'+k+'_p')}</p><a class="btn ${k===4?'gold':''}" href="${href}">${t('b'+k+'_cta')}</a></div>
      <div class="slide-prods">${sprod(pid).map(p=>`<a href="#p-${p.id}" class="sp"><span class="sp-art">${A.product(p)}</span><span class="sp-n">${esc(pName(p))}</span><b>${money(unitPrice(p))}</b></a>`).join('')}</div></div>`).join('')
    + custom.map((b,i)=>`<div class="slide" id="slide-u${i}"><img src="${b.img}" alt="" loading="lazy"><div class="slide-txt wrap"><span class="brandmark">${A.logo()}<b>Họa Vân</b><i>${t('brand_sub')}</i></span><h1>${esc(b.h||'')}</h1><p>${esc(b.p||'')}</p>${b.href?`<a class="btn" href="${esc(b.href)}">${esc(b.cta||t('see_more'))}</a>`:''}</div></div>`).join('');
  const NS = SL.length + custom.length;
  return `
  <section class="hero"><div class="slider" id="slider" tabindex="0" aria-roledescription="carousel">${slides}</div>
    <div class="hero-ctl"><button class="ibtn" data-act="slide" data-d="-1" aria-label="${t('prev')}">${A.icon('back')}</button><div class="dots">${Array.from({length:NS},(_,k)=>`<button data-act="slide-go" data-k="${k}" aria-label="${k+1}"></button>`).join('')}</div><button class="ibtn" data-act="slide" data-d="1" aria-label="${t('next')}">${A.icon('next')}</button></div></section>
  <section class="band trust"><div class="wrap tr-row">
    ${[['shield',1],['rotate',2],['truck',3],['wallet',4]].map(([ic,i])=>`<div>${A.icon(ic)}<span><b>${t('tr'+i+'_h')}</b>${t('tr'+i+'_p')}</span></div>`).join('')}</div></section>
  ${section(t('reco_h'), (rc.geo?t('reco_geo',{p:L(rc.geo.n)}):rc.fresh?t('reco_fresh'):rc.top5?t('reco_top5'):t('reco_p')), grid(rc.list,{cls:'g5', why:rc.why, rank:rc.top5}), '', 'reco')}
  <section class="band sec"><div class="wrap duo2">
    <a class="cattile" href="#cat-fb"><img src="img/cat_fb.jpg" alt="" loading="lazy"><span><b>${t('nav_food')}</b><small>${t('cat_fb_lead')}</small></span></a>
    <a class="cattile" href="#cat-hc"><img src="img/cat_hc.jpg" alt="" loading="lazy"><span><b>${t('nav_craft')}</b><small>${t('cat_hc_lead')}</small></span></a></div></section>
  <section class="band sec regions"><div class="wrap"><div class="sec-head"><div><h2>${t('shop_by_region')}</h2><p>${t('shop_by_region_p')}</p></div><a class="lnk" href="#explore">${A.icon('map')} ${t('open_journey')}</a></div>
    <div class="scroll reg-row">${D.places.map(p=>`<a href="#place-${p.id}" class="reg"><img src="${p.img}" alt="" loading="lazy"><span class="reg-n">${esc(L(p.n))}</span><span class="reg-c">${t('n_products',{n:P.filter(x=>x.pl===p.id).length})}</span></a>`).join('')}</div></div></section>
  ${section(t('tophc_h'), t('tophc_p'), grid(topHc,{rank:true,cls:'g5'}), '#cat-hc')}
  ${section(t('topfb_h'), t('topfb_p'), grid(topFb,{rank:true,cls:'g5'}), '#cat-fb')}
  ${section(t('gems_h'), t('gems_p'), grid(gems,{cls:'g5'}), '#cat-hc', 'gemsband')}
  <section class="band duo"><div class="wrap duo-g">
    <a class="duo-c map-c" href="#explore"><div class="duo-art">${miniMap()}</div><div><h3>${t('explore_h')}</h3><p>${t('explore_p')}</p><span class="btn">${t('open_map')}</span></div></a>
    <a class="duo-c orc-c" href="#oracle"><div class="duo-art">${A.oracle()}</div><div><h3>${t('oracle_h')}</h3><p>${t('oracle_p')}</p><span class="btn">${t('oracle_cta')}</span></div></a></div></section>
  <section class="band sec"><div class="wrap"><div class="sec-head"><div><h2>${t('why_h')}</h2><p>${t('why_p')}</p></div></div>
    <div class="why">${[1,2,3,4].map(i=>`<div><span class="why-n">${['OCOP','GI',t('cert_village_s'),t('cert_artisan_s')][i-1]}</span><h3>${t('why'+i+'_h')}</h3><p>${t('why'+i+'_p')}</p></div>`).join('')}</div></div></section>`;
}

/* ---------------- Flash sale theo danh mục ---------------- */
const SLOTS = [[0,9],[9,12],[12,15],[15,17],[17,19],[19,21],[21,24]];
const hh = n => String(n).padStart(2,'0')+':00';
function flashSlot(){ const h = new Date().getHours(); const i = SLOTS.findIndex(s=>h>=s[0]&&h<s[1]); const s = SLOTS[i]; const end = new Date(); end.setHours(s[1]===24?23:s[1], s[1]===24?59:0, s[1]===24?59:0, 0); return {i, s, end, next:SLOTS[(i+1)%SLOTS.length]}; }
function flashItems(cat){
  const {i} = flashSlot(); const d = today();
  const reg = S.seller.flash.filter(f=>f.on!==false && (!f.date || f.date===d) && (f.slot==null || f.slot===i)).map(f=>{ const p = prodById(f.pid); return p ? Object.assign({}, p, {disc:f.disc, flashQty:f.qty, flashSold:f.sold||0}) : null; }).filter(Boolean);
  const base = allProducts().filter(p=>p.disc>0 && !reg.find(f=>f.id===p.id));
  return reg.concat(base).filter(p=>!cat||p.cat===cat);
}
function flashBlock(cat){
  const list = flashItems(cat); const {s, next} = flashSlot();
  return `<section class="band flash" id="flash"><div class="wrap"><div class="fl-head"><h2>${A.bolt()} ${t('flash_'+cat+'_h')}</h2><span class="fl-slot">${t('flash_slot',{a:hh(s[0]),b:hh(s[1])})}</span><span class="cd" id="flash-cd"></span><span class="muted small">${t('flash_soon')}: ${hh(next[0])}</span></div>
  <div class="scroll fl-row">${list.map(p=>{const q = p.flashQty || 40 + (p.week||10)%30; const sold = p.flashSold || Math.min(q-1, Math.round(q*(((p.week||10)%37+35)/100))); const pct = Math.round(sold/q*100); return `<a class="fl" href="#p-${p.id}"><div class="pc-art">${A.product(p)}<span class="pc-off">-${p.disc}%</span></div><b class="fl-p">${money(unitPrice(p))}</b><s class="muted small">${money(basePrice(p))}</s><div class="bar"><i style="width:${pct}%"></i><span>${pct>=85?t('flash_left',{n:q-sold}):t('sold_pct',{n:pct})}</span></div></a>`}).join('')}</div></div></section>`;
}
function tickFlash(){ const els = ['#flash-cd','#pd-flash-cd'].map(x=>$(x)).filter(Boolean); if(!els.length) return; const {end} = flashSlot(); let s = Math.max(0, Math.floor((end-Date.now())/1000)); const h=String(Math.floor(s/3600)).padStart(2,'0'), m=String(Math.floor(s%3600/60)).padStart(2,'0'), x=String(s%60).padStart(2,'0'); els.forEach(el => el.innerHTML = `${t('flash_ends')} <span class="clock">${h}</span><span class="clock">${m}</span><span class="clock">${x}</span>`); }

/* ---------------- Bản đồ ---------------- */
const proj = (lon, lat) => { const m = D.map.proj; return [ (lon-m.lon0)*m.k*m.sx, (m.lat0-lat)*m.sx ]; };
const PROV_PL = {}; let EXF = {last:null};
function provPaths(on, link){ const V = D.vnprov; if (!PROV_PL.hn) for (const k in V.g) V.g[k].forEach(id=>PROV_PL[id]=k);
  return Object.entries(V.p).map(([id,d])=>{ const pl = PROV_PL[id]; const cls = on.includes(id)?'on':pl?'has':''; return link&&pl?`<a href="#place-${pl}" class="pa" tabindex="-1" aria-hidden="true"><path d="${d}" class="pv ${cls}"/></a>`:`<path d="${d}" class="pv ${cls} ${id==='hoangsa'||id==='truongsa'?'isl':''}"/>`; }).join(''); }
function miniMap(){ const V = D.vnprov; return `<svg viewBox="40 0 ${V.vb[0]-80} ${V.vb[1]}" class="mini-map pmap" aria-hidden="true"><g class="provs">${provPaths([],false)}</g>${D.places.map(p=>{const [x,y]=V.pin[p.id];return `<circle cx="${x}" cy="${y}" r="9" fill="#FFCD00" stroke="#7a0a12" stroke-width="2.5"/>`}).join('')}</svg>`; }
const LBL = {hn:[-10,-8,'end'], hp:[10,-6,'start'], qn:[10,-8,'start'], nb:[-10,14,'end'], lc:[10,5,'start'], hue:[-10,4,'end'], dn:[10,8,'start'], dl:[-10,-4,'end'], kh:[10,6,'start'], ld:[-10,16,'end'], hcm:[10,4,'start'], ct:[10,16,'start'], ag:[-10,2,'end']};
const star5 = (cx, cy, r) => { let d=''; for (let i=0;i<10;i++){ const a = -Math.PI/2 + i*Math.PI/5, rr = i%2? r*.4 : r; d += (i?'L':'M') + (cx+Math.cos(a)*rr).toFixed(2) + ' ' + (cy+Math.sin(a)*rr).toFixed(2); } return d+'Z'; };
function bigMap(sel){
  const V = D.vnprov; const on = sel ? (V.g[sel]||[]) : []; const to = sel ? V.pin[sel] : null;
  const from = (EXF.last && EXF.last!==sel && V.pin[EXF.last]) || to || [0,0];
  const isl = (id, lab, dx) => { const b = (V.p[id].match(/[\d.]+ [\d.]+/g)||[]).map(x=>x.split(' ').map(Number)); const x = b.reduce((a,q)=>a+q[0],0)/Math.max(1,b.length), y = b.reduce((a,q)=>a+q[1],0)/Math.max(1,b.length); return `<text x="${x+dx}" y="${y+5}" class="isl">${lab}</text>`; };
  return `<svg viewBox="0 0 ${V.vb[0]} ${V.vb[1]}" class="big-map pmap ${sel?'has-sel':''}" role="group" aria-label="${t('map_label')}">
    <g class="provs">${provPaths(on,true)}</g>${isl('hoangsa',t('hoangsa'),26)}${isl('truongsa',t('truongsa'),30)}
    ${D.places.map(p=>{const [x,y]=V.pin[p.id];const o=p.id===sel;const [dx,dy,an]=LBL[p.id]||[10,4,'start'];
      return `<a href="#place-${p.id}" class="pin ${o?'on':''}" aria-label="${esc(L(p.n))}"><circle cx="${x}" cy="${y}" r="13" class="halo"/><circle cx="${x}" cy="${y}" r="6.5" class="dot"/><text x="${x+dx}" y="${y+dy}" text-anchor="${an}">${esc(L(p.n))}</text></a>`}).join('')}
    ${sel?`<g class="flagfly" id="flagfly" style="transform:translate(${from[0]}px,${from[1]}px)" data-to="${to[0]},${to[1]}" aria-hidden="true"><g class="flagbob"><path d="M0 0V-40" stroke="#3a2a1a" stroke-width="2.2" stroke-linecap="round"/><g class="flagwave"><path d="M0 -40h32v22H0z" fill="#DA251D" stroke="#7a0a12" stroke-width=".8"/><path d="${star5(16,-29,7)}" fill="#FFCD00"/></g></g><circle r="3.6" fill="#3a2a1a"/></g>`:''}
  </svg>`;
}
function flyFlag(pid){ const f = $('#flagfly'); if (!f) { EXF.last = pid; return; } const [x,y] = f.dataset.to.split(',').map(Number); const moved = EXF.last && EXF.last!==pid;
  EXF.last = pid; if (!moved || matchMedia('(prefers-reduced-motion: reduce)').matches) { f.style.transform = `translate(${x}px,${y}px)`; return; }
  f.classList.add('flying'); requestAnimationFrame(()=>requestAnimationFrame(()=>{ f.style.transform = `translate(${x}px,${y}px)`; })); setTimeout(()=>f.classList.remove('flying'), 1500); }
function vExplore(pid){
  const p = placeById(pid) || null; const P = allProducts();
  let side;
  if (!p) side = `<div class="ex-intro"><h1>${t('vn_poem_h')}</h1><p class="poem">${t('vn_poem')}</p><p class="muted">${t('map_pick')}</p><button class="btn ghost light" data-act="random-place">${A.icon('rotate')} ${t('random_place')}</button></div>
    <div class="pl-cards">${D.places.map(x=>`<a href="#place-${x.id}" class="plc"><img src="${x.img}" alt="" loading="lazy"><span><b>${esc(L(x.n))}</b><small>${esc(L(x.sub))}</small></span></a>`).join('')}</div>`;
  else {
    const fb = P.filter(x=>x.pl===p.id&&x.cat==='fb'), hc = P.filter(x=>x.pl===p.id&&x.cat==='hc'), shops = D.shops.filter(s=>s.pl===p.id).concat(S.seller.accounts.filter(s=>s.pl===p.id));
    const cr = credit('C_'+p.id);
    side = `<div class="ex-top"><a class="lnk back" href="#explore">${A.icon('back')} ${t('all_regions')}</a><button class="btn sm gold" data-act="random-place" data-from="${p.id}">${A.icon('rotate')} ${t('go_next')}</button></div>
      <figure class="city"><img src="${p.img}" alt="${esc(L(p.n))}"><figcaption>${cr?esc(t('photo_by',{a:cr[2],l:cr[3]})):''}</figcaption></figure>
      <h1>${esc(L(p.n))}</h1><p class="sub">${esc(L(p.sub))}</p><p class="lead">${esc(L(p.d))}</p>
      ${p.c?`<h3>${t('map_culture')}</h3><p>${esc(L(p.c))}</p>`:''}
      ${p.u?`<h3>${t('map_unique')}</h3><ul class="uniq">${L(p.u).split('|').map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
      <h3>${t('nav_food')} (${fb.length})</h3>${grid(fb,{cls:'g3'})}
      <h3>${t('nav_craft')} (${hc.length})</h3>${hc.length?grid(hc,{cls:'g3'}):`<p class="muted small">${t('no_results')}</p>`}
      <h3>${t('meet_artisans')}</h3><div class="shoplist">${shops.map(shopMini).join('')}</div>`;
  }
  return `<section class="explore" style="background-image:var(--ov),url(img/C_${p?p.id:'nb'}.jpg)"><div class="wrap ex-g"><div class="ex-map">${bigMap(pid)}</div><div class="ex-side ${p?'paper':''}">${side}</div></div></section>`;
}
const initials = n => String(n||'?').split(/\s+/).filter(w=>/^[A-ZÀ-Ỹ]/.test(w)).slice(0,2).map(w=>w[0]).join('') || String(n||'?')[0].toUpperCase();
const shopMini = s => `<div class="shopmini"><span class="avatar">${esc(initials(s.name))}</span><div><b>${esc(s.name)}</b><small>${esc(s.owner)} · ${t('kind_'+s.kind)}</small></div><a class="btn sm ghost" href="#shop-${s.id}">${t('view_shop')}</a><button class="btn sm" data-act="chat-shop" data-shop="${s.id}">${t('chat_now')}</button></div>`;

/* ---------------- Danh mục / tìm kiếm ---------------- */
function vSearch(title, preset, cat){
  if (preset && route.fresh) { Object.assign(Q, {pl:[],prov:'',taste:[],func:[],mood:[],min:'',max:'',ocop:0,rate:0,q:Q.q}, preset); }
  const list = searchList();
  const chk = (grp, val, lab) => `<label class="ck"><input type="checkbox" data-q="${grp}" value="${val}" ${Q[grp].includes(val)?'checked':''}>${lab}</label>`;
  const tastes = ['sweet','sour','salty','bitter','umami'], funcs = ['decor','daily','wear'], moods = ['calm','warm','bold','nostalgic','festive'];
  const provs = [...new Set(allProducts().map(pProv).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
  const head = cat ? `<section class="cathero" style="background-image:var(--ov),url(img/${cat==='fb'?'C_ct':'C_dn'}.jpg)"><div class="wrap"><h1>${title}</h1><p>${t('cat_'+cat+'_lead')}</p><a class="btn gold" href="#flash" data-act="to-flash" data-prevent="1">${A.bolt()} ${t('flash_btn')}</a></div></section>${flashBlock(cat)}` : '';
  return `${head}<section class="band"><div class="wrap srch">
  <aside class="filters" aria-label="${t('filters')}"><h2>${t('filters')}</h2>
    ${cat?'':`<fieldset><legend>${t('category')}</legend>${[['',t('all')],['fb',t('cat_fb')],['hc',t('cat_hc')]].map(([v,l])=>`<label class="ck"><input type="radio" name="scope" data-q1="scope" value="${v}" ${Q.scope===v?'checked':''}>${l}</label>`).join('')}</fieldset>`}
    <fieldset><legend>${t('region')}</legend>${D.places.map(p=>chk('pl',p.id,esc(L(p.n)))).join('')}</fieldset>
    ${Q.scope!=='hc'?`<fieldset><legend>${t('taste')}</legend><div class="chipset">${tastes.map(x=>chk('taste',x,t('t_'+x))).join('')}</div></fieldset>`:''}
    ${Q.scope!=='fb'?`<fieldset><legend>${t('function')}</legend><div class="chipset">${funcs.map(x=>chk('func',x,t('f_'+x))).join('')}</div></fieldset>`:''}
    <fieldset><legend>${t('mood')}</legend><div class="chipset">${moods.map(x=>`<label class="ck" title="${esc(t('m_'+x+'_p'))}"><input type="checkbox" data-q="mood" value="${x}" ${Q.mood.includes(x)?'checked':''}>${t('m_'+x)}</label>`).join('')}</div><p class="muted small mood-help">${t('mood_help')}</p></fieldset>
    <fieldset><legend>${t('price_range')}</legend><div class="pr"><input type="number" inputmode="numeric" min="0" step="10000" placeholder="${t('from')}" data-q1="min" value="${esc(Q.min)}"><span>–</span><input type="number" inputmode="numeric" min="0" step="10000" placeholder="${t('to')}" data-q1="max" value="${esc(Q.max)}"></div>
      <div class="chipset">${[[0,100000],[100000,300000],[300000,600000],[600000,'']].map(([a,b])=>`<button class="chip" data-act="price-preset" data-a="${a}" data-b="${b}">${b?short(a)+'–'+short(b):'> '+short(a)}</button>`).join('')}</div></fieldset>
    <fieldset><legend>${t('certification')}</legend>${[0,3,4,5].map(n=>`<label class="ck"><input type="radio" name="ocop" data-q1="ocop" value="${n}" ${Q.ocop==n?'checked':''}>${n?`OCOP ${n}★ ${t('and_up')}`:t('all')}</label>`).join('')}</fieldset>
    <fieldset><legend>${t('rating')}</legend>${[0,4.5,4.7].map(n=>`<label class="ck"><input type="radio" name="rate" data-q1="rate" value="${n}" ${Q.rate==n?'checked':''}>${n?`${n}★ ${t('and_up')}`:t('all')}</label>`).join('')}</fieldset>
    <button class="btn ghost full" data-act="clear-filters">${t('clear_filters')}</button>
  </aside>
  <div class="results"><div class="res-head"><h2>${cat?t('all_products'):title}</h2><span class="muted">${t('n_results',{n:list.length})}${Q.q?` · “${esc(Q.q)}”`:''}</span></div>
    <div class="sortbar"><span>${t('sort_by')}</span>${['rel','new','top','asc','desc'].map(s=>`<button class="chip ${Q.sort===s?'on':''}" data-act="sort" data-s="${s}">${t('sort_'+s)}</button>`).join('')}</div>
    ${grid(list,{cls:'g4'})}</div></div></section>`;
}

/* ---------------- Trang sản phẩm ---------------- */
let PV = {vi:0, qty:1, view:'photo'}; let OSEARCH = '';
function vProduct(id){
  const p = prodById(id); if (!p) return vNotFound();
  if (PV.id !== id) PV = {id, vi:0, qty:1, view:'photo'};
  S.recent = [id].concat(S.recent.filter(x=>x!==id)).slice(0,12); save();
  const pl = placeById(p.pl) || {n:{vi:pProv(p)}, sub:{vi:''}}, sh = shopById(p.shop), r = bayes(p), rc = rcount(p);
  const price = unitPrice(p, PV.vi), old = basePrice(p, PV.vi);
  const dest = (S.addrs[0]||{}).prov || 'TP. Hồ Chí Minh';
  const fee = shipFee(p.shop, dest, 'std', [p]);
  const tastes = ['sweet','sour','salty','bitter','umami'];
  const dist = [5,4,3,2,1].map(s => { const base = s===5?.72:s===4?.2:s===3?.05:s===2?.02:.01; return Math.round(base*(p.rc||0)) + Object.values(S.myReviews).filter(x=>x.pid===p.id&&x.stars===s).length; });
  const mine = Object.values(S.myReviews).filter(x=>x.pid===p.id);
  const sv = shopVouchers(p.shop);
  const certs = [...(p.ocop?[`OCOP ${p.ocop}★`]:[]), ...(p.cert||[]).map(c=>t('cert_'+c))];
  const vlab = p.v && p.v[PV.vi] ? p.v[PV.vi][0] : '';
  const life = p.cat==='hc' || !p.life ? t('life_na') : p.life < 1 ? t('life_d',{n:Math.round(p.life*30)}) : t('life_m',{n:p.life});
  return `<section class="band"><div class="wrap">
  <nav class="crumbs"><a href="#home">${t('home')}</a><span>/</span><a href="#cat-${p.cat}">${t('cat_'+p.cat)}</a><span>/</span>${placeById(p.pl)?`<a href="#place-${p.pl}">${esc(L(pl.n))}</a>`:esc(pProv(p))}</nav>
  <div class="pd">
    <div class="pd-media">
      <div class="stage" id="stage">${stageView(p)}</div>
      <div class="pd-thumbs">
        <button class="th ${PV.view==='photo'?'on':''}" data-act="pd-view" data-v="photo"><img src="${p.img}" alt="" loading="lazy"><span>${t('view_photo')}</span></button>
        ${p.m3d?`<button class="th th3d ${PV.view==='3d'?'on':''}" data-act="pd-view" data-v="3d"><img src="img/r/${p.id}_0.jpg" alt="" loading="lazy"><b class="t3d">3D</b><span>${t('m3d_h')}</span></button>`:''}
        
        <button class="th ${PV.view==='qr'?'on':''}" data-act="pd-view" data-v="qr">${A.icon('qr')}<span>${t('trace_qr')}</span></button></div>
    </div>
    <div class="pd-info">
      <h1>${esc(pName(p))}</h1>
      <div class="pd-stats">${rc?`<span class="r">${r.toFixed(1)} ${stars(r)}</span>`:`<span class="r muted">${V('Chưa có đánh giá','No reviews yet')}</span>`}<span><b>${num(rc)}</b> ${t('ratings')}</span><span><b>${short(p.sold||0)}</b> ${t('sold')}</span></div>
      ${flashItems(p.cat).some(x=>x.id===p.id)?`<div class="pd-flash"><span class="pf-l">${A.bolt()} FLASH SALE</span><span class="pf-cd" id="pd-flash-cd"></span></div>`:''}
      <div class="pd-price ${flashItems(p.cat).some(x=>x.id===p.id)?'is-flash':''}"><b>${money(price)}</b>${p.disc?`<s>${money(old)}</s><span class="off">-${p.disc}%</span>`:''}</div>
      <dl class="pd-dl">
        <dt>${t('origin')}</dt><dd>${placeById(p.pl)?`<a href="#place-${p.pl}">${esc(L(pl.n))}</a>${p.o&&norm(p.o)!==norm(L(pl.n))?' · '+esc(p.o):''}`:esc(pProv(p))}</dd>
        ${certs.length?`<dt>${t('certification')}</dt><dd class="certs">${p.ocop?A.seal(p.ocop,'big'):''}${(p.cert||[]).map(c=>`<span class="cbadge" title="${esc(t('cert_'+c))}">${A.cert(c)}<em>${esc(t('cert_'+c))}</em></span>`).join('')}</dd>`:''}
        <dt>${t('shop_vouchers')}</dt><dd class="vrow">${sv.map(v=>`<span class="vtag">${esc(v.code)} · ${vText(v)}</span>`).join('')}</dd>
        <dt>${t('shipping')}</dt><dd>${A.icon('truck')} ${t('ship_to',{p:esc(dest)})} · <b>${money(fee)}</b> · ${t('eta_days',{n:eta(p.shop,dest,'std')})}${p.pre?`<br><span class="chip sm">${t('preorder_tag',{n:p.pre})}</span>`:''}</dd>
        ${p.v&&p.v.length?`<dt>${t('variant')}</dt><dd class="vars">${p.v.map((v,i)=>`<button class="chip ${PV.vi===i?'on':''}" data-act="pick-var" data-i="${i}">${esc(VL(v[0]))}</button>`).join('')}</dd>`:''}
        <dt>${t('quantity')}</dt><dd class="qtyrow"><div class="qty"><button data-act="pd-qty" data-d="-1" aria-label="${t('less')}">${A.icon('minus')}</button><input id="pdq" type="number" min="${p.minQty||1}" max="${p.stock}" value="${Math.max(PV.qty,p.minQty||1)}" aria-label="${t('quantity')}"><button data-act="pd-qty" data-d="1" aria-label="${t('more')}">${A.icon('plus')}</button></div><span class="muted">${t('in_stock',{n:p.stock})}</span></dd>
      </dl>
      <div class="pd-btns"><button class="ibtn fav ${(S.favs||[]).includes(p.id)?'on':''}" data-act="fav" data-id="${p.id}" aria-label="${t('fav_h')}" aria-pressed="${(S.favs||[]).includes(p.id)}">${A.icon('heart')}</button><button class="btn ghost lg" data-act="add-cart" data-id="${p.id}" ${p.stock<=0?'disabled':''}>${A.basket()} ${t('add_to_cart')}</button><button class="btn lg" data-act="buy-now" data-id="${p.id}" ${p.stock<=0?'disabled':''}>${t('buy_now')}</button></div>
      <p class="guar">${A.icon('shield')} <span><b>${t('guar_h')}</b> ${t('guar_p')}</span></p>${dryBox(p)}${p.cat==='hc'||p.id==='hutieu'?expBox(p.shop,true):''}
    </div>
  </div>
  <div class="shopbar"><span class="avatar lg">${esc(initials(sh.name))}</span><div class="sb-n"><b>${esc(sh.name)}</b><small>${esc(sh.owner)} · ${t('kind_'+sh.kind)} · ${esc(L((placeById(sh.pl)||{n:{vi:''}}).n))}</small><div class="sb-btn"><button class="btn sm" data-act="chat-shop" data-shop="${sh.id}">${A.icon('chat')} ${t('chat_now')}</button><a class="btn sm ghost" href="#shop-${sh.id}">${A.icon('store')} ${t('view_shop')}</a></div></div>
    <dl class="sb-st"><div><dt>${t('shop_rating')}</dt><dd>${sh.rate}</dd></div><div><dt>${t('resp_rate')}</dt><dd>${sh.resp}%</dd></div><div><dt>${t('joined')}</dt><dd>${sh.since}</dd></div><div><dt>${t('followers')}</dt><dd>${short(sh.follow+(S.follows.includes(sh.id)?1:0))}</dd></div><div><dt>${t('products')}</dt><dd>${allProducts().filter(x=>x.shop===sh.id).length}</dd></div></dl></div>
  <div class="pd-detail">
    <article class="story"><h2>${t('story_origin')}</h2>${pStory(p).split(/\n+/).map(x=>`<p>${esc(x)}</p>`).join('')}
      ${p.cat==='fb'?`<h3>${t('taste_profile')}</h3><div class="taste">${tastes.map(x=>{const on=(p.taste||[]).includes(x);const v=on?((p.taste||[]).indexOf(x)===0?92:62):12;return `<div><span>${t('t_'+x)}</span><i><b style="width:${v}%"></b></i></div>`}).join('')}</div>`:''}
      ${(p.mood||[]).length?`<h3>${t('mood')}</h3><ul class="moods">${p.mood.map(m=>`<li><span class="chip">${t('m_'+m)}</span><small>${t('m_'+m+'_p')}</small></li>`).join('')}</ul>`:''}
    </article>
    <aside class="specs" id="pd-desc"><h2>${t('pd_desc_h')}</h2><dl>
      <dt>${t(p.cat==='fb'?'spec_ingr':'spec_material')}</dt><dd>${esc(p.m?L(p.m):(p.material||'—'))}</dd>
      <dt>${t('spec_pack')}</dt><dd>${vlab?esc(VL(vlab)):'—'}</dd>
      <dt>${t('spec_weight')}</dt><dd>${num(packedG(p,PV.vi))} g${isFragile(p)?` · <span class="chip sm warn">${V('Hàng dễ vỡ','Fragile')}</span>`:''}</dd>
      <dt>${t('spec_life')}</dt><dd>${life}</dd>
      <dt>${t('spec_keep')}</dt><dd>${t('keep_'+(p.keep||'dry'))}</dd>
      <dt>${t('spec_use')}</dt><dd>${esc(p.u?L(p.u):(p.uses||'—'))}${p.cat==='hc'&&(p.func||[]).length?`<ul class="uses">${p.func.map(f=>`<li><b>${t('f_'+f)}</b> — ${t('f_'+f+'_p')}</li>`).join('')}</ul>`:''}</dd>
      <dt>${t('spec_maker')}</dt><dd>${esc(sh.name)} · ${esc(sh.owner)}</dd>
      <dt>${t('spec_cert')}</dt><dd>${certs.map(esc).join(', ')||'—'}</dd>
      <dt>${t('sustain')}</dt><dd><span class="leaf">${'●'.repeat(p.sus||3)}<span>${'●'.repeat(5-(p.sus||3))}</span></span> ${p.sus||3}/5</dd></dl>
      <p class="muted small">${t('desc_by_seller')}</p></aside>
  </div>
  <section class="reviews" id="reviews"><div class="rv-head"><h2>${t('reviews')}</h2><button class="btn sm" data-act="rv-write" data-id="${p.id}">${A.icon('star')} ${t('rv_write')}</button></div>
    <div class="rv-sum"><div class="rv-big"><b>${rc?r.toFixed(2):'—'}</b><span>${t('out_of_5')}</span>${stars(r)}<small>${t('bayes_note')}</small></div>
      <div class="rv-bars">${dist.map((n,i)=>`<div><span>${5-i}★</span><i><b style="width:${rc?Math.round(n/Math.max(1,rc)*100):0}%"></b></i><span>${num(n)}</span></div>`).join('')}</div></div>
    <div class="rv-list">${mine.map(m=>reviewItem(m.name, m.stars, m.text, m.t, m.variant, !ONLINE() || !!(S.user && m.uid===S.user.uid))).join('')}${REAL()?(mine.length?'':`<p class="muted">${V('Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ cảm nhận sau khi nhận hàng.','No reviews yet. Be the first to share after your order arrives.')}</p>`):sampleReviews(p).map(s=>reviewItem(s.name,s.stars,s.text,s.t,s.variant)).join('')}</div>
    ${REAL()?'':`<p class="muted small">${t('sample_note')}</p>`}</section>
  ${(l=>l.length?section(t('more_from_shop'), '', grid(l,{cls:'g5'})):'')(allProducts().filter(x=>x.shop===p.shop&&x.id!==p.id).slice(0,5))}
  ${(l=>l.length?section(t('same_region'), '', grid(l,{cls:'g5'})):'')(allProducts().filter(x=>x.pl===p.pl&&x.shop!==p.shop).slice(0,5))}
  </div></section>`;
}
function stageView(p){
  if (PV.view==='3d' && p.m3d) return `<div class="v3d-wrap" id="v3dw"><canvas id="v3d" aria-label="${esc(t('m3d_h')+': '+pName(p))}" role="img"></canvas><div class="v3d-load" id="v3dload"><span class="spin"></span>${t('m3d_loading')}</div>
    <span class="mv-badge">${A.icon('box')} 3D · ${t('m3d_badge')}</span><div class="v3d-bar"><span class="stage-hint">${A.icon('rotate')} ${t('m3d_hint')}</span>
    <div class="v3d-ctl"><button class="chip sm on" data-act="v3d-spin" aria-pressed="true">${t('holo_auto')}</button><button class="chip sm" data-act="v3d-zoom" data-z="0.8" aria-label="+">＋</button><button class="chip sm" data-act="v3d-zoom" data-z="1.25" aria-label="−">－</button><button class="chip sm" data-act="v3d-reset">${t('m3d_reset')}</button></div></div></div>`;
  if (/^r\d$/.test(PV.view)) PV.view = 'photo';
  if (PV.view==='qr') { const u = wikiUrl(p); return `<div class="trace"><div id="pdqr" class="qrbox"></div><p><b>${t('trace_qr')}</b><br>${t('trace_wiki')}</p>${u?`<a class="btn sm" href="${u}" target="_blank" rel="noopener">${t('open_wiki')}: ${esc(p.wiki)}</a>`:''}</div>`; }
  return `<div class="stage-in"><img class="pimg" src="${p.vimg&&PV.vi?`img/v/${p.id}_${PV.vi}.jpg`:p.img}" onerror="this.onerror=null;this.src='${p.img}'" alt="${esc(pName(p))}">${p.v&&p.v[PV.vi]?`<span class="var-tag">${esc(VL(p.v[PV.vi][0]))}</span>`:''}</div>`;
}
const vScale = () => 1;
let V3 = null;
function initV3D(p){ const c = $('#v3d'); if (V3) { V3.stop(); V3 = null; } if (!c || !window.V3D) return;
  V3D.mount(c, 'm3d/'+p.id+'.json', {variant: PV.vi||0}).then(api => { V3 = api; const l = $('#v3dload'); if (l) l.remove(); }).catch(() => { PV.view = 'photo'; const st = $('#stage'); if (st) st.innerHTML = stageView(p); }); }
function reviewItem(name, st, text, ts, variant, mine){ return `<div class="rv"><span class="avatar sm">${esc(String(name).slice(0,1).toUpperCase())}</span><div><b>${esc(name)}</b>${mine?` <span class="chip sm">${t('your_review')}</span>`:''}<div>${stars(st)}</div><small class="muted">${dt(ts,{dateStyle:'medium'})}${variant?` · ${t('variant')}: ${esc(VL(variant))}`:''}</small><p>${esc(text)}</p></div></div>`; }
function sampleReviews(p){
  const names = ['Minh Anh','Hoàng Long','Thu Trang','Jessica M.','王晓','김지은','Анна К.','Quốc Bảo'];
  const pool = D.reviews[p.cat]; let seed = [...p.id].reduce((a,c)=>a+c.charCodeAt(0),0); const out = [];
  for (let i=0;i<3;i++){ seed = (seed*9301+49297)%233280; const k = seed%pool.length; out.push({name:names[(seed>>3)%names.length], stars: i===2&&p.ra<4.8?4:5, text:L(pool[(k+i)%pool.length]), t: Date.now()-((seed%40)+2)*864e5, variant: p.v&&p.v[(seed>>2)%p.v.length]?p.v[(seed>>2)%p.v.length][0]:''}); }
  return out;
}
/* Phí vận chuyển: theo vùng + phụ phí hàng dễ vỡ / cồng kềnh (theo cài đặt của shop) */
/* Khoảng cách ước tính trong cùng thành phố (km) — theo địa chỉ người mua và vị trí shop */
const kmEst = (shopId, line) => { const h = [...String(line||'')+shopId].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0, 7); return +(2.5 + (h % 155)/10).toFixed(1); };
/* Giá công khai: GrabExpress Siêu Tốc (HN/HCM: 11.636₫ cho 2 km đầu + 4.000₫/km; tỉnh khác: 12.364₫ cho 3 km đầu + 4.000₫/km)
   SPX Hỏa Tốc trong ngày: 17.000₫ cho 0–3 km (≤17 kg); từ km thứ 4 tạm tính 3.500₫/km */
function cityFee(method, shopId, line){ const km = kmEst(shopId, line); const sh = shopById(shopId)||{pl:'hcm'}; const big = sh.pl==='hn'||sh.pl==='hcm';
  if (method==='exp') return Math.round(((big ? 11636 + Math.max(0, km-2)*4000 : 12364 + Math.max(0, km-3)*4000))/1000)*1000;
  return Math.round((17000 + Math.max(0, km-3)*3500)/1000)*1000; }
function shipFee(shopId, prov, method, items, line){
  if (method==='pick') return 0;
  const sh = shopById(shopId) || {pl:'hcm'}; const same = provPlace(prov)===sh.pl, r1 = REGION[sh.pl], r2 = provRegion(prov);
  let fee = same ? cityFee(method==='exp'?'exp':'spx', shopId, line) : (r1===r2 ? 22000 : 32000);
  const cfg = S.seller.ship[shopId] || {fragile:true, bulky:true};
  if (items && items.length){
    if (cfg.fragile!==false && items.some(isFragile)) fee += 10000;
    const kg = items.reduce((a,p)=>a+packedG(p, p._vi||0)*(p._q||1),0)/1000;
    if (cfg.bulky!==false && kg > 10) fee += Math.ceil(kg-10)*5000;
  }
  return fee;
}
const eta = (shopId, prov, method) => { if (method==='exp') return '0'; if (method==='pick') return '1–2'; const sh=shopById(shopId)||{pl:'hcm'}; return provPlace(prov)===sh.pl?'1–2':REGION[sh.pl]===provRegion(prov)?'2–3':'3–5'; };

/* ---------------- Trang shop ---------------- */
/* Trải nghiệm tại xưởng / làng nghề: đặt lịch, Họa Vân hưởng 10% hoa hồng mỗi lượt */
const EXP = {
 's-batrang':[['Vuốt gốm trên bàn xoay & vẽ men lam','Wheel-throw a pot & paint blue glaze'],150000,2],
 's-vanphuc':[['Dệt thử khung cửi & nhuộm lụa','Try the silk loom & dye silk'],180000,2],
 's-phuvinh':[['Đan giỏ mây tre mini','Weave a mini rattan basket'],120000,1.5],
 's-chudau':[['Vẽ hoa văn lên đĩa gốm Chu Đậu','Hand-paint a Chu Dau plate'],150000,2],
 's-tranhthan':[['Làm tranh than đá mini','Make a mini coal painting'],200000,2],
 's-kimson':[['Đan túi cói & thêu tay','Weave sedge & hand-embroider'],150000,2],
 's-sapa':[['Vẽ sáp ong & nhuộm chàm','Beeswax drawing & indigo dyeing'],250000,3],
 's-thanhtien':[['Làm hoa giấy Thanh Tiên','Make Thanh Tien paper flowers'],120000,1.5],
 's-hoian':[['Làm đèn lồng lụa Hội An','Make a Hoi An silk lantern'],150000,1.5],
 's-bautruc':[['Nặn gốm Chăm không bàn xoay','Hand-build Cham pottery'],150000,2],
 's-lat':[["Dệt thổ cẩm K'Ho cùng nghệ nhân","Weave K'Ho brocade with an artisan"],200000,2],
 's-ede':[['Dệt thổ cẩm Ê Đê','Weave Ede brocade'],200000,2],
 's-laithieu':[['Vẽ sơn mài mini','Paint a mini lacquer piece'],220000,2.5],
 's-cairang':[['Đi chợ nổi sớm & xem tráng hủ tiếu','Dawn floating market & noodle making'],180000,2],
 's-baynui':[['Nấu đường thốt nốt cùng thợ','Cook palm sugar with the makers'],150000,2]};
const EXP_SLOTS = ['08:00','10:00','14:00','16:00'];
function expBox(shopId, compact){ const e = EXP[shopId]; if (!e) return '';
  const mine = (S.bookings||[]).filter(b=>b.shop===shopId && b.st!=='cancel');
  return `<div class="expbox ${compact?'sm':''}"><div class="exp-ic">${A.icon('sparkle')}</div><div class="exp-t"><small>${t('exp_kicker')}</small><b>${esc(V(...e[0]))}</b><span>${t('exp_meta',{h:String(e[2]).replace('.',','),p:money(e[1])})}</span>${mine.length?`<em>${t('exp_have',{n:mine.length})}</em>`:''}</div><button class="btn ${compact?'sm ghost':''}" data-act="exp-book" data-shop="${shopId}">${t('exp_book')}</button></div>`; }
/* Hàng khô đóng gói (mang về tự nấu) – kèm gợi ý quán ăn tại chỗ trên Google Maps */
const DRY = {hutieu:'hủ tiếu Cái Răng, Cần Thơ', miquang:'mì Quảng, Đà Nẵng', banhda:'bánh đa cua, Hải Phòng'};
function dryBox(p){ const q = DRY[p.id]; if (!q) return ''; return `<div class="drybox">${A.icon('box')}<div><b>${t('dry_h')}</b><p>${t('dry_p')}</p><a class="pc-map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('quán '+q)}" target="_blank" rel="noopener">${A.icon('map')} ${t('dry_map')}</a></div></div>`; }
function vShop(id){
  const s = shopById(id); if (!s) return vNotFound();
  const list = allProducts().filter(p=>p.shop===id), fol = S.follows.includes(id);
  const dec = S.seller.decor[id]||{};
  return `<section class="band shophero" style="${dec.banner?`background-image:var(--ov),url(${dec.banner})`:`background-image:var(--ov),url(img/C_${s.pl}.jpg)`}"><div class="wrap sh-g"><span class="avatar xl">${dec.logo?`<img src="${dec.logo}" alt="">`:esc(initials(s.name))}</span><div><h1>${esc(s.name)}</h1><p>${esc(s.owner)} · ${t('kind_'+s.kind)} · ${esc(L((placeById(s.pl)||{n:{vi:''}}).n))}</p>
    <div class="sb-btn"><button class="btn sm ${fol?'ghost':''}" data-act="follow" data-shop="${id}">${fol?t('following'):t('follow')}</button><button class="btn sm ghost" data-act="chat-shop" data-shop="${id}">${A.icon('chat')} ${t('chat_now')}</button></div></div>
    <dl class="sb-st"><div><dt>${t('products')}</dt><dd>${list.length}</dd></div><div><dt>${t('followers')}</dt><dd>${short(s.follow+(fol?1:0))}</dd></div><div><dt>${t('shop_rating')}</dt><dd>${s.rate}</dd></div><div><dt>${t('resp_rate')}</dt><dd>${s.resp}%</dd></div><div><dt>${t('joined')}</dt><dd>${s.since}</dd></div></dl></div></section>
  <section class="band"><div class="wrap"><div class="vrow big">${shopVouchers(id).map(v=>vCard(v,true)).join('')}</div>${expBox(id)}
  ${(dec.imgs||[]).length?`<div class="decor-row">${dec.imgs.map(u=>`<img src="${u}" alt="">`).join('')}</div>`:''}
  <h2>${t('all_products')}</h2>${grid(list,{cls:'g5'})}</div></section>`;
}
function vCard(v, shop){
  const saved = shop ? S.savedShopV.includes(v.shop+':'+v.code) : S.myV.includes(v.code);
  const sh = v.shop ? shopById(v.shop) : null;
  return `<div class="vcard ${shop?'shopv':'plat'} ${v.type==='ship'?'ship':''}"><div class="vc-l">${shop?`<span class="avatar sm">${esc(initials(sh?sh.name:''))}</span><small>${esc(sh?sh.name:'')}</small>`:v.type==='ship'?`${A.icon('truck')}<small>${t('vw_ship')}</small>`:`${A.logo()}<small>Họa Vân</small>`}</div>
    <div class="vc-r"><b>${vText(v)}</b><small>${t('v_cond_min',{n:money(v.min)})}${v.tag==='new'?` · ${t('v_new_user')}`:''}</small>${v.left?`<i class="vbar"><u style="width:${100-v.left}%"></u></i>`:''}<small class="muted">${t('v_exp',{d:esc(v.end||'—')})} · <code>${esc(v.code)}</code></small></div>
    <div class="vc-a">${saved?`<a class="btn sm" href="#cart">${t('v_use')}</a>`:`<button class="btn sm ghost" data-act="v-save" data-c="${esc(v.code)}" data-shop="${v.shop||''}">${t('v_save')}</button>`}</div></div>`;
}

/* ---------------- Giỏ hàng ---------------- */
function cartGroups(){ const g = {}; S.cart.forEach((c,i)=>{ const p = prodById(c.pid); if(!p) return; (g[p.shop] = g[p.shop]||[]).push(Object.assign({i,p},c)); }); return g; }
function cartCalc(onlySel=true){
  const g = cartGroups(); const out = {shops:[], sub:0, shopDisc:0, items:0};
  for (const sid in g){
    const lines = g[sid].filter(x=>!onlySel||x.sel); if (!lines.length && onlySel) continue;
    const sub = lines.reduce((a,x)=>a+unitPrice(x.p,x.vi)*x.qty,0);
    const code = (S.cartShopV||{})[sid]; const v = shopVouchers(sid).find(x=>x.code===code) || null;
    const disc = vDisc(v, sub);
    out.shops.push({sid, lines, all:g[sid], sub, disc, v, ok: !!v && sub >= v.min, need: v ? Math.max(0, v.min-sub) : 0});
    out.sub += sub; out.shopDisc += disc; out.items += lines.reduce((a,x)=>a+x.qty,0);
  }
  const pv = PLATFORM_V[S.cartPV]; out.pv = pv||null; out.pOk = !!pv && out.sub - out.shopDisc >= pv.min; out.pNeed = pv ? Math.max(0, pv.min-(out.sub-out.shopDisc)) : 0;
  out.pDisc = out.pOk && pv.type!=='ship' ? vDisc(pv, out.sub-out.shopDisc) : 0;
  return out;
}
const vSelect = (list, cur, sub, attrs) => `<select ${attrs}><option value="">${t('choose_voucher')}</option>${list.map(v=>{const ok = sub>=v.min; return `<option value="${esc(v.code)}" ${cur===v.code?'selected':''}>${esc(v.code)} — ${vText(v)} · ${ok?t('min_order',{n:short(v.min)}):t('v_need',{n:short(v.min-sub)})}</option>`}).join('')}</select>`;
const vStatus = (ok, disc, need) => ok ? `<span class="ok">${t('v_applied')} −${money(disc)}</span>` : need ? `<span class="warn">${t('v_need',{n:money(need)})}</span>` : '';
function vCart(){
  if (!S.cart.length) return `<section class="band"><div class="wrap emptybox">${A.basket()}<h1>${t('cart_empty')}</h1><p>${t('cart_empty_p')}</p><a class="btn" href="#home">${t('continue_shopping')}</a></div></section>`;
  const g = cartGroups(), c = cartCalc(), dest = (S.addrs[0]||{}).prov || 'TP. Hồ Chí Minh';
  const ship = c.shops.reduce((a,s)=>a+shipFee(s.sid,dest,'std',s.lines.map(x=>Object.assign({},x.p,{_vi:x.vi,_q:x.qty}))),0);
  const shipDisc = c.pOk && c.pv.type==='ship' ? Math.min(c.pv.val, ship) : 0;
  const total = c.sub - c.shopDisc - c.pDisc + ship - shipDisc;
  const allSel = S.cart.every(x=>x.sel);
  return `<section class="band"><div class="wrap"><h1>${t('cart')}</h1>
  <div class="cart-head"><label class="ck"><input type="checkbox" data-act="sel-all" ${allSel?'checked':''}>${t('select_all')} (${S.cart.length})</label><span>${t('unit_price')}</span><span>${t('quantity')}</span><span>${t('line_total')}</span><span></span></div>
  ${Object.keys(g).map(sid=>{const sh=shopById(sid); const sc=c.shops.find(x=>x.sid===sid); const shopSel=g[sid].every(x=>x.sel); return `<div class="cgroup">
    <div class="cg-h"><label class="ck"><input type="checkbox" data-act="sel-shop" data-shop="${sid}" ${shopSel?'checked':''}><span class="avatar sm">${esc(initials(sh.name))}</span><b>${esc(sh.name)}</b></label><button class="lnk" data-act="chat-shop" data-shop="${sid}">${A.icon('chat')} ${t('chat_now')}</button></div>
    ${g[sid].map(x=>`<div class="cline"><label class="ck"><input type="checkbox" data-act="sel-line" data-i="${x.i}" ${x.sel?'checked':''}><span class="sr">${esc(pName(x.p))}</span></label>
      <a class="cl-art" href="#p-${x.p.id}">${A.product(x.p,{vi:x.vi})}</a>
      <div class="cl-n"><a href="#p-${x.p.id}">${esc(pName(x.p))}</a>${x.p.v&&x.p.v.length?`<select data-act="line-var" data-i="${x.i}" aria-label="${t('variant')}">${x.p.v.map((v,k)=>`<option value="${k}" ${k===x.vi?'selected':''}>${esc(VL(v[0]))}</option>`).join('')}</select>`:''}</div>
      <div class="cl-u">${x.p.disc?`<s>${money(basePrice(x.p,x.vi))}</s>`:''}<b>${money(unitPrice(x.p,x.vi))}</b></div>
      <div class="qty"><button data-act="line-qty" data-i="${x.i}" data-d="-1" aria-label="${t('less')}">${A.icon('minus')}</button><input type="number" min="1" max="${x.p.stock}" value="${x.qty}" data-act="line-qty-in" data-i="${x.i}" aria-label="${t('quantity')}"><button data-act="line-qty" data-i="${x.i}" data-d="1" aria-label="${t('more')}">${A.icon('plus')}</button></div>
      <b class="cl-t">${money(unitPrice(x.p,x.vi)*x.qty)}</b>
      <button class="ibtn" data-act="line-del" data-i="${x.i}" aria-label="${t('remove')}">${A.icon('trash')}</button></div>`).join('')}
    <div class="cg-v">${A.icon('ticket')}<label>${t('shop_voucher')} ${vSelect(shopVouchers(sid), (S.cartShopV||{})[sid], sc?sc.sub:0, `data-act="shop-v" data-shop="${sid}"`)}</label>${sc&&sc.v?vStatus(sc.ok, sc.disc, sc.need):''}</div>
  </div>`}).join('')}
  <div class="csum"><div class="cs-v">${A.icon('ticket')}<label>${t('platform_voucher')} ${vSelect(S.myV.map(k=>PLATFORM_V[k]).filter(Boolean), S.cartPV, c.sub-c.shopDisc, 'data-act="plat-v"')}</label>${c.pv?vStatus(c.pOk, c.pv.type==='ship'?shipDisc:c.pDisc, c.pNeed):''}</div>
    <table class="sumt"><tbody>
      <tr><th>${t('subtotal')} (${c.items})</th><td>${money(c.sub)}</td></tr>
      <tr><th>${t('shop_voucher')}</th><td>−${money(c.shopDisc)}</td></tr>
      <tr><th>${t('platform_voucher')}</th><td>−${money(c.pDisc+shipDisc)}</td></tr>
      <tr><th>${t('est_shipping')} <small>(${esc(dest)})</small></th><td>${money(ship)}</td></tr>
      <tr class="tot"><th>${t('total')}</th><td>${money(Math.max(0,total))}</td></tr></tbody></table>
    <button class="btn lg" data-act="to-checkout" ${c.items?'':'disabled'}>${t('checkout_n',{n:c.items})}</button></div>
  </div></section>`;
}

/* ---------------- Thanh toán ---------------- */
let CO = {method:{}, pay:'', useGem:false, ptype:'home', proxy:false};
function coTotals(prov){
  const c = cartCalc(); let ship = 0;
  c.shops.forEach(s => { const m = CO.method[s.sid] || 'std'; s.m = (m==='exp' && provPlace(prov)!==shopById(s.sid).pl) ? 'std' : m; s.fee = shipFee(s.sid, prov, s.m, s.lines.map(x=>Object.assign({},x.p,{_vi:x.vi,_q:x.qty})), CO.line); ship += s.fee; });
  const shipDisc = c.pOk && c.pv.type==='ship' ? Math.min(c.pv.val, ship) : 0;
  let total = c.sub - c.shopDisc - c.pDisc + ship - shipDisc;
  const gemUse = CO.useGem ? Math.min(S.gem, Math.floor(total*.5)) : 0; total -= gemUse;
  return {c, ship, shipDisc, gemUse, total};
}
const shopAddr = sh => `${sh.addr || (sh.name + ' — ' + L((placeById(sh.pl)||{n:{vi:''}}).n))}`;
function vCheckout(){
  if (!S.user) { S.afterLogin = 'checkout'; return vLogin(); }
  const c0 = cartCalc(); if (!c0.items) return vCart();
  const a = S.addrs[0] || {name:S.user?S.user.name:'', phone:S.user?S.user.phone||'':'', prov:'', line:''};
  const prov = a.prov || 'TP. Hồ Chí Minh'; if (CO.line==null) CO.line = a.line || '';
  const {c, ship, shipDisc, gemUse, total} = coTotals(prov);
  const codOk = total < 500000; if (!codOk && CO.pay==='cod') CO.pay = '';
  const pt = CO.ptype;
  return `<section class="band"><div class="wrap"><h1>${t('checkout')}</h1>
  <form class="co" data-form="place-order">
  <div class="co-main">
    <fieldset class="box"><legend>${A.icon('map')} ${t('delivery_address')}</legend>
      <div class="fgrid2"><label>${t('full_name')}<input name="name" required value="${esc(a.name)}" autocomplete="name"></label><label>${t('phone')}<input name="phone" required inputmode="tel" pattern="[0-9+ ]{9,16}" value="${esc(a.phone)}" autocomplete="tel"></label>
      <label>${t('province')}<select name="prov" required data-act="co-prov"><option value="">${t('choose')}</option>${D.provinces.map(p=>`<option ${p[0]===a.prov?'selected':''}>${esc(p[0])}</option>`).join('')}</select></label>
      <label>${t('address_line')}<input name="line" required data-act="co-line" value="${esc(CO.line!=null?CO.line:a.line)}" autocomplete="street-address" placeholder="${t('address_ph')}"></label></div>
      <div class="ptype" role="radiogroup" aria-label="${t('place_type')}"><span>${t('place_type')}</span>${['home','hotel','school','office','other'].map(k=>`<label class="chip ${pt===k?'on':''}"><input type="radio" name="ptype" value="${k}" data-act="co-ptype" ${pt===k?'checked':''}>${t('pt_'+k)}</label>`).join('')}</div>
      ${pt!=='home'?`<div class="fgrid2"><label>${t('place_name')}<input name="pname" required value="${esc(a.pname||'')}"></label><label>${t('room_no')}<input name="room" value="${esc(a.room||'')}"></label></div>`:''}
      <label class="ck"><input type="checkbox" name="proxy" data-act="co-proxy" ${CO.proxy?'checked':''}>${t('proxy_on')}</label>
      ${CO.proxy?`<div class="proxy"><h4>${t('proxy_h')}</h4><div class="fgrid2"><label>${t('proxy_name')}<input name="pxname" required value="${esc(a.pxname||'')}"></label><label>${t('proxy_phone')}<input name="pxphone" required inputmode="tel" pattern="[0-9+ ]{9,16}" value="${esc(a.pxphone||'')}"></label></div><p class="muted small">${t('proxy_note')}</p></div>`:''}
    </fieldset>
    ${c.shops.map(s=>{const sh=shopById(s.sid); const same=provPlace(prov)===sh.pl; const fr = s.lines.some(x=>isFragile(x.p)); return `<fieldset class="box"><legend><span class="avatar sm">${esc(initials(sh.name))}</span> ${esc(sh.name)}</legend>
      ${s.lines.map(x=>`<div class="co-line"><span class="cl-art">${A.product(x.p,{vi:x.vi})}</span><span class="col-n">${esc(pName(x.p))}<small>${x.p.v&&x.p.v[x.vi]?esc(VL(x.p.v[x.vi][0])):''}</small></span><span>${money(unitPrice(x.p,x.vi))} × ${x.qty}</span><b>${money(unitPrice(x.p,x.vi)*x.qty)}</b></div>`).join('')}
      <div class="ship-opts" role="radiogroup" aria-label="${t('shipping')}">
        ${(()=>{ const ls = s.lines.map(x=>x.p), km = kmEst(s.sid, CO.line); return [
          ['std', logo('spx','sm'), same ? t('ship_spx_day',{km}) : t('ship_spx_inter',{n:eta(s.sid,prov,'std')}), shipFee(s.sid,prov,'std',ls,CO.line), true],
          ['exp', logo('grab','sm'), same ? t('ship_grab_exp',{km}) : t('ship_exp_no'), shipFee(s.sid,prov,'exp',ls,CO.line), same],
          ['pick', `<b>${t('ship_pick_store')}</b>`, t('ship_pick_store_p',{a:shopAddr(sh)}), 0, true]].map(([k,n,d,f,ok])=>`<label class="so ${ok?'':'dis'}"><input type="radio" name="m-${s.sid}" value="${k}" data-act="co-method" data-shop="${s.sid}" ${s.m===k?'checked':''} ${ok?'':'disabled'}><span><span class="so-n">${n}</span><small>${d}</small></span><em>${ok?money(f):'—'}</em></label>`).join(''); })()}</div>
      <p class="muted small">${same?t('ship_city_note'):t('ship_inter_note')}</p>
      ${fr?`<p class="muted small">${A.icon('box')} ${V('Đơn có hàng dễ vỡ: đã gồm phụ phí đóng gói chống sốc 10.000₫.','Fragile items: includes a 10,000₫ protective packing surcharge.')}</p>`:''}
      <div class="cg-v">${A.icon('ticket')}<label>${t('shop_voucher')} ${vSelect(shopVouchers(s.sid), (S.cartShopV||{})[s.sid], s.sub, `data-act="shop-v" data-shop="${s.sid}"`)}</label>${s.v?vStatus(s.ok,s.disc,s.need):''}</div>
      <label class="note">${t('msg_to_shop')}<input name="note-${s.sid}" maxlength="200" placeholder="${t('msg_ph')}"></label></fieldset>`}).join('')}
    <fieldset class="box"><legend>${A.icon('wallet')} ${t('payment_method')}</legend>
      <div class="cg-v">${A.icon('ticket')}<label>${t('platform_voucher')} ${vSelect(S.myV.map(k=>PLATFORM_V[k]).filter(Boolean), S.cartPV, c.sub-c.shopDisc, 'data-act="plat-v"')}</label>${c.pv?vStatus(c.pOk, c.pv.type==='ship'?shipDisc:c.pDisc, c.pNeed):''}</div>
      <div class="pay-opts">
        <label class="so ${codOk?'':'dis'}"><input type="radio" name="pay" value="cod" required ${CO.pay==='cod'?'checked':''} ${codOk?'':'disabled'} data-act="co-pay"><span><b>${t('pay_cod')}</b><small>${codOk?t('pay_cod_p'):t('pay_cod_no')}</small></span></label>
        ${(()=>{ const pc = (S.cfg||{}).pay||{}; const on = ONLINE(); const qrOk = !on || (pc.bank||{}).on; return `<label class="so ${qrOk?'':'dis'}"><input type="radio" name="pay" value="qr" required ${CO.pay==='qr'&&qrOk?'checked':''} ${qrOk?'':'disabled'} data-act="co-pay"><span><b>${t('pay_qr')}</b><small>${qrOk?t('pay_qr_p'):V('Sàn đang cập nhật tài khoản nhận chuyển khoản.','Bank transfer is being set up.')}</small></span></label>
        ${on?`<label class="so"><input type="radio" name="pay" value="momo" required ${CO.pay==='momo'?'checked':''} data-act="co-pay"><span><b>${t('pay_momo')}</b><small>${t('pay_momo_p')}${(pc.momo||{}).sandbox?' · '+V('đang thử nghiệm','sandbox'):''}</small></span></label>`:''}
        <label class="so"><input type="radio" name="pay" value="card" required ${CO.pay==='card'?'checked':''} data-act="co-pay"><span><b>${t('pay_card')}</b><small>${on?((pc.vnpay||{}).on?V('Thẻ ATM nội địa, Visa, Mastercard qua VNPAY','Domestic ATM, Visa, Mastercard via VNPAY'):V('Thẻ ATM nội địa, Visa, Mastercard qua cổng MoMo','Domestic ATM, Visa, Mastercard via MoMo')):t('pay_card_p')}</small></span></label>`; })()}</div>
      ${S.gem?`<label class="ck"><input type="checkbox" data-act="co-gem" ${CO.useGem?'checked':''}>${t('use_xu',{n:num(S.gem)})}</label>`:''}</fieldset>
  </div>
  <aside class="co-sum box"><h2>${t('order_summary')}</h2><table class="sumt"><tbody>
    <tr><th>${t('subtotal')}</th><td>${money(c.sub)}</td></tr><tr><th>${t('shop_voucher')}</th><td>−${money(c.shopDisc)}</td></tr><tr><th>${t('platform_voucher')}</th><td>−${money(c.pDisc)}</td></tr>
    <tr><th>${t('shipping')}</th><td>${money(ship)}</td></tr>${shipDisc?`<tr><th>${t('ship_disc')}</th><td>−${money(shipDisc)}</td></tr>`:''}${gemUse?`<tr><th>${t('gem')}</th><td>−${money(gemUse)}</td></tr>`:''}
    <tr class="tot"><th>${t('total')}</th><td>${money(total)}</td></tr></tbody></table>
    <p class="small muted">${t('agree_note')} <a href="#policy-terms">${t('terms')}</a>.</p>
    <button class="btn lg full">${t('place_order')}</button><p class="guar small">${A.icon('shield')} <span>${t('guar_p')}</span></p></aside>
  </form></div></section>`;
}
/* Chấm điểm rủi ro đơn hàng (mô phỏng AI): tỉ lệ huỷ/hoàn của người mua, giá trị đơn, COD, địa chỉ, tần suất đặt */
function riskScore(o, a){ const mine = S.orders.filter(x=>x.buyer===o.buyer); const n = mine.length || 0; const bad = mine.filter(x=>['cancelled','return','refunded'].includes(x.status)).length;
  const r = []; let sc = 0; const val = o.sub - (o.shopDisc||0);
  if (n >= 3 && bad/n >= .3) { sc += 40; r.push('r_cancel_rate'); }
  if (val >= 2000000) { sc += 30; r.push('r_high_value'); } else if (val >= 1000000) { sc += 15; r.push('r_mid_value'); }
  if (o.pay==='cod' && val >= 500000) { sc += 15; r.push('r_cod_big'); }
  if (!/^(\+?84|0)\d{8,10}$/.test(String(a.phone||'').replace(/\s/g,''))) { sc += 20; r.push('r_phone'); }
  if (String(a.line||'').trim().length < 8) { sc += 15; r.push('r_addr'); }
  if (mine.filter(x=>Date.now()-x.created < 36e5).length >= 3) { sc += 25; r.push('r_burst'); }
  return {score:Math.min(100, sc), level: sc>=50?'high':sc>=25?'mid':'low', reasons:r}; }
/* Đặt hàng thật: máy chủ tính lại tiền, trừ kho, tạo đơn và giao dịch thanh toán */
async function placeOrderOnline(f){
  const fd = new FormData(f); const btn = f.querySelector('button.lg, button[type=submit], .co-side .btn'); if (btn) btn.disabled = true;
  const a = {name:fd.get('name'), phone:fd.get('phone'), prov:fd.get('prov'), line:fd.get('line'), ptype:CO.ptype, pname:fd.get('pname')||'', room:fd.get('room')||'', proxy:CO.proxy, pxname:fd.get('pxname')||'', pxphone:fd.get('pxphone')||''};
  const c = cartCalc(); const notes = {}; c.shops.forEach(s => { notes[s.sid] = fd.get('note-'+s.sid)||''; });
  const lines = c.shops.flatMap(s => s.lines.map(x => ({pid:x.pid, vi:x.vi, qty:x.qty})));
  const method = {}; c.shops.forEach(s => { method[s.sid] = CO.method[s.sid] || 'std'; });
  S.addrs = [a].concat(S.addrs.filter(x=>x.line!==a.line)).slice(0,3); save();
  try {
    const r = await SYNC.post('/orders', {lines, shopV:S.cartShopV||{}, platformV:S.cartPV||'', method, addr:a, notes, pay:fd.get('pay'), useGem:!!CO.useGem});
    CO = {method:{}, pay:'', useGem:false, ptype:'home', proxy:false};
    await SYNC.refresh(); paintBadges();
    payStep(r.grp, r.pay, r.total);
  } catch(e) {
    if (btn) btn.disabled = false;
    if (e.message==='quote') { const er = (e.data.errors||[])[0]||{}; const p = prodById(er.pid); toast(er.code==='stock' ? V(`${p?pName(p):er.pid}: không đủ hàng (còn ${er.left??0}).`,`${p?pName(p):er.pid}: not enough stock.`) : er.code==='voucher' ? V('Voucher không còn dùng được.','Voucher no longer valid.') : V('Một số sản phẩm không còn bán.','Some items are no longer available.')); await SYNC.refresh(); rerender(true); return; }
    toast(apiErr(e));
  }
}
/* Bước thanh toán sau khi tạo đơn */
function payStep(grp, p, amount){
  p = p || {type:'cod'};
  if (p.type==='cod') { notify(t('n_placed',{id:grp}), '#account-orders'); location.hash = 'done-'+grp; return; }
  if (p.type==='redirect') { modal(`<h2>${p.provider==='vnpay'?'VNPAY':'MoMo'}</h2><div class="gw"><div class="cardsim">${A.icon('wallet')}<p>${V('Đang chuyển tới cổng thanh toán…','Redirecting to the payment gateway…')}</p></div><dl class="gw-dl"><dt>${t('order_code')}</dt><dd><code>${grp}</code></dd><dt>${t('amount')}</dt><dd><b>${money(amount)}</b></dd></dl></div>${p.sandbox?`<p class="muted small">${V('Cổng đang ở chế độ thử nghiệm (sandbox): không trừ tiền thật.','The gateway is in sandbox mode: no real money is charged.')}</p>`:''}`); setTimeout(()=>{ location.href = p.url; }, 700); return; }
  if (p.type==='qr') {
    modal(`<h2>${t('pay_qr')}</h2><div class="gw"><div class="qrwrap"><div class="qrbox" id="qrbox"></div><span class="qr-brand">VietQR · NAPAS 247</span></div>
      <dl class="gw-dl"><dt>${t('qr_bank')}</dt><dd>${esc(p.bank.name)} · ${esc(p.bank.account)}</dd><dt>${t('receiver')}</dt><dd>${esc(p.bank.holder)}</dd><dt>${t('amount')}</dt><dd><b>${money(p.amount)}</b></dd><dt>${t('qr_content')}</dt><dd><code>${esc(p.memo)}</code></dd></dl></div>
      <p class="small">${t('qr_steps')}</p><p class="muted small">${V('Ghi đúng nội dung chuyển khoản để Họa Vân đối soát nhanh. Đơn được xác nhận khi tiền về tài khoản.','Use the exact transfer note so we can match your payment. The order is confirmed once the money arrives.')}</p>
      <div class="mrow"><button class="btn ghost" data-act="gw-later" data-g="${grp}">${t('pay_later')}</button><button class="btn" data-act="gw-claim" data-g="${grp}">${t('i_have_paid')}</button></div>`, 'gwbox');
    qr('qrbox', p.payload); return; }
  toast(p.message || apiErr()); location.hash = 'account-orders';
}
function placeOrder(f){
  if (ONLINE()) return placeOrderOnline(f);
  const fd = new FormData(f);
  const a = {name:fd.get('name'), phone:fd.get('phone'), prov:fd.get('prov'), line:fd.get('line'), ptype:CO.ptype, pname:fd.get('pname')||'', room:fd.get('room')||'', proxy:CO.proxy, pxname:fd.get('pxname')||'', pxphone:fd.get('pxphone')||''};
  S.addrs = [a].concat(S.addrs.filter(x=>x.line!==a.line)).slice(0,3);
  const {c, ship, shipDisc, gemUse} = coTotals(a.prov);
  const pay = fd.get('pay'); const grp = 'HV' + Date.now().toString(36).toUpperCase().slice(-6);
  const orders = c.shops.map((s,k) => ({id: grp+'-'+(k+1), grp, shop:s.sid, items:s.lines.map(x=>({pid:x.pid, vi:x.vi, qty:x.qty, price:unitPrice(x.p,x.vi)})), sub:s.sub, shopDisc:s.disc, vShop:s.ok?s.v.code:'', method:s.m, fee:s.fee, note:fd.get('note-'+s.sid)||'', pay, addr:a, buyer:S.user?S.user.name:a.name, created:Date.now(), status: pay==='cod'?'pending':'unpaid', hist:[{s:pay==='cod'?'pending':'unpaid', t:Date.now()}]}));
  orders.forEach(o => { o.risk = riskScore(o, a); o.review = o.risk.level==='low' ? 'auto' : 'hold'; o.hist[0].review = o.review; });
  orders.forEach(o => { const w = o.sub/(c.sub||1); o.platDisc = Math.round(c.pDisc*w); o.shipDisc = Math.round(shipDisc*w); o.gem = Math.round(gemUse*w); o.total = o.sub - o.shopDisc - o.platDisc + o.fee - o.shipDisc - o.gem; });
  if (gemUse) addGem(-gemUse, 'order '+grp);
  if (c.pOk) S.myV = S.myV.filter(x=>x!==c.pv.code);
  S.orders = orders.concat(S.orders); S.cart = S.cart.filter(x=>!x.sel); S.cartPV = ''; S.cartShopV = {}; CO = {method:{}, pay:'', useGem:false, ptype:'home', proxy:false};
  orders.forEach(o => o.items.forEach(it => { const st = S.seller.stock[it.pid] ?? (prodById(it.pid)||{}).stock; if (st!=null) S.seller.stock[it.pid] = Math.max(0, st - it.qty); }));
  save(); paintBadges();
  if (pay === 'cod') { notify(t('n_placed',{id:grp}), '#account-orders'); location.hash = 'done-'+grp; }
  else gateway(grp, pay, orders.reduce((a,o)=>a+o.total,0));
}
/* Cổng thanh toán mô phỏng: QR tự nhận diện giao dịch như webhook ngân hàng */
const GW = {timer:null};
function gateway(grp, pay, amount){
  clearInterval(GW.timer);
  if (pay==='qr'){
    modal(`<h2>${t('pay_qr')}</h2>
      <div class="gw"><div class="qrwrap"><div class="qrbox" id="qrbox"></div><span class="qr-brand">VietQR · NAPAS 247</span></div>
      <dl class="gw-dl"><dt>${t('qr_bank')}</dt><dd>Vietcombank · 0071 0042 6868</dd><dt>${t('receiver')}</dt><dd>HỌA VÂN – ${t('escrow')}</dd><dt>${t('amount')}</dt><dd><b>${money(amount)}</b></dd><dt>${t('qr_content')}</dt><dd><code>${grp}</code></dd></dl></div>
      <p class="small">${t('qr_steps')}</p>
      <div class="gw-status" id="gwst" aria-live="polite"><span class="spin"></span><span><b>${t('qr_wait')}</b><small>${t('qr_check')}</small></span></div><p class="gw-exp small">${t('qr_expire')} <b id="gwexp">15:00</b></p>
      <div class="mrow"><button class="btn ghost" data-act="gw-later" data-g="${grp}">${t('pay_later')}</button></div><p class="muted small">${t('gateway_demo')}</p>`, 'gwbox');
    qr('qrbox', `00020101021238540010A00000072701240006970436011000710042686802080QRIBFTTA53037045405${amount}5802VN62${String(grp.length+4).padStart(2,'0')}08${String(grp.length).padStart(2,'0')}${grp}6304`);
    const t0 = Date.now(); let stage = 0;
    GW.timer = setInterval(() => {
      const left = Math.max(0, 900 - Math.floor((Date.now()-t0)/1000)); const e = $('#gwexp'); if (!e) return clearInterval(GW.timer);
      e.textContent = String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
      const el = Date.now()-t0;
      if (stage===0 && el > 6000) { stage = 1; $('#gwst').innerHTML = `<span class="spin"></span><span><b>${t('qr_scanned')}</b><small>${t('qr_check')}</small></span>`; }
      if (stage===1 && el > 10000) { stage = 2; clearInterval(GW.timer); $('#gwst').classList.add('ok'); $('#gwst').innerHTML = `${A.icon('check')}<span><b>${t('qr_got',{n:money(amount)})}</b></span>`; setTimeout(()=>paid(grp), 1600); }
    }, 500);
  } else {
    modal(`<h2>${t('pay_card')}</h2><p class="muted">${t('gateway_demo')}</p><div class="gw"><div class="cardsim">${A.icon('wallet')}<p>${t('card_redirect')}</p></div>
      <dl class="gw-dl"><dt>${t('order_code')}</dt><dd><code>${grp}</code></dd><dt>${t('amount')}</dt><dd><b>${money(amount)}</b></dd><dt>${t('receiver')}</dt><dd>Họa Vân (${t('escrow')})</dd></dl></div>
      <div class="mrow"><button class="btn ghost" data-act="gw-later" data-g="${grp}">${t('pay_later')}</button><button class="btn" data-act="gw-paid" data-g="${grp}">${t('i_have_paid')}</button></div>`);
  }
}
function paid(grp){ closeModal(); S.orders.filter(o=>o.grp===grp && o.status==='unpaid').forEach(o=>{ o.paid = true; setStatus(o,'pending'); }); notify(t('n_placed',{id:grp}), '#account-orders'); location.hash = 'done-'+grp; }
function qr(id, text){ const el = document.getElementById(id); if (!el) return; if (window.qrcode){ const q = qrcode(0,'M'); q.addData(text); q.make(); el.innerHTML = q.createSvgTag({cellSize:5, margin:2, scalable:true}); } else el.textContent = text; }

function vDone(grp){
  const os = S.orders.filter(o=>o.grp===grp); if (!os.length) return vNotFound();
  const total = os.reduce((a,o)=>a+o.total,0), a = os[0].addr, email = (S.user&&S.user.email)||'';
  return `<section class="band"><div class="wrap done">
  <div class="done-h">${A.icon('check')}<div><h1>${t('order_placed')}</h1><p>${t('order_placed_p',{id:grp})}</p></div></div>
  <div class="done-g"><div class="box"><h2>${t('next_steps')}</h2><ol class="steps">${['pending','toship','shipping','delivered','done'].map(s=>`<li class="${s==='pending'?'on':''}"><b>${t('st_'+s)}</b><span>${t('st_'+s+'_p')}</span></li>`).join('')}</ol>
    <div class="mrow"><a class="btn" href="#account-orders">${t('view_orders')}</a><a class="btn ghost" href="#home">${t('continue_shopping')}</a></div></div>
  <div class="email box"><p class="muted small">${t('email_preview')}</p><div class="em"><div class="em-h">${A.logo()}<b>Họa Vân</b></div><p><b>${t('em_subject',{id:grp})}</b></p><p>${t('em_hi',{n:esc(a.name)})}</p><p>${t('em_body')}</p>
    <table class="sumt"><tbody>${os.map(o=>`<tr><th>${esc(shopById(o.shop).name)} · ${o.items.length} ${t('items')}</th><td>${money(o.total)}</td></tr>`).join('')}<tr class="tot"><th>${t('total')}</th><td>${money(total)}</td></tr></tbody></table>
    <p class="small">${t('ship_to_addr')}: ${a.pname?esc(a.pname)+(a.room?' ('+esc(a.room)+')':'')+', ':''}${esc(a.line)}, ${esc(a.prov)}${a.proxy?`<br>${t('proxy_h')}: ${esc(a.pxname)} · ${esc(a.pxphone)}`:''}</p>${email?`<p class="small muted">${t('em_to',{e:esc(email)})}</p>`:`<p class="small muted">${t('em_noacc')}</p>`}</div></div></div>
  </div></section>`;
}

/* ---------------- Tài khoản ---------------- */
const CC = [['+84','vi','Việt Nam'],['+1','en','US/Canada'],['+44','en','UK'],['+61','en','Australia'],['+65','en','Singapore'],['+86','zh','中国'],['+886','tw','台灣'],['+852','tw','香港'],['+853','tw','澳門'],['+82','ko','대한민국'],['+7','ru','Россия'],['+375','ru','Беларусь'],['+81','',"日本"],['+33','','France'],['+49','','Deutschland'],['+66','','ไทย']];
const ccSelect = (name, cur='+84') => `<select name="${name}" data-act="cc" aria-label="${t('cc')}" class="ccsel">${CC.map(([c,,n])=>`<option value="${c}" ${c===cur?'selected':''}>${c} ${n}</option>`).join('')}</select>`;
function applyCC(){ /* mã vùng chỉ dùng cho số điện thoại, không đổi ngôn ngữ giao diện */ }
let REG = {step:1, phone:'', cc:'+84', otp:''};
function vRegister(){
  const s = REG.step;
  return `<section class="band auth"><div class="wrap auth-g"><div class="auth-art"><img src="img/C_hue.jpg" alt=""><p>${t('reg_side')}</p></div>
  <div class="auth-box box"><h1>${t('register')}</h1><ol class="mini-steps">${[t('phone'),t('otp'),t('account_info')].map((x,i)=>`<li class="${i+1<=s?'on':''}">${x}</li>`).join('')}</ol>
  ${s===1?`<form data-form="reg-phone"><label>${t('phone')}<span class="phone-in">${ccSelect('cc',REG.cc)}<input name="phone" required inputmode="tel" pattern="[0-9]{6,12}" placeholder="912345678" value="${esc(REG.phone)}" autocomplete="tel-national"></span></label>${ONLINE()?`<label>${t('email')}<input name="email" type="email" required autocomplete="email" value="${esc(REG.email||'')}"><small class="muted">${V('Mã xác minh sẽ gửi tới email này.','We will send the verification code to this email.')}</small></label>`:''}<button class="btn full lg">${t('send_otp')}</button></form>
    <div class="or"><span>${t('or')}</span></div><button class="btn ghost full" data-act="google">${gIcon()} ${t('signup_google')}</button>`:''}
  ${s===2?`<form data-form="reg-otp">${ONLINE()?`<p>${V('Đã gửi mã xác minh 6 số tới','A 6-digit code was sent to')} <b>${esc(REG.email)}</b>.</p>${REG.otp?`<p class="demo-otp">${V('Chế độ thử (máy chủ chưa cấu hình email gửi đi)','Test mode (outgoing email not configured)')}: <code>${REG.otp}</code></p>`:''}`:`<p>${t('otp_sent',{p:esc(REG.cc+' '+REG.phone)})}</p><p class="demo-otp">${t('demo_otp')}: <code>${REG.otp}</code></p>`}<label>${t('otp')}<input name="otp" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code"></label><button class="btn full lg">${t('verify')}</button><button type="button" class="lnk" data-act="reg-back">${t('change_phone')}</button></form>`:''}
  ${s===3?`<form data-form="reg-info"><label>${t('username')}<input name="name" required minlength="3" maxlength="30" autocomplete="username"></label><label>${t('password')}<input name="pw" type="password" required minlength="8" autocomplete="new-password"><small class="muted">${t('pw_rule')}</small></label><label>${t('email')}<input name="email" type="email" required autocomplete="email" ${ONLINE()?`value="${esc(REG.email||'')}" readonly`:''}></label>
    <label>${t('ref_enter')} <small class="muted">${t('optional')}</small><input name="ref" maxlength="12" autocomplete="off"></label>
    <label class="ck"><input type="checkbox" name="mkt">${t('mkt_optin')}</label><label class="ck"><input type="checkbox" name="tos" required><span>${t('agree_tos_a')} <a href="#policy-terms">${t('terms')}</a> ${t('and')} <a href="#policy-privacy">${t('privacy')}</a></span></label><button class="btn full lg">${t('create_account')}</button></form>`:''}
  <p class="center">${t('already_member')} <a href="#login">${t('login_now')}</a></p></div></div></section>`;
}
let LOGINFAIL = 0;
function googleSignIn(){
  const cid = (S.cfg||{}).google; if (!cid) return toast(V('Đăng nhập Google chưa được bật trên Họa Vân.','Google sign-in is not enabled yet.'));
  modal(`<h2>${gIcon()} ${t('login_google')}</h2><div id="gbtn" class="center"></div>`);
  const go = () => { google.accounts.id.initialize({client_id:cid, callback: async r => { try { await SYNC.post('/auth/google', {credential:r.credential}); closeModal(); await SYNC.afterAuth(); toast(t('welcome',{n:S.user.name})); location.hash = S.afterLogin || 'account-orders'; S.afterLogin = ''; save(); } catch(e) { toast(apiErr(e)); } }}); google.accounts.id.renderButton(document.getElementById('gbtn'), {theme:'outline', size:'large', text:'continue_with', locale:S.lang}); };
  if (window.google && google.accounts) go(); else { const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.onload = go; document.head.appendChild(sc); }
}
async function pwHash(pw, salt){ try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt+':'+pw)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); } catch(e) { let h = 5381; for (const c of salt+':'+pw) h = (h*33 ^ c.charCodeAt(0))>>>0; return 'x'+h.toString(16); } }
const gIcon = () => `<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.4-.2-2.1H12v4h5.9c-.3 1.5-1.1 2.6-2.4 3.4v2.8h3.8c2.2-2 3.2-5 3.2-8.1z"/><path fill="#34A853" d="M12 23c3.2 0 5.9-1.1 7.9-2.9l-3.8-2.8c-1.1.7-2.4 1.1-4.1 1.1-3.1 0-5.8-2.1-6.7-5H1.4v3C3.3 20.3 7.4 23 12 23z"/><path fill="#FBBC05" d="M5.3 13.4c-.2-.7-.4-1.4-.4-2.1s.1-1.5.4-2.1v-3H1.4C.5 7.8 0 9.8 0 11.3s.5 3.5 1.4 5.1z"/><path fill="#EA4335" d="M12 4.9c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.3 15.2 0 12 0 7.4 0 3.3 2.7 1.4 6.2l3.9 3C6.2 6.9 8.9 4.9 12 4.9z"/></svg>`;
function vLogin(){
  return `<section class="band auth"><div class="wrap auth-g"><div class="auth-art"><img src="img/C_ld.jpg" alt=""><p>${t('login_side')}</p></div>
  <div class="auth-box box"><h1>${t('login')}</h1><form data-form="login"><p class="formerr" id="loginerr" role="alert" hidden></p><label>${t('username_or_phone')}<input name="id" required autocomplete="username" placeholder="${t('login_id_ph')}"></label><label>${t('password')}<input name="pw" type="password" required autocomplete="current-password"></label>
  <label class="ck captcha"><input type="checkbox" name="human" required>${t('not_robot')}</label><button class="btn full lg">${t('login')}</button></form>
  <div class="or"><span>${t('or')}</span></div><button class="btn ghost full" data-act="google">${gIcon()} ${t('login_google')}</button>
  <p class="center">${t('new_here')} <a href="#register">${t('register')}</a></p></div></div></section>`;
}
const ORDER_TABS = ['all','unpaid','pending','toship','shipping','delivered','done','cancelled','return'];
let OTAB = 'all', VTAB = 'all';
const refCode = () => { if (!S.ref.code) { S.ref.code = 'HV' + ((S.user&&S.user.name)||'HOA').replace(/[^A-Za-z0-9]/g,'').slice(0,5).toUpperCase() + String(Math.floor(100+Math.random()*900)); save(); } return S.ref.code; };
function vAccount(tab){
  if (!S.user && !['orders','notif','games'].includes(tab)) return vLogin();
  const tabs = [['orders',t('kho_hang')],['vouchers',t('voucher_wallet')],['gem',t('gem')],['redeem',t('redeem_h')],['tx',t('tx_h')],['favs',t('fav_h')],['games',t('fun_zone')],['bookings',t('exp_tab')],['notif',t('notifications')],['follow',t('following')],['profile',t('profile')]];
  if (!tabs.find(x=>x[0]===tab)) tab = 'orders';
  let body = '';
  if (tab==='orders'){
    const oq = norm(OSEARCH).trim();
    const list = S.orders.filter(o=>(OTAB==='all'||o.status===OTAB||(OTAB==='return'&&o.status==='refunded')) && (!oq || norm(o.id+' '+o.grp+' '+o.items.map(it=>pName(prodById(it.pid)||{n:{vi:''}})).join(' ')+' '+(shopById(o.shop)||{}).name).includes(oq)));
    body = `<form class="osearch" data-form="osearch" role="search"><input name="q" type="search" value="${esc(OSEARCH)}" placeholder="${t('osearch_ph')}" aria-label="${t('osearch_ph')}"><button class="btn sm">${A.icon('search')} ${t('search')}</button></form>
      <div class="scroll otabs pills">${ORDER_TABS.map(k=>`<button class="chip ${OTAB===k?'on':''}" data-act="otab" data-k="${k}">${t('ot_'+k)} <small>${k==='all'?S.orders.length:S.orders.filter(o=>o.status===k||(k==='return'&&o.status==='refunded')).length}</small></button>`).join('')}</div>
      ${list.length?list.map(orderCard).join(''):`<div class="emptybox sm">${A.icon('box')}<p>${t('no_orders')}</p><a class="btn" href="#home">${t('continue_shopping')}</a></div>`}`;
  } else if (tab==='bookings'){
    const bl = S.bookings||[];
    body = bl.length ? `<div class="bk-list">${bl.map(b=>`<div class="bk ${b.st}"><div><b>${esc(V(...b.title))}</b><small>${esc((shopById(b.shop)||{}).name||'')} · <code>${b.id}</code></small><span>${b.d} · ${b.s} · ${t('exp_n',{n:b.n})} · ${money(b.total)}</span></div><div class="bk-r"><span class="chip sm ${b.st==='ok'?'right':b.st==='cancel'?'wrong':''}">${t('exp_st_'+b.st)}</span>${b.st==='new'?`<button class="lnk" data-act="exp-cancel" data-id="${b.id}">${t('cancel')}</button>`:''}</div></div>`).join('')}</div>` : `<div class="emptybox sm">${A.icon('sparkle')}<p>${t('exp_none')}</p><a class="btn" href="#explore">${t('open_journey')}</a></div>`;
  } else if (tab==='vouchers'){
    const plat = Object.values(PLATFORM_V).filter(v=>S.myV.includes(v.code));
    const shopv = D.shops.slice(0,6).map(s=>shopVouchers(s.id)[0]).concat(S.seller.vouchers.filter(v=>v.disp!=='hidden'));
    const all = plat.map(v=>[v,false]).concat(shopv.map(v=>[v,true]));
    const show = all.filter(([v,sh]) => VTAB==='all' || (VTAB==='plat'&&!sh&&v.type!=='ship') || (VTAB==='shop'&&sh) || (VTAB==='ship'&&v.type==='ship'));
    body = `<form class="inline vredeem" data-form="redeem"><label>${t('enter_code')}<input name="code" required></label><button class="btn">${t('save_code')}</button></form>
      <div class="scroll otabs">${['all','plat','shop','ship'].map(k=>`<button class="chip ${VTAB===k?'on':''}" data-act="vtab" data-k="${k}">${t('vw_'+k)}</button>`).join('')}</div>
      <div class="vlist">${show.map(([v,sh])=>vCard(v,sh)).join('')||`<p class="empty">${t('no_vouchers')}</p>`}</div><p class="muted small">${t('voucher_hint')}</p>`;
  } else if (tab==='gem'){
    body = `<div class="gem-top"><div class="xu-big">${A.gemIcon()}<b>${num(S.gem)}</b><span>${t('gem_balance')}</span></div><p>${t('gem_use')}</p></div>
      <div class="s-2"><div class="box"><h2>${t('gem_earn_h')}</h2><ul class="earn">${[1,2,3,4].map(i=>`<li>${A.gemIcon()}<span>${t('gem_e'+i)}</span>${i===4?`<a class="lnk small" href="#account-games">${t('g_play')}</a>`:''}</li>`).join('')}</ul></div>
      <div class="box"><h2>${t('ref_h')}</h2><p>${t('ref_code')}</p><div class="refcode"><code>${refCode()}</code><button class="btn sm ghost" data-act="copy" data-v="${refCode()}">${t('copy')}</button></div>
        ${S.ref.used?`<p class="ok small">${t('ref_used')} (${esc(S.ref.used)})</p>`:`<form class="inline" data-form="ref"><input name="code" required placeholder="${t('ref_enter')}" aria-label="${t('ref_enter')}"><button class="btn sm">${t('send')}</button></form>`}</div></div>
      <h2>${t('gem_hist')}</h2>${S.gemLog.length?`<ul class="notif">${S.gemLog.map(g=>`<li><span><b class="${g.n<0?'red':'ok'}">${g.n>0?'+':''}${num(g.n)}</b> ${esc(g.why)}</span><small>${dt(g.t)}</small></li>`).join('')}</ul>`:`<p class="empty">—</p>`}`;
  } else if (tab==='redeem'){
    body = `<div class="gem-top"><div class="xu-big">${A.gemIcon()}<b>${num(S.gem)}</b><span>${t('gem_balance')}</span></div><p>${t('redeem_p')}</p></div>
      <div class="rw-grid">${GEM_REWARDS.map(([c,cost])=>{const v=PLATFORM_V[c]; const own=S.myV.includes(c); return `<div class="rw"><b>${vText(v)}</b><small>${t('v_cond_min',{n:money(v.min)})}</small><span class="rw-cost">${A.gemIcon()} ${num(cost)} Hoa</span><button class="btn sm ${S.gem<cost||own?'ghost':''}" data-act="gem-redeem" data-c="${c}" data-cost="${cost}" ${S.gem<cost||own?'disabled':''}>${own?t('redeem_owned'):S.gem<cost?t('redeem_need',{n:num(cost-S.gem)}):t('redeem_btn')}</button></div>`}).join('')}</div>
      <p class="muted small">${t('redeem_note')}</p>`;
  } else if (tab==='tx'){
    const tx = S.orders.filter(o=>o.status!=='unpaid').map(o=>({t:o.created, k:o.status==='refunded'?'refund':'pay', id:o.id, n:o.status==='refunded'?o.total:-o.total, m:o.pay})).concat(S.gemLog.map(g=>({t:g.t, k:'gem', id:g.why, n:g.n, m:'gem'}))).sort((a,b)=>b.t-a.t);
    body = tx.length?`<div class="scroll"><table class="tbl stack"><thead><tr><th>${t('tx_time')}</th><th>${t('tx_type')}</th><th>${t('tx_ref')}</th><th>${t('tx_method')}</th><th>${t('tx_amount')}</th></tr></thead><tbody>${tx.map(x=>`<tr><td>${dt(x.t)}</td><td>${t('tx_'+x.k)}</td><td><code>${esc(x.id)}</code></td><td>${x.m==='gem'?'Hoa':esc(t('pay_'+x.m))}</td><td class="${x.n<0?'red':'ok'}"><b>${x.n>0?'+':''}${x.k==='gem'?num(x.n)+' Hoa':money(x.n)}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="empty">${t('tx_none')}</p>`;
  } else if (tab==='favs'){
    const fl = (S.favs||[]).map(prodById).filter(Boolean);
    body = fl.length ? grid(fl,{cls:'g4'}) : `<div class="emptybox sm">${A.icon('heart')}<p>${t('fav_none')}</p><a class="btn" href="#home">${t('continue_shopping')}</a></div>`;
  } else if (tab==='games'){
    body = window.GAMES ? GAMES.view() : '';
  } else if (tab==='addr__removed'){
    body = S.addrs.length?`<ul class="addr">${S.addrs.map(a=>`<li><b>${esc(a.name)}</b> · ${esc(a.phone)}<br>${a.pname?esc(a.pname)+' · ':''}${esc(a.line)}, ${esc(a.prov)}${a.ptype&&a.ptype!=='home'?` · ${t('pt_'+a.ptype)}`:''}${a.proxy?`<br><small>${t('proxy_h')}: ${esc(a.pxname)} · ${esc(a.pxphone)}</small>`:''}</li>`).join('')}</ul>`:`<p class="empty">${t('no_addr')}</p>`;
  } else if (tab==='notif'){
    S.notif.forEach(n=>n.read=true); save(); setTimeout(paintBadges);
    body = S.notif.length?`<ul class="notif">${S.notif.map(n=>`<li><a href="${n.link||'#account-orders'}">${esc(notifText(n))}</a><small>${dt(n.t)}</small></li>`).join('')}</ul>`:`<p class="empty">${t('no_notif')}</p>`;
  } else if (tab==='follow'){
    body = S.follows.length?`<div class="shoplist">${S.follows.map(id=>shopById(id)).filter(Boolean).map(shopMini).join('')}</div>`:`<p class="empty">${t('no_follow')}</p>`;
  } else {
    body = `<dl class="pd-dl"><dt>${t('username')}</dt><dd>${esc(S.user.name)}</dd><dt>${t('email')}</dt><dd>${esc(S.user.email||'—')}</dd><dt>${t('phone')}</dt><dd>${esc(S.user.phone||'—')}</dd><dt>${t('language')}</dt><dd>${esc(D.langs.find(l=>l[0]===S.lang)[1])}</dd><dt>${t('mkt_optin_s')}</dt><dd>${S.user.mkt?t('yes'):t('no')}</dd></dl>
      <form class="inline" data-form="phone-edit"><label>${t('phone')}<span class="phone-in">${ccSelect('cc', S.user.cc||'+84')}<input name="phone" inputmode="tel" pattern="[0-9]{6,12}" value="${esc((S.user.phone||'').replace(/^\+\d+\s*/,''))}"></span></label><button class="btn sm">${t('save')}</button></form>
      <div class="acc-danger"><button class="btn ghost" data-act="pw-change">${A.icon('lock')} ${V('Đổi mật khẩu','Change password')}</button><button class="btn ghost" data-act="logout">${A.icon('back')} ${t('logout')}</button><button class="btn ghost danger" data-act="del-acc">${A.icon('trash')} ${t('del_acc_h')}</button></div>`;
  }
  return `<section class="band"><div class="wrap acc"><aside class="acc-nav">${S.user?`<div class="acc-u"><span class="avatar">${esc(S.user.name[0].toUpperCase())}</span><b>${esc(S.user.name)}</b><small>${A.gemIcon()} ${num(S.gem)} ${t('gem')}</small></div>`:''}${tabs.map(x=>`<a href="#account-${x[0]}" class="${tab===x[0]?'on':''}">${x[1]}</a>`).join('')}${S.user?`<button class="acc-out" data-act="logout">${t('logout')}</button>`:''}</aside><div class="acc-main"><h1>${tabs.find(x=>x[0]===tab)[1]}</h1>${body}</div></div></section>`;
}
function orderCard(o){
  const sh = shopById(o.shop); const canCancel = ['unpaid','pending'].includes(o.status); const canRecv = o.status==='delivered';
  const canReturn = ['delivered','done'].includes(o.status) && !o.ret && (Date.now() - ((o.hist.find(h=>h.s==='delivered')||{}).t||0)) < 5*864e5;
  const canRate = o.status==='done' && !o.rated;
  const next = {unpaid:'pending', pending:'toship', toship:'shipping', shipping:'delivered'}[o.status];
  return `<article class="ocard box"><header><span class="avatar sm">${esc(initials(sh.name))}</span><b>${esc(sh.name)}</b><button class="lnk" data-act="chat-shop" data-shop="${sh.id}">${A.icon('chat')} ${t('chat_now')}</button>${o.review==='hold'&&['pending','unpaid'].includes(o.status)?`<span class="ost st-review">${t('st_review')}</span>`:''}<span class="ost st-${o.status}">${t('st_'+o.status)}</span></header>
    ${o.items.map(it=>{const p=prodById(it.pid)||{n:{vi:it.pid},art:'box',c:['#888','#ccc']};return `<div class="co-line"><span class="cl-art">${A.product(p,{vi:it.vi})}</span><span class="col-n"><a href="#p-${it.pid}">${esc(pName(p))}</a><small>${p.v&&p.v[it.vi]?esc(VL(p.v[it.vi][0])):''} × ${it.qty}</small></span><b>${money(it.price*it.qty)}</b></div>`}).join('')}
    <footer><div class="muted small">${t('order_code')} <code>${o.id}</code> · ${dt(o.created)} · ${t('ship_'+o.method)} · ${t('pay_'+o.pay+'_s')}</div><div class="ototal">${t('total')}: <b>${money(o.total)}</b></div>
    <div class="oact">${o.status==='unpaid'?`<button class="btn sm" data-act="pay-again" data-o="${o.id}">${t('pay_now')}</button>`:''}${canRecv?`<button class="btn sm" data-act="received" data-o="${o.id}">${t('received')}</button>`:''}${canRate?`<button class="btn sm" data-act="rate" data-o="${o.id}">${t('rate')}</button>`:''}${canReturn?`<button class="btn sm ghost" data-act="ret" data-o="${o.id}">${t('request_return')}</button>`:''}${canCancel?`<button class="btn sm ghost" data-act="cancel-o" data-o="${o.id}">${t('cancel_order')}</button>`:''}</div></footer>
    <details ${['pending','toship','shipping'].includes(o.status)?'open':''}><summary>${t('track_order')}</summary><ol class="tl">${o.hist.map(h=>`<li><b>${t('st_'+h.s)}</b><small>${dt(h.t)}</small></li>`).join('')}</ol></details></article>`;
}
/* Đơn của gian hàng mẫu được xử lý theo thời gian thực (shop do bạn quản lý thì xử lý ở Kênh người bán) */
const AUTO_STEP = {pending:['toship',60e3], toship:['shipping',180e3], shipping:['delivered',420e3]};
function autoAdvance(){ if (ONLINE()) return; let ch = false; S.orders.forEach(o => { const st = AUTO_STEP[o.status]; if (!st || o.review==='hold' || S.seller.accounts.some(a=>a.id===o.shop)) return; const last = o.hist[o.hist.length-1].t; if (Date.now()-last > st[1]) { o.status = st[0]; o.hist.push({s:st[0], t:last+st[1]}); notify(t('n_status',{id:o.id, s:t('st_'+st[0])}), '#account-orders'); ch = true; } }); if (ch) { save(); if (LAST.startsWith('account')) rerender(true); } }
setInterval(autoAdvance, 15000);
function setStatus(o, s){ o.status = s; o.hist.push({s, t:Date.now()}); if (!ONLINE() || (S.user && o.buyerUid===S.user.uid)) notify(t('n_status',{id:o.id, s:t('st_'+s)}), '#account-orders'); save(); }

/* ---------------- Help, chính sách, giới thiệu, nguồn ảnh ---------------- */
function vHelp(){
  const faq = D.faq.map((f,i)=>`<details class="faq" ${i===0?'open':''}><summary>${esc(L(f.q))}</summary><p>${esc(L(f.a))}</p></details>`).join('');
  return `<section class="band helphero"><div class="wrap"><h1>${t('help_h')}</h1><p>${t('help_p')}</p><form class="search hs" data-form="faq-search" role="search"><input name="q" type="search" placeholder="${t('faq_search_ph')}" aria-label="${t('search')}"><button aria-label="${t('search')}">${A.icon('search')}</button></form></div></section>
  <section class="band"><div class="wrap help-g"><div><h2>${t('faq')}</h2><p class="muted" id="faqres" aria-live="polite"></p><div class="chipset" id="polres"></div><div id="faqlist">${faq}</div></div>
    <aside class="box contact"><h2>${t('chat_with_us')}</h2><p>${t('chat_with_us_p')}</p>
      <button class="btn full" data-act="open-oracle" data-tab="ask">${A.icon('chat')} ${t('ask_oracle')}</button>
      <div class="cways"><a href="${HV_CONTACT.zalo}" target="_blank" rel="noopener"><img class="zl-ic" src="img/zalo.png" alt="Zalo" width="34" height="34"><span><b>${V('Nhắn Zalo','Message on Zalo')}</b><code>${HV_CONTACT.phone}</code><small>${V('Trả lời nhanh nhất, 8:00–21:00','Fastest reply, 8:00–21:00')}</small></span></a><a href="tel:${HV_CONTACT.tel}">${A.icon('phone')}<span><b>${t('hotline')}</b><code>${HV_CONTACT.phone}</code><small>${t('hotline_p')}</small></span></a><a href="mailto:${HV_CONTACT.email}">${A.icon('mail')}<span><b>${t('email_us')}</b><code>${HV_CONTACT.email}</code><small>${t('email_us_p')}</small></span></a></div>
      <h3>${t('leave_contact')}</h3><form data-form="ticket"><label>${t('full_name')}<input name="name" required autocomplete="name"></label><label>${t('email_or_phone')}<input name="contact" required></label><label>${t('your_question')}<textarea name="q" rows="3" required></textarea></label><button class="btn full">${t('send_request')}</button></form>
      <p class="muted small">${t('contact_demo')}</p></aside></div></section>`;
}
function vPolicy(k){ return `<section class="band"><div class="wrap prose"><h1>${t('pol_'+k+'_h')}</h1>${t('pol_'+k).split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div></section>`; }
function vAbout(){ return `<section class="abouthero" style="background-image:var(--ov),url(img/C_hn.jpg)"><div class="wrap"><h1>${t('about_h')}</h1></div></section><section class="band"><div class="wrap prose about">${['about_p1','about_p2','about_p3'].map(k=>`<p>${t(k)}</p>`).join('')}<div class="mvv"><div><h2>${t('about_mission_h')}</h2><p>${t('about_mission')}</p></div><div><h2>${t('about_vision_h')}</h2><p>${t('about_vision')}</p></div><div><h2>${t('about_model_h')}</h2><p>${t('about_model')}</p></div></div><a class="btn" href="#explore">${t('open_map')}</a><p class="muted small"><a href="#credits">${t('credits_h')}</a></p></div></section>`; }
function vCredits(){ return `<section class="band"><div class="wrap prose wide"><h1>${t('credits_h')}</h1><p>${t('credits_p')}</p><div class="scroll"><table class="tbl"><thead><tr><th></th><th>File</th><th>${V('Tác giả','Author')}</th><th>${V('Giấy phép','Licence')}</th></tr></thead><tbody>${(D.credits||[]).map(c=>`<tr><td><img class="thumb" src="img/${c[0]}.jpg" alt="" loading="lazy"></td><td><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c[1].replace(/ /g,'_'))}" target="_blank" rel="noopener">${esc(c[1])}</a></td><td>${esc(c[2])}</td><td>${esc(c[3])}</td></tr>`).join('')}</tbody></table></div></div></section>`; }
const vNotFound = () => `<section class="band"><div class="wrap emptybox"><h1>${t('not_found')}</h1><a class="btn" href="#home">${t('home')}</a></div></section>`;

/* ---------------- Chat với shop (có đính kèm, hiện tên người gửi) ---------------- */
let CHAT = null;
const meName = () => S.user ? S.user.name : t('you');
function msgHTML(m, mine, name){ return `<div class="msg ${mine?'me':''}"><small class="who">${esc(name)}</small>${m.text?`<p>${esc(m.text)}</p>`:''}${m.file?(m.file.img?`<img class="att" src="${m.file.url}" alt="${esc(m.file.name)}">`:`<a class="attf" href="${m.file.url}" download="${esc(m.file.name)}">${A.icon('box')} ${esc(m.file.name)}</a>`):''}<small>${dt(m.t,{timeStyle:'short'})}${m.bot?' · AI':''}</small></div>`; }
function openChat(sid){
  CHAT = sid === '' ? null : (sid || CHAT || Object.keys(S.chats)[0] || null);
  const ids = Object.keys(S.chats); if (sid && !ids.includes(sid)) ids.unshift(sid);
  const pane = $('#chatpane'); pane.hidden = false; $('#oraclepane').hidden = true;
  if (CHAT && S.chats[CHAT]) S.chats[CHAT].forEach(m=>{ if(!m.me) m.read = true; });
  save(); paintBadges();
  const msgs = (S.chats[CHAT]||[]).map(m => m.k ? Object.assign({}, m, {text: t(m.k, m.p||{})}) : m); const sh = CHAT ? shopById(CHAT) : null;
  pane.innerHTML = `<header><b>${t('chat')}</b>${CHAT?`<button class="lnk small" data-act="chat-new">${A.icon('plus')} ${t('chat_new')}</button>`:''}<button class="ibtn" data-act="close-chat" aria-label="${t('close')}">${A.icon('close')}</button></header>
  <div class="cp-g"><ul class="cp-list">${ids.length?ids.map(id=>{const s=shopById(id);const last=(S.chats[id]||[]).slice(-1)[0];return `<li><button class="${id===CHAT?'on':''}" data-act="chat-shop" data-shop="${id}"><span class="avatar sm">${esc(initials(s.name))}</span><span><b>${esc(s.name)}</b><small>${last?esc((last.text||(last.file&&last.file.name)||'').slice(0,32)):''}</small></span></button></li>`}).join(''):`<li class="muted small">${t('no_chats')}</li>`}</ul>
  <div class="cp-main">${!CHAT?`<div class="cp-pick"><p><b>${t('chat_pick_h')}</b></p><input type="search" id="cpq" placeholder="${t('chat_pick_ph')}" aria-label="${t('chat_pick_ph')}"><ul>${D.shops.concat(S.seller.accounts).map(s=>`<li><button data-act="chat-shop" data-shop="${s.id}"><span class="avatar sm">${esc(initials(s.name))}</span><span><b>${esc(s.name)}</b><small>${esc(L((placeById(s.pl)||{n:{vi:''}}).n))}</small></span></button></li>`).join('')}</ul></div>`:''}${CHAT?`<div class="cp-h"><span class="avatar sm">${esc(initials(sh.name))}</span><b>${esc(sh.name)}</b><a class="lnk small" href="#shop-${CHAT}">${t('view_shop')}</a></div><div class="cp-msgs" id="cpmsgs">${msgs.length?msgs.map(m=>msgHTML(m, m.me, m.me?meName():(m.bot?sh.name+' · '+V('Trợ lý','Assistant'):sh.name))).join(''):`<p class="muted small center">${t('chat_start')}</p>`}</div>
    <form class="cp-f" data-form="chat-send"><label class="attach" title="${t('attach')}">${A.icon('clip')}<input type="file" name="f" accept="image/*,.pdf,.doc,.docx,.xlsx,.txt" data-act="chat-file" aria-label="${t('attach')}"></label><input name="m" autocomplete="off" placeholder="${t('type_message')}" aria-label="${t('type_message')}"><button class="btn sm">${t('send')}</button></form><p class="att-prev small muted" id="attprev" hidden></p>`:''}</div></div>`;
  const q = $('#cpq'); if (q) q.addEventListener('input', () => { const v = norm(q.value); $$('.cp-pick li').forEach(li => li.hidden = v && !norm(li.textContent).includes(v)); });
  const box = $('#cpmsgs'); if (box) box.scrollTop = box.scrollHeight;
}
const readFile = (file, max=900) => new Promise(res => { if (!file || !file.size) return res(null); if (file.size > 2*1024*1024) { toast(t('file_big')); return res(null); } const r = new FileReader(); r.onload = () => { if (!file.type.startsWith('image/')) return res({name:file.name, url:r.result, img:false}); const img = new Image(); img.onload = () => { const k = Math.min(1, max/Math.max(img.width,img.height)); const c = document.createElement('canvas'); c.width = img.width*k; c.height = img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height); res({name:file.name, url:c.toDataURL('image/jpeg',.82), img:true}); }; img.onerror = () => res(null); img.src = r.result; }; r.readAsDataURL(file); });
async function sendChat(text, fileInput){
  if (!CHAT) return; const file = await readFile(fileInput && fileInput.files[0], 700);
  if (!text && !file) return;
  (S.chats[CHAT] = S.chats[CHAT]||[]).push({me:true, text, file, t:Date.now(), by:meName(), seen:false}); save(); openChat(CHAT); const inp = $('.cp-f input[name=m]'); if (inp) inp.focus();
  if (ONLINE()) return; // máy chủ tự trả lời theo cài đặt của shop
  const sid = CHAT, st = S.seller.settings, as = S.seller.assistant;
  const faq = (as.faq||[]).find(f=>text && norm(text).includes(norm(f.q).split(/\s+/).filter(w=>w.length>3)[0]||'@@'));
  if (as.on && faq) setTimeout(()=>{ S.chats[sid].push({me:false, bot:true, text:faq.a, t:Date.now(), read:false}); save(); if(!$('#chatpane').hidden && CHAT===sid) openChat(sid); else paintBadges(); }, 900);
  else if (st.autoReply && (S.chats[sid].filter(m=>m.me).length===1 || st.vacation)) setTimeout(()=>{ S.chats[sid].push({me:false, bot:true, text: st.vacation? t('auto_vac') : (st.greet || t('auto_reply',{s:shopById(sid).name})), t:Date.now(), read:false}); save(); if(!$('#chatpane').hidden && CHAT===sid) openChat(sid); else paintBadges(); }, 1100);
}

/* ---------------- Router ---------------- */
let LAST = '';
function route(){
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  const sellerMode = h.startsWith('seller'), adminMode = h.startsWith('admin');
  document.body.classList.toggle('seller-mode', sellerMode); document.body.classList.toggle('admin-mode', adminMode);
  // Kênh người bán / quản trị: chỉ thay phần nội dung, giữ nguyên thanh chức năng
  if (sellerMode && window.SELLER && SELLER.swap(h)) { LAST = h; return; }
  if (adminMode && window.ADMIN && ADMIN.swap(h)) { LAST = h; return; }
  let html; route.fresh = h !== LAST;
  if (h==='home') html = vHome();
  else if (h==='explore') html = vExplore(null);
  else if (h.startsWith('place-')) html = vExplore(h.slice(6));
  else if (h==='search') html = vSearch(t('search_results'));
  else if (h==='cat-fb') html = vSearch(t('nav_food'), {scope:'fb', q:''}, 'fb');
  else if (h==='cat-hc') html = vSearch(t('nav_craft'), {scope:'hc', q:''}, 'hc');
  else if (h==='flash') { location.replace('#cat-fb'); return; }
  else if (h.startsWith('p-')) html = vProduct(h.slice(2));
  else if (h.startsWith('shop-')) html = vShop(h.slice(5));
  else if (h==='cart') html = vCart();
  else if (h==='checkout') html = vCheckout();
  else if (h.startsWith('done-')) html = vDone(h.slice(5));
  else if (h==='register') html = vRegister();
  else if (h==='login') html = vLogin();
  else if (h==='account') html = vAccount('orders');
  else if (h.startsWith('account-')) html = vAccount(h.slice(8));
  else if (h==='help') html = vHelp();
  else if (h.startsWith('policy-')) html = vPolicy(h.slice(7));
  else if (h==='about') html = vAbout();
  else if (h==='credits') html = vCredits();
  else if (window.EXT && EXT.match(h)) html = EXT.view(h);
  else if (h==='oracle') { html = vHome(); setTimeout(()=>window.ORACLE&&ORACLE.open('quiz'),50); }
  else if (sellerMode) html = window.SELLER ? SELLER.view(h) : '';
  else if (adminMode) html = window.ADMIN ? ADMIN.view(h) : '';
  else html = vNotFound();
  $('#main').innerHTML = html;
  const navKey = h.startsWith('blog')?'blog':h.startsWith('place-')?'explore':h.startsWith('account')||h==='login'||h==='register'?'account':h==='checkout'?'cart':h.startsWith('p-')?'cat-'+((prodById(h.slice(2))||{}).cat||''):h;
  $$('.catnav a').forEach(a=>a.classList.toggle('on', a.dataset.nav===navKey));
  if (!route.keep) window.scrollTo({top:0, behavior:'instant'});
  route.keep = false; LAST = h;
  afterRender(h);
}
function rerender(keep){ route.keep = keep; const y = window.scrollY; route(); if (keep) window.scrollTo({top:y, behavior:'instant'}); }
function afterRender(h){
  tickFlash(); if (h==='home') { initSlider(); } if (h==='explore'||h.startsWith('place-')) flyFlag(h.startsWith('place-')?h.slice(6):null); if (PV.view==='qr' && h.startsWith('p-')) { const p = prodById(h.slice(2)); if (p) qr('pdqr', wikiUrl(p) || location.href); }
    if (window.SELLER && h.startsWith('seller')) SELLER.after(h);
  if (window.ADMIN && h.startsWith('admin')) ADMIN.after(h);
  if (window.GAMES && h==='account-games') GAMES.after();
  if (h.startsWith('p-') && PV.view==='3d') { const p = prodById(h.slice(2)); if (p) initV3D(p); }
  if (window.EXT) EXT.after(h);
}

/* Banner tự chạy */
let slideTimer;
function initSlider(){
  const sl = $('#slider'); if (!sl) return; const dots = $$('.dots button'); const N = $$('.slide', sl).length || 1;
  const cur = () => Math.round(sl.scrollLeft / sl.clientWidth);
  const paint = () => dots.forEach((d,i)=>d.classList.toggle('on', i===cur()));
  sl.addEventListener('scroll', () => { clearTimeout(sl._t); sl._t = setTimeout(paint, 80); }, {passive:true});
  sl.addEventListener('keydown', e => { if (e.key==='ArrowRight') go(1); if (e.key==='ArrowLeft') go(-1); });
  paint(); clearInterval(slideTimer);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) slideTimer = setInterval(()=>{ if (!document.body.contains(sl)) return clearInterval(slideTimer); if (sl.matches(':hover')) return; go(1); }, 6500);
  function go(d){ const n = (cur()+d+N)%N; sl.scrollTo({left:n*sl.clientWidth, behavior:'smooth'}); }
  initSlider.go = go; initSlider.to = k => sl.scrollTo({left:k*sl.clientWidth, behavior:'smooth'});
}
/* Ảnh 360°: tự xoay, kéo để xoay trọn vòng */
let HOLO = {ry:0, auto:true, raf:0};
function initHolo(){
  const w = $('#holo'); cancelAnimationFrame(HOLO.raf); if (!w) return;
  const cardEl = $('.holo-card', w); let drag = false, sx = 0; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) HOLO.auto = false; $('.holo-auto', w).classList.toggle('on', HOLO.auto);
  const set = () => cardEl.style.transform = `rotateX(-8deg) rotateY(${HOLO.ry}deg)`;
  const tick = () => { if (!document.body.contains(w)) return; if (HOLO.auto && !drag) HOLO.ry = (HOLO.ry + .45) % 360; set(); HOLO.raf = requestAnimationFrame(tick); };
  w.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = true; sx = e.clientX; w.setPointerCapture(e.pointerId); w.classList.add('drag'); });
  w.addEventListener('pointermove', e => { if (!drag) return; HOLO.ry = (HOLO.ry + (e.clientX - sx)*.9) % 360; sx = e.clientX; });
  const up = () => { drag = false; w.classList.remove('drag'); }; w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
  w.addEventListener('keydown', e => { if (e.key==='ArrowLeft') HOLO.ry -= 15; if (e.key==='ArrowRight') HOLO.ry += 15; });
  w.tabIndex = 0; set(); tick();
}

/* ---------------- Sự kiện ---------------- */
const ACT = {
  'close-modal': closeModal,
  slide: el => initSlider.go && initSlider.go(+el.dataset.d),
  'slide-go': el => initSlider.to && initSlider.to(+el.dataset.k),
  'random-place': el => { const ps = D.places.filter(x=>x.id!==el.dataset.from); location.hash = 'place-' + ps[Math.floor(Math.random()*ps.length)].id; },
  'to-flash': () => { const f = $('#flash'); if (f) f.scrollIntoView({behavior:'smooth'}); },
  sort: el => { Q.sort = el.dataset.s; rerender(true); },
  'clear-filters': () => { Object.assign(Q, {pl:[],prov:'',taste:[],func:[],mood:[],min:'',max:'',ocop:0,rate:0,q:''}); rerender(true); },
  'price-preset': el => { Q.min = el.dataset.a; Q.max = el.dataset.b; rerender(true); },
  'pick-var': el => { PV.vi = +el.dataset.i; $$('.vars .chip').forEach((b,i)=>b.classList.toggle('on', i===PV.vi)); const p = prodById(PV.id); if (PV.view==='3d' && V3) { V3.variant(PV.vi); } else { const st = $('#stage'); if (st) st.innerHTML = stageView(p); }
    const pr = $('.pd-price b'); if (pr) pr.textContent = money(unitPrice(p, PV.vi)); },
  'v3d-spin': el => { if (!V3) return; const on = V3.spin(); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); },
  'v3d-zoom': el => V3 && V3.zoom(+el.dataset.z),
  'v3d-reset': () => V3 && V3.reset(),
  'pd-qty': el => { const p = prodById(PV.id); PV.qty = Math.max(p.minQty||1, Math.min(p.stock, (+$('#pdq').value||1) + +el.dataset.d)); $('#pdq').value = PV.qty; },
  'pd-view': el => { PV.view = el.dataset.v; const p = prodById(PV.id); $$('.pd-thumbs .th').forEach(b=>b.classList.toggle('on', b.dataset.v===PV.view)); const st = $('#stage'); if (st) { st.innerHTML = stageView(p); if (PV.view==='3d') initV3D(p); if (PV.view==='qr') qr('pdqr', wikiUrl(p) || location.href); } },
  'holo-auto': el => { HOLO.auto = !HOLO.auto; el.classList.toggle('on', HOLO.auto); },
  'add-cart': el => { addCart(el.dataset.id); toast(t('added_cart'), {href:'#cart', label:t('view_cart')}); },
  'buy-now': el => { addCart(el.dataset.id, true); location.hash = 'cart'; },
  'geo-ask': () => geoAsk(),
  'gem-redeem': el => { const c = el.dataset.c, cost = +el.dataset.cost; if (S.gem < cost) return toast(t('redeem_need',{n:num(cost-S.gem)})); addGem(-cost, t('redeem_h')+' '+c); S.myV = [...new Set(S.myV.concat(c))]; save(); toast(t('redeem_ok',{c})); rerender(true); },
  fav: el => { if (needLogin(LAST)) return; const id = el.dataset.id; S.favs = (S.favs||[]).includes(id) ? S.favs.filter(x=>x!==id) : [id].concat(S.favs||[]); save(); toast(S.favs.includes(id)?t('fav_added'):t('fav_removed')); rerender(true); },
  'sel-all': el => { S.cart.forEach(x=>x.sel = el.checked); save(); rerender(true); },
  'sel-shop': el => { S.cart.forEach(x=>{ if (prodById(x.pid).shop===el.dataset.shop) x.sel = el.checked; }); save(); rerender(true); },
  'sel-line': el => { S.cart[+el.dataset.i].sel = el.checked; save(); rerender(true); },
  'line-qty': el => { const x = S.cart[+el.dataset.i], p = prodById(x.pid); x.qty = Math.max(1, Math.min(p.stock, x.qty + +el.dataset.d)); save(); rerender(true); paintBadges(); },
  'line-del': el => { S.cart.splice(+el.dataset.i,1); save(); rerender(true); paintBadges(); },
  'to-checkout': () => { if (needLogin('cart')) return; location.hash = 'checkout'; },
  'gw-paid': el => paid(el.dataset.g),
  'gw-claim': async el => { try { await SYNC.post('/pay/'+el.dataset.g+'/claim'); closeModal(); notify(V(`Đã báo chuyển khoản cho đơn ${el.dataset.g}. Họa Vân sẽ xác nhận khi tiền về tài khoản.`,`Transfer reported for ${el.dataset.g}. We will confirm once the money arrives.`), '#account-orders'); await SYNC.refresh(); location.hash = 'done-'+el.dataset.g; } catch(e) { toast(apiErr(e)); } },
  'gw-later': el => { closeModal(); notify(t('n_unpaid',{id:el.dataset.g}), '#account-orders'); location.hash = 'account-orders'; },
  'pay-again': async el => { const o = S.orders.find(x=>x.id===el.dataset.o); if (ONLINE()) { try { const r = await SYNC.post('/pay/'+o.grp+'/retry', {pay:o.pay==='cod'?'qr':o.pay}); payStep(o.grp, r.pay, S.orders.filter(x=>x.grp===o.grp&&x.status==='unpaid').reduce((a,x)=>a+x.total,0)); } catch(e) { toast(apiErr(e)); } return; } gateway(o.grp, o.pay==='cod'?'qr':o.pay, S.orders.filter(x=>x.grp===o.grp&&x.status==='unpaid').reduce((a,x)=>a+x.total,0)); },
  otab: el => { OTAB = el.dataset.k; rerender(true); },
  vtab: el => { VTAB = el.dataset.k; rerender(true); },
  'v-save': el => { if (el.dataset.shop) S.savedShopV = [...new Set(S.savedShopV.concat(el.dataset.shop+':'+el.dataset.c))]; else S.myV = [...new Set(S.myV.concat(el.dataset.c))]; save(); toast(t('v_saved')); rerender(true); },
  copy: el => { try { navigator.clipboard.writeText(el.dataset.v); } catch(e){} toast(t('copied')); },
  received: el => { const o = S.orders.find(x=>x.id===el.dataset.o); setStatus(o,'done'); const g = Math.round(o.total*.01); addGem(g, t('received')+' '+o.id); toast(t('xu_earned',{n:g})); rerender(true); },
  'cancel-o': el => { const o = S.orders.find(x=>x.id===el.dataset.o); setStatus(o,'cancelled'); o.cancelBy = 'buyer'; save(); rerender(true); },
  'sim-next': el => { const o = S.orders.find(x=>x.id===el.dataset.o); const n = {unpaid:'pending', pending:'toship', toship:'shipping', shipping:'delivered'}[o.status]; if (n) setStatus(o,n); rerender(true); },
  ret: el => { const o = S.orders.find(x=>x.id===el.dataset.o); modal(`<h2>${t('request_return')}</h2><p class="muted">${t('return_p')}</p><form data-form="return" data-o="${o.id}"><label>${t('reason')}<select name="r" required><option value="">${t('choose')}</option>${['wrong','damaged','notdesc','other'].map(k=>`<option value="${k}">${t('rr_'+k)}</option>`).join('')}</select></label><label>${t('details')}<textarea name="d" rows="3"></textarea></label><label>${t('evidence')}<input type="file" accept="image/*,video/*" name="f"></label><button class="btn full">${t('send_request')}</button></form>`); },
  'exp-book': el => { if (needLogin(LAST)) return; const id = el.dataset.shop, e = EXP[id]; const tm = new Date(Date.now()+864e5).toISOString().slice(0,10);
    modal(`<h2>${t('exp_book')}</h2><p><b>${esc(V(...e[0]))}</b><br><span class="muted small">${esc(shopById(id).name)} · ${t('exp_meta',{h:String(e[2]).replace('.',','),p:money(e[1])})}</span></p><form data-form="exp-book" data-shop="${id}"><div class="fgrid2"><label>${t('exp_date')}<input type="date" name="d" min="${tm}" value="${tm}" required></label><label>${t('exp_slot')}<select name="s">${EXP_SLOTS.map(x=>`<option>${x}</option>`).join('')}</select></label><label>${t('exp_people')}<input type="number" name="n" min="1" max="20" value="2" required></label><label>${t('phone')}<input name="ph" type="tel" required pattern="[0-9+ ]{9,13}" value="${esc((S.user&&S.user.phone)||'')}"></label></div><label>${t('exp_note')}<textarea name="note" rows="2"></textarea></label><p class="muted small">${t('exp_pay')}</p><button class="btn full">${t('exp_confirm')}</button></form>`); },
  'exp-cancel': el => { const b = (S.bookings||[]).find(x=>x.id===el.dataset.id); if (b) { b.st='cancel'; save(); toast(t('exp_cancelled')); rerender(true); } },
  'rv-write': el => { if (needLogin(LAST)) { toast(t('rv_login')); return; } const id = el.dataset.id; modal(`<h2>${t('rv_write')}</h2><p class="muted small">${esc(pName(prodById(id)))}</p><form data-form="rv-new" data-id="${id}"><div class="starpick">${[5,4,3,2,1].map(s=>`<input type="radio" id="rvn-${s}" name="s" value="${s}" ${s===5?'checked':''}><label for="rvn-${s}" title="${s}">★</label>`).join('')}</div><textarea name="t" rows="4" placeholder="${t('review_ph')}" required minlength="5"></textarea><button class="btn full">${t('submit_review')}</button></form>`); },
  rate: el => { const o = S.orders.find(x=>x.id===el.dataset.o); modal(`<h2>${t('rate')}</h2><form data-form="rate" data-o="${o.id}">${o.items.map((it,i)=>`<fieldset class="rate-f"><legend>${esc(pName(prodById(it.pid)))}</legend><div class="starpick">${[5,4,3,2,1].map(s=>`<input type="radio" id="s${i}-${s}" name="s${i}" value="${s}" ${s===5?'checked':''}><label for="s${i}-${s}" title="${s}">★</label>`).join('')}</div><textarea name="t${i}" rows="2" placeholder="${t('review_ph')}" required minlength="5"></textarea></fieldset>`).join('')}<p class="muted small">${t('review_reward')}</p><button class="btn full">${t('submit_review')}</button></form>`); },
  logout: async () => { if (ONLINE()) { await SYNC.logout(); toast(t('logged_out')); location.hash = 'home'; return; } S.user = null; S.cart.forEach(x=>x.sel=true); save(); chrome(); toast(t('logged_out')); location.hash = 'home'; },
  'pw-change': () => { if (!ONLINE()) return toast(V('Chỉ đổi được khi web đang kết nối máy chủ.','Available on the live site only.')); modal(`<h2>${V('Đổi mật khẩu','Change password')}</h2><form data-form="pw-change" class="form"><label>${V('Mật khẩu hiện tại','Current password')}<input name="old" type="password" autocomplete="current-password"></label><label>${V('Mật khẩu mới','New password')}<input name="pw" type="password" required minlength="8" autocomplete="new-password"></label><label>${V('Nhập lại mật khẩu mới','Repeat new password')}<input name="pw2" type="password" required minlength="8" autocomplete="new-password"></label><p class="small muted">${t('pw_rule')}</p><button class="btn">${V('Lưu mật khẩu mới','Save new password')}</button></form>`); },
  'del-acc': () => modal(`<h2>${t('del_acc_h')}</h2><p>${t('del_acc_p')}</p><form data-form="del-acc"><label>${t('password')}<input name="pw" type="password" required autocomplete="current-password"></label><label class="ck"><input type="checkbox" required>${t('del_acc_ok')}</label><button class="btn full danger">${t('del_acc_btn')}</button></form>`),
  google: () => ONLINE() ? googleSignIn() : modal(`<h2>${gIcon()} ${t('login_google')}</h2><p class="muted">${t('google_p')}</p><form data-form="google"><label>Gmail<input name="email" type="email" required pattern=".+@gmail\\.com" placeholder="ten@gmail.com"></label><button class="btn full">${t('continue')}</button></form>`),
  'reg-back': () => { REG.step = 1; rerender(true); },
  follow: el => { const id = el.dataset.shop; S.follows = S.follows.includes(id) ? S.follows.filter(x=>x!==id) : S.follows.concat(id); save(); rerender(true); },
  'chat-shop': el => openChat(el.dataset.shop),
  'close-chat': () => { $('#chatpane').hidden = true; },
  'open-chat': () => openChat(),
  'chat-new': () => openChat(''),
  'open-oracle': el => window.ORACLE && ORACLE.open(el.dataset.tab||'quiz'),
};
function needLogin(back){ if (S.user) return false; S.afterLogin = back || ''; save(); toast(t('login_to_buy')); location.hash = 'login'; return true; }
function addCart(id, sel){
  const p = prodById(id); const vi = PV.id===id ? PV.vi : 0; const qty = PV.id===id ? Math.max(p.minQty||1, +($('#pdq')||{}).value || PV.qty) : (p.minQty||1);
  if (sel) S.cart.forEach(x=>x.sel=false);
  const ex = S.cart.find(x=>x.pid===id && x.vi===vi);
  if (ex) { ex.qty = Math.min(p.stock, ex.qty + qty); ex.sel = true; } else S.cart.push({pid:id, vi, qty, sel:true});
  save(); paintBadges();
}
const FORMS = {
  search: f => { const fd = new FormData(f); Q.q = fd.get('q')||''; Q.scope = fd.get('scope')||''; Q.pl = []; if (Q.q.trim()) { S.searches = [Q.q.trim()].concat(S.searches.filter(x=>x!==Q.q.trim())).slice(0,10); save(); } $('#sugg').hidden = true; if (location.hash==='#search') rerender(); else location.hash = 'search'; },
  newsletter: f => { toast(t('subscribed')); f.reset(); },
  'place-order': f => placeOrder(f),
  'reg-phone': async f => { const fd = new FormData(f); REG.cc = fd.get('cc'); REG.phone = fd.get('phone');
    if (ONLINE()) { REG.email = String(fd.get('email')||'').trim().toLowerCase(); try { const r = await SYNC.post('/auth/otp', {email:REG.email, phone:REG.phone, cc:REG.cc, purpose:'register'}); REG.otpId = r.id; REG.otp = r.dev || ''; } catch(e) { return toast(apiErr(e)); } REG.step = 2; return rerender(true); }
    REG.otp = String(Math.floor(100000+Math.random()*900000)); REG.step = 2; rerender(true); },
  'reg-otp': async f => { const code = String(new FormData(f).get('otp')).trim();
    if (ONLINE()) { try { const r = await SYNC.post('/auth/otp/verify', {id:REG.otpId, code, purpose:'register'}); if (!r.ok) return toast(t('otp_wrong')); } catch(e) { return toast(apiErr(e)); } REG.step = 3; return rerender(true); }
    if (code !== REG.otp) { toast(t('otp_wrong')); return; } REG.step = 3; rerender(true); },
  'reg-info': async f => { const fd = new FormData(f); const pw = fd.get('pw'); if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) { toast(t('pw_rule')); return; }
    if (ONLINE()) { try { const r = await SYNC.post('/auth/register', {otpId:REG.otpId, name:String(fd.get('name')).trim(), pw, ref:String(fd.get('ref')||'').trim(), mkt:!!fd.get('mkt')}); REG = {step:1, phone:'', cc:'+84', otp:''}; await SYNC.afterAuth(); const back = S.afterLogin; S.afterLogin = ''; save(); toast(t('welcome',{n:S.user.name})); if (r.refOk) toast(t('ref_ok')); location.hash = back || 'account-vouchers'; } catch(e) { if (e.message==='otp') { REG.step = 1; rerender(true); } toast(apiErr(e)); } return; }
    const nm = String(fd.get('name')).trim(), em = String(fd.get('email')).trim().toLowerCase();
    if (S.users.some(u=>norm(u.name)===norm(nm) || (u.email||'').toLowerCase()===em)) { toast(t('acc_exists')); return; }
    const salt = Math.random().toString(36).slice(2,10);
    S.user = {name:nm, email:em, phone:REG.cc+' '+REG.phone, cc:REG.cc, mkt:!!fd.get('mkt'), salt, pwh: await pwHash(pw, salt), created:Date.now()}; S.users.push(S.user); S.myV = [...new Set(S.myV.concat('HG10','FREESHIP','NEWGEM'))];
    const rc = String(fd.get('ref')||'').trim().toUpperCase(); if (rc && /^HV[A-Z0-9]{3,10}$/.test(rc)) { S.ref.used = rc; addGem(2000, t('ref_h')); S.myV = [...new Set(S.myV.concat('REF30'))]; }
    REG = {step:1, phone:'', cc:'+84', otp:''}; const back = S.afterLogin; S.afterLogin = ''; save(); chrome(); toast(t('welcome',{n:S.user.name})); location.hash = back || 'account-vouchers'; },
  login: async f => { const fd = new FormData(f); const id = String(fd.get('id')).trim(); const digits = id.replace(/\D/g,'').replace(/^0/,'');
    if (ONLINE()) { const err = $('#loginerr'); try { await SYNC.post('/auth/login', {id, pw:String(fd.get('pw'))}); await SYNC.afterAuth(); toast(t('welcome',{n:S.user.name})); location.hash = S.afterLogin || (S.user.role==='admin'?'admin':'account-orders'); S.afterLogin = ''; save(); } catch(e) { const m = apiErr(e); if (err) { err.textContent = m; err.hidden = false; } else toast(m); } return; }
    const u = S.users.find(x => norm(x.name)===norm(id) || (x.email||'').toLowerCase()===id.toLowerCase() || (digits.length>=6 && (x.phone||'').replace(/\D/g,'').endsWith(digits)));
    const err = $('#loginerr'); const fail = m => { if (err) { err.textContent = m; err.hidden = false; } else toast(m); };
    if (!u) return fail(t('login_nouser'));
    if (!u.pwh) return fail(t('login_legacy'));
    if (await pwHash(String(fd.get('pw')), u.salt) !== u.pwh) { LOGINFAIL = (LOGINFAIL||0)+1; return fail(LOGINFAIL>=5 ? t('login_locked') : t('login_badpw')); }
    LOGINFAIL = 0; S.user = u; save(); chrome(); toast(t('welcome',{n:u.name})); location.hash = S.afterLogin || 'account-orders'; S.afterLogin = ''; },
  google: f => { if (ONLINE()) return; const em = String(new FormData(f).get('email')).trim().toLowerCase(); let u = S.users.find(x=>(x.email||'')===em);
    if (!u) { u = {name: em.split('@')[0], email: em, phone:'', mkt:false, via:'google', created:Date.now()}; S.users.push(u); }
    S.user = u; closeModal(); save(); chrome(); toast(t('welcome',{n:u.name})); location.hash = S.afterLogin || 'account-orders'; S.afterLogin = ''; },
  'pw-change': async f => { const fd = new FormData(f); const pw = String(fd.get('pw')||''); if (pw !== String(fd.get('pw2')||'')) return toast(V('Hai mật khẩu mới không khớp.','The new passwords do not match.'));
    try { await SYNC.post('/auth/password', {old:String(fd.get('old')||''), pw}); closeModal(); toast(V('Đã đổi mật khẩu.','Password changed.')); } catch(e) { toast(apiErr(e)); } },
  'del-acc': async f => { if (ONLINE()) { try { await SYNC.post('/auth/delete', {pw:String(new FormData(f).get('pw'))}); closeModal(); await SYNC.logout(); toast(t('del_acc_done')); location.hash = 'home'; } catch(e) { toast(apiErr(e)); } return; } const u = S.user; if (u.pwh && await pwHash(String(new FormData(f).get('pw')), u.salt) !== u.pwh) return toast(t('login_badpw'));
    S.users = S.users.filter(x=>x!==u); S.orders.forEach(o=>{ if (o.buyer===u.name) o.buyer = t('deleted_user'); }); S.user = null; S.favs = []; S.gem = 0; S.gemLog = []; S.notif = []; S.ref = {code:'', used:''}; S.addrs = []; S.cart = [];
    closeModal(); save(); chrome(); toast(t('del_acc_done')); location.hash = 'home'; },
  osearch: f => { OSEARCH = new FormData(f).get('q')||''; OTAB = 'all'; rerender(true); },
  'phone-edit': async f => { const fd = new FormData(f); if (ONLINE()) { try { const r = await SYNC.call('PATCH', '/me', {cc:fd.get('cc'), phone:fd.get('cc')+' '+fd.get('phone')}); Object.assign(S.user, r.me); toast(t('saved')); rerender(true); } catch(e) { toast(apiErr(e)); } return; } S.user.cc = fd.get('cc'); S.user.phone = fd.get('cc')+' '+fd.get('phone'); save(); toast(t('saved')); rerender(true); },
  redeem: f => { const c = new FormData(f).get('code').trim().toUpperCase(); if (PLATFORM_V[c]) { S.myV = [...new Set(S.myV.concat(c))]; save(); toast(t('code_saved')); rerender(true); } else toast(t('code_invalid')); },
  ref: f => { const c = new FormData(f).get('code').trim().toUpperCase(); if (S.ref.used) return toast(t('ref_used')); if (!/^HV[A-Z0-9]{3,10}$/.test(c) || c===refCode()) return toast(t('ref_bad')); S.ref.used = c; addGem(2000, t('ref_h')+' '+c); S.myV = [...new Set(S.myV.concat('REF30'))]; save(); toast(t('ref_ok')); rerender(true); },
  ticket: f => { const fd = new FormData(f); const id = 'YC' + Date.now().toString().slice(-6); S.tickets.unshift({id, name:fd.get('name'), contact:fd.get('contact'), q:fd.get('q'), t:Date.now(), status:'open'}); save(); f.reset(); modal(`<h2>${t('ticket_ok')}</h2><p>${t('ticket_ok_p',{id})}</p><button class="btn" data-act="close-modal">${t('close')}</button>`); },
  'faq-search': f => { const q = norm(new FormData(f).get('q')).trim(); const ws = q.split(/\s+/).filter(w=>w.length>1); let n = 0;
    const score = d => { const tx = norm(d.textContent); return !q ? 1 : tx.includes(q) ? 3 : ws.filter(w=>tx.includes(w)).length / Math.max(1, ws.length) >= .5 ? 1 : 0; };
    $$('#faqlist details').forEach(d => { const sc = score(d); d.hidden = !sc; if (sc) n++; d.open = !!(sc && q); });
    const box = $('#faqres'); if (box) box.innerHTML = !q ? '' : n ? t('faq_found',{n}) : `${t('faq_none')} <button class="lnk" data-act="open-oracle" data-tab="ask">${t('ask_oracle')}</button>`;
    const pol = $('#polres'); if (pol) { const hits = ['refund','terms','privacy','ship','seller'].filter(k=>ws.length && ws.some(w=>norm(t('pol_'+k)+' '+t('pol_'+k+'_h')).includes(w))); pol.innerHTML = hits.map(k=>`<a class="chip" href="#policy-${k}">${t('pol_'+k+'_h')}</a>`).join(''); }
    if (q) $('#faqlist').scrollIntoView({behavior:'smooth', block:'start'}); },
  'chat-send': f => { const m = new FormData(f).get('m').trim(); sendChat(m, f.querySelector('input[type=file]')); },
  return: f => { const o = S.orders.find(x=>x.id===f.dataset.o); const fd = new FormData(f); o.ret = {r:fd.get('r'), d:fd.get('d'), t:Date.now(), stage:'review'}; setStatus(o,'return'); closeModal(); toast(t('return_sent')); rerender(true); },
  'exp-book': f => { const fd = new FormData(f); const id = f.dataset.shop, e = EXP[id]; const n = Math.max(1, +fd.get('n')||1);
    const b = {id:'TN'+String(Date.now()).slice(-7), shop:id, title:e[0], d:fd.get('d'), s:fd.get('s'), n, ph:String(fd.get('ph')), note:String(fd.get('note')||''), total:e[1]*n, st:'new', t:Date.now(), by:S.user?S.user.name:''};
    (S.bookings = S.bookings||[]).unshift(b); save(); closeModal(); notify(t('exp_ok',{id:b.id}), '#account-bookings'); toast(t('exp_ok',{id:b.id})); rerender(true); },
  'rv-new': f => { if (!S.user) return; const fd = new FormData(f); const id = f.dataset.id; S.myReviews['p-'+id+'-'+Date.now()] = {pid:id, stars:+fd.get('s'), text:String(fd.get('t')).trim(), t:Date.now(), name:S.user.name}; save(); closeModal(); toast(t('rv_thanks')); rerender(true); setTimeout(()=>{ const r=$('#reviews'); if (r) r.scrollIntoView({block:'start'}); },60); },
  rate: f => { const o = S.orders.find(x=>x.id===f.dataset.o); const fd = new FormData(f); o.items.forEach((it,i)=>{ const k = o.id+'-'+i; S.myReviews[k] = {pid:it.pid, stars:+fd.get('s'+i), text:fd.get('t'+i), t:Date.now(), name:S.user?S.user.name:t('you'), variant:(prodById(it.pid).v||[])[it.vi]?.[0]||'', shop:o.shop}; }); o.rated = true; addGem(200*o.items.length, t('rate')+' '+o.id); closeModal(); toast(t('review_thanks',{n:200*o.items.length})); rerender(true); },
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) { if (e.target.id==='modal') closeModal(); if (!e.target.closest('.search')) { const sg = $('#sugg'); if (sg) sg.hidden = true; } return; }
  const k = a.dataset.act;
  if (a.tagName==='INPUT' || a.tagName==='SELECT') return;
  const H = ACT[k] || (window.SELLER && SELLER.act[k]) || (window.ADMIN && ADMIN.act[k]) || (window.ORACLE && ORACLE.act[k]) || (window.GAMES && GAMES.act[k]) || (window.EXT && EXT.act[k]);
  if (!H) return;
  if (a.tagName==='A' && a.getAttribute('href') && a.getAttribute('href')[0]==='#' && !a.dataset.prevent) { H(a, e); return; } // để liên kết vẫn điều hướng
  e.preventDefault(); H(a, e);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id==='langsel') { S.lang = el.value; document.documentElement.lang = {tw:'zh-Hant',zh:'zh-Hans'}[S.lang]||S.lang; save(); chrome(); rerender(true); window.ORACLE && ORACLE.refresh(); return; }
  if (el.dataset.q) { const g = el.dataset.q; Q[g] = el.checked ? Q[g].concat(el.value) : Q[g].filter(x=>x!==el.value); rerender(true); return; }
  if (el.dataset.q1) { const v = el.value; Q[el.dataset.q1] = ['ocop','rate'].includes(el.dataset.q1) ? +v : v; rerender(true); return; }
  const k = el.dataset.act;
  if (k==='cc') return;
  if (k==='chat-file') { const p = $('#attprev'); if (p && el.files[0]) { p.hidden = false; p.textContent = '📎 ' + el.files[0].name; } return; }
  if (k==='sel-all'||k==='sel-shop'||k==='sel-line') return ACT[k](el);
  if (k==='line-var') { const x = S.cart[+el.dataset.i]; x.vi = +el.value; save(); rerender(true); }
  if (k==='line-qty-in') { const x = S.cart[+el.dataset.i], p = prodById(x.pid); x.qty = Math.max(1, Math.min(p.stock, +el.value||1)); save(); rerender(true); paintBadges(); }
  if (k==='shop-v') { S.cartShopV = Object.assign(S.cartShopV||{}, {[el.dataset.shop]: el.value}); save(); location.hash==='#checkout' ? keepCheckout() : rerender(true); }
  if (k==='plat-v') { S.cartPV = el.value; save(); location.hash==='#checkout' ? keepCheckout() : rerender(true); }
  if (k==='co-method') { CO.method[el.dataset.shop] = el.value; keepCheckout(); }
  if (k==='co-pay') { CO.pay = el.value; }
  if (k==='co-gem') { CO.useGem = el.checked; keepCheckout(); }
  if (k==='co-ptype') { CO.ptype = el.value; keepCheckout(); }
  if (k==='co-proxy') { CO.proxy = el.checked; keepCheckout(); }
  if (k==='co-line') { CO.line = el.value; setTimeout(keepCheckout, 0); }
  if (window.EXT && EXT.change && EXT.change(el, e)) return;
  if (k==='co-prov') { const f = el.form; S.addrs[0] = Object.assign({}, S.addrs[0]||{}, {name:f.name.value, phone:f.phone.value, prov:el.value, line:f.line.value}); save(); keepCheckout(); }
  if (window.SELLER && SELLER.change && el.closest('.seller')) SELLER.change(el, e);
  if (window.ADMIN && ADMIN.change && el.closest('.admin')) ADMIN.change(el, e);
});
function keepCheckout(){ const f = $('form.co'); const keep = {}; if (f) [...f.elements].forEach(x=>{ if (x.name && x.type!=='radio' && x.type!=='checkbox') keep[x.name]=x.value; }); rerender(true); const g = $('form.co'); if (g) for (const n in keep) if (g.elements[n] && keep[n]) g.elements[n].value = keep[n]; }
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.form; if (!k) return; e.preventDefault();
  const H = FORMS[k] || (window.SELLER && SELLER.forms[k]) || (window.ADMIN && ADMIN.forms[k]) || (window.ORACLE && ORACLE.forms[k]) || (window.GAMES && GAMES.forms[k]) || (window.EXT && EXT.forms[k]);
  if (H) H(f, e);
});
document.addEventListener('input', e => {
  if (e.target.dataset.sc==='count') { const c = document.getElementById(e.target.dataset.c); if (c) c.textContent = e.target.value.length + '/' + e.target.maxLength; }
  if (e.target.name==='q' && e.target.closest('form[data-form="search"]')) {
    const q = norm(e.target.value).trim(), sg = $('#sugg'); if (!q) { sg.hidden = true; return; }
    const hits = allProducts().filter(p => qMatch(p, q)).slice(0,6);
    const pls = D.places.filter(p => norm(Object.values(p.n).join(' ')).includes(q)).slice(0,3);
    sg.innerHTML = pls.map(p=>`<a href="#place-${p.id}"><img class="sg-art" src="${p.img}" alt="">${esc(L(p.n))}</a>`).join('') + hits.map(p=>`<a href="#p-${p.id}" data-act="sugg-go" data-q="${esc(pName(p))}"><span class="sg-art">${A.product(p)}</span>${esc(pName(p))}</a>`).join('');
    sg.hidden = !(hits.length||pls.length);
  }
});
ACT['sugg-go'] = el => { S.searches = [el.dataset.q].concat(S.searches.filter(x=>x!==el.dataset.q)).slice(0,10); save(); $('#sugg').hidden = true; };
document.addEventListener('keydown', e => { if (e.key==='Escape') { if (!$('#modal').hidden) closeModal(); else if (!$('#chatpane').hidden) $('#chatpane').hidden = true; } });
window.addEventListener('hashchange', route);
setInterval(tickFlash, 1000);

window.HV_CONTACT = {phone:'0983 182 346', tel:'+84983182346', zalo:'https://zalo.me/0983182346', email:'hoavanvietnam@gmail.com'};
window.HGAPP = {defaults, ONLINE, REAL, apiErr, notifText, payStep, pOrigin, pwHash, autoAdvance, ACT, FORMS, LOGOS, logo, needLogin, riskScore, REGION, flashItems, vScale, kmEst, cityFee, OTAB_set:k=>{OTAB=k}, S, save, t, L, VL, V, esc, money, num, short, dt, today, A, D, $, $$, allProducts, prodById, pName, pStory, placeById, shopById, unitPrice, basePrice, bayes, rcount, card, grid, stars, modal, closeModal, toast, notify, setStatus, rerender, route, chrome, paintBadges, initials, openChat, qr, shopVouchers, vText, norm, PLATFORM_V, addGem, readFile, msgHTML, pProv, packedG, isFragile, shipFee, SLOTS, hh, credit, wikiUrl, flashSlot};
document.documentElement.lang = {tw:'zh-Hant',zh:'zh-Hans'}[S.lang]||S.lang;
window.addEventListener('DOMContentLoaded', () => { chrome(); route(); if (window.SYNC) SYNC.boot(); });
}
