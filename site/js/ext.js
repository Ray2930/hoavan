/* Họa Vân — Blog (trải nghiệm theo tỉnh, affiliate phụ kiện du lịch) & trang "Bán hàng cùng Họa Vân" */
{
const H = window.HGAPP; const {t, L, V, esc, money, num, dt, A, D, $, $$} = H; const S = H.S;
const B = D.blog || {posts:[], aff:{}, shop:{}};
const AFF_URL = (item, post) => `https://shopee.vn/product/${B.shop.id}/${item}?utm_source=hoavan&utm_medium=affiliate&utm_campaign=blog&utm_content=${encodeURIComponent(post)}`;
const md = s => esc(s).split('\n').map(l => l.startsWith('## ') ? `<h2>${l.slice(3)}</h2>` : l.startsWith('- ') ? `<li>${l.slice(2)}</li>` : l.trim() ? `<p>${l}</p>` : '').join('').replace(/(<li>.*?<\/li>)+/g, m => `<ul>${m}</ul>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const body = p => p.body ? (p.body[S.lang] || p.body.en || p.body.vi) : p.text;
const allPosts = () => B.posts.map(p=>Object.assign({kind:'ed'}, p)).concat((S.blogSubs||[]).filter(x=>x.status==='approved').map(x=>({id:x.id, pl:x.pl, d:new Date(x.t).toISOString().slice(0,10), cover:x.imgs&&x.imgs[0], t:{vi:x.title}, s:{vi:x.body.slice(0,120)+'…'}, text:x.body, imgs:x.imgs, by:x.by, author:x.author, kind:'ugc', aff:[]}))).sort((a,b)=>b.d.localeCompare(a.d));
const cover = p => !p.cover ? 'img/C_'+p.pl+'.jpg' : p.cover.startsWith('data:')||p.cover.includes('/') ? p.cover : 'img/'+p.cover+'.jpg';
let BF = '';
const SECS = [['go','map'],['eat','chef'],['stay','home'],['cafe','camera'],['tip','bulb']];
const ix = o => (S.lang==='vi' ? o[0] : o[1]);
const gmap = (name, pl) => { const pc = (D.places||[]).find(x=>x.id===pl); const city = pc ? (pc.n.vi||pc.n) : ''; const q = String(name).split(' – ')[0].replace(/\s*\(.*?\)\s*/g,' ').trim(); return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + (city ? ', ' + city : '')); };
function secView(p){
  const sec = (B.sec||{})[p.pl]; const F = (B.flow||{})[p.pl]; const ST = (B.story||{})[p.pl] || {};
  const story = k => ST[k] ? `<div class="bf-story">${ix(ST[k]).split(/\n\s*\n/).map(x=>`<p>${esc(x.trim())}</p>`).join('')}</div>` : '';
  if (!sec) return md(body(p));
  const intro = ST.intro ? `<div class="post-lead">${ix(ST.intro).split(/\n\s*\n/).map(x=>`<p>${esc(x.trim())}</p>`).join('')}</div>` : F ? `<p class="post-lead">${esc(ix(F.intro))}</p>` : md((body(p)||'').split('\n## ')[0]);
  const plc = H.placeById(p.pl); const pn = plc ? L(plc.n) : '';
  const card = (it, k) => `<figure class="pcard"><img src="img/blog/${it.k}.jpg" alt="${esc(ix(it.n))}" loading="lazy" decoding="async"><figcaption><b>${esc(ix(it.n))}</b><span>${esc(ix(it.d))}</span>${k!=='tip'?`<a class="pc-map" href="${gmap(it.n[0],p.pl)}" target="_blank" rel="noopener">${A.icon('map')} ${t('open_map')}</a>`:''}${it.c?`<small class="pc-cr">${esc(t('photo_by',{a:it.c[0],l:it.c[1]}))}</small>`:''}</figcaption></figure>`;
  const grid = k => (sec[k]||[]).length ? `<div class="pgrid">${sec[k].map(it=>card(it,k)).join('')}</div>` : '';
  const parts = [];
  if (F && F.move) parts.push(['move','truck', t('bf_move',{p:pn}), `<div class="mv-list">${F.move.map(m=>`<div class="mv-c"><b>${esc(ix(m.n))}</b><p>${esc(ix(m.d))}</p>${m.q?`<a class="pc-map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.q)}" target="_blank" rel="noopener">${A.icon('map')} ${esc(m.q)}</a>`:''}</div>`).join('')}</div>`]);
  if ((sec.stay||[]).length) parts.push(['stay','home', t('bf_stay',{p:pn}), grid('stay')]);
  if (F && F.around) parts.push(['around','map', t('bf_around',{p:pn}), `<div class="bf-note">${esc(ix(F.around))}</div>`]);
  if ((sec.eat||[]).length) parts.push(['eat','chef', t('bf_eat'), grid('eat')]);
  if ((sec.cafe||[]).length) parts.push(['cafe','camera', t('bf_cafe'), grid('cafe')]);
  if ((sec.go||[]).length) parts.push(['go','sparkle', t('bf_go'), grid('go')]);
  const tipImg = (sec.tip||[])[0];
  if (F) parts.push(['cost','wallet', t('bf_cost'), `<div class="bf-cost">${tipImg?`<figure class="pcard bf-tipimg"><img src="img/blog/${tipImg.k}.jpg" alt="" loading="lazy"><figcaption><b>${esc(ix(tipImg.n))}</b><span>${esc(ix(tipImg.d))}</span>${tipImg.c?`<small class="pc-cr">${esc(t('photo_by',{a:tipImg.c[0],l:tipImg.c[1]}))}</small>`:''}</figcaption></figure>`:''}<div><p class="bf-total">${A.icon('wallet')} <span>${esc(ix(F.cost))}</span></p><ul class="bf-tips">${F.tips.map(x=>`<li>${A.icon('bulb')} ${esc(ix(x))}</li>`).join('')}</ul><p class="muted small">${t('bf_price_note')}</p></div></div>`]);
  else if (tipImg) parts.push(['tip','bulb', t('blog_sec_tip'), `<div class="pgrid one">${card(tipImg,'tip')}</div>`]);
  if (ST.outro) parts.push(['end','heart', t('bf_end'), `<blockquote class="bf-end">${ix(ST.outro).split(/\n\s*\n/).map(x=>`<p>${esc(x.trim())}</p>`).join('')}<footer>${t('blog_by_ed')}</footer></blockquote>`]);
  return `${intro}<nav class="post-toc">${parts.map(([k,ic,h],i)=>`<a href="#sec-${k}" data-act="post-jump" data-k="${k}">${A.icon(ic)} ${i+1}. ${esc(h)}</a>`).join('')}</nav>
  ${parts.map(([k,ic,h,html],i)=>`<section class="psec psec-${k}" id="sec-${k}"><h2><span class="bf-n">${i+1}</span>${esc(h)}</h2>${story(k==='tip'?'cost':k)}${html}</section>`).join('')}`;
}

function vBlog(){
  const list = allPosts().filter(p=>!BF || p.pl===BF);
  return `<section class="bloghero" style="background-image:var(--ov),url(img/B_dn.jpg)"><div class="wrap"><h1>${t('blog_h')}</h1><p>${t('blog_p')}</p><a class="btn gold" href="#blog-write">${A.icon('plus')} ${t('blog_write')}</a></div></section>
  <section class="band"><div class="wrap"><div class="chipset blog-f"><button class="chip ${!BF?'on':''}" data-act="blog-f" data-pl="">${t('all')}</button>${D.places.map(p=>`<button class="chip ${BF===p.id?'on':''}" data-act="blog-f" data-pl="${p.id}">${esc(L(p.n))}</button>`).join('')}</div>
  <div class="bgrid">${list.map(p=>`<a class="bcard" href="#blog-${p.id}"><img src="${cover(p)}" alt="" loading="lazy" decoding="async"><span class="bc-b"><small>${esc(L(H.placeById(p.pl).n))} · ${dt(new Date(p.d),{dateStyle:'medium'})}${p.kind==='ugc'?` · ${p.by==='seller'?t('blog_by_seller'):t('blog_by_buyer')}`:''}</small><b>${esc(L(p.t))}</b><span>${esc(L(p.s))}</span></span></a>`).join('')||`<p class="empty">${t('no_results')}</p>`}</div>
  <div class="box blog-earn">${A.gemIcon()}<div><b>${t('blog_earn_h')}</b><p>${t('blog_earn_p')}</p></div><a class="btn" href="#blog-write">${t('blog_write')}</a></div></div></section>`;
}
function vPost(id){
  const p = allPosts().find(x=>x.id===id); if (!p) return `<section class="band"><div class="wrap emptybox"><h1>${t('not_found')}</h1><a class="btn" href="#blog">${t('nav_blog')}</a></div></section>`;
  const pl = H.placeById(p.pl); const prods = H.allProducts().filter(x=>x.pl===p.pl).sort((a,b)=>H.bayes(b)*Math.log(b.sold+2)-H.bayes(a)*Math.log(a.sold+2)).slice(0,8);
  return `<article class="post"><header class="posthero" style="background-image:var(--ov),url(${cover(p)})"><div class="wrap"><a class="lnk light" href="#blog">${A.icon('back')} ${t('nav_blog')}</a><h1>${esc(L(p.t))}</h1><p>${esc(L(pl.n))} · ${dt(new Date(p.d),{dateStyle:'long'})} · ${p.kind==='ugc'?esc(p.author||''):t('blog_by_ed')}</p></div></header>
  <div class="wrap post-g"><div class="prose post-body">${p.kind==='ugc'?md(p.text):secView(p)}${(p.imgs||[]).length?`<div class="decor-row">${p.imgs.map(u=>`<img src="${u}" alt="">`).join('')}</div>`:''}${!p.body||p.body[S.lang]||S.lang==='vi'?'':`<p class="muted small">${t('blog_lang_note')}</p>`}</div>
    <aside class="post-side"><div class="box"><h3>${t('blog_spec_h',{p:L(pl.n)})}</h3><p class="small">${esc(L(pl.sub))}</p><a class="btn sm full" href="#place-${pl.id}">${A.icon('map')} ${t('blog_open_journey')}</a></div></aside></div>
  <section class="band sec"><div class="wrap"><div class="sec-head"><div><h2>${t('blog_spec_h',{p:L(pl.n)})}</h2><p>${t('blog_spec_p')}</p></div><a class="lnk" href="#place-${pl.id}">${t('blog_open_journey')}</a></div>${H.grid(prods,{cls:'g4'})}</div></section>
  ${(p.aff||[]).length?`<section class="band sec aff"><div class="wrap"><div class="sec-head"><div><h2>${t('blog_prep_h')}</h2></div></div>
    <div class="affgrid">${p.aff.map(k=>{const a = B.aff[k]; return a?`<a class="affc" href="${AFF_URL(k,p.id)}" target="_blank" rel="sponsored noopener" title="${esc(t('blog_aff_disc',{s:B.shop.name}))}" data-act="aff-go" data-k="${k}" data-post="${p.id}"><img src="img/aff/pk_${k}.jpg" alt="${esc(a.n)}" loading="lazy"><span><b>${esc(a.n)}</b><em>${money(a.p)}</em><small>${A.icon('ext')} ${t('blog_buy_shopee')}</small></span></a>`:''}).join('')}</div>
    </div></section>`:''}</article>`;
}
function vWrite(){
  if (!S.user) { S.afterLogin = 'blog-write'; H.save(); return `<section class="band"><div class="wrap emptybox"><h1>${t('blog_write')}</h1><p>${t('blog_login')}</p><a class="btn" href="#login">${t('login')}</a></div></section>`; }
  const mine = (S.blogSubs||[]).filter(b=>b.by==='buyer' && b.author===S.user.name);
  return `<section class="band"><div class="wrap narrow"><h1>${t('blog_write')}</h1><p>${t('blog_earn_p')}</p>
  <form class="box form" data-form="blog-sub" data-by="buyer"><label>${t('blog_f_title')}<input name="title" required maxlength="90"></label><label>${t('region')}<select name="pl">${D.places.map(p=>`<option value="${p.id}">${esc(L(p.n))}</option>`).join('')}</select></label><label>${t('blog_f_body')}<textarea name="body" rows="9" required minlength="200" placeholder="${t('blog_f_ph')}"></textarea></label><label>${t('blog_f_imgs')}<input type="file" name="imgs" accept="image/*" multiple></label><label class="ck"><input type="checkbox" required>${t('blog_f_rights')}</label><button class="btn">${t('blog_send')}</button></form>
  ${mine.length?`<h2>${t('blog_mine')}</h2><ul class="notif">${mine.map(b=>`<li><span><b>${esc(b.title)}</b> · ${t('blog_st_'+b.status)}</span><small>${dt(b.t)}</small></li>`).join('')}</ul>`:''}</div></section>`;
}
/* Trang “Bán hàng cùng Họa Vân”: dẫn tới đăng ký / đăng nhập Kênh người bán */
function vSell(){
  const cur = S.seller.shop && H.shopById(S.seller.shop); const F = window.HG_FEES || {fixed:{fb:.04,hc:.02},txn:.025,infra:0,vxtra:{rate:.03,cap:30000},fsxtra:.04,vat:.01,pit:.005}; const SV = window.HG_SVC || [];
  const P = H.allProducts(); const pc = x => (x*100).toLocaleString('vi-VN')+'%';
  const stats = [[P.length,V('sản phẩm đặc sản & thủ công','specialties & crafts')],[D.places.length,V('tỉnh thành trên bản đồ Hành trình','provinces on the Journey map')],[0,V('₫ phí mở shop','₫ to open a shop')],[24,V('giờ duyệt hồ sơ','hours to review')]];
  const why = [['map',V('Khách tìm đến vì câu chuyện','Buyers come for the story'),V('Sản phẩm gắn với tỉnh, làng nghề trên bản đồ Hành trình.','Products tied to their province on the Journey map.')],
    ['shield',V('Tiền về đúng hẹn','On-time payouts'),V('Sàn giữ tiền đến khi khách nhận hàng.','We hold payment until delivery.')],
    ['truck',V('Giao hàng có sẵn','Shipping handled'),V('SPX toàn quốc, GrabExpress trong ngày.','SPX nationwide, GrabExpress same day.')],
    ['sparkle',V('Có người làm giúp','We can do it for you'),V('Tạo shop, chụp ảnh, đăng 10 sản phẩm đầu.','Shop setup, photos, first 10 listings.')]];
  const steps = [[V('Đăng ký','Sign up'),V('SĐT + OTP','Phone + OTP')],[V('Thông tin shop','Shop details'),V('Tên, địa chỉ lấy hàng','Name, pickup address')],[V('Xác minh','Verify'),V('CCCD, mã số thuế','ID, tax code')],[V('Ngân hàng & giao hàng','Bank & shipping'),V('Tài khoản đúng tên','Account in your name')],[V('Đăng sản phẩm','List products'),V('Ảnh, mô tả, giấy OCOP','Photos, copy, OCOP papers')]];
  return `<section class="sh2"><div class="sh2-bg" style="background-image:url(img/B_lc.jpg)"></div><div class="wrap sh2-g">
    <div class="sh2-t"><span class="brandmark">${A.logo()}<b>Họa Vân</b><i>${t('sell_kicker')}</i></span><h1>${t('sell_h')}</h1><p>${t('sell_p')}</p>
      <div class="mrow"><button class="btn gold lg" data-act="sell-reg">${t('sell_reg')}</button><button class="btn lg ghost light" data-act="sell-login">${t('sell_login')}</button>${cur?`<a class="lnk light" href="#seller">${t('sell_continue',{s:cur.name})}</a>`:''}</div></div>
    <div class="sh2-cards" aria-hidden="true">${P.filter(p=>p.m3d).slice(0,40).filter((_,i)=>i%7===0).slice(0,5).map((p,i)=>`<img src="img/r/${p.id}_0.jpg" alt="" style="--i:${i}">`).join('')}</div></div>
    <div class="wrap sh2-stats">${stats.map(([n,l])=>`<div class="rvl"><b data-count="${n}">${n}</b><span>${l}</span></div>`).join('')}</div></section>
  <section class="band sl-sec"><div class="wrap"><h2 class="sl-h rvl">${t('sell_why_h')}</h2><div class="sl-why">${why.map(([ic,h,p],i)=>`<div class="sl-wc rvl c${i}" style="--d:${i}"><span class="sl-ic">${A.icon(ic)}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
  <section class="band sl-sec sl-alt"><div class="wrap"><h2 class="sl-h rvl">${V('Mở shop trong 5 bước','Open your shop in 5 steps')}</h2><ol class="st5">${steps.map(([h,p],i)=>`<li class="rvl" style="--d:${i}"><span>${i+1}</span><b>${h}</b><small>${p}</small></li>`).join('')}</ol>
    <details class="box docs-d"><summary>${t('sell_docs_h')}</summary><ol class="steps docs">${[1,2,3,4,5].map(i=>`<li><b>${t('sell_d'+i+'_h')}</b><span>${t('sell_d'+i+'_p')}</span></li>`).join('')}</ol></details></div></section>
  <section class="band sl-sec sl-svc"><div class="wrap"><h2 class="sl-h rvl">${t('sell_svc_h')}</h2><p class="sl-sub rvl">${V('Tự làm có người kèm, hoặc để Họa Vân làm trọn gói.','Do it yourself with a guide, or let us do it all.')}</p>${window.SELLER&&SELLER.svcCards?SELLER.svcCards('sell-svc'):''}</div></section>
  <section class="band sl-sec sl-alt"><div class="wrap"><h2 class="sl-h rvl">${t('sell_fee_h')}</h2><p class="sl-sub rvl">${V('Mở shop, đăng sản phẩm miễn phí. Chỉ tính phí khi có đơn thành công.','Free to open and list. Fees only on successful orders.')}</p>
    <div class="sl-fees">${[[pc(F.fixed.fb)+' / '+pc(F.fixed.hc),V('Phí cố định','Fixed fee'),V('Đặc sản / Thủ công','Food / Crafts'),''],[pc(F.txn),V('Phí giao dịch','Transaction fee'),V('Trên số tiền khách trả','Of the amount paid'),''],[pc(F.vxtra.rate)+' · '+pc(F.fsxtra),'Voucher / Freeship Xtra',V('Tự chọn','Optional'),'opt'],[pc(F.vat)+' + '+pc(F.pit),V('Thuế khấu trừ hộ','Tax withheld'),V('Nộp thay nhà nước','Paid to the state'),'tax']].map(([v,l,n,c],i)=>`<div class="sl-fee ${c} rvl" style="--d:${i}"><b>${v}</b><span>${l}</span><small>${n}</small></div>`).join('')}</div></div></section>
  <section class="band sl-sec"><div class="wrap"><h2 class="sl-h rvl">${t('sell_tier_h')}</h2><div class="rvl">${window.SELLER&&SELLER.tierPolicy?SELLER.tierPolicy():''}</div></div></section>
  <section class="sh2-cta"><div class="wrap"><h2>${V('Sẵn sàng đưa sản phẩm quê bạn đi xa?','Ready to take your local products further?')}</h2><button class="btn gold lg" data-act="sell-reg">${t('sell_reg')}</button></div></section>`;
}
function sellAnim(){
  const els = $$('.rvl'); if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(e=>e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
    const c = e.target.querySelector('[data-count]'); if (c) { const n = +c.dataset.count, t0 = performance.now(); const step = now => { const k = Math.min(1,(now-t0)/1100); c.textContent = Math.round(n*(1-Math.pow(1-k,3))).toLocaleString('vi-VN'); if (k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); } }), {threshold:.15});
  els.forEach(e=>io.observe(e));
}
window.EXT = {
  match: h => h==='blog' || h.startsWith('blog-') || h==='sell',
  view(h){ if (h==='blog') return vBlog(); if (h==='blog-write') return vWrite(); if (h.startsWith('blog-')) return vPost(h.slice(5)); if (h==='sell') return vSell(); return ''; },
  after(h){ if (h==='sell') sellAnim(); },
  change(){ return false; },
  act: {
    'blog-f': el => { BF = el.dataset.pl; H.rerender(true); },
    'post-jump': el => { const x = document.getElementById('sec-'+el.dataset.k); if (x) x.scrollIntoView({behavior:'smooth', block:'start'}); },
    'aff-go': (el) => { const log = S.affClicks = S.affClicks || []; log.unshift({k:el.dataset.k, post:el.dataset.post, t:Date.now(), u:(S.user||{}).name||'guest'}); if (log.length>500) log.length = 500; H.save(); },
    'sell-reg': () => { if (window.SELLER) { S.seller.shop = null; SELLER.reg = {step:1}; } H.save(); location.hash = 'seller'; H.route(); },
    'sell-svc': el => { if (window.SELLER && SELLER.svcContact) SELLER.svcContact(el.dataset.k); },
    'sell-login': () => { if (window.SELLER) { S.seller.shop = null; SELLER.reg = {step:0}; } H.save(); location.hash = 'seller'; H.route(); }
  },
  forms: {
    'blog-sub': async f => { const fd = new FormData(f); const by = f.dataset.by; const imgs = [];
      for (const fl of fd.getAll('imgs').slice(0,4)) { if (fl && fl.size) { const r = await H.readFile(fl, 1000); if (r && r.img) imgs.push(r.url); } }
      const author = by==='seller' ? (H.shopById(S.seller.shop)||{}).name : S.user.name;
      (S.blogSubs = S.blogSubs||[]).unshift({id:'u'+Date.now().toString(36), by, author, shop: by==='seller'?S.seller.shop:'', pl:fd.get('pl'), title:fd.get('title'), body:fd.get('body'), imgs, status:'pending', t:Date.now()});
      H.save(); f.reset(); H.toast(t('blog_sent')); H.rerender(true); }
  }
};
}
