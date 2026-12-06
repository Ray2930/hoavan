/* Họa Vân 3D viewer: real meshes (positions, normals, UVs, per-vertex gloss) + texture atlas, WebGL, no libraries. */
(function(){
'use strict';
const dec = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };
const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 uv;attribute float g;uniform mat4 mvp;uniform float ps;varying vec3 vn;varying vec3 vp;varying vec2 vuv;varying float vg;
void main(){vn=n/127.;vec3 q=p*ps;vp=q;vuv=uv/65535.;vg=g/255.;gl_Position=mvp*vec4(q,1.);}`;
const FS = `precision highp float;varying vec3 vn;varying vec3 vp;varying vec2 vuv;varying float vg;uniform sampler2D tex;uniform vec3 eye;
void main(){vec3 N=normalize(vn);vec3 V=normalize(eye-vp);if(dot(N,V)<0.)N=-N;
vec3 L1=normalize(vec3(-.55,.85,.62));vec3 L2=normalize(vec3(.8,.25,-.55));vec3 L3=normalize(vec3(.1,-.4,.9));
float d1=max(dot(N,L1),0.),d2=max(dot(N,L2),0.),d3=max(dot(N,L3),0.);
vec3 H=normalize(L1+V);float sp=pow(max(dot(N,H),0.),12.+vg*90.)*(.05+vg*.55);
float rim=pow(1.-max(dot(N,V),0.),3.)*.08;float hemi=.5+.5*N.y;
vec3 base=texture2D(tex,vuv).rgb;vec3 c=base*(.34+.10*hemi+.62*d1+.16*d2+.08*d3)+vec3(sp+rim);
gl_FragColor=vec4(pow(c,vec3(.96)),1.);}`;
const SVS = `attribute vec2 q;uniform mat4 mvp;uniform float rr;varying vec2 vq;void main(){vq=q;gl_Position=mvp*vec4(q.x*rr,0.0005,q.y*rr,1.);}`;
const SFS = `precision mediump float;varying vec2 vq;void main(){float d=length(vq);gl_FragColor=vec4(.18,.12,.06,.30*smoothstep(1.,.15,d));}`;

function mat(){ return new Float32Array(16); }
function persp(fov, asp, n, f){ const m = mat(), t = 1/Math.tan(fov/2); m[0]=t/asp; m[5]=t; m[10]=(f+n)/(n-f); m[11]=-1; m[14]=2*f*n/(n-f); return m; }
function look(e, c, u){ const z=norm(sub(e,c)), x=norm(cross(u,z)), y=cross(z,x), m=mat();
  m[0]=x[0];m[4]=x[1];m[8]=x[2];m[1]=y[0];m[5]=y[1];m[9]=y[2];m[2]=z[0];m[6]=z[1];m[10]=z[2];
  m[12]=-dot(x,e);m[13]=-dot(y,e);m[14]=-dot(z,e);m[15]=1;return m; }
function mul(a,b){ const o=mat(); for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;} return o; }
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};

const cache = {};
function load(url){ if (!cache[url]) cache[url] = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); return cache[url]; }

function mount(canvas, url, opt){
  opt = opt || {};
  const gl = canvas.getContext('webgl', {antialias:true, alpha:true, premultipliedAlpha:false}) || canvas.getContext('experimental-webgl');
  if (!gl) return Promise.reject(new Error('webgl'));
  const ext32 = gl.getExtension('OES_element_index_uint');
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; };
  const P = prog(VS, FS), SP = prog(SVS, SFS);
  let st = {az: opt.az ?? .6, el: opt.el ?? .32, dist: 3.5, auto: opt.auto !== false, drag: false, dirty: true, alive: true, h: 1};
  const home = {az: st.az, el: st.el};
  let D, nI, i32, tex, bufs = {};
  const sbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sbuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  function setTex(src){ return new Promise((res, rej) => { const im = new Image(); im.onload = () => { if (!tex) tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      const pot = (im.width & (im.width-1)) === 0 && (im.height & (im.height-1)) === 0;
      if (pot) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      st.dirty = true; res(); }; im.onerror = rej; im.src = src; }); }
  function draw(){
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) { canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr); }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!D || !tex) return;
    const tgt = [0, st.h*0.5, 0], ce = Math.cos(st.el);
    const eye = [tgt[0] + st.dist*ce*Math.sin(st.az), tgt[1] + st.dist*Math.sin(st.el), tgt[2] + st.dist*ce*Math.cos(st.az)];
    const mvp = mul(persp(0.62, w/Math.max(h,1), Math.max(0.2, st.dist-1.6), st.dist+2.5), look(eye, tgt, [0,1,0]));
    // shadow
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(SP); gl.bindBuffer(gl.ARRAY_BUFFER, sbuf); const qa = gl.getAttribLocation(SP, 'q'); gl.enableVertexAttribArray(qa); gl.vertexAttribPointer(qa, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(gl.getUniformLocation(SP, 'mvp'), false, mvp); gl.uniform1f(gl.getUniformLocation(SP, 'rr'), D.sr || .75);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(qa);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(P);
    for (const [name, size, type, normd] of [['p',3,gl.SHORT,true],['n',3,gl.BYTE,false],['uv',2,gl.UNSIGNED_SHORT,false],['g',1,gl.UNSIGNED_BYTE,false]]) {
      const loc = gl.getAttribLocation(P, name); if (loc < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, bufs[name]); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, normd, 0, 0); }
    gl.uniformMatrix4fv(gl.getUniformLocation(P, 'mvp'), false, mvp); gl.uniform3fv(gl.getUniformLocation(P, 'eye'), eye); gl.uniform1f(gl.getUniformLocation(P, 'ps'), D.ps || 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(gl.getUniformLocation(P, 'tex'), 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs.i); gl.drawElements(gl.TRIANGLES, nI, i32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
  }
  let prev = 0;
  function loop(t){ if (!st.alive) return; if (!canvas.isConnected) { st.alive = false; return; }
    if (st.auto && !st.drag) { st.az += Math.min(t - prev, 50) * .00035; st.dirty = true; } prev = t;
    if (st.dirty) { draw(); st.dirty = false; } requestAnimationFrame(loop); }
  // interaction: drag rotate, wheel / pinch zoom
  const pts = new Map(); let pinch0 = 0, dist0 = 0;
  canvas.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); st.drag = true;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0]-b[0], a[1]-b[1]); dist0 = st.dist; } });
  canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const lp = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0]-b[0], a[1]-b[1]); if (pinch0) st.dist = Math.max(1.4, Math.min(7, dist0 * pinch0 / d)); }
    else { st.az -= (e.clientX - lp[0]) * .009; st.el = Math.max(-0.2, Math.min(1.45, st.el + (e.clientY - lp[1]) * .007)); }
    st.dirty = true; });
  const up = e => { pts.delete(e.pointerId); if (!pts.size) st.drag = false; pinch0 = 0; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); st.dist = Math.max(1.4, Math.min(7, st.dist * Math.exp(e.deltaY * .001))); st.dirty = true; }, {passive:false});
  window.addEventListener('resize', () => st.dirty = true);
  const api = {
    spin(on){ st.auto = on === undefined ? !st.auto : on; return st.auto; },
    reset(){ st.az = home.az; st.el = home.el; st.dist = 3.5; st.dirty = true; },
    zoom(f){ st.dist = Math.max(1.4, Math.min(7, st.dist * f)); st.dirty = true; },
    variant(i){ if (D && D.vtex && D.vtex[i]) return setTex(D.vtex[i]); return Promise.resolve(); },
    stop(){ st.alive = false; },
    info: () => D ? {nv: D.nv, nt: D.nt} : null
  };
  const base = url.replace(/[^/]*$/, '');
  return load(url).then(d => {
    D = d; i32 = !!d.i32; if (i32 && !ext32) throw new Error('uint32');
    const add = (name, arr, el) => { const b = gl.createBuffer(); gl.bindBuffer(el ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER, b); gl.bufferData(el ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); bufs[name] = b; };
    add('p', dec(d.p, Int16Array)); add('n', dec(d.n, Int8Array)); add('uv', dec(d.u, Uint16Array)); add('g', dec(d.g, Uint8Array));
    const I = dec(d.i, i32 ? Uint32Array : Uint16Array); add('i', I, true); nI = I.length;
    st.h = d.h || 1; st.dist = 3.5; if (d.view) { if (d.view.el != null) st.el = home.el = d.view.el; if (d.view.az != null) st.az = home.az = d.view.az; }
    const ti = opt.variant != null && d.vtex && d.vtex[opt.variant] ? d.vtex[opt.variant] : d.tex;
    return setTex(base + ti.replace(/^.*\//, ''));
  }).then(() => { if (D.vtex) D.vtex = D.vtex.map(x => base + x.replace(/^.*\//, '')); requestAnimationFrame(loop); return api; });
}
window.V3D = {mount, load};
})();
