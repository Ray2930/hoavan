/* Họa Vân — hình minh họa sản phẩm & banner, vẽ bằng SVG (không dùng ảnh ngoài) */
(function(){
const A = {};
const sh = (hex, f) => { // làm sáng (f>0) / tối (f<0)
  const n = parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255;
  const m = f<0?0:255, k=Math.abs(f);
  r=Math.round(r+(m-r)*k); g=Math.round(g+(m-g)*k); b=Math.round(b+(m-b)*k);
  return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
};
A.sh = sh;
const lotus = (x,y,s,col) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"><path d="M0 0c-6-8-6-18 0-26 6 8 6 18 0 26z"/><path d="M0 0c-10-4-16-12-16-22 9 2 15 9 16 22z"/><path d="M0 0c10-4 16-12 16-22-9 2-15 9-16 22z"/><path d="M-20 2h40"/></g>`;
const wave = (y,col,w=200) => { let d=`M0 ${y}`; for(let x=0;x<w;x+=20) d+=` q5 -6 10 0 t10 0`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`; };
const shadow = (cx,cy,rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx*0.16}" fill="#0b1a3c" opacity=".14"/>`;
const label = (x,y,w,h,c1,c2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fffdf7"/><rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" rx="2" fill="none" stroke="${c1}" stroke-width="1.5"/>${lotus(x+w/2,y+h*0.62,h/80,c1)}<rect x="${x+w*0.22}" y="${y+h*0.72}" width="${w*0.56}" height="3" rx="1.5" fill="${c2}"/>`;

const D = {
box:(c)=>`${shadow(100,168,62)}<path d="M40 70l60-22 60 22v78l-60 20-60-20z" fill="${sh(c[0],-.25)}"/><path d="M40 70l60 20v78l-60-20z" fill="${c[0]}"/><path d="M100 90l60-20v78l-60 20z" fill="${sh(c[0],-.18)}"/><path d="M40 70l60-22 60 22-60 20z" fill="${sh(c[0],.18)}"/><path d="M54 88l38 13v50l-38-13z" fill="#fffdf7" opacity=".96"/>${lotus(73,128,.75,c[0])}<path d="M60 102l26 9" stroke="${c[1]}" stroke-width="3" stroke-linecap="round"/><path d="M100 90l60-20" stroke="${c[1]}" stroke-width="6"/><path d="M40 70l60 20" stroke="${c[1]}" stroke-width="6"/>`,
pouch:(c)=>`${shadow(100,170,50)}<path d="M58 52h84l6 18-4 92c-1 6-5 9-11 9H67c-6 0-10-3-11-9l-4-92z" fill="${c[0]}"/><path d="M58 52h84l2 8H56z" fill="${sh(c[0],-.3)}"/><path d="M56 60h88" stroke="${sh(c[0],.35)}" stroke-width="2" stroke-dasharray="3 3"/><path d="M128 66c4 30 4 70 0 96" stroke="#fff" stroke-opacity=".18" stroke-width="8" fill="none"/>${label(70,88,60,56,c[0],c[1])}`,
bottle:(c)=>`${shadow(100,172,34)}<path d="M90 30h20v10h-20z" fill="${c[1]}"/><path d="M92 40h16v18c0 6 18 14 18 30v72c0 6-4 10-10 10H84c-6 0-10-4-10-10V88c0-16 18-24 18-30z" fill="${c[0]}" opacity=".92"/><path d="M80 96h40v58H80z" fill="${sh(c[0],-.25)}" opacity=".4"/><path d="M114 92c3 18 3 50 0 70" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>${label(78,104,44,48,c[0],c[1])}`,
jar:(c)=>`${shadow(100,170,48)}<rect x="62" y="44" width="76" height="18" rx="4" fill="${c[1]}"/><rect x="62" y="56" width="76" height="4" fill="${sh(c[1],-.25)}"/><path d="M58 64h84c4 0 6 3 6 7v84c0 8-6 14-14 14H66c-8 0-14-6-14-14V71c0-4 2-7 6-7z" fill="${c[0]}"/><path d="M58 64h84" stroke="${sh(c[0],-.2)}" stroke-width="2"/><path d="M134 76v80" stroke="#fff" stroke-opacity=".4" stroke-width="6" stroke-linecap="round"/>${label(70,90,60,54,sh(c[1],-.1),c[1])}`,
nest:(c)=>`${shadow(100,168,56)}<path d="M44 92c0 40 26 66 56 66s56-26 56-66z" fill="${c[0]}"/><path d="M44 92h112" stroke="${c[1]}" stroke-width="3"/>${Array.from({length:14},(_,i)=>`<path d="M${50+i*7} ${100+ (i%3)*4}c10 10 18 24 22 44" stroke="${sh(c[0],-.12)}" stroke-width="2" fill="none"/>`).join('')}${Array.from({length:10},(_,i)=>`<path d="M${52+i*10} 96q10 8 20 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>`).join('')}<rect x="64" y="40" width="72" height="34" rx="4" fill="#fffdf7" stroke="${c[1]}" stroke-width="2"/>${lotus(100,66,.7,c[1])}`,
discs:(c)=>`${shadow(100,166,64)}${[0,1,2,3,4].map(i=>`<ellipse cx="${100-i*3}" cy="${150-i*14}" rx="62" ry="18" fill="${i%2?c[0]:sh(c[0],-.06)}" stroke="${sh(c[0],-.22)}" stroke-width="1.5"/>`).join('')}<ellipse cx="88" cy="94" rx="62" ry="18" fill="${sh(c[0],.08)}" stroke="${sh(c[0],-.22)}" stroke-width="1.5"/>${Array.from({length:18},(_,i)=>`<circle cx="${50+((i*37)%76)}" cy="${86+((i*13)%16)}" r="1.2" fill="${c[1]}"/>`).join('')}<path d="M40 128h120" stroke="${c[1]}" stroke-width="5" opacity=".75"/>`,
vase:(c)=>`${shadow(100,174,40)}<path d="M84 26h32v8c0 8-8 12-8 22 0 12 34 24 34 62 0 30-18 50-42 50s-42-20-42-50c0-38 34-50 34-62 0-10-8-14-8-22z" fill="${c[1]}" stroke="${c[0]}" stroke-width="2.5"/><path d="M82 34h36" stroke="${c[0]}" stroke-width="3"/><path d="M64 98c24 8 48 8 72 0" stroke="${c[0]}" stroke-width="2" fill="none"/><path d="M60 150c26 8 54 8 80 0" stroke="${c[0]}" stroke-width="2" fill="none"/>${lotus(100,140,1.05,c[0])}<path d="M74 128c-6-4-10-10-8-16M126 128c6-4 10-10 8-16" stroke="${c[0]}" stroke-width="2" fill="none"/><path d="M128 100c4 14 4 30-2 44" stroke="#fff" stroke-width="5" opacity=".7" fill="none" stroke-linecap="round"/>`,
terra:(c)=>`${shadow(100,174,44)}<path d="M80 30h40l-4 12c0 6 36 20 36 64 0 36-22 60-52 60s-52-24-52-60c0-44 36-58 36-64z" fill="${c[0]}"/><path d="M80 30h40" stroke="${sh(c[0],-.3)}" stroke-width="5" stroke-linecap="round"/><path d="M58 96h84M54 120h92" stroke="${c[1]}" stroke-width="3" opacity=".8"/>${[0,1,2,3,4,5].map(i=>`<path d="M${62+i*14} 104l7 9 7-9" stroke="${c[1]}" stroke-width="2" fill="none"/>`).join('')}<path d="M128 70c10 16 14 40 8 62" stroke="#fff" stroke-width="5" opacity=".22" fill="none" stroke-linecap="round"/>`,
plate:(c)=>`${shadow(100,170,70)}<ellipse cx="100" cy="100" rx="76" ry="76" fill="${c[1]}" stroke="${sh(c[1],-.12)}" stroke-width="2"/><circle cx="100" cy="100" r="66" fill="none" stroke="${c[0]}" stroke-width="3"/><circle cx="100" cy="100" r="44" fill="none" stroke="${c[0]}" stroke-width="1.5"/>${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return `<path d="M${100+Math.cos(a)*50} ${100+Math.sin(a)*50}q${Math.cos(a+.6)*8} ${Math.sin(a+.6)*8} ${Math.cos(a)*12} ${Math.sin(a)*12}" stroke="${c[0]}" stroke-width="2" fill="none"/>`}).join('')}<path d="M78 104c8-14 26-16 36-8 6 4 12 4 16 0-2 10-10 16-20 14-10 10-26 8-32-6z" fill="${c[0]}"/><circle cx="82" cy="102" r="1.8" fill="${c[1]}"/>${lotus(112,90,.8,c[0])}`,
scarf:(c)=>`${shadow(100,172,62)}<path d="M38 40h124v26c-20 10-40 4-62 14s-42 4-62 14z" fill="${c[0]}"/><path d="M38 94c20-10 40-4 62-14s42-4 62-14v86c-20 10-40 4-62 14s-42 4-62 14z" fill="${sh(c[0],-.12)}"/>${[0,1,2,3].map(i=>`<path d="M38 ${108+i*16}c20-10 40-4 62-14s42-4 62-14" stroke="${c[1]}" stroke-width="${i%2?2:4}" fill="none" opacity=".9"/>`).join('')}${[0,1,2,3,4,5,6].map(i=>`<path d="M${50+i*16} ${120-i*3}l6-6 6 6-6 6z" fill="${c[1]}" opacity=".85"/>`).join('')}${Array.from({length:12},(_,i)=>`<path d="M${42+i*10} ${178-i*1.2}v10" stroke="${c[1]}" stroke-width="2"/>`).join('')}`,
basket:(c)=>`${shadow(100,170,60)}<path d="M52 82c0-40 96-40 96 0" stroke="${sh(c[0],-.2)}" stroke-width="7" fill="none"/><path d="M40 82h120l-12 80c-1 6-5 8-10 8H62c-5 0-9-2-10-8z" fill="${c[0]}"/>${[0,1,2,3,4,5].map(i=>`<path d="M${44+i*1.6} ${92+i*13}h${112-i*3.2}" stroke="${c[1]}" stroke-width="3" opacity=".55"/>`).join('')}${Array.from({length:11},(_,i)=>`<path d="M${48+i*10.5} 84l${(i-5)*1.4} 82" stroke="${sh(c[0],.2)}" stroke-width="2.4"/>`).join('')}<path d="M40 82h120" stroke="${sh(c[0],-.25)}" stroke-width="6" stroke-linecap="round"/>`,
bag:(c)=>`${shadow(100,172,56)}<path d="M72 74c0-30 56-30 56 0" stroke="${sh(c[1],-.1)}" stroke-width="6" fill="none"/><path d="M46 70h108l-6 92c0 5-4 8-9 8H61c-5 0-9-3-9-8z" fill="${c[0]}"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M48 ${82+i*11}h104" stroke="${i%3==1?c[1]:sh(c[0],-.12)}" stroke-width="${i%3==1?4:2}" opacity=".9"/>`).join('')}${[0,1,2,3,4].map(i=>`<path d="M${62+i*19} 115l8-9 8 9-8 9z" fill="none" stroke="${c[1]}" stroke-width="2.4"/>`).join('')}`,
frame:(c)=>`${shadow(100,174,66)}<rect x="30" y="34" width="140" height="132" rx="3" fill="${c[1]}"/><rect x="40" y="44" width="120" height="112" fill="${c[0]}"/><path d="M40 128c14-30 22-48 30-48 8 0 10 22 18 22s12-40 22-40 12 30 20 30 10-12 14-12 8 8 16 20v56H40z" fill="${sh(c[0],.18)}"/><path d="M40 136c20-6 40 4 60-2s40-6 60 2" stroke="${sh(c[0],.32)}" stroke-width="2" fill="none"/><path d="M96 142l14-4 4 4z" fill="${sh(c[0],.4)}"/><circle cx="132" cy="66" r="8" fill="${sh(c[0],.3)}"/>`,
embroidery:(c)=>`${shadow(100,174,66)}<rect x="30" y="34" width="140" height="132" rx="3" fill="${sh(c[0],-.25)}"/><rect x="40" y="44" width="120" height="112" fill="${c[1]}"/>${Array.from({length:9},(_,i)=>`<path d="M40 ${112+i*5}h120" stroke="#6E8B3D" stroke-width="2" stroke-dasharray="2 2" opacity="${.5+i*.05}"/>`).join('')}<path d="M40 108c10-26 18-38 26-38s10 20 16 20 10-30 18-30 12 28 20 28 10-16 16-16 10 14 24 36z" fill="none" stroke="${c[0]}" stroke-width="2.2" stroke-dasharray="3 2"/><path d="M84 126c6-4 14-4 20 0l-2 4h-16z" fill="${c[0]}"/><path d="M94 112v14" stroke="${c[0]}" stroke-width="1.5"/>`,
bracelet:(c)=>`${shadow(100,168,60)}<ellipse cx="100" cy="112" rx="64" ry="44" fill="none" stroke="${sh(c[1],-.1)}" stroke-width="16"/><ellipse cx="100" cy="106" rx="64" ry="44" fill="none" stroke="${c[0]}" stroke-width="14"/><ellipse cx="100" cy="106" rx="64" ry="44" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 6" opacity=".9"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<circle cx="${100+Math.cos(a)*64}" cy="${106+Math.sin(a)*44}" r="2.6" fill="${c[1]}"/>`}).join('')}<path d="M48 82c10-10 24-16 40-18" stroke="#fff" stroke-width="4" opacity=".8" fill="none" stroke-linecap="round"/>`,
hat:(c)=>`${shadow(100,160,74)}<path d="M100 40L22 140c40 18 116 18 156 0z" fill="${c[0]}"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${100-(i+1)*9.6} ${52+i*11}c${(i+1)*6} ${4} ${(i+1)*13.2} ${4} ${(i+1)*19.2} 0" stroke="${c[1]}" stroke-width="1.4" fill="none" opacity=".75"/>`).join('')}<path d="M100 40L22 140" stroke="${sh(c[0],-.2)}" stroke-width="2"/><path d="M100 40l24 96" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M60 146c10 22 70 22 80 0" stroke="#7A1E1E" stroke-width="2" fill="none"/>`,
flower:(c)=>`${shadow(100,174,44)}${[[70,84,c[0]],[112,70,c[1]],[132,104,c[0]],[88,110,c[1]],[110,98,sh(c[0],.2)]].map(([x,y,col],k)=>`<path d="M${x} ${y+6}L${100+(k-2)*4} 166" stroke="#3E6B35" stroke-width="2.2"/>${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<ellipse cx="${x+Math.cos(a)*10}" cy="${y+Math.sin(a)*10}" rx="9" ry="5" transform="rotate(${i*45} ${x+Math.cos(a)*10} ${y+Math.sin(a)*10})" fill="${col}"/>`}).join('')}<circle cx="${x}" cy="${y}" r="5" fill="#fff4c2"/>`).join('')}<path d="M86 150l14 6 14-6-4 20H90z" fill="#7A5A2E"/>`,
lantern:(c)=>`${shadow(100,178,36)}<path d="M100 14v20" stroke="#4A3520" stroke-width="2"/><rect x="88" y="32" width="24" height="8" rx="2" fill="#4A3520"/><path d="M90 40c-40 8-46 92 0 106h20c46-14 40-98 0-106z" fill="${c[0]}"/>${[-30,-15,0,15,30].map(o=>`<path d="M${100+o*.3} 40c${o} 20 ${o} 86 0 106" stroke="${sh(c[0],-.25)}" stroke-width="1.6" fill="none"/>`).join('')}<path d="M100 60c-26 6-28 64 0 72" stroke="${c[1]}" stroke-width="8" opacity=".35" fill="none"/><rect x="88" y="146" width="24" height="8" rx="2" fill="#4A3520"/>${[0,1,2,3,4,5].map(i=>`<path d="M${92+i*3.2} 154v16" stroke="${c[1]}" stroke-width="1.8"/>`).join('')}`,
stone:(c)=>`${shadow(100,170,60)}<path d="M44 150h112l-8 16H52z" fill="${sh(c[0],-.2)}"/>${[-48,-24,0,24,48].map((o,i)=>`<path d="M100 148c${o*.2-14} -${30+Math.abs(o)*.2} ${o-6} -${60-Math.abs(o)*.5} ${o} -${86-Math.abs(o)*.9}c${8-o*.1} ${26} ${10} ${60} ${-o} ${86}z" fill="${i%2?c[0]:sh(c[0],.12)}" stroke="${c[1]}" stroke-width="1.4"/>`).join('')}<path d="M70 150h60" stroke="${c[1]}" stroke-width="2"/>`,
teapot:(c)=>`${shadow(100,170,70)}<path d="M66 82h60c10 0 14 8 14 18v28c0 22-18 36-44 36s-44-14-44-36v-28c0-10 4-18 14-18z" fill="${c[1]}" stroke="${c[0]}" stroke-width="2.4"/><path d="M140 100c18-4 26 12 10 26" stroke="${c[0]}" stroke-width="6" fill="none"/><path d="M52 104c-14-10-22-8-30-2l20 22" stroke="${c[0]}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M78 82c0-14 36-14 36 0z" fill="${c[0]}"/><circle cx="96" cy="66" r="5" fill="${c[0]}"/><path d="M70 130c12 6 40 6 52 0" stroke="${c[0]}" stroke-width="2" fill="none"/><path d="M84 110c4-10 18-10 22 0-6 6-16 6-22 0z" fill="${c[0]}"/><path d="M144 150h28l-3 16h-22z" fill="${c[1]}" stroke="${c[0]}" stroke-width="2"/><path d="M28 150h28l-3 16H31z" fill="${c[1]}" stroke="${c[0]}" stroke-width="2"/>`,
lacquer:(c)=>`${shadow(100,168,64)}<path d="M36 104c0-30 128-30 128 0v40c0 18-128 18-128 0z" fill="${sh(c[0],-.25)}"/><ellipse cx="100" cy="104" rx="64" ry="22" fill="${c[0]}"/><ellipse cx="100" cy="104" rx="52" ry="16" fill="none" stroke="${c[1]}" stroke-width="2"/>${lotus(100,112,.9,c[1])}${Array.from({length:14},(_,i)=>`<rect x="${58+(i*23)%84}" y="${94+(i*7)%18}" width="3" height="2" fill="#f4eedf" opacity=".9" transform="rotate(${i*25} ${58+(i*23)%84} ${94+(i*7)%18})"/>`).join('')}<path d="M36 124c0 18 128 18 128 0" stroke="${c[1]}" stroke-width="3" fill="none"/>`,
boat:(c)=>`${shadow(100,164,74)}${wave(162,'#5B8DB8')}<path d="M24 118h152l-18 32c-4 6-10 8-18 8H60c-8 0-14-2-18-8z" fill="${c[0]}"/><path d="M24 118h152" stroke="${sh(c[0],-.3)}" stroke-width="4"/><circle cx="50" cy="132" r="6" fill="#fff"/><circle cx="50" cy="132" r="3" fill="${c[1]}"/><path d="M76 118V82h54v36" fill="#C98A3D"/><path d="M70 84l33-16 33 16z" fill="${sh('#C98A3D',-.25)}"/><path d="M146 118V36" stroke="#5A3B1E" stroke-width="3"/><circle cx="146" cy="46" r="7" fill="#E9B23B"/><circle cx="146" cy="62" r="6" fill="${c[1]}"/><circle cx="146" cy="76" r="6" fill="#6FA03A"/>`
};
A.product = (p, opt={}) => {
  if (p.img) { const vi = opt.vi||0; let st = '';
    if (vi && p.vimg) return `<img src="img/v/${p.id}_${vi}.jpg" alt="${(opt.alt||'').replace(/"/g,'&quot;')}" class="pimg" loading="lazy">`;
    if (vi && p.vfx && p.vfx[vi]) st = `filter:${p.vfx[vi]}`;
    else if (vi && !(p.vfx)) st = `transform:scale(${(1+0.16*vi).toFixed(2)});transform-origin:${['50% 50%','30% 40%','70% 60%'][vi%3]}`;
    return `<img src="${p.img}" alt="${(opt.alt||'').replace(/"/g,'&quot;')}" class="pimg" loading="lazy" ${st?`style="${st}"`:''}>`; }
  const f = D[p.art] || D.box;
  return `<svg viewBox="0 0 200 200" class="pimg" role="img" aria-label="${(opt.alt||'').replace(/"/g,'&quot;')}">${f(p.c)}</svg>`;
};
A.tint = (p) => p.c ? sh(p.c[0], .86) : '#eef2fb';

