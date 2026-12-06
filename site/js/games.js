/* Họa Vân — Khu giải trí: trò chơi đặc sản nhận Hoa (học về vùng đất & làng nghề)
   Cập nhật DOM tại chỗ (không vẽ lại cả trang) để lật thẻ mượt, ảnh được nạp trước, có âm thanh (Web Audio). */
{
const H = window.HGAPP; const {t, L, esc, A, D, $, $$} = H; const S = H.S;
const CAP = 300;
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const left = () => { if (S.games.day !== H.today()) { S.games = {day:H.today(), earned:0}; H.save(); } return CAP - S.games.earned; };
const give = (n, why) => { const g = Math.max(0, Math.min(n, left())); if (g) { S.games.earned += g; H.addGem(g, why); } return g; };
const preload = urls => urls.forEach(u => { const i = new Image(); i.decoding = 'async'; i.src = u; });
let G = {mode:''};

/* ---------- Âm thanh ---------- */
let AC = null;
const muted = () => !!S.games.mute;
function tone(freq, dur=.12, type='sine', vol=.18, delay=0){
  if (muted()) return; try { AC = AC || new (window.AudioContext||window.webkitAudioContext)(); } catch(e){ return; }
  const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(freq, t0); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0+.012); g.gain.exponentialRampToValueAtTime(.0008, t0+dur);
  o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0+dur+.02);
}
const SFX = {
  flip: () => tone(620, .06, 'triangle', .12),
  match: () => { tone(660, .12, 'sine', .16); tone(990, .18, 'sine', .14, .09); },
  miss: () => tone(180, .18, 'sawtooth', .07),
  right: () => { tone(784, .1, 'sine', .16); tone(1175, .16, 'sine', .14, .08); },
  wrong: () => { tone(220, .14, 'square', .06); tone(165, .2, 'square', .05, .1); },
  win: () => [523, 659, 784, 1047].forEach((f,i) => tone(f, .2, 'triangle', .15, i*.11))
};

/* ---------- Câu đố nhiều dạng ---------- */
const places = () => D.places;
const prods = () => H.allProducts().filter(p=>p.img && H.placeById(p.pl));
function makeQuiz(){
  const ps = shuffle(prods()); const pls = shuffle(places()); const out = [];
  const opt4 = (right, pool) => shuffle([right].concat(shuffle(pool.filter(x=>x!==right)).slice(0,3)));
  // 1. Sản phẩm này đến từ đâu?
  ps.slice(0,3).forEach(p => out.push({k:'from', img:p.img, title:H.pName(p), q:t('gq_from'), opts:opt4(p.pl, places().map(x=>x.id)).map(id=>({v:id, label:L(H.placeById(id).n)})), ans:p.pl, why:H.pStory(p).split('. ').slice(0,2).join('. ')+'.'}));
  // 2. Đâu là đặc sản của vùng X? (chọn ảnh)
  pls.slice(0,2).forEach(pl => { const mine = ps.filter(p=>p.pl===pl.id); if (!mine.length) return; const r = mine[0]; const others = shuffle(ps.filter(p=>p.pl!==pl.id)).slice(0,3);
    out.push({k:'spec', q:t('gq_spec',{p:L(pl.n)}), pics:true, opts:shuffle([r].concat(others)).map(p=>({v:p.id, img:p.img, label:H.pName(p)})), ans:r.id, why:L(pl.sub)}); });
  // 3. Thực phẩm hay thủ công?
  const pc = ps[5]; out.push({k:'cat', img:pc.img, title:H.pName(pc), q:t('gq_cat'), opts:[{v:'fb', label:t('nav_food')},{v:'hc', label:t('nav_craft')}], ans:pc.cat, why:t('cat_'+pc.cat+'_lead')});
  // 4. OCOP mấy sao?
  const po = ps.find(p=>p.ocop>=3 && !out.some(q=>q.title===H.pName(p)));
  if (po) out.push({k:'ocop', img:po.img, title:H.pName(po), q:t('gq_ocop'), opts:[3,4,5].map(n=>({v:String(n), label:`OCOP ${n}★`})), ans:String(po.ocop), why:t('gq_ocop_why')});
  // 5. Vị nổi bật
  const pt = ps.find(p=>p.cat==='fb' && (p.taste||[]).length && !out.some(q=>q.title===H.pName(p)));
  if (pt) out.push({k:'taste', img:pt.img, title:H.pName(pt), q:t('gq_taste'), opts:opt4(pt.taste[0], ['sweet','sour','salty','bitter','umami']).map(x=>({v:x, label:t('t_'+x)})), ans:pt.taste[0], why:''});
  return shuffle(out).slice(0,8);
}
function quizHTML(){
  if (G.i >= G.q.length) return `<div class="g-end"><p class="ok big">${t('g_score',{n:G.score,m:G.q.length,g:G.got})}</p><button class="btn sm" data-act="g1-start">${t('g_again')}</button></div>`;
  const q = G.q[G.i]; const done = G.pick!=null;
  return `<div class="g-top"><b>${t('g1_h')}</b><span>${t('g_q',{n:G.i+1,m:G.q.length})}</span><i class="g-prog"><u style="width:${G.i/G.q.length*100}%"></u></i></div>
    <div class="g1 ${q.pics?'pics':''}">${q.img?`<img src="${q.img}" alt="${esc(q.title||'')}" decoding="async">`:''}<div><p class="g-q">${esc(q.q)}</p>${q.title?`<p class="g-name">${esc(q.title)}</p>`:''}
    <div class="g-opts">${q.opts.map(o=>{const cls = !done?'':o.v===q.ans?'right':o.v===G.pick?'wrong':'fade'; return `<button class="chip ${q.pics?'pic':''} ${cls}" data-act="g1-pick" data-v="${esc(o.v)}" ${done?'disabled':''}>${o.img?`<img src="${o.img}" alt="">`:''}<span>${esc(o.label)}</span></button>`}).join('')}</div>
    <div class="g-fb" aria-live="polite">${done?`<p class="${G.pick===q.ans?'ok':'red'}">${G.pick===q.ans?t('g_right'):t('g_wrong',{r:q.opts.find(o=>o.v===q.ans).label})}</p>${q.why?`<p class="small">${esc(q.why)}</p>`:''}<button class="btn sm" data-act="g1-next">${t('g_next')}</button>`:''}</div></div></div>`;
}
function memHTML(){
  return `<div class="g-top"><b>${t('g2_h')}</b><span id="g2moves">${t('g_moves',{n:G.moves})}</span></div>
  <div class="g2">${G.cards.map((c,i)=>`<button class="mcard" data-act="g2-flip" data-i="${i}" aria-label="?"><span class="mc-in"><span class="mc-f mc-back"><i>${A.logo()}</i></span><span class="mc-f mc-front">${c.type==='img'?`<img src="${c.p.img}" alt="" decoding="async">`:`<span>${esc(c.label)}</span>`}</span></span></button>`).join('')}</div>
  <div class="g-fb" id="g2end" aria-live="polite"></div>`;
}
const paint = () => { const b = $('#gbox'); if (!b) return; b.innerHTML = G.mode==='quiz' ? quizHTML() : G.mode==='mem' ? memHTML() : ''; b.classList.toggle('on', !!G.mode); };

