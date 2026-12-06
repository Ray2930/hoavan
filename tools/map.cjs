const topo=require(process.argv[2]+'/topojson-client-3.1.0/package/dist/topojson-client.js');
const w=require(process.argv[2]+'/world-atlas-2.0.2/package/countries-50m.json');
const fc=topo.feature(w,w.objects.countries);
const vn=fc.features.find(f=>f.properties.name==='Vietnam');
// bbox lon 102..117.5, lat 8..23.6 ; viewBox 0 0 400 620
const lon0=101.8,lon1=117.6,lat0=23.6,lat1=8.2;
const k=Math.cos(16*Math.PI/180);
const W=420; const sx=W/((lon1-lon0)*k); const H=(lat0-lat1)*sx;
const P=([x,y])=>[((x-lon0)*k*sx),((lat0-y)*sx)];
function ring(r){let out=[],last=null;for(const p of r){const q=P(p).map(v=>Math.round(v*10)/10);if(last&&Math.hypot(q[0]-last[0],q[1]-last[1])<0.9)continue;out.push(q);last=q;}return out.length>3?'M'+out.map(q=>q.join(',')).join('L')+'Z':'';}
let polys=vn.geometry.type==='Polygon'?[vn.geometry.coordinates]:vn.geometry.coordinates;
let d=polys.map(p=>p.map(ring).join('')).join('');
console.log(JSON.stringify({W,H:Math.round(H),d, proj:{lon0,lat0,k,sx}}));
const neigh=['Laos','Cambodia','China','Thailand'].map(n=>fc.features.find(f=>f.properties.name===n));
let nd='';for(const f of neigh){let ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;nd+=ps.map(p=>p.map(ring).join('')).join('');}
require('fs').writeFileSync('/home/claude/tools/vnmap.json',JSON.stringify({W,H:Math.round(H),d,nd,proj:{lon0,lat0,k,sx}}));