/* ---------- Logo, giỏ tre, con dấu ---------- */
A.logo = () => `<svg viewBox="0 0 40 40" class="logo-mark" aria-hidden="true"><circle cx="20" cy="20" r="19.4" fill="#F6EBDA" stroke="#C08A5B" stroke-width="1.2"/><path d="M18.1 20.4 L18.7 19.2 L18.7 18.9 L18.8 18.6 L18.9 18.2 L19.0 18.0 L19.2 17.7 L19.3 17.6 L19.6 17.4 L19.8 17.3 L20.0 17.3 L20.2 17.3 L20.4 17.4 L20.6 17.6 L20.8 17.7 L21.0 18.0 L21.1 18.2 L21.2 18.6 L21.3 18.9 L21.3 19.2 L21.9 20.4 M15.6 22.1 L16.2 19.6 L16.2 19.1 L16.2 18.6 L16.3 18.1 L16.4 17.6 L16.6 17.2 L16.8 16.7 L17.1 16.3 L17.3 16.0 L17.7 15.7 L18.0 15.4 L18.4 15.1 L18.8 14.9 L19.2 14.8 L19.6 14.7 L20.0 14.7 L20.4 14.7 L20.8 14.8 L21.2 14.9 M22.5 15.8 L22.6 16.0 L22.8 16.1 L22.9 16.3 L23.0 16.5 L23.2 16.7 L23.3 16.9 L23.4 17.1 L23.4 17.3 L23.5 17.5 L23.6 17.7 L23.7 18.0 L23.7 18.2 L23.7 18.4 L23.8 18.7 L23.8 18.9 L23.8 19.1 L23.8 19.4 L23.8 19.6 L24.4 21.6 M13.2 24.6 L13.8 20.4 L13.7 20.1 L13.7 19.7 L13.7 19.3 L13.7 19.0 L13.7 18.6 L13.8 18.2 L13.8 17.8 L13.9 17.5 L14.0 17.1 L14.1 16.8 L14.2 16.4 L14.3 16.1 L14.5 15.8 L14.7 15.4 L14.8 15.1 L15.0 14.8 L15.2 14.5 L15.5 14.3 M17.4 12.7 L18.1 12.4 L18.9 12.2 L19.6 12.1 L20.4 12.1 L21.1 12.2 L21.9 12.4 L22.6 12.7 L23.3 13.1 L23.9 13.6 L24.4 14.2 L24.9 14.8 L25.4 15.5 L25.7 16.3 L26.0 17.1 L26.2 17.9 L26.3 18.7 L26.3 19.6 L26.2 20.4 L26.8 23.8 M10.9 27.1 L11.5 21.7 L11.3 20.4 L11.2 19.0 L11.3 17.7 L11.6 16.4 L12.0 15.1 L12.6 13.9 L13.4 12.8 L14.2 11.9 L15.2 11.1 L16.3 10.4 L17.4 9.9 L18.6 9.6 L19.8 9.5 L21.1 9.6 L22.3 9.8 L23.4 10.3 L24.5 10.9 L25.5 11.7 M27.7 14.5 L27.9 14.9 L28.0 15.2 L28.2 15.6 L28.3 16.0 L28.4 16.4 L28.5 16.8 L28.6 17.2 L28.7 17.6 L28.7 18.0 L28.8 18.4 L28.8 18.8 L28.8 19.3 L28.8 19.7 L28.8 20.1 L28.7 20.5 L28.7 20.9 L28.6 21.3 L28.5 21.7 L29.1 26.1 M8.7 28.8 L9.3 23.0 L9.0 22.1 L8.9 21.2 L8.7 20.3 L8.7 19.4 L8.7 18.5 L8.8 17.6 L8.9 16.7 L9.1 15.8 L9.4 14.9 L9.7 14.0 L10.1 13.2 L10.6 12.4 L11.0 11.7 L11.6 11.0 L12.2 10.3 L12.8 9.7 L13.5 9.2 L14.2 8.7 M18.2 7.1 L19.5 6.9 L20.8 6.9 L22.1 7.1 L23.3 7.4 L24.5 7.9 L25.7 8.5 L26.7 9.3 L27.7 10.2 L28.6 11.2 L29.4 12.3 L30.0 13.5 L30.5 14.8 L30.9 16.1 L31.2 17.5 L31.3 18.9 L31.3 20.3 L31.1 21.7 L30.7 23.0 L31.3 27.8" fill="none" stroke="#A8432F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
A.bolt = () => `<svg viewBox="0 0 24 24" class="ic bolt" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>`;
A.clock24 = () => `<svg viewBox="0 0 32 32" class="ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="16" cy="16" r="11"/><path d="M16 9v7l5 3"/><text x="16" y="30.5" font-size="7" text-anchor="middle" fill="currentColor" stroke="none" font-weight="700">24h</text></svg>`;
A.gemIcon = () => `<svg viewBox="0 0 24 24" class="ic gem" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#F2B632"/><path d="M2 9h20M8 3l4 6 4-6M12 9v12" stroke="#9A5A10" stroke-width="1.2" fill="none"/></svg>`;
A.basket = () => `<svg viewBox="0 0 32 32" class="ic" aria-hidden="true"><path d="M8 13c0-8 16-8 16 0" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 13h24l-3 13c-.3 1.4-1.3 2-2.6 2H9.6c-1.3 0-2.3-.6-2.6-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5.5 18h21M6.6 23h18.8M11 13l1 15M16 13v15M21 13l-1 15" stroke="currentColor" stroke-width="1.3"/></svg>`;
A.icon = (n) => {
  const p = {
    search:'<circle cx="14" cy="14" r="8"/><path d="M20 20l7 7"/>',
    user:'<circle cx="16" cy="11" r="5"/><path d="M6 27c1-6 5-9 10-9s9 3 10 9"/>',
    chat:'<path d="M5 7h22v14H14l-6 5v-5H5z"/>',
    help:'<circle cx="16" cy="16" r="11"/><path d="M12.5 12.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.3-1.5 2.3v.5"/><circle cx="16" cy="22.5" r=".8" fill="currentColor"/>',
    globe:'<circle cx="16" cy="16" r="11"/><path d="M5 16h22M16 5c4 4 4 18 0 22M16 5c-4 4-4 18 0 22"/>',
    bell:'<path d="M9 21V14a7 7 0 0 1 14 0v7l2 3H7z"/><path d="M13.5 27a2.5 2.5 0 0 0 5 0"/>',
    map:'<path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z"/><path d="M12 5v19M20 8v19"/>',
    truck:'<path d="M3 9h15v12H3zM18 13h6l4 4v4H18z"/><circle cx="9" cy="23" r="2.5"/><circle cx="23" cy="23" r="2.5"/>',
    shield:'<path d="M16 4l10 4v7c0 7-5 11-10 13-5-2-10-6-10-13V8z"/><path d="M11 16l4 4 6-7"/>',
    back:'<path d="M20 6L10 16l10 10"/>', next:'<path d="M12 6l10 10-10 10"/>',
    close:'<path d="M8 8l16 16M24 8L8 24"/>', plus:'<path d="M16 7v18M7 16h18"/>', minus:'<path d="M7 16h18"/>',
    store:'<path d="M5 12l2-6h18l2 6M5 12v14h22V12M5 12c0 2 2 3 4 3s4-1 4-3c0 2 2 3 3 3s3-1 3-3c0 2 2 3 4 3s4-1 4-3"/><path d="M13 26v-6h6v6"/>',
    star:'<path d="M16 4l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L16 22.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z"/>',
    menu:'<path d="M5 9h22M5 16h22M5 23h22"/>', trash:'<path d="M7 9h18M13 9V6h6v3M9 9l1 17h12l1-17"/>',
    ticket:'<path d="M4 10h24v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z"/><path d="M12 10v12" stroke-dasharray="2 2"/>',
    coin:'<circle cx="16" cy="16" r="11"/><path d="M16 9v14M12.5 12.5h5a2 2 0 0 1 0 4h-3a2 2 0 0 0 0 4h5"/>',
    box:'<path d="M4 10l12-5 12 5v13l-12 5-12-5z"/><path d="M4 10l12 5 12-5M16 15v13"/>',
    check:'<path d="M6 16l7 7 13-14"/>', home:'<path d="M5 15L16 5l11 10M8 13v13h16V13"/>',
    chart:'<path d="M5 26h22M8 22v-6M14 22V10M20 22v-9M26 22V6"/>', gear:'<circle cx="16" cy="16" r="4"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"/>',
    wallet:'<path d="M4 9h22v16H4z"/><path d="M4 9l16-4v4"/><circle cx="21" cy="17" r="1.6" fill="currentColor"/>',
    megaphone:'<path d="M5 13v6h4l10 6V7L9 13z"/><path d="M23 12c2 2 2 6 0 8"/>', phone:'<path d="M8 4h6l2 6-3 2c1 3 4 6 7 7l2-3 6 2v6c-12 1-21-8-20-20z"/>',
    mail:'<path d="M4 8h24v16H4z"/><path d="M4 8l12 9 12-9"/>', eye:'<path d="M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16z"/><circle cx="16" cy="16" r="3.5"/>',
    rotate:'<path d="M25 12a10 10 0 1 0 1 8"/><path d="M26 5v7h-7"/>', upload:'<path d="M16 22V6M9 13l7-7 7 7M5 26h22"/>',
    clip:'<path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L15 3a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>', lock:'<rect x="7" y="14" width="18" height="13" rx="2"/><path d="M11 14V9a5 5 0 0 1 10 0v5"/>', ext:'<path d="M18 5h9v9M27 5L15 17M24 19v8H5V8h8"/>', chef:'<path d="M9 15c-3 0-4-4-1.5-5.5C8 6 11 5 13 6.5 14 4 18 4 19.5 6.5 22 5 25 6.5 24.5 9.5 27 11 26 15 23 15"/><path d="M9 15v10h14V15M9 21h14"/>',
    camera:'<path d="M5 10h5l2-3h8l2 3h5v15H5z"/><circle cx="16" cy="17" r="4.5"/>',
    bulb:'<path d="M11 19c-2-2-3-4-3-6a8 8 0 0116 0c0 2-1 4-3 6v3H11z"/><path d="M12 26h8"/>',
    gift:'<path d="M5 12h22v5H5zM7 17h18v10H7zM16 12v15"/><path d="M16 12c-3 0-6-1-6-3.5S13 6 16 12c3-6 6-5.5 6-3s-3 3.5-6 3.5"/>',
    sparkle:'<path d="M16 4l2.5 7.5L26 14l-7.5 2.5L16 24l-2.5-7.5L6 14l7.5-2.5z"/>',
    target:'<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="6"/><circle cx="16" cy="16" r="1.5"/>',
    users:'<circle cx="12" cy="11" r="4.5"/><path d="M4 26c1-5 4-8 8-8s7 3 8 8"/><circle cx="22" cy="10" r="3.5"/><path d="M21 17c4 0 6 3 7 7"/>',
    link:'<path d="M14 18l4-4"/><path d="M12 14l-3 3a4 4 0 006 6l3-3M20 18l3-3a4 4 0 00-6-6l-3 3"/>',
    play:'<path d="M10 7l15 9-15 9z"/>',
    pause:'<path d="M10 7v18M22 7v18"/>',
    filter:'<path d="M5 7h22l-8.5 10v7l-5 2v-9z"/>',
    clock:'<circle cx="16" cy="16" r="11"/><path d="M16 10v6l4 3"/>', gear:'<circle cx="16" cy="16" r="4"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"/>', ext:'<path d="M18 6h8v8M26 6L15 17M22 19v6a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1h6"/>', edit:'<path d="M6 26h5L25 12l-5-5L6 21z"/>',
    heart:'<path d="M16 26S5 19 5 12a5.5 5.5 0 0 1 11-1 5.5 5.5 0 0 1 11 1c0 7-11 14-11 14z"/>', qr:'<path d="M5 5h8v8H5zM19 5h8v8h-8zM5 19h8v8H5zM19 19h3v3h-3zM24 24h3v3h-3zM19 25v2M25 19h2"/>'
  }[n] || '';
  return `<svg viewBox="0 0 32 32" class="ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
};
A.seal = (stars, cls='') => `<span class="seal ${cls}" title="OCOP ${stars}★"><img src="img/ocop${Math.min(5,Math.max(3,stars))}.png" alt="OCOP ${stars}★" loading="lazy"></span>`;

/* ---------- Banner minh họa (nét men lam) ---------- */
const C='#1C3F94', C2='#4E6FB8';
const karst = (x,b,w,h,f) => `<path d="M${x} ${b}c${w*.1} -${h*.5} ${w*.15} -${h} ${w*.38} -${h}c${w*.18} 0 ${w*.14} ${h*.35} ${w*.26} ${h*.42}c${w*.1} -${h*.3} ${w*.2} -${h*.32} ${w*.26} -${h*.12}c${w*.06} ${h*.3} ${w*.08} ${h*.5} ${w*.1} ${h*.7}z" fill="${f}" stroke="${C}" stroke-width="2"/>`;
const hatP = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-20L-16 0h32z" fill="#F3E3B0" stroke="${C}" stroke-width="1.6"/><path d="M-6 0v22M6 0v22M-6 6h12" stroke="${C}" stroke-width="2"/><circle cx="0" cy="4" r="0"/></g>`;
A.banner = (k) => {
  const W=1200,H=420; let g='';
  if(k===0){ // phong cảnh: núi đá, thuyền, nón lá
    g+=`<rect width="${W}" height="${H}" fill="#EEF2FB"/><circle cx="930" cy="110" r="58" fill="#fff" stroke="${C}" stroke-width="2"/>`;
    g+=karst(560,300,260,190,'#DCE5F7')+karst(720,300,300,240,'#E6ECF9')+karst(900,300,280,170,'#DCE5F7')+karst(1040,300,220,210,'#E6ECF9');
    g+=`<rect y="300" width="${W}" height="120" fill="#fff"/>`; for(let i=0;i<5;i++) g+=wave(320+i*20,i%2?C2:C,W);
    g+=`<g transform="translate(820 300)"><path d="M-80 0h160l-20 18H-60z" fill="#fff" stroke="${C}" stroke-width="2"/><path d="M-30 0V-60l50 16V0" fill="#F3E3B0" stroke="${C}" stroke-width="2"/><path d="M-6 -56v56" stroke="${C}" stroke-width="2"/></g>`;
    g+=hatP(700,276,1.2)+hatP(740,280,1);
    for(let i=0;i<6;i++) g+=`<path d="M${1000+i*26} ${70+(i%2)*12}q6-6 12 0q6-6 12 0" fill="none" stroke="${C}" stroke-width="2"/>`;
  } else if(k===1){ // vấn đề: hàng đại trà vs hàng làng nghề
    g+=`<rect width="${W}" height="${H}" fill="#F4F6FA"/>`;
    for(let r=0;r<4;r++)for(let c=0;c<7;c++) g+=`<rect x="${560+c*72}" y="${60+r*78}" width="58" height="58" rx="4" fill="#fff" stroke="#AEB6C6" stroke-width="2"/><rect x="${572+c*72}" y="${74+r*78}" width="34" height="30" fill="#D5DAE4"/>`;
    g+=`<g transform="translate(850 210)"><circle r="96" fill="#fff" stroke="${C}" stroke-width="3"/><circle r="70" fill="none" stroke="${C}" stroke-width="7"/><path d="M50 50l46 46" stroke="${C}" stroke-width="12" stroke-linecap="round"/>${lotus(0,26,1.6,C)}</g>`;
  } else if(k===2){ // sứ mệnh: bản đồ nối người làm và người mua
    g+=`<rect width="${W}" height="${H}" fill="#EEF2FB"/>`;
    const pts=[[640,90],[700,150],[760,120],[820,200],[880,170],[940,260],[1000,230],[1060,320]];
    g+=`<path d="M${pts.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="${C}" stroke-width="2" stroke-dasharray="6 6"/>`;
    pts.forEach((p,i)=>g+=`<circle cx="${p[0]}" cy="${p[1]}" r="${i%3==0?16:10}" fill="${i%3==0?C:'#fff'}" stroke="${C}" stroke-width="3"/>`);
    g+=`<g transform="translate(1080 120)">${lotus(0,0,3,C)}</g>`;
  } else if(k===3){ // điểm khác biệt: 3 con dấu
    g+=`<rect width="${W}" height="${H}" fill="#F7F3EC"/>`;
    [['#C8102E',620],['#1C3F94',800],['#2F6B57',980]].forEach(([col,x],i)=>{g+=`<g transform="translate(${x} 210) rotate(${(i-1)*6})"><rect x="-70" y="-70" width="140" height="140" rx="10" fill="none" stroke="${col}" stroke-width="7"/><rect x="-56" y="-56" width="112" height="112" rx="4" fill="${col}" opacity=".08"/>${i==0?lotus(0,20,2,col):i==1?`<path d="M-30 -30h60v60h-60z M-30 0h60 M0 -30v60" fill="none" stroke="${col}" stroke-width="6"/>`:`<path d="M0 -40c26 20 26 60 0 80-26-20-26-60 0-80z M0 -40v80" fill="none" stroke="${col}" stroke-width="6"/>`}</g>`;});
  } else { // đổi trả 5 ngày + sự kiện
    g+=`<rect width="${W}" height="${H}" fill="#FBEFEF"/>`;
    g+=`<g transform="translate(860 210)"><path d="M-120 -40l120-50 120 50v120l-120 50-120-50z" fill="#fff" stroke="#9B1C2C" stroke-width="3"/><path d="M-120 -40l120 50 120-50M0 10v120" fill="none" stroke="#9B1C2C" stroke-width="3"/><path d="M-60 -64l120 50" stroke="#9B1C2C" stroke-width="10"/></g><g transform="translate(1060 110)" fill="none" stroke="#9B1C2C" stroke-width="5"><path d="M-40 0a40 40 0 1 0 12 -28"/><path d="M-30 -40l2 14-14 2"/></g><text x="1060" y="126" text-anchor="middle" font-size="44" font-weight="700" fill="#9B1C2C" font-family="Be Vietnam Pro, sans-serif">5</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMid slice" class="ban-svg" aria-hidden="true">${g}</svg>`;
};

/* Ống xăm + que quẻ cho Thầy Đồ */
A.oracle = () => `<img src="img/thaydo.png" class="orc-svg chibi" alt="" width="355" height="360" decoding="async">`;

/* Con dấu chứng nhận: GI/VietGAP/HACCP dùng logo chính thức (ảnh); Làng nghề & Nghệ nhân không có logo quốc gia chung → con dấu xác minh của Họa Vân */
A.sealSvg = (id, ring, ink, top, bot, icon) => `<svg viewBox="0 0 100 100" class="cseal" aria-hidden="true"><defs><path id="${id}t" d="M18 50a32 32 0 0 1 64 0"/><path id="${id}b" d="M14 50a36 36 0 0 0 72 0"/></defs><circle cx="50" cy="50" r="48" fill="${ring}"/><circle cx="50" cy="50" r="44" fill="none" stroke="#F6EBDA" stroke-width="1" stroke-dasharray="1.5 2.2"/><circle cx="50" cy="50" r="30" fill="#FBF4E8"/><circle cx="50" cy="50" r="27" fill="none" stroke="${ring}" stroke-width=".8"/><text font-size="8.6" font-weight="800" fill="#FBF4E8" letter-spacing=".6" font-family="Be Vietnam Pro,Arial,sans-serif"><textPath href="#${id}t" startOffset="50%" text-anchor="middle">${top}</textPath></text><text font-size="7.4" font-weight="700" fill="#FBF4E8" letter-spacing=".5" font-family="Be Vietnam Pro,Arial,sans-serif"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">${bot}</textPath></text><g fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${icon}</g><circle cx="12" cy="52" r="1.6" fill="#E7AE45"/><circle cx="88" cy="52" r="1.6" fill="#E7AE45"/></svg>`;
A.cert = (k) => {
  if (k==='gi'||k==='vietgap'||k==='haccp') return `<img class="cseal" src="img/cert/${k}.png" alt="" loading="lazy">`;
  if (k==='village') return A.sealSvg('sv','#8C5A3A','#A3402C','LÀNG NGHỀ TRUYỀN THỐNG','HỌA VÂN XÁC MINH','<path d="M40 62h20M43 62c-3-6-3-12 1-16 2-2 2-4 1-6h10c-1 2-1 4 1 6 4 4 4 10 1 16"/><path d="M44 40h12"/><path d="M47 50c2 1 4 1 6 0"/>');
  if (k==='artisan') return A.sealSvg('sa','#5E6D3B','#454F26','NGHỆ NHÂN','HỌA VÂN XÁC MINH','<path d="M50 36l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L50 54.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z" fill="#E7AE45" stroke="#454F26" stroke-width="1.6"/>');
  return '';
};
window.ART = A;
})();

