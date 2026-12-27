// Canlıların 3B modelleri. Her model, yumuşakça birleşen kapsüllerden yüzeye çevrilir ve kemiklere bağlanır.
// parca: [kemik, renk, x,y,z,yarıçap, x,y,z,yarıçap, z inceltme]
const rastgele = (x, y = 0, z = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
function gurultu(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = t => t * t * (3 - 2 * t), a = s(x - X), b = s(y - Y), c = s(z - Z); let r = 0; for (let i = 0; i < 8; i++) { const p = i & 1, q = i >> 1 & 1, w = i >> 2; r += rastgele(X + p, Y + q, Z + w) * (p ? a : 1 - a) * (q ? b : 1 - b) * (w ? c : 1 - c); } return r; }
const ayna = p => { const q = p.slice(); q[4] = -q[4]; q[8] = -q[8]; if (typeof q[0] === 'string') q[0] = q[0].replace('Sol', 'Sag'); return [p, q]; };
const renkCoz = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

function yuzey(m) {
  const { h, k } = m, B = m.parca.map(p => ({ k: m.kemik.findIndex(b => b[0] === p[0]), r: renkCoz(p[1]), a: p.slice(2, 6), d: [p[6] - p[2], p[7] - p[3], p[8] - p[4]], e: p[9] - p[5], sq: p[10] || 1 }));
  B.forEach(p => p.u = p.d[0] ** 2 + p.d[1] ** 2 + p.d[2] ** 2 || 1e-9);
  const w = new Float32Array(B.length);
  const alan = (x, y, z) => { let t = 0; for (let i = 0; i < B.length; i++) { const p = B[i], X = x - p.a[0], Y = y - p.a[1], Z = z - p.a[2]; let s = (X * p.d[0] + Y * p.d[1] + Z * p.d[2]) / p.u; s = s < 0 ? 0 : s > 1 ? 1 : s; const l = Math.sqrt((X - p.d[0] * s) ** 2 + (Y - p.d[1] * s) ** 2 + ((Z - p.d[2] * s) * p.sq) ** 2) - p.a[3] - p.e * s; t += w[i] = Math.exp(-Math.min(l, 2) / k); } return -k * Math.log(t); };
  const mn = [9, 9, 9], mx = [-9, -9, -9]; B.forEach(p => { const R = p.a[3] + Math.max(0, p.e) + k * 3 + h * 2; for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p.a[i] - R, p.a[i] + p.d[i] - R); mx[i] = Math.max(mx[i], p.a[i] + R, p.a[i] + p.d[i] + R); } });
  const n = mn.map((v, i) => Math.ceil((mx[i] - v) / h) + 1), sx = 1, sy = n[0], sz = n[0] * n[1], F = new Float32Array(sz * n[2]);
  for (let z = 0, i = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, i++) F[i] = alan(mn[0] + x * h, mn[1] + y * h, mn[2] + z * h);
  const id = new Int32Array(F.length).fill(-1), P = [], I = [], ks = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], kn = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
    const i = x + y * sy + z * sz; let q = 0; for (let j = 0; j < 8; j++) if (F[i + ks[j]] < 0) q |= 1 << j; if (!q || q === 255) continue;
    let X = 0, Y = 0, Z = 0, c = 0; for (const [a, b] of kn) { const f = F[i + ks[a]], g = F[i + ks[b]]; if (f < 0 === g < 0) continue; const t = f / (f - g); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
    id[i] = P.length / 3; P.push(mn[0] + (x + X / c) * h, mn[1] + (y + Y / c) * h, mn[2] + (z + Z / c) * h);
  }
  const dort = (a, b, c, d, t) => { if (Math.min(a, b, c, d) < 0) return; t ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) { const i = x + y * sy + z * sz, f = F[i] < 0;
    if (f !== F[i + sx] < 0) dort(id[i - sy - sz], id[i - sz], id[i], id[i - sy], f);
    if (f !== F[i + sy] < 0) dort(id[i - sx - sz], id[i - sx], id[i], id[i - sz], f);
    if (f !== F[i + sz] < 0) dort(id[i - sx - sy], id[i - sy], id[i], id[i - sx], f); }
  const V = P.length / 3, N = new Float32Array(V * 3), C = new Float32Array(V * 3), SI = new Uint16Array(V * 4), SW = new Float32Array(V * 4), e = h * .5;
  for (let v = 0; v < V; v++) {
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; let a = alan(x + e, y, z) - alan(x - e, y, z), b = alan(x, y + e, z) - alan(x, y - e, z), c = alan(x, y, z + e) - alan(x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; N.set([a, b, c], v * 3);
    alan(x, y, z); let t = 0, r = [0, 0, 0]; const kw = new Float32Array(m.kemik.length); const W4 = w.map(q => q ** 4); B.forEach((p, i) => { t += W4[i]; kw[p.k] += w[i]; for (let j = 0; j < 3; j++) r[j] += p.r[j] * W4[i]; }); r = r.map(q => q / t);
    if (m.boya) r = m.boya(x, y, z, r, a, b, c) || r; C.set(r, v * 3);
    const s = [...kw.keys()].sort((p, q) => kw[q] - kw[p]).slice(0, 4), T = s.reduce((p, q) => p + kw[q], 0); s.forEach((q, j) => { SI[v * 4 + j] = q; SW[v * 4 + j] = kw[q] / T; });
  }
  const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); return g;
}