window.GAMES = {
  view(){
    const l = left();
    return `<p>${t('games_p')}</p><div class="g-bar">${l<=0?`<span class="muted small">${t('g_cap')}</span>`:`<span class="small">${t('g_left',{n:l})}</span>`}<button class="chip sm" data-act="g-mute" aria-pressed="${!muted()}">${muted()?'🔇 '+t('g_sound_off'):'🔊 '+t('g_sound_on')}</button></div>
      <div class="g-cards"><button class="g-card" data-act="g1-start"><img src="img/C_hue.jpg" alt="" loading="lazy"><span><b>${t('g1_h')}</b><small>${t('g1_p')}</small></span></button>
      <button class="g-card" data-act="g2-start"><img src="img/bautruc.jpg" alt="" loading="lazy"><span><b>${t('g2_h')}</b><small>${t('g2_p')}</small></span></button></div><div class="game box" id="gbox"></div>`;
  },
  after(){ paint(); },
  act: {
    'g-mute': el => { S.games.mute = !S.games.mute; H.save(); el.textContent = muted()?'🔇 '+t('g_sound_off'):'🔊 '+t('g_sound_on'); if (!muted()) SFX.right(); },
    'g1-start': () => { G = {mode:'quiz', q:makeQuiz(), i:0, score:0, pick:null, got:0}; preload(G.q.flatMap(q=>[q.img].concat((q.opts||[]).map(o=>o.img)).filter(Boolean))); paint(); $('#gbox').scrollIntoView({behavior:'smooth', block:'nearest'}); },
    'g1-pick': el => { const q = G.q[G.i]; if (G.pick!=null) return; G.pick = el.dataset.v; if (G.pick===q.ans) { G.score++; G.got += give(30, t('g1_h')); SFX.right(); } else SFX.wrong(); paint(); },
    'g1-next': () => { G.i++; G.pick = null; if (G.i >= G.q.length) SFX.win(); paint(); },
    'g2-start': () => { const seen = {}; const ps = shuffle(prods().filter(p=>p.cat==='hc')).filter(p=>!seen[p.pl]&&(seen[p.pl]=1)).slice(0,6);
      const cards = []; ps.forEach(p=>{ const pl = H.placeById(p.pl); cards.push({k:p.id, type:'img', p}); cards.push({k:p.id, type:'txt', p, label:L(pl.sub).split(',')[0].trim()+' · '+L(pl.n)}); });
      preload(ps.map(p=>p.img)); G = {mode:'mem', cards:shuffle(cards), open:[], done:[], moves:0, won:0, lock:false}; paint(); $('#gbox').scrollIntoView({behavior:'smooth', block:'nearest'}); },
    'g2-flip': el => { const i = +el.dataset.i; const c = G.cards[i]; if (G.lock || G.won || G.open.includes(i) || G.done.includes(c.k)) return;
      el.classList.add('up'); el.setAttribute('aria-label', c.label || H.pName(c.p)); SFX.flip(); G.open.push(i);
      if (G.open.length < 2) return;
      G.moves++; $('#g2moves').textContent = t('g_moves',{n:G.moves}); const [a,b] = G.open.map(x=>G.cards[x]); const els = G.open.map(x=>$(`.mcard[data-i="${x}"]`));
      if (a.k===b.k && a.type!==b.type) { G.done.push(a.k); G.open = []; els.forEach(e=>e.classList.add('done')); SFX.match();
        if (G.done.length===G.cards.length/2) { G.won = true; G.wg = give(Math.max(30, 150-(G.moves-6)*10), t('g2_h')); setTimeout(SFX.win, 250); $('#g2end').innerHTML = `<p class="ok big">${t('g_done',{n:G.moves,g:G.wg})}</p><button class="btn sm" data-act="g2-start">${t('g_again')}</button>`; } }
      else { G.lock = true; setTimeout(()=>{ SFX.miss(); els.forEach(e=>{ e.classList.remove('up'); e.classList.add('shake'); setTimeout(()=>e.classList.remove('shake'), 300); }); G.open = []; G.lock = false; }, 620); }
    }
  },
  forms: {}
};
}
