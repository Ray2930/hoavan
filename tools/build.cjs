const fs=require('fs'), path=require('path');
let O; try { O=require('opencc-js'); } catch(e) { O=require('/home/claude/npmdl/opencc/package/dist/umd/full.js'); }const tw=O.Converter({from:'cn',to:'tw'});
const R=p=>{delete require.cache[require.resolve(p)];return require(p)};
const ROOT=path.join(__dirname,'..'); const SD=path.join(ROOT,'srcdata')+'/'; const SITE=path.join(ROOT,'site')+'/';
const addTw=o=>{ if(o&&typeof o==='object'){ if('zh' in o && !('tw' in o)) o.tw=tw(o.zh); for(const k in o) if(k!=='tw'&&typeof o[k]==='object') addTw(o[k]); } return o; };
const arr5=a=>addTw({vi:a[0],en:a[1],zh:a[2],ko:a[3],ru:a[4]});
const places=addTw(R(SD+'places.cjs'));
const shops=R(SD+'shops.cjs');
const ST=R(SD+'stories.cjs'), SP=R(SD+'specs.cjs'), P2=R(SD+'places2.cjs');
const products=R(SD+'products.cjs').map(p=>{const sp=SP[p.id]||{};const o=Object.assign({},p,{n:arr5(sp.n||p.n),s:arr5(ST[p.id]||p.s),img:'img/'+p.id+'.jpg',wiki:sp.wiki||'',life:sp.life||0,keep:sp.keep||'dry',vfx:sp.vfx||null});if(sp.v)o.v=sp.v;if(sp.m)o.m=arr5(sp.m);if(sp.u)o.u=arr5(sp.u);return o;});
const ORI=R(SD+'origin.cjs');
products.forEach(p=>{p.o=ORI[p.id]||'';p.vimg=fs.existsSync(SITE+'img/v/'+p.id+'_1.jpg');p.m3d=fs.existsSync(SITE+'m3d/'+p.id+'.json');});
places.forEach(p=>{const x=P2[p.id];p.img='img/C_'+p.id+'.jpg';if(x){p.c=arr5(x.c);p.u=arr5(x.u);}});
const credits=fs.readFileSync(SD+'credits.tsv','utf8').trim().split('\n').map(l=>l.split('\t')).concat(fs.readFileSync(SD+'blog_credits.tsv','utf8').trim().split('\n').map(l=>l.split('\t')).map(r=>['blog/'+r[0],r[1],r[2],r[3]]));
const ui={};
for(const f of ['ui1.cjs','ui2.cjs','ui3.cjs','ui4.cjs','ui5.cjs'].filter(f=>fs.existsSync(SD+f))){const m=R(SD+f);for(const k in m){ if(ui[k]&&!['ui3.cjs','ui4.cjs','ui5.cjs'].includes(f)) console.log('DUP',k); if(m[k].length!==5) console.log('LEN',k,m[k].length); ui[k]=arr5(m[k]);}}
const sl=R(SD+'ui_seller.cjs');for(const k in sl){ if(ui[k]) console.log('DUP',k); ui[k]={vi:sl[k][0],en:sl[k][1]}; }
const ex=R(SD+'extra.cjs');
const vars=ex.vars;vars['Hồng sen']={en:'Lotus pink',zh:'荷粉色',ko:'연분홍',ru:'Розовый лотос'};vars['Đen tuyền (Mỹ A)']={en:'Jet black (My A)',zh:'纯黑（美阿）',ko:'칠흑(미아)',ru:'Угольно-чёрный (Мия)'};for(const k in vars) vars[k].tw=tw(vars[k].zh);
const map=JSON.parse(fs.readFileSync(path.join(__dirname,'vnmap.json')));
const vnprov=JSON.parse(fs.readFileSync(path.join(__dirname,'vnprov_map.json')));
const blog=fs.existsSync(SD+'blog.cjs')?R(SD+'blog.cjs'):null; if(blog) blog.posts=blog.posts.map(p=>Object.assign({},p,{t:arr5(p.t),s:arr5(p.s)}));
const BCR=Object.fromEntries(fs.readFileSync(SD+'blog_credits.tsv','utf8').trim().split('\n').map(l=>l.split('\t')).map(r=>[r[0],r.slice(1)]));
const BF=fs.existsSync(SD+'blog_flow.cjs')?R(SD+'blog_flow.cjs'):{}; const BS=R(SD+'blog_sec.cjs'); if(blog){ blog.sec={}; for(const pl in BS){ blog.sec[pl]={}; for(const k in BS[pl]) blog.sec[pl][k]=BS[pl][k].filter(it=>fs.existsSync('/home/claude/site/img/blog/'+it.k+'.jpg')).map(it=>({k:it.k,n:it.n,d:it.d,c:BCR[it.k]?[BCR[it.k][1],BCR[it.k][2]]:null})); } }
if(blog){ blog.flow=BF; const ST={}; for(const f of ['blog_story1.cjs','blog_story2.cjs','blog_story3.cjs']) if(fs.existsSync(SD+f)) Object.assign(ST,R(SD+f)); blog.story=ST; }
const HG={vnprov,blog,credits,langs:ex.langs,places,shops,products,ui,vars,faq:addTw(ex.faq),reviews:addTw(ex.reviews),provinces:ex.provinces,map};
const js='window.HG='+JSON.stringify(HG).replace(/</g,'\\u003c')+';';
fs.writeFileSync(SITE+'js/data.js',js);
console.log('data.js',(js.length/1024).toFixed(0)+'KB', 'ui keys',Object.keys(ui).length);
// kiểm tra khóa
const used=new Set();
for(const f of ['app.js','oracle.js','seller.js','admin.js','games.js','ext.js','v3d.js'].filter(f=>fs.existsSync(SITE+'js/'+f))){const s=fs.readFileSync(SITE+'js/'+f,'utf8');for(const m of s.matchAll(/\bt\('([a-zA-Z0-9_]+)'[,)]/g)) used.add(m[1]);}
const dyn=['b0_h','b1_h','b2_h','b3_h','b4_h','b0_p','b1_p','b2_p','b3_p','b4_p','b0_cta','b1_cta','b2_cta','b3_cta','b4_cta'];
const missing=[...used,...dyn].filter(k=>!ui[k]);console.log('MISSING',missing.join(' '));
// thiếu bản dịch
const langs=['vi','en','zh','ko','ru'];let miss=0;
for(const k in ui) if(!sl[k]) for(const l of langs) if(!ui[k][l]) {console.log('NO',l,k);miss++;}
for(const p of products) if(!p.v.every(v=>/^[\d.,]+\s*(g|kg|ml)$/.test(v[0])||vars[v[0]])) console.log('VAR?',p.id,p.v.map(v=>v[0]));