const GLSL_GURULTU = `
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Deri, kumaş ve taş için ince pürüz
function puruz(mat, sik, guc) {
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;' + GLSL_GURULTU).replace('#include <color_fragment>', `#include <color_fragment>\nfloat pz=gn(vR*${sik.toFixed(1)})*.6+gn(vR*${(sik * 2.7).toFixed(1)})*.4;diffuseColor.rgb*=1.+(pz-.5)*${guc.toFixed(2)};`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nvec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 gr=sign(dt)*(dFdx(pz)*r1+dFdy(pz)*r2);normal=normalize(abs(dt)*normal-gr*${(guc * .012).toFixed(4)});`);
  }; mat.customProgramCacheKey = () => 'p' + sik + guc; return mat;
}
// Kürk: aynı yüzeyin üst üste dizilmiş katmanları
const KAT = 16;
function kurkGeo(g) {
  const o = new THREE.BufferGeometry(), V = g.attributes.position.count, ix = g.index.array, I = new Uint32Array(ix.length * KAT), K = new Float32Array(V * KAT);
  for (let i = 0; i < KAT; i++) { K.fill((i + 1) / KAT, i * V, (i + 1) * V); for (let j = 0; j < ix.length; j++) I[i * ix.length + j] = ix[j] + i * V; }
  for (const a in g.attributes) { const s = g.attributes[a], d = new s.array.constructor(s.array.length * KAT); for (let i = 0; i < KAT; i++) d.set(s.array, i * s.array.length); o.setAttribute(a, new THREE.BufferAttribute(d, s.itemSize)); }
  o.setAttribute('kat', new THREE.BufferAttribute(K, 1)); o.setIndex(new THREE.BufferAttribute(I, 1)); return o;
}
function kurkMat(boy) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, envMapIntensity: 1 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kat;varying float vK;varying vec3 vR;')
      .replace('#include <begin_vertex>', `vR=position;vK=kat;float boy=${boy};vec3 yn=normalize(normal+vec3(-.95,-.3,0.)*kat);vec3 transformed=position+yn*boy*kat;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;varying vec3 vR;' + GLSL_GURULTU)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 q=vR*vec3(170.,250.,250.);vec3 hu=floor(q);float hb=hs(hu+.5);vec3 m0=fract(q)-.5;if(hb*1.1<vK||length(m0)>.86-.5*vK)discard;diffuseColor.rgb*=(.5+.7*vK)*(.86+.28*hs(hu*1.7+3.));`);
  }; m.customProgramCacheKey = () => 'k' + boy; return m;
}

