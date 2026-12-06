/* Thầy Đồ — gieo quẻ chọn quà & hỏi đáp. Chạy hoàn toàn trên trang (không cần đăng nhập tài khoản AI nào).
   Xưng hô: Thầy (trợ lý) — con (khách). */
{
const H = window.HGAPP; const {t, L, esc, money, A, D, $, $$} = H;
const V = (vi, en) => (H.S.lang==='vi' ? vi : en);
const CHARS = [['福','Phúc'],['祿','Lộc'],['壽','Thọ'],['安','An'],['和','Hòa'],['心','Tâm'],['緣','Duyên'],['喜','Hỷ'],['樂','Lạc'],['誠','Thành']];
const MOODCHAR = {calm:'安', warm:'和', bold:'誠', nostalgic:'緣', festive:'喜'};
const REG = {hn:'N',hp:'N',qn:'N',nb:'N',lc:'N',hue:'C',dn:'C',kh:'C',ld:'C',dl:'C',hcm:'S',ct:'S',ag:'S'};

let O = {tab:'quiz', step:0, ans:{}, busy:false, result:null, thread:[]};
const QS = ['where','food','func','price'];

/* Ống xăm (ống quẻ) bằng tre với các que xăm */
const qbox = (pop) => `<svg viewBox="0 0 120 160" class="qbox" aria-hidden="true">
  <ellipse cx="60" cy="150" rx="34" ry="6" fill="#2b1e16" opacity=".18"/>
  <g class="qsticks">${[-18,-10,-3,4,11,18].map((x,i)=>`<g transform="rotate(${x*.9} 60 120)"><rect x="${57+x*.2}" y="${20+(i%3)*6}" width="6" height="96" rx="2" fill="#E6C27A" stroke="#9A6B2F" stroke-width="1"/><rect x="${57+x*.2}" y="${20+(i%3)*6}" width="6" height="12" rx="2" fill="#B42318"/></g>`).join('')}</g>
  ${pop?`<g class="qpop"><rect x="70" y="2" width="7" height="100" rx="2" fill="#F2D28B" stroke="#9A6B2F"/><rect x="70" y="2" width="7" height="14" rx="2" fill="#B42318"/><text x="73.5" y="60" font-size="9" text-anchor="middle" fill="#7A2E1E" font-family="serif" writing-mode="tb">吉</text></g>`:''}
  <path d="M30 62h60l-5 84H35z" fill="#B5782F"/><path d="M30 62h60l-1.6 26H31.6z" fill="#9A6020"/>
  <path d="M34 98h52M35 120h50" stroke="#7A4A16" stroke-width="2.5"/><ellipse cx="60" cy="62" rx="30" ry="7" fill="#7A4A16"/><ellipse cx="60" cy="62" rx="25" ry="5" fill="#3A2210"/>
  <text x="60" y="113" font-size="17" text-anchor="middle" fill="#F2D28B" font-family="serif">籤</text></svg>`;

function pane(){
  const p = $('#oraclepane'); p.hidden = false;
  p.innerHTML = `<header><span class="orc-av">${A.oracle()}</span><div><b>${t('oracle_name')}</b><small>${t('oracle_tag')}</small></div><button class="ibtn" data-act="orc-close" aria-label="${t('close')}">${A.icon('close')}</button></header>
  <div class="orc-tabs" role="tablist"><button role="tab" class="${O.tab==='quiz'?'on':''}" data-act="orc-tab" data-k="quiz">${t('orc_tab_quiz')}</button><button role="tab" class="${O.tab==='ask'?'on':''}" data-act="orc-tab" data-k="ask">${t('orc_tab_ask')}</button></div>
  <div class="orc-body" id="orcbody">${O.tab==='quiz'?quiz():ask()}</div>`;
  if (O.tab==='ask') { const b = $('#orcthread'); if (b) b.scrollTop = b.scrollHeight; const i = $('#oraclepane input[name=q]'); if (i && !matchMedia('(pointer:coarse)').matches) i.focus(); }
}
function quiz(){
  if (O.result) return resultView();
  if (O.busy) return `<div class="orc-stage shaking">${qbox(true)}</div><p class="center">${t('orc_reading')}</p>`;
  if (O.step===0 && !O.started) return `<div class="orc-stage">${qbox(false)}</div><p class="center">${t('orc_intro')}</p><button class="btn full" data-act="orc-start">${t('orc_shake')}</button>`;
  const q = QS[O.step]; let opts = '';
  if (q==='where') opts = [['N',t('reg_N')],['C',t('reg_C')],['S',t('reg_S')],['A',t('reg_any')]].map(([v,l])=>`<button class="chip" data-act="orc-ans" data-k="where" data-v="${v}">${l}</button>`).join('');
  if (q==='food') opts = `<div class="chipset">${['sweet','sour','salty','bitter','umami'].map(v=>`<button class="chip ${O.ans.trait===v?'on':''}" data-act="orc-pick" data-k="trait" data-v="${v}">${t('t_'+v)}</button>`).join('')}</div><p class="small muted">${t('orc_q3c')}</p><div class="chipset">${['calm','warm','bold','nostalgic','festive'].map(v=>`<button class="chip ${O.ans.mood===v?'on':''}" data-act="orc-pick" data-k="mood" data-v="${v}" title="${esc(t('m_'+v+'_p'))}">${t('m_'+v)}</button>`).join('')}</div><button class="btn full" data-act="orc-ans" data-k="food" data-v="1">${t('next')}</button>`;
  if (q==='func') opts = ['decor','daily','wear'].map(v=>`<button class="chip" data-act="orc-ans" data-k="func" data-v="${v}">${t('f_'+v)}</button>`).join('') + `<button class="chip" data-act="orc-ans" data-k="func" data-v="">${t('orc_either')}</button>`;
  if (q==='price') opts = [['0-100000','< 100k'],['100000-300000','100k – 300k'],['300000-600000','300k – 600k'],['600000-99999999','> 600k']].map(([v,l])=>`<button class="chip" data-act="orc-ans" data-k="price" data-v="${v}">${l}</button>`).join('');
  return `<div class="orc-stage small">${qbox(false)}</div><div class="que"><span class="que-n">${t('orc_stick',{n:O.step+1})}</span><p class="que-q">${q==='food'?t('orc_q_food'):q==='func'?t('orc_q_func'):t('orc_q_'+q)}</p><div class="chipset">${opts}</div></div><div class="que-dots">${QS.map((_,i)=>`<i class="${i<=O.step?'on':''}"></i>`).join('')}</div>`;
}
/* Chọn quà: lọc CỨNG theo vùng và ngân sách, rồi xếp theo khẩu vị/tính cách/công dụng */
function pick(cat){
  const a = O.ans; const [lo,hi] = (a.price||'0-99999999').split('-').map(Number);
  const all = H.allProducts().filter(p=>p.cat===cat && p.stock>0);
  const inReg = p => !a.where || a.where==='A' || REG[p.pl]===a.where;
  const inBud = p => { const pr = H.unitPrice(p); return pr>=lo && pr<=hi; };
  const score = p => { let s = 0; if (cat==='fb' && a.trait && (p.taste||[]).includes(a.trait)) s += 30; if (cat==='hc' && a.func && (p.func||[]).includes(a.func)) s += 30; if (a.mood && (p.mood||[]).includes(a.mood)) s += 20; return s + H.bayes(p)*2 + Math.log10((p.sold||0)+10); };
  const rank = l => l.sort((x,y)=>score(y)-score(x));
  let list = rank(all.filter(p=>inReg(p)&&inBud(p))); if (list.length) return {p:list[0], ok:true};
  // không có món đúng cả vùng & ngân sách: ưu tiên giữ vùng, chọn món gần ngân sách nhất
  const dist = p => { const pr = H.unitPrice(p); return pr<lo ? lo-pr : pr>hi ? pr-hi : 0; };
  list = all.filter(inReg).sort((x,y)=>dist(x)-dist(y)); if (list.length) return {p:list[0], ok:false, why:'budget'};
  list = all.filter(inBud).sort((x,y)=>score(y)-score(x)); if (list.length) return {p:list[0], ok:false, why:'region'};
  return {p:all.sort((x,y)=>dist(x)-dist(y))[0], ok:false, why:'both'};
}
function finish(){
  O.busy = true; pane();
  setTimeout(() => {
    const f = pick('fb'), c = pick('hc'); const a = O.ans;
    const rn = p => L(H.placeById(p.pl).n);
    const regName = {N:t('reg_N'),C:t('reg_C'),S:t('reg_S')}[a.where] || '';
    let msg = V(`Quẻ này mở cho con hai món${regName?` của ${regName.toLowerCase()}`:''}: ${H.pName(f.p)} (${rn(f.p)}) để thưởng thức và ${H.pName(c.p)} (${rn(c.p)}) để giữ lại.`,
      `The sticks open two gifts${regName?` from ${regName}`:''} for you: ${H.pName(f.p)} (${rn(f.p)}) to savour and ${H.pName(c.p)} (${rn(c.p)}) to keep.`);
    msg += ' ' + (f.ok && c.ok ? V('Cả hai đều nằm trong ngân sách con chọn.','Both are within your budget.') :
      V('Thầy nói thật: ','To be honest: ') + [f,c].filter(x=>!x.ok).map(x=>x.why==='budget'?V(`${H.pName(x.p)} có giá ${money(H.unitPrice(x.p))}, ngoài khoảng ngân sách nhưng là món gần nhất trong vùng con chọn.`,`${H.pName(x.p)} costs ${money(H.unitPrice(x.p))}, outside your range but the closest in your chosen region.`):x.why==='region'?V(`vùng con chọn chưa có ${x.p.cat==='fb'?'món ăn':'đồ thủ công'} hợp ngân sách, nên thầy chọn ${H.pName(x.p)} từ ${rn(x.p)}.`,`your region has no ${x.p.cat==='fb'?'food':'craft'} in that budget, so this one comes from ${rn(x.p)}.`):V(`chưa có món phù hợp cả vùng lẫn ngân sách, đây là món gần nhất.`,`nothing matches both region and budget; this is the closest.`)).join(' '));
    O.result = {food:f.p.id, craft:c.p.id, char:MOODCHAR[a.mood] || (a.trait==='sweet'?'喜':a.trait==='umami'?'祿':'福'), message:msg};
    O.busy = false; pane();
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 1400);
}
function resultView(){
  const r = O.result, ch = CHARS.find(c=>c[0]===r.char) || CHARS[0];
  const item = (id, lab) => { const p = H.prodById(id); return `<a class="orc-prod" href="#p-${p.id}" data-act="orc-go"><span class="cl-art">${A.product(p)}</span><span><em>${lab}</em><b>${esc(H.pName(p))}</b><small>${esc(H.pOrigin(p))} · ${money(H.unitPrice(p))}</small></span></a>`; };
  return `<div class="orc-res"><div class="callig" aria-label="${esc(ch[1])}"><span>${r.char}</span><small>${esc(ch[1])}</small></div>
    <p class="small muted center">${t('orc_pair')}</p><div class="orc-msg"><p>${esc(r.message)}</p></div>
    ${item(r.food, t('orc_fb'))}${item(r.craft, t('orc_hc'))}
    <div class="mrow"><button class="btn ghost" data-act="orc-again">${t('orc_again')}</button><a class="btn" href="#p-${r.food}" data-act="orc-go">${t('view_product')}</a></div>
    <p class="muted small">${t('orc_note')}</p></div>`;
}

/* ---------------- Hỏi đáp: cơ sở tri thức theo ý định ---------------- */
const F = () => window.HG_FEES || {fixed:{fb:.04,hc:.02}, txn:.025, infra:0, vxtra:{rate:.03,cap:30000}, fsxtra:.04, vat:.01, pit:.005};
const pct = x => (x*100).toLocaleString(H.S.lang==='vi'?'vi-VN':'en-US') + '%';
const INTENTS = [
  {k:'seller_fee', w:['phi ban','phi nguoi ban','phi san','hoa hong san','chiet khau','phi co dinh','phi giao dich','phi ha tang','seller fee','commission','phi dang ban','phi mo shop','thu phi','fee'],
   a:()=>{ const f = F(); return V(`Thầy nói rõ phí người bán cho con nhé: phí cố định ${pct(f.fixed.fb)} với thực phẩm, ${pct(f.fixed.hc)} với đồ thủ công; phí xử lý giao dịch ${pct(f.txn)}. Gói Voucher Xtra ${pct(f.vxtra.rate)} (tối đa ${money(f.vxtra.cap)}/sản phẩm) và Freeship Xtra ${pct(f.fsxtra)} là tự chọn. Hộ, cá nhân kinh doanh được sàn khấu trừ thuế GTGT ${pct(f.vat)} và TNCN ${pct(f.pit)}. Mở shop và đăng sản phẩm thì không mất phí.`,
     `Seller fees: fixed fee ${pct(f.fixed.fb)} for food, ${pct(f.fixed.hc)} for crafts; transaction fee ${pct(f.txn)}. Voucher Xtra ${pct(f.vxtra.rate)} (max ${money(f.vxtra.cap)}/item) and Freeship Xtra ${pct(f.fsxtra)} are optional. For households and individuals we withhold VAT ${pct(f.vat)} and PIT ${pct(f.pit)}. Opening a shop and listing products is free.`); }, link:['#sell', ()=>V('Xem trang Bán hàng','Seller page')]},
  {k:'open_shop', w:['mo shop','mo gian hang','dang ky ban','tro thanh nguoi ban','ban hang tren','ban tren hoa van','kenh nguoi ban','xac minh','kyc','cccd','giay phep kinh doanh','open a shop','become a seller','sell on'],
   a:()=>V('Con mở shop ở trang Bán hàng cùng Họa Vân: điền thông tin shop, xác minh CCCD (hoặc mã số thuế với hộ, doanh nghiệp), thêm tài khoản ngân hàng đúng tên, thiết lập vận chuyển rồi đăng sản phẩm. Shop được duyệt trong 1–2 ngày làm việc. Nếu bận, Họa Vân có gói làm giúp từ 390.000₫.','Open your shop from the "Sell with Họa Vân" page: shop details, ID verification (or tax code for households/companies), a bank account in the same name, shipping set-up, then list products. Review takes 1–2 working days. We also offer done-for-you packages from 390,000₫.'), link:['#sell', ()=>V('Mở shop','Open a shop')]},
  {k:'return', w:['doi tra','tra hang','hoan tien','hoan lai','khong dung mo ta','hang loi','vo','hu hong','refund','return','broken','damaged'],
   a:()=>V('Con được yêu cầu trả hàng, hoàn tiền trong 5 ngày kể từ khi nhận. Vào Kho hàng, chọn đơn, bấm "Yêu cầu trả hàng", chọn lý do và gửi ảnh hoặc video. Họa Vân giữ tiền của con đến khi con xác nhận đã nhận hàng, nên nếu hàng lỗi, tiền được hoàn trong 3 ngày sau khi duyệt.','You can request a return/refund within 5 days of delivery. In Your orders, choose the order, tap "Request return", pick a reason and add photos or video. We hold your payment until you confirm receipt, so approved refunds arrive within 3 days.'), link:['#policy-refund', ()=>V('Chính sách đổi trả','Refund policy')]},
  {k:'shipping', w:['giao hang','van chuyen','ship','phi ship','bao lau','may ngay','khi nao nhan','grab','spx','hoa toc','nhan tai cua hang','delivery','shipping','how long'],
   a:()=>V('Thầy kể con nghe: giao tiêu chuẩn SPX 1–5 ngày toàn quốc; cùng tỉnh có GrabExpress giao trong ngày; hoặc con tới nhận tại cửa hàng của shop, miễn phí. Phí tính theo khoảng cách và khối lượng; hàng dễ vỡ cộng 10.000₫ đóng gói chống sốc. Con xem phí chính xác ở bước thanh toán.','Standard SPX delivery takes 1–5 days nationwide; same-province orders can go GrabExpress same day; or pick up free at the shop. Fees depend on distance and weight; fragile items add 10,000₫ for protective packing. The exact fee shows at checkout.')},
  {k:'payment', w:['thanh toan','cod','tra tien khi nhan','momo','zalopay','vnpay','chuyen khoan','the ngan hang','visa','qr','payment','pay'],
   a:()=>V('Con có thể trả bằng mã QR chuyển khoản, ví MoMo, ZaloPay, VNPAY, thẻ Visa/Mastercard/JCB, hoặc COD cho đơn dưới 500.000₫. Tiền được Họa Vân giữ an toàn và chỉ chuyển cho shop khi con bấm "Đã nhận hàng".','Pay by QR bank transfer, MoMo, ZaloPay, VNPAY, Visa/Mastercard/JCB cards, or cash on delivery for orders under 500,000₫. We hold the money and only release it to the shop after you confirm receipt.')},
  {k:'points', w:['diem hoa','tich diem','hoa la gi','doi diem','xu','diem thuong','points','reward'],
   a:()=>V('Hoa là điểm thưởng của Họa Vân, 1 Hoa = 1₫. Con nhận 1% giá trị đơn, 200 Hoa mỗi đánh giá, 2.000 Hoa khi mời bạn, tối đa 300 Hoa/ngày ở Khu giải trí. Hoa trừ được tới 50% đơn hoặc đổi voucher.','Hoa are Họa Vân reward points; 1 Hoa = 1₫. Earn 1% of each order, 200 per review, 2,000 per referral and up to 300 a day in the Fun zone. Use them for up to 50% of an order or swap for vouchers.'), link:['#account-gem', ()=>V('Ví Hoa của con','Your Hoa')]},
  {k:'voucher', w:['voucher','ma giam gia','khuyen mai','giam gia','freeship','mien phi van chuyen','coupon','discount','promo'],
   a:()=>V('Con xem mã ở Ví voucher: mã của sàn (ví dụ HG10, FREESHIP) và mã của từng shop. Ở giỏ hàng, chọn mã cho từng shop rồi chọn thêm một mã của sàn; mã nào chưa đủ điều kiện, trang sẽ báo con còn thiếu bao nhiêu.','Find codes in your Voucher wallet: platform codes (e.g. HG10, FREESHIP) and shop codes. In the cart pick one per shop plus one platform code; the page tells you how much more you need if a code is not yet eligible.'), link:['#account-vouchers', ()=>V('Ví voucher','Voucher wallet')]},
  {k:'order', w:['don hang','don cua','ma don','theo doi','trang thai','tinh trang don','huy don','order','track','my order','cancel'],
   a:()=>{ const mine = H.S.orders.slice(0,3); if (!mine.length) return V('Thầy chưa thấy đơn nào của con. Khi đặt hàng, con theo dõi ở Kho hàng; đơn chưa giao thì hủy được ngay tại đó.','I don\'t see any orders yet. Track them in Your orders; orders not yet shipped can be cancelled there.');
     return V('Đơn gần nhất của con: ','Your latest orders: ') + mine.map(o=>`${o.id} — ${t('st_'+o.status)}`).join('; ') + '. ' + V('Đơn chưa giao con hủy được ở Kho hàng.','Unshipped orders can be cancelled in Your orders.'); }, link:['#account-orders', ()=>t('kho_hang')]},
  {k:'account', w:['dang nhap','dang xuat','mat khau','quen mat khau','xoa tai khoan','tai khoan','dang ky','login','logout','password','delete account','sign up'],
   a:()=>V('Đăng ký cần số điện thoại (có mã OTP), tên đăng nhập, email và mật khẩu. Đăng xuất ở góc trên bên phải hoặc trong Tài khoản; xóa tài khoản ở mục Hồ sơ, cần nhập lại mật khẩu.','Sign-up needs your phone (with OTP), a username, email and password. Log out at the top right or in Account; delete your account under Profile by re-entering your password.'), link:['#account-profile', ()=>t('profile')]},
  {k:'ocop', w:['ocop','sao','chung nhan','chi dan dia ly','lang nghe','nghe nhan','chat luong','that khong','hang that','certif','authentic','genuine'],
   a:()=>V('OCOP là chương trình "Mỗi xã một sản phẩm", sản phẩm được chấm từ 3 đến 5 sao. Trên Họa Vân, mỗi món ghi rõ số sao OCOP, chỉ dẫn địa lý (nếu có), làng nghề và nghệ nhân đã xác thực. Shop phải nộp giấy chứng nhận khi đăng bán.','OCOP is Vietnam\'s "One Commune One Product" programme, rating products 3 to 5 stars. Each item here shows its OCOP stars, geographical indication (if any), craft village and verified artisan. Shops must upload certificates when listing.')},
  {k:'contact', w:['nhan vien','gap nguoi','tong dai','hotline','lien he','khieu nai','phan nan','email','human','agent','complaint','contact'],
   a:()=>V('Con nhắn Zalo hoặc gọi 0983 182 346 (8:00–21:00), hoặc gửi email hoavanvietnam@gmail.com. Muốn nhân viên gọi lại thì con để lại tên và số điện thoại ở đây.','Message us on Zalo or call 0983 182 346 (8am–9pm), or email hoavanvietnam@gmail.com. Leave your name and phone here and a staff member will call you back.'), handoff:'help'},
  {k:'hi', w:['xin chao','chao thay','chao','alo','hello','hi','hey'], a:()=>V('Chào con. Con hỏi thầy về đơn hàng, giao nhận, đổi trả, phí bán hàng hay muốn tìm đặc sản vùng nào cũng được.','Hello. Ask me about orders, delivery, returns, seller fees, or which regional specialty to look for.')},
  {k:'thanks', w:['cam on','thank','thanks','ok thay'], a:()=>V('Không có gì con. Cần gì cứ hỏi thầy nhé.','You are welcome. Ask me anything else anytime.')}
];
function productHits(q){
  const ws = q.split(/\s+/).filter(w=>w.length>1 && !['mua','tim','co','khong','gi','nao','o','dau','cho','toi','con','minh','ban','muon','can','the','a','an','i','want','buy','find','what','where','do','you','have'].includes(w));
  if (!ws.length) return [];
  return H.allProducts().map(p=>{ const h = H.norm([Object.values(p.n||{}).join(' '), L(H.placeById(p.pl).n), p.o||''].join(' ')); return {p, s: ws.filter(w=>h.includes(w)).length}; }).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||H.bayes(b.p)-H.bayes(a.p)).slice(0,3);
}
function answerFor(q){
  const n = ' ' + H.norm(q).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ') + ' ';
  let best = null, bs = 0;
  INTENTS.forEach(it => { let s = 0; it.w.forEach(w => { if (n.includes(' '+w+' ') || (w.length>4 && n.includes(w))) s += w.split(' ').length; }); if (s > bs) { bs = s; best = it; } });
  const hits = productHits(n.trim());
  if (best && !(['hi','thanks'].includes(best.k) && hits.length)) return {text:best.a(), link:best.link, handoff:best.handoff};
  if (hits.length) return {text: V('Thầy tìm được mấy món hợp với câu con hỏi:','Here is what I found for you:'), prods: hits.map(x=>x.p)};
  // thử FAQ
  let fb = null, fs = 0; D.faq.forEach(f => { const words = H.norm(Object.values(f.q).join(' ')).split(/\W+/).filter(w=>w.length>3); const sc = words.filter(w=>n.includes(' '+w+' ')).length; if (sc>fs){fs=sc;fb=f;} });
  if (fb && fs>=2) return {text:L(fb.a)};
  return {text:t('orc_unsure'), handoff:'help'};
}
function ask(){
  const top = [V('Phí bán hàng là bao nhiêu?','What are the seller fees?'), V('Bao lâu thì nhận được hàng?','How long is delivery?'), V('Đổi trả thế nào?','How do returns work?'), V('Tìm nước mắm Phú Quốc','Find Phú Quốc fish sauce')];
  return `<div class="orc-thread" id="orcthread">${O.thread.length?'':`<div class="msg"><p>${t('orc_ask_hi')}</p></div>`}${O.thread.map(m=>m.html?m.html:`<div class="msg ${m.me?'me':''}"><p>${esc(m.text)}</p></div>`).join('')}${O.busy?`<div class="msg"><p class="typing"><i></i><i></i><i></i></p></div>`:''}</div>
  <div class="chipset faqchips">${top.map(q=>`<button class="chip" data-act="orc-quick" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
  <form class="cp-f" data-form="orc-ask"><input name="q" required autocomplete="off" placeholder="${t('orc_ask_ph')}" aria-label="${t('orc_ask_ph')}"><button class="btn sm" ${O.busy?'disabled':''}>${t('send')}</button></form>`;
}
function handoffHTML(){ return `<div class="msg"><p>${t('orc_to_help')}</p><form data-form="orc-ticket" class="mini-form"><input name="name" required placeholder="${t('full_name')}" aria-label="${t('full_name')}"><input name="contact" required placeholder="${t('email_or_phone')}" aria-label="${t('email_or_phone')}"><button class="btn sm">${t('send_request')}</button></form></div>`; }
function answer(q){
  O.thread.push({me:true, text:q}); O.busy = true; pane();
  setTimeout(() => {
    const r = answerFor(q); O.busy = false;
    O.thread.push({me:false, text:r.text});
    if (r.prods) O.thread.push({html:`<div class="msg prods">${r.prods.map(p=>`<a class="orc-prod" href="#p-${p.id}" data-act="orc-go"><span class="cl-art">${A.product(p)}</span><span><b>${esc(H.pName(p))}</b><small>${esc(H.pOrigin(p))} · ${money(H.unitPrice(p))}</small></span></a>`).join('')}</div>`});
    if (r.link) O.thread.push({html:`<div class="msg"><a class="btn sm" href="${r.link[0]}" data-act="orc-go">${esc(r.link[1]())}</a></div>`});
    if (r.handoff==='help') O.thread.push({html:handoffHTML()});
    pane();
  }, 450);
}
window.ORACLE = {
  open(tab){ O.tab = tab||O.tab; $('#chatpane').hidden = true; pane(); $('#oraclepane').focus(); },
  refresh(){ if (!$('#oraclepane').hidden) pane(); renderDock(); },
  answerFor,
  act: {
    'orc-close': () => { $('#oraclepane').hidden = true; },
    'orc-open': () => ORACLE.open(),
    'orc-tab': el => { O.tab = el.dataset.k; pane(); },
    'orc-start': () => { O.started = true; O.step = 0; const st = $('.orc-stage'); if (st) { st.classList.add('shaking'); st.innerHTML = qbox(true); } setTimeout(pane, matchMedia('(prefers-reduced-motion: reduce)').matches?0:1100); },
    'orc-pick': el => { O.ans[el.dataset.k] = O.ans[el.dataset.k]===el.dataset.v ? '' : el.dataset.v; pane(); },
    'orc-ans': el => { const k = el.dataset.k; if (k!=='food') O.ans[k] = el.dataset.v; if (O.step < QS.length-1) { O.step++; pane(); } else finish(); },
    'orc-again': () => { O = {tab:'quiz', step:0, ans:{}, busy:false, result:null, thread:O.thread, started:false}; pane(); },
    'orc-go': el => { if (innerWidth < 900) $('#oraclepane').hidden = true; const h = el.getAttribute('href'); if (location.hash === h) H.route(); },
    'orc-quick': el => { if (!O.busy) answer(el.dataset.q); },
  },
  forms: {
    'orc-ask': f => { const q = new FormData(f).get('q').trim(); if (q && !O.busy) answer(q); },
    'orc-ticket': f => { const fd = new FormData(f); const id = 'YC'+Date.now().toString().slice(-6); H.S.tickets.unshift({id, name:fd.get('name'), contact:fd.get('contact'), q:(O.thread.filter(m=>m.me).slice(-1)[0]||{}).text||'', t:Date.now(), status:'open', via:'oracle'}); H.save(); O.thread.push({me:false, text:t('ticket_ok_p',{id})}); pane(); }
  }
};
function renderDock(){
  $('#dock').innerHTML = `<button class="dock-b chat" data-act="open-chat" aria-label="${t('chat')}">${A.icon('chat')}<span>${t('chat')}</span><i class="badge" id="b-chat" hidden></i></button><button class="dock-b orc" data-act="orc-open" aria-label="${t('oracle_name')}"><span class="orc-av">${A.oracle()}</span><span>${t('oracle_name')}</span></button>`;
  H.paintBadges();
}
renderDock();
}