// İnsanlar: aynı iskelet, farklı kıyafet ve saç
function insan({ ust, alt, ayak = '#2a2320', ten = '#c98f68', sac = '#2c1b12', uzun = false, kolsuz = false, sort = false, h = .031 }) {
  const kol = kolsuz ? ten : ust, bacak = sort ? ten : alt;
  return { h, k: .011, puruz: [60, .45],
    kemik: [['kok', -1, 0, .62, 0], ['govde', 0, 0, .68, 0], ['bas', 1, 0, 1.03, 0], ['kolSol', 1, 0, .95, .15], ['kolSag', 1, 0, .95, -.15], ['bSol', 0, 0, .6, .065], ['bSag', 0, 0, .6, -.065], ['dSol', 5, 0, .33, .07], ['dSag', 6, 0, .33, -.07], ['eSol', 3, 0, .8, .235], ['eSag', 4, 0, .8, -.235]],
    parca: [...ayna(['dSol', ayak, -.025, .04, .072, .042, .085, .032, .076, .03]), ...ayna(['dSol', bacak, 0, .32, .072, .047, -.01, .08, .072, .034]), ...ayna(['bSol', alt, 0, .6, .063, .072, 0, .36, .07, .054]), ['kok', alt, 0, .63, -.045, .08, 0, .63, .045, .08],
      ['govde', ust, 0, .71, -.048, .083, .005, .9, -.055, .093], ['govde', ust, 0, .71, .048, .083, .005, .9, .055, .093], ['govde', ust, 0, .965, -.12, .046, 0, .965, .12, .046],
      ...ayna(['kolSol', ust, 0, .955, .16, .044, -.003, .88, .2, .04]), ...ayna(['kolSol', kol, -.003, .88, .2, .036, 0, .8, .235, .033]), ...ayna(['eSol', ten, 0, .79, .238, .031, .02, .655, .285, .023]), ...ayna(['eSol', ten, .022, .63, .293, .028, .03, .59, .305, .021]),
      ['bas', ten, 0, .98, 0, .041, .005, 1.05, 0, .038], ['bas', ten, 0, 1.135, 0, .075, .012, 1.16, 0, .075], ['bas', ten, .025, 1.09, 0, .049, .035, 1.085, 0, .045], ['bas', ten, .08, 1.125, 0, .011, .095, 1.11, 0, .013], ...ayna(['bas', ten, 0, 1.125, .078, .014, 0, 1.14, .08, .014]),
      ['bas', sac, -.028, 1.14, 0, .074, -.012, 1.19, 0, .07], ...(uzun ? [['bas', sac, -.05, 1.12, 0, .065, -.075, 1, 0, .045], ['bas', sac, -.085, 1.2, 0, .035, -.15, 1.03, 0, .02]] : [])] };
}
const sinirl = v => Math.max(0, Math.min(1, v));
const TIP = {
  bakici: insan({ ust: '#a08c5c', alt: '#7d7048', sort: true, h: .024 }),
  z0: insan({ ust: '#cf5a6e', alt: '#34506e', sac: '#4a2615', uzun: true, kolsuz: true }), z1: insan({ ust: '#d8a227', alt: '#6a5b48', sac: '#a4703a' }), z2: insan({ ust: '#2f6f9f', alt: '#77705f', sort: true }),
  z3: insan({ ust: '#6b8a5a', alt: '#2f3338', sac: '#8c8780', ten: '#d6a27e' }), z4: insan({ ust: '#e9e2d2', alt: '#7b3f52', sac: '#17110e', uzun: true, ten: '#a86f4c' }), z5: insan({ ust: '#7a4f8c', alt: '#3c4a63', sac: '#26180f', kolsuz: true }),
  porsuk: { h: .0165, k: .017, kurk: '.034*smoothstep(.02,.16,position.y)*(1.-.8*smoothstep(.34,.46,position.x))*(1.+.7*smoothstep(-.3,-.46,position.x))',
    kemik: [['kok', -1, 0, .25, 0], ['bas', 0, .24, .27, 0], ['kuyruk', 0, -.34, .28, 0], ['onSol', 0, .16, .2, .08], ['onSag', 0, .16, .2, -.08], ['arSol', 0, -.24, .2, .08], ['arSag', 0, -.24, .2, -.08], ['onSolA', 3, .165, .11, .08], ['onSagA', 4, .165, .11, -.08], ['arSolA', 5, -.2, .12, .08], ['arSagA', 6, -.2, .12, -.08]],
    parca: [['kok', '#0d0b0b', -.22, .235, 0, .118, .12, .24, 0, .108], ['kok', '#0d0b0b', -.27, .225, 0, .115, -.24, .225, 0, .115], ['kok', '#0d0b0b', .13, .225, 0, .11, .2, .235, 0, .096],
      ['bas', '#0d0b0b', .22, .25, 0, .088, .34, .265, 0, .076], ['bas', '#0d0b0b', .34, .265, 0, .076, .41, .25, 0, .06], ['bas', '#0d0b0b', .41, .242, 0, .052, .505, .226, 0, .031], ['bas', '#0d0b0b', .38, .222, 0, .04, .47, .207, 0, .02],
      ...ayna(['bas', '#0d0b0b', .325, .29, .062, .017, .315, .305, .067, .013]),
      ['kuyruk', '#0d0b0b', -.36, .28, 0, .038, -.47, .32, 0, .05], ['kuyruk', '#0d0b0b', -.47, .32, 0, .05, -.62, .37, 0, .018],
      ...ayna(['onSol', '#0d0b0b', .16, .2, .072, .056, .165, .11, .082, .036]), ...ayna(['onSolA', '#0d0b0b', .165, .11, .082, .036, .165, .04, .082, .03]), ...ayna(['onSolA', '#0d0b0b', .17, .026, .082, .029, .215, .02, .084, .022]),
      ...ayna(['arSol', '#0d0b0b', -.25, .19, .07, .07, -.2, .12, .082, .042]), ...ayna(['arSolA', '#0d0b0b', -.2, .12, .082, .04, -.245, .045, .082, .029]), ...ayna(['arSolA', '#0d0b0b', -.24, .025, .082, .028, -.185, .02, .084, .022])],
    boya(x, y, z) { if (x < -.4) return [.02, .015, .012]; // gümüş sırt örtüsü
      const sinir = (x < -.3 ? .272 + (-.3 - x) * .55 : x > .24 ? .272 + (x - .24) * .06 : .272) + (gurultu(x * 22, y * 22, z * 22) - .5) * .022, t = Math.min(1, Math.max(0, (y - sinir) / .016)) * (x > .43 ? Math.max(0, 1 - (x - .43) / .02) : 1);
      const kulak = x > .29 && x < .345 && Math.abs(z) > .058; if (!t || kulak) return [.026, .02, .016];
      const g = .4 + .42 * Math.max(0, 1 - (y - sinir) / .05) + sinirl((x - .1) * 2.2) * .4 + (gurultu(x * 40, y * 40, z * 40) - .5) * .1; return [Math.min(.95, g) * t, Math.min(.9, g * .93) * t, Math.min(.8, g * .8) * t]; } },
  goril: { h: .032, k: .028, kurk: '.05*smoothstep(.1,.24,position.y)*(1.-smoothstep(.47,.52,position.x))',
    kemik: [['kok', -1, 0, .65, 0], ['bas', 0, .34, .98, 0], ['onSol', 0, .24, .86, .24], ['onSag', 0, .24, .86, -.24], ['arSol', 0, -.35, .5, .16], ['arSag', 0, -.35, .5, -.16], ['onSolA', 2, .3, .47, .33], ['onSagA', 3, .3, .47, -.33], ['arSolA', 4, -.22, .28, .21], ['arSagA', 5, -.22, .28, -.21]],
    parca: [['kok', '#15120f', -.34, .53, 0, .22, .14, .78, 0, .28], ['kok', '#15120f', .16, .86, -.15, .16, .16, .86, .15, .16], ['kok', '#15120f', -.12, .5, 0, .22, .1, .58, 0, .2], ['kok', '#15120f', .16, .96, 0, .18, .3, 1.04, 0, .14],
      ['bas', '#15120f', .38, 1.07, 0, .135, .43, 1.02, 0, .12], ['bas', '#15120f', .31, 1.19, 0, .085, .39, 1.17, 0, .075], ['bas', '#2b2523', .52, 1.09, -.055, .034, .52, 1.09, .055, .034], ['bas', '#2b2523', .5, 1.02, 0, .085, .53, .95, 0, .075], ['bas', '#352d2a', .57, .97, 0, .05, .58, .93, 0, .052], ...ayna(['bas', '#2b2523', .37, 1.06, .13, .026, .36, 1.09, .14, .02]),
      ...ayna(['onSol', '#15120f', .24, .86, .24, .125, .3, .5, .33, .092]), ...ayna(['onSolA', '#15120f', .3, .47, .33, .098, .37, .13, .32, .064]), ...ayna(['onSolA', '#262120', .37, .065, .32, .062, .46, .05, .31, .046]),
      ...ayna(['arSol', '#15120f', -.35, .48, .15, .15, -.22, .3, .21, .105]), ...ayna(['arSolA', '#15120f', -.22, .28, .21, .098, -.32, .08, .2, .06]), ...ayna(['arSolA', '#262120', -.31, .045, .2, .05, -.13, .04, .22, .038])],
    boya(x, y, z, r, a, b) { if (x > .47 || y < .14) return r; const g = sinirl((y - .52) * 7) * sinirl((.12 - x) * 6) * sinirl((b + .1) * 2) * (Math.abs(z) < .24 ? 1 : .3); return [.022 + g * .3, .019 + g * .29, .017 + g * .27]; } },
  fil: { h: .04, k: .035, puruz: [16, .75],
    kemik: [['kok', -1, 0, .9, 0], ['bas', 0, .5, 1, 0], ['hortum', 1, .85, .95, 0], ['kulakSol', 1, .56, 1.05, .2], ['kulakSag', 1, .56, 1.05, -.2], ['onSol', 0, .26, .72, .17], ['onSag', 0, .26, .72, -.17], ['arSol', 0, -.46, .72, .17], ['arSag', 0, -.46, .72, -.17]],
    parca: [['kok', '#77716b', -.3, .86, 0, .35, .22, .9, 0, .34], ['kok', '#77716b', -.45, .8, 0, .29, -.4, .8, 0, .29], ['bas', '#77716b', .4, .98, 0, .24, .68, 1.02, 0, .22], ['bas', '#77716b', .68, 1.15, 0, .13, .72, 1.12, 0, .13],
      ['hortum', '#77716b', .84, .95, 0, .12, .98, .62, 0, .085], ['hortum', '#77716b', .98, .62, 0, .085, 1, .28, 0, .06], ['hortum', '#77716b', 1, .28, 0, .058, 1.1, .14, 0, .042], ...ayna(['bas', '#e9dcbc', .8, .84, .12, .04, 1.05, .72, .16, .018]),
      ...ayna(['kulakSol', '#7d736c', .54, 1.1, .27, .17, .42, .84, .34, .13, 4]), ...ayna(['onSol', '#6e6862', .26, .7, .17, .15, .27, .07, .18, .11]), ...ayna(['arSol', '#6e6862', -.46, .7, .17, .16, -.47, .07, .18, .11]), ['kok', '#5d5650', -.72, .95, 0, .035, -.8, .5, 0, .02]] },
  zurafa: { h: .036, k: .026, puruz: [45, .3],
    kemik: [['kok', -1, 0, 1, 0], ['boyun', 0, .26, 1.15, 0], ['bas', 1, .6, 1.95, 0], ['onSol', 0, .24, .95, .1], ['onSag', 0, .24, .95, -.1], ['arSol', 0, -.32, .92, .1], ['arSag', 0, -.32, .92, -.1]],
    parca: [['kok', '#cf9a55', -.27, .98, 0, .2, .2, 1.08, 0, .2], ['boyun', '#cf9a55', .24, 1.15, 0, .15, .6, 1.93, 0, .07], ['bas', '#cf9a55', .6, 1.98, 0, .075, .7, 1.95, 0, .06], ['bas', '#b98a55', .7, 1.95, 0, .055, .84, 1.88, 0, .04], ...ayna(['bas', '#3c2415', .59, 2.02, .035, .018, .57, 2.13, .04, .02]), ...ayna(['bas', '#cf9a55', .56, 2.0, .07, .025, .52, 2.02, .15, .014]),
      ...ayna(['onSol', '#cf9a55', .24, .95, .1, .08, .25, .5, .1, .042]), ...ayna(['onSol', '#d9bd92', .25, .5, .1, .04, .25, .05, .1, .036]), ...ayna(['arSol', '#cf9a55', -.32, .92, .1, .09, -.35, .5, .1, .042]), ...ayna(['arSol', '#d9bd92', -.35, .5, .1, .04, -.33, .05, .1, .036]), ['kok', '#cf9a55', -.46, 1.02, 0, .025, -.54, .68, 0, .018], ['kok', '#2a1a10', -.54, .66, 0, .032, -.54, .56, 0, .02]],
    boya(x, y, z, r) { if (y < .5 || x > .72 || y > 2.03 || x < -.46) return r; const s = 6.5, X = x * s, Y = y * s, Z = z * s; let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = Math.floor(X) + i, v = Math.floor(Y) + j, w = Math.floor(Z) + k, d = Math.hypot(u + rastgele(u, v, w) - X, v + rastgele(v, w, u) - Y, w + rastgele(w, u, v) - Z); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const t = Math.min(1, Math.max(0, (b - a - .1) / .1)); return [r[0] + (.2 - r[0]) * t, r[1] + (.07 - r[1]) * t, r[2] + (.022 - r[2]) * t]; } },
  flamingo: { h: .019, k: .014, puruz: [60, .4],
    kemik: [['kok', -1, 0, .5, 0], ['boyun', 0, .1, .55, 0], ['onSol', 0, -.03, .5, .035], ['onSag', 0, -.03, .5, -.035]],
    parca: [['kok', '#ee8a86', -.12, .5, 0, .075, .06, .52, 0, .08], ['kok', '#e56a6c', -.2, .5, 0, .045, -.27, .46, 0, .015], ...ayna(['kok', '#e2605f', -.17, .51, .055, .05, .02, .54, .06, .05]), ['boyun', '#f0958f', .1, .55, 0, .045, .2, .62, 0, .028], ['boyun', '#f0958f', .2, .62, 0, .027, .2, .74, 0, .022], ['boyun', '#f0958f', .2, .74, 0, .022, .13, .85, 0, .02], ['boyun', '#f0958f', .13, .85, 0, .02, .17, .95, 0, .021], ['boyun', '#f0958f', .18, .96, 0, .033, .21, .955, 0, .03], ['boyun', '#efd2c4', .23, .95, 0, .021, .26, .935, 0, .018], ['boyun', '#151111', .265, .925, 0, .016, .27, .885, 0, .01]] },
  kaplumbaga: { h: .022, k: .02, puruz: [40, .6],
    kemik: [['kok', -1, 0, .15, 0], ['bas', 0, .28, .15, 0], ['onSol', 0, .2, .12, .14], ['onSag', 0, .2, .12, -.14], ['arSol', 0, -.2, .12, .14], ['arSag', 0, -.2, .12, -.14]],
    parca: [['kok', '#5c4a26', -.12, .15, 0, .17, .12, .15, 0, .17], ['kok', '#5c4a26', 0, .2, 0, .17, .01, .2, 0, .17], ['bas', '#6d6a45', .28, .14, 0, .045, .4, .2, 0, .045], ['bas', '#6d6a45', .4, .2, 0, .048, .45, .195, 0, .035], ...ayna(['onSol', '#5f5c3b', .2, .12, .14, .06, .25, .03, .2, .045]), ...ayna(['arSol', '#5f5c3b', -.2, .12, .14, .06, -.25, .03, .19, .045])],
    boya(x, y, z, r) { if (y < .13 || Math.abs(x) > .3) return r; const X = x * 7.5 + 9, Z = z * 7.5 + 9 + (Math.floor(X) % 2) * .5, f = Math.max(Math.abs(X % 1 - .5), Math.abs(Z % 1 - .5)) * 2, t = f > .82 ? .25 : 1.35 - f * .5; return [r[0] * t * 1.3, r[1] * t * 1.15, r[2] * t]; } },
};
const MODEL = {};
function modelHazirla(ad) { if (!MODEL[ad]) { const g = yuzey(TIP[ad]); MODEL[ad] = { g, kurk: TIP[ad].kurk && kurkGeo(g), mat: TIP[ad].kurk ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, color: '#777' }) : puruz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), ...TIP[ad].puruz), kmat: TIP[ad].kurk && kurkMat(TIP[ad].kurk) }; } return MODEL[ad]; }
function kati(geo, renk, x, y, z, ek = {}) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: renk, roughness: .6, ...ek })); m.position.set(x, y, z); m.castShadow = true; return m; }
function canli(ad) {
  const M = modelHazirla(ad), t = TIP[ad], grup = new THREE.Group(), kem = t.kemik.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; });
  t.kemik.forEach(([, u, x, y, z], i) => { if (u < 0) { kem[i].position.set(x, y, z); grup.add(kem[i]); } else { const a = t.kemik[u]; kem[i].position.set(x - a[2], y - a[3], z - a[4]); kem[u].add(kem[i]); } });
  grup.updateMatrixWorld(true); const isk = new THREE.Skeleton(kem);
  const koy = (g, m, golge) => { const s = new THREE.SkinnedMesh(g, m); s.frustumCulled = false; s.castShadow = golge; s.receiveShadow = true; grup.add(s); s.bind(isk, new THREE.Matrix4()); return s; };
  koy(M.g, M.mat, true); if (M.kurk) grup.kurk = koy(M.kurk, M.kmat, false);
  grup.k = Object.fromEntries(kem.map(b => [b.name, b])); const tak = (b, m) => { const o = t.kemik.find(q => q[0] === b); m.position.x -= o[2]; m.position.y -= o[3]; m.position.z -= o[4]; grup.k[b].add(m); };
  const kure = r => new THREE.SphereGeometry(r, 16, 12), goz = (b, r, x, y, z) => [z, -z].forEach(q => tak(b, kati(kure(r), '#0a0605', x, y, q, { roughness: .08 })));
  if (ad === 'porsuk') { goz('bas', .0155, .43, .266, .056); const n = kati(kure(.02), '#17100f', .53, .23, 0, { roughness: .25 }); n.scale.set(.8, .75, 1.05); tak('bas', n);
    const p = new THREE.ConeGeometry(.0065, .045, 6); p.rotateZ(-Math.PI / 2 - .35); [['onSolA', .245, .082], ['onSagA', .245, -.082], ['arSolA', -.158, .082], ['arSagA', -.158, -.082]].forEach(([b, x, z]) => [-.017, 0, .017].forEach(d => tak(b, kati(p, '#b9a88a', x, .017, z + d, { roughness: .35 })))); }
  if (ad === 'bakici' || ad[0] === 'z' && ad.length === 2) goz('bas', .0095, .077, 1.142, .028);
  if (ad === 'bakici') { const sap = kati(new THREE.CylinderGeometry(.1, .105, .012, 24), '#6d6340', .01, 1.19, 0, { roughness: .9 }); sap.scale.set(1.5, 1, 1.35); tak('bas', sap); const t = kati(new THREE.CylinderGeometry(.07, .092, .1, 24), '#7a6f49', 0, 1.24, 0, { roughness: .9 }); tak('bas', t); tak('bas', kati(new THREE.CylinderGeometry(.09, .095, .022, 24), '#2e2417', 0, 1.205, 0)); tak('govde', kati(new THREE.BoxGeometry(.19, .035, .27), '#2a1c10', 0, .7, 0));
    const ag = new THREE.Group(); ag.position.set(.03, .6, -.3); ag.rotation.z = -.5; ag.add(kati(new THREE.CylinderGeometry(.012, .014, 1.05, 8), '#8d6a42', 0, .4, 0)); const c = kati(new THREE.TorusGeometry(.2, .011, 8, 28), '#b9bcbc', 0, 1.12, 0, { metalness: .8 }); ag.add(c); const n = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 8, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#e9e4d2', wireframe: true })); n.position.y = 1.12; n.scale.z = 1.4; ag.add(n); tak('eSag', ag); grup.ag = ag; }
  if (ad === 'goril') goz('bas', .0165, .548, 1.045, .045); if (ad === 'fil') goz('bas', .025, .83, 1.06, .165); if (ad === 'zurafa') goz('bas', .018, .66, 1.98, .062); if (ad === 'kaplumbaga') goz('bas', .009, .435, .212, .037);
  if (ad === 'flamingo') { goz('boyun', .006, .21, .965, .028); [.035, -.035].forEach(z => { const b = kati(new THREE.CylinderGeometry(.011, .011, .5, 8), '#d9706c', -.03, .25, z); b.position.y -= 0; tak(z > 0 ? 'onSol' : 'onSag', b); }); }
  return grup;
}
function porsukYuru(m, faz, guc, kos) { // yürüyüşten dörtnala geçer
  const k = m.k, s = Math.sin, a = guc * (1 + kos * .5), ar = (p, q) => p + (q - p) * kos;
  [['onSol', 0, 0], ['arSag', .5, 2.7], ['onSag', Math.PI, .45], ['arSol', Math.PI + .5, 3.1]].forEach(([b, f, g]) => { const q = faz + ar(f, g); k[b].rotation.z = s(q) * .62 * a + kos * .1; k[b + 'A'].rotation.z = -Math.max(0, s(q + 1.3)) * .85 * a; });
  k.kok.position.y = .25 + Math.abs(s(faz)) * .012 * a + kos * Math.max(0, s(faz + .8)) * .07; k.kok.rotation.z = s(faz * (2 - kos)) * ar(.02, .13) * a; k.bas.rotation.z = -k.kok.rotation.z * .7 + s(faz * 2 + 1) * .04 * a; k.kuyruk.rotation.y = s(faz * .5) * .25; k.kuyruk.rotation.z = -kos * .35 + s(faz) * .1 * kos;
}
function gorilYuru(m, faz, guc, dik = 0, vur = 0, t = 0) { // dik: ayağa kalkıp göğüs döver, vur: kolunu savurur
  const k = m.k, s = Math.sin, a = guc; [['onSol', 0], ['onSag', .8], ['arSol', 3], ['arSag', 3.8]].forEach(([b, f]) => { k[b].rotation.z = s(faz + f) * .6 * a; k[b + 'A'].rotation.z = -Math.max(0, s(faz + f + 1.4)) * .7 * a; k[b].rotation.x = 0; });
  k.kok.rotation.z = s(faz + 1) * .09 * a + dik * .85; k.kok.position.y = .65 + Math.abs(s(faz)) * .07 * a + dik * .12; k.bas.rotation.z = -k.kok.rotation.z * .75; k.bas.rotation.y = a < .1 ? s(t * .6) * .4 : 0;
  if (dik) { k.arSol.rotation.z = k.arSag.rotation.z = -.8 * dik; [['onSol', 0], ['onSag', Math.PI]].forEach(([b, f]) => { k[b].rotation.z = dik * (.35 + s(t * 17 + f) * .3); k[b + 'A'].rotation.z = dik * 1.9; }); }
  if (vur) { k.kok.rotation.z += vur * .35; k.onSag.rotation.z = -1 + vur * 3.2; k.onSagA.rotation.z = .5; }
}
function dostYuru(m, ad, faz, guc, dik, vur, t) { // kurtarılan hayvanın hareketi
  if (ad === 'goril') return gorilYuru(m, faz, guc, dik, vur, t); solu(m, ad, t); const k = m.k, s = Math.sin, a = guc * { fil: .42, zurafa: .5, flamingo: .6, kaplumbaga: .55 }[ad], y = TIP[ad].kemik[0][3];
  (k.arSol ? [['onSol', 0], ['arSag', .4], ['onSag', Math.PI], ['arSol', 3.5]] : [['onSol', 0], ['onSag', Math.PI]]).forEach(([b, f]) => { if (ad === 'kaplumbaga') k[b].rotation.y = s(faz + f) * a; else k[b].rotation.z = s(faz + f) * a; });
  k.kok.position.y = y + Math.abs(s(faz)) * .03 * guc + dik * Math.abs(s(t * 9)) * .12; k.kok.rotation.z = vur * -.12; if (ad === 'fil') { k.hortum.rotation.z = Math.max(dik, vur) * 1.5 + s(t) * .1; k.bas.rotation.z = Math.max(dik, vur) * .25; } if (ad === 'zurafa') k.boyun.rotation.z += -.18 * guc + s(faz) * .06 * guc;
}
function insanYuru(m, faz, guc, panik = 0) {
  const k = m.k, s = Math.sin, a = guc;
  [['bSol', 'dSol', 0], ['bSag', 'dSag', Math.PI]].forEach(([b, d, f]) => { k[b].rotation.z = s(faz + f) * .62 * a; k[d].rotation.z = -Math.max(0, s(faz + f + 1.7)) * 1.1 * a; });
  k.kolSol.rotation.z = -s(faz) * .6 * a + panik * 1.7; k.kolSag.rotation.z = s(faz) * .6 * a + panik * 1.7; k.eSol.rotation.z = k.eSag.rotation.z = Math.min(1.3, .15 + a * .8) + panik * .2; k.kolSol.rotation.x = .3 - panik * .45; k.kolSag.rotation.x = -.3 + panik * .45;
  k.kok.position.y = .62 + Math.abs(s(faz)) * .03 * a; k.govde.rotation.z = -.16 * a * (a > .6 ? 1 : 0); k.govde.rotation.y = s(faz) * .1 * a;
}
function solu(m, ad, t) { const k = m.k, s = Math.sin; if (ad === 'fil') { k.hortum.rotation.z = s(t * .7) * .13; k.kulakSol.rotation.y = -.15 + s(t * 1.3) * .2; k.kulakSag.rotation.y = .15 - s(t * 1.3) * .2; k.bas.rotation.y = s(t * .3) * .15; } else if (ad === 'zurafa') { k.boyun.rotation.z = -.08 + s(t * .4) * .09; k.bas.rotation.y = s(t * .5) * .35; } else if (ad === 'flamingo') { k.boyun.rotation.z = s(t * .5) * .12; k.boyun.rotation.y = s(t * .33) * .5; } else k.bas.rotation.y = s(t * .4) * .35; }
