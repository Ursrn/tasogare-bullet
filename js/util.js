// 共通の道具：数学、ジオメトリ結合、手続き型テクスチャ
const V3 = THREE.Vector3;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const pick = a => a[Math.random() * a.length | 0];
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// キーフレーム補間 [[t,v],...]
function kf(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], smooth(k[i - 1][0], k[i][0], t));
  return k[k.length - 1][1];
}
function xf(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
}

// 面の向きは1つ4バイトで足りる。人や街の形の置き場所を小さくする
const tiny = N => { const n = N.length / 3, q = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(clamp(N[i * 3 + k], -1, 1) * 127); return new THREE.BufferAttribute(q, 4, true); };
// 部品の形を、動かした後の三角形の並びに直す。three.js の toNonIndexed と applyMatrix4 を続けて呼ぶのと同じ値を、まとめて1回で計算する（起動の時間のほとんどがここなので）
const bake = (geo, m) => {
  const p = geo.attributes.position, k = geo.attributes.normal; if (!(p.array instanceof Float32Array && k?.array instanceof Float32Array) || p.isInterleavedBufferAttribute || k.isInterleavedBufferAttribute) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); return m ? g.applyMatrix4(m) : g; }
  const I = geo.index?.array, A = p.array, B = k.array, n = I ? I.length : p.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  if (m) {
    const [a0, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11, a12, a13, a14, a15] = m.elements, [b0, b1, b2, b3, b4, b5, b6, b7, b8] = bakeN.getNormalMatrix(m).elements;
    for (let i = 0, o = 0; i < n; i++, o += 3) {
      const j = (I ? I[i] : i) * 3, x = A[j], y = A[j + 1], z = A[j + 2], w = 1 / (a3 * x + a7 * y + a11 * z + a15), u = B[j], v = B[j + 1], t = B[j + 2], c = b0 * u + b3 * v + b6 * t, d = b1 * u + b4 * v + b7 * t, e = b2 * u + b5 * v + b8 * t, l = 1 / (Math.sqrt(c * c + d * d + e * e) || 1);
      P[o] = (a0 * x + a4 * y + a8 * z + a12) * w; P[o + 1] = (a1 * x + a5 * y + a9 * z + a13) * w; P[o + 2] = (a2 * x + a6 * y + a10 * z + a14) * w; N[o] = c * l; N[o + 1] = d * l; N[o + 2] = e * l;
    }
  } else for (let i = 0, o = 0; i < n; i++) for (let j = (I ? I[i] : i) * 3, e = j + 3; j < e; j++, o++) { P[o] = A[j]; N[o] = B[j]; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}, bakeN = new THREE.Matrix3();
// 部品を材質ごとにまとめて描画回数を減らす
class Builder {
  constructor() { this.parts = {}; }
  add(mat, geo, m, color = 0xffffff, bone = 0, kd = 0) {
    const g = bake(geo, m);
    (this.parts[mat] ||= []).push({ g, c: new THREE.Color(color), bone, kd });
    return this;
  }
  geometry(mat, uvScale = 1, skinned = false) {
    const list = this.parts[mat]; let n = 0;
    for (const p of list) n += p.g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2);
    const KN = list.some(p => p.kd) && new Float32Array(n), SI = skinned && new Uint8Array(n * 4), SW = skinned && new Uint8Array(n * 4);
    let o = 0;
    for (const { g, c, bone, kd } of list) {
      const p = g.attributes.position.array, k = g.attributes.normal.array, cnt = p.length / 3;
      P.set(p, o * 3); N.set(k, o * 3);
      for (let i = 0; i < cnt; i += 3) {
        // 三角形の向きに応じた箱型UV。実寸でテクスチャが貼られる
        const a = i * 3, ax = p[a + 3] - p[a], ay = p[a + 4] - p[a + 1], az = p[a + 5] - p[a + 2], bx = p[a + 6] - p[a], by = p[a + 7] - p[a + 1], bz = p[a + 8] - p[a + 2];
        const nx = Math.abs(ay * bz - az * by), ny = Math.abs(az * bx - ax * bz), nz = Math.abs(ax * by - ay * bx);
        for (let j = 0; j < 3; j++) {
          const q = (i + j) * 3, w = (o + i + j) * 2;
          if (ny >= nx && ny >= nz) { U[w] = p[q] * uvScale; U[w + 1] = p[q + 2] * uvScale; }
          else if (nx >= nz) { U[w] = p[q + 2] * uvScale; U[w + 1] = p[q + 1] * uvScale; }
          else { U[w] = p[q] * uvScale; U[w + 1] = p[q + 1] * uvScale; }
        }
      }
      for (let i = 0; i < cnt; i++) {
        C[(o + i) * 3] = c.r; C[(o + i) * 3 + 1] = c.g; C[(o + i) * 3 + 2] = c.b;
        if (skinned) { SI[(o + i) * 4] = bone; SW[(o + i) * 4] = 255; }
      }
      if (KN) KN.fill(kd, o, o + cnt); o += cnt;
    }
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', skinned ? tiny(N) : new THREE.BufferAttribute(N, 3));
    r.setAttribute('color', new THREE.BufferAttribute(C, 3)); r.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    if (KN) r.setAttribute('kd', new THREE.BufferAttribute(KN, 1));
    if (skinned) { r.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); r.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4, true)); }
    return r;
  }
  group(mats, uvScale = 1, shadow = false) {
    const g = new THREE.Group();
    for (const k in this.parts) { const m = new THREE.Mesh(this.geometry(k, uvScale), mats[k]); m.castShadow = m.receiveShadow = shadow; g.add(m); }
    return g;
  }
}
// 箱。three.js の BoxGeometry と同じ並びを、手本から写して作る
const Box = (w, h, d) => {
  const T = Box.t ||= (() => { const b = new THREE.BoxGeometry(2, 2, 2); return { p: b.attributes.position.array, n: b.attributes.normal.array, u: b.attributes.uv.array, i: b.index.array }; })(), P = new Float32Array(72), g = new THREE.BufferGeometry(), x = w / 2, y = h / 2, z = d / 2;
  for (let i = 0; i < 72; i += 3) { P[i] = T.p[i] * x; P[i + 1] = T.p[i + 1] * y; P[i + 2] = T.p[i + 2] * z; } g.setIndex(new THREE.BufferAttribute(T.i.slice(), 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(T.n.slice(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(T.u.slice(), 2)); return g;
};
const Cyl = (r1, r2, h, s = 16, open = false) => new THREE.CylinderGeometry(r1, r2, h, Lite.seg(s), 1, open);
// 前後方向（Z）に寝かせた円柱
const CylZ = (r1, r2, h, s = 16, open = false) => Cyl(r1, r2, h, s, open).rotateX(-Math.PI / 2);
// 側面図（前方, 高さ）を厚みwで押し出し、角を面取り
function prof(pts, w, b = .002) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: Lite.on ? 1 : 2, curveSegments: Lite.seg(6) });
  return g.translate(0, 0, -(w / 2 - b)).rotateY(Math.PI / 2);
}
// 前後の位置（前が負）で書いた側面図を押し出す。車とバイクで使う
const profZ = (P, w, b) => prof(P.map(([z, y]) => [-z, y]), w, b);
function rbox(w, h, d, r = .02) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const b = Math.min(r, d / 2.2);
  return new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b * .7, bevelOffset: -b * .7, bevelSegments: Lite.on ? 1 : 2, curveSegments: Lite.on ? 1 : 3 }).translate(0, 0, -(d / 2 - b));
}
function limb(a, b, r1, r2 = r1, seg = 9) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length();
  const g = r1 === r2 ? new THREE.CapsuleGeometry(r1, L, Lite.on ? 2 : 3, Lite.seg(seg)) : Cyl(r2, r1, L, seg);
  return g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)));
}

// ---- 手続き型テクスチャ ----
const _perm = (() => { const r = seeded(7), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
function vnoise(x, y, per, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const x0 = ((xi % per) + per) % per, x1 = (x0 + 1) % per, y0 = ((yi % per) + per) % per, y1 = (y0 + 1) % per;
  const p0 = y0 * 7919 + s * 3571, p1 = y1 * 7919 + s * 3571, a = _perm[(x0 * 157 + p0) & 65535], b = _perm[(x1 * 157 + p0) & 65535], c = _perm[(x0 * 157 + p1) & 65535], d = _perm[(x1 * 157 + p1) & 65535];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(u, v, per, oct, s = 0) { let a = .5, t = 0, n = 0; for (let i = 0; i < oct; i++) { t += a * vnoise(u * per, v * per, per, s + i); n += a; a *= .5; per *= 2; } return t / n; }
function dataTex(d, n, srgb) {
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
// f(u,v,o): o=[高さ,r,g,b,粗さ]
function makeTex(n, str, f) {
  n = Lite.px(n);
  const H = new Float32Array(n * n), M = new Uint8Array(n * n * 4), R = new Uint8Array(n * n * 4), N = new Uint8Array(n * n * 4), o = [0, 0, 0, 0, 1];
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
    f(x / n, y / n, o); H[i] = o[0]; const j = i * 4;
    M[j] = clamp(o[1], 0, 1) * 255; M[j + 1] = clamp(o[2], 0, 1) * 255; M[j + 2] = clamp(o[3], 0, 1) * 255; M[j + 3] = o[5] === undefined ? 255 : o[5] * 255;
    R[j] = 255; R[j + 1] = clamp(o[4], 0, 1) * 255; R[j + 2] = 255; R[j + 3] = 255;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (H[y * n + (x + n - 1) % n] - H[y * n + (x + 1) % n]) * str, dy = (H[((y + n - 1) % n) * n + x] - H[((y + 1) % n) * n + x]) * str;
    const l = 1 / Math.hypot(dx, dy, 1), j = (y * n + x) * 4;
    N[j] = (dx * l * .5 + .5) * 255; N[j + 1] = (dy * l * .5 + .5) * 255; N[j + 2] = (l * .5 + .5) * 255; N[j + 3] = 255;
  }
  return { map: dataTex(M, n, true), normalMap: dataTex(N, n), roughnessMap: dataTex(R, n) };
}
const Tex = {
  // アスファルト。骨材の粒、細いひび、補修の跡（水たまりは world.js の材質で描く）
  asphalt: () => makeTex(512, 3, (u, v, o) => {
    const w = fbm(u, v, 4, 5, 3), g = vnoise(u * 256, v * 256, 256, 9), g2 = vnoise(u * 128, v * 128, 128, 5), rd = Math.abs(fbm(u, v, 4, 4, 20) - .5), k = 1 - smooth(0, .0055, rd), pt = smooth(.6, .612, fbm(u, v, 3, 3, 44)), st = smooth(.86, .95, g) * .11;
    o[0] = g * .3 + g2 * .3 - k * .4; const c = lerp(.5 + (w - .5) * .2 + (g - .5) * .12 + (g2 - .5) * .06 + st - k * .15, .4 + (g - .5) * .08, pt); o[1] = c; o[2] = c * .985; o[3] = c * 1.03; o[4] = .62;
  }),
  pave: () => makeTex(512, 4, (u, v, o) => {
    const x = u * 6, y = v * 6, e = Math.min(smooth(0, .025, x % 1), smooth(0, .025, 1 - x % 1), smooth(0, .025, y % 1), smooth(0, .025, 1 - y % 1)), t = vnoise(x | 0, y | 0, 6, 8), g = vnoise(u * 256, v * 256, 256, 9), w = fbm(u, v, 5, 4, 12), p = smooth(.54, .64, fbm(u, v, 3, 4, 61));
    o[0] = e * .5 + g * .06 * (1 - p); const c = (.46 + t * .12 + (w - .5) * .18 + (g - .5) * .07) * (.5 + e * .5) * (1 - p * .42); o[1] = c; o[2] = c * .98; o[3] = c * .97; o[4] = lerp(.6, .12, p);
  }),
  panel: () => makeTex(512, 4, (u, v, o) => {
    const x = u * 2, y = v * 3, e = Math.min(smooth(0, .012, x % 1), smooth(0, .012, 1 - x % 1), smooth(0, .018, y % 1), smooth(0, .018, 1 - y % 1)), w = fbm(u, v, 4, 5, 15), st = smooth(.45, .8, fbm(u, v * .125, 16, 3, 60)), f = vnoise(u * 200, v * 200, 200, 3), h = Math.hypot(((x * 2) % 1 - .5) * .75, (y * 2) % 1 - .5) < .03 ? 1 : 0;
    o[0] = e * .5 + f * .05 - h * .3; const c = (.8 + (w - .5) * .22 - st * .16 + (f - .5) * .05) * (.55 + e * .45) - h * .3; o[1] = c; o[2] = c * .99; o[3] = c * .98; o[4] = .74;
  }),
  paint: () => makeTex(256, .8, (u, v, o) => { const w = fbm(u, v, 6, 4, 15), g = vnoise(u * 128, v * 128, 128, 4); o[0] = g * .1; const c = .93 + (w - .5) * .14; o[1] = o[2] = o[3] = c; o[4] = .3 + (w - .5) * .3; }),
  wool: () => makeTex(256, 2, (u, v, o) => { const a = Math.sin((u + v) * Math.PI * 128), w = fbm(u, v, 5, 4, 80); o[0] = a * .05 + w * 1.4; const c = .88 + (w - .5) * .3 + a * .03; o[1] = o[2] = o[3] = c; o[4] = .8; }),
  // 高層ビル：1枚16m四方、窓8列×5段。明かりは emissiveMap
  // k: 0=オフィス 1=雑居ビル 2=集合住宅
  tower(kind = 0) {
    const n = Lite.px(512), E = new Uint8Array(n * n * 4), S = kind * 13, t = makeTex(512, 3, (u, v, o) => {
      const x = u * [8, 5, 4][kind], y = v * 5, i = x | 0, j = y | 0, fx = x % 1, fy = y % 1, r = vnoise(i, j, 40, 7 + S), w = fbm(u, v, 8, 3, 9), cool = vnoise(i, j, 40, 11 + S) > .66; let c, k, on, dim = 1;
      if (kind === 0) { k = fx > .1 && fx < .9 && fy > .2 && fy < .88 && Math.abs(fx - .5) >= .025; c = k ? .1 : .5 + (w - .5) * .16; on = k && r > .64; }
      else if (kind === 1) { const wide = vnoise(j, 3, 40, 21) > .45, m = wide ? (fx * 2) % 1 : fx; k = fy > .34 && fy < .82 && (wide ? m > .06 && m < .94 : m > .22 && m < .78 && Math.abs(m - .5) > .02); const tile = Math.min(smooth(0, .12, (fy * 16) % 1), smooth(0, .08, (fx * 14 + (fy * 16 & 1) * .5) % 1)); c = k ? .1 : .5 + tile * .08 + (w - .5) * .2 - (fy < .05 ? .18 : 0); on = k && r > .5; }
      else { const rail = fy > .06 && fy < .42, slab = fy <= .06, wall = fx < .035 || fx > .965; k = !rail && !slab && !wall && fx > .16 && fx < .86 && fy < .9 && Math.abs(fx - .5) > .015; c = slab ? .62 : wall ? .56 : rail ? .66 + (Math.sin(fx * 150) > .2 ? -.1 : 0) + (w - .5) * .08 : k ? .1 : .3; on = k && r > .58; dim = .8; }
      o[0] = k ? 0 : 1; o[1] = c; o[2] = c * 1.02; o[3] = c * 1.08; o[4] = k ? .08 : .7; o[5] = k ? 0 : 1; // o[5]: 窓は0
      const q = ((v * n | 0) * n + (u * n | 0)) * 4, b = on ? dim * (.45 + .55 * vnoise(i, j, 40, 9 + S)) * (.65 + .35 * smooth(.2, .9, fy)) * (.8 + .4 * vnoise(u * 60, v * 14, 60, 2)) : 0;
      E[q] = 255 * b * (cool ? .62 : 1); E[q + 1] = 255 * b * (cool ? .8 : .72); E[q + 2] = 255 * b * (cool ? 1 : .42); E[q + 3] = 255;
    }); t.emissiveMap = dataTex(E, n, true); return t;
  },
  zak: () => Tex.tower(1), apart: () => Tex.tower(2),
  brick: () => makeTex(256, 4, (u, v, o) => { const y = v * 16, r = y | 0, x = u * 8 + (r & 1) * .5, m = Math.min(smooth(0, .12, y % 1), smooth(0, .12, 1 - y % 1), smooth(0, .06, x % 1), smooth(0, .06, 1 - x % 1)), t = vnoise(x | 0, r, 16, 5), w = fbm(u, v, 4, 4, 9); o[0] = m; const c = lerp(.62, .72 + t * .22 + (w - .5) * .3, m); o[1] = c; o[2] = c * .98; o[3] = c * .96; o[4] = .9; }),
  // 店内の棚と照明
  shop: () => makeTex(256, 1, (u, v, o) => {
    const y = v * 5, j = y | 0, fy = y % 1, x = u * 30, i = x | 0, h = .35 + vnoise(i, j, 60, 4) * .4, item = fy > .1 && fy < h && x % 1 > .12, b = .55 + v * .5, a = vnoise(i >> 1, j, 60, 5), c = vnoise(i >> 1, j, 60, 6);
    o[0] = 0; o[1] = b * (item ? .42 + a * .5 : fy < .1 ? .75 : .52); o[2] = b * (item ? .36 + c * .42 : fy < .1 ? .62 : .4); o[3] = b * (item ? .28 + (1 - a) * .4 : fy < .1 ? .45 : .27); o[4] = 1;
  }),
  splat: () => Tex.canvas(256, g => {
    const r = seeded(11); g.translate(128, 128); g.fillStyle = 'rgba(66,0,10,.95)';
    const blob = (x, y, s) => { g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, l = s * (.72 + r() * .42); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.fill(); };
    blob(0, 0, 40); blob(18, 12, 26); blob(-20, 8, 22);
    for (let i = 0; i < 34; i++) { const a = r() * 6.283, l = 44 + r() * 74, s = 1.5 + r() * 7 * (1 - l / 150); g.save(); g.rotate(a); g.beginPath(); g.ellipse(l, 0, s * (1.3 + r() * 1.8), s, 0, 0, 7); g.fill(); if (r() < .35) { g.beginPath(); g.moveTo(26, -4); g.lineTo(l, -.8); g.lineTo(l, .8); g.lineTo(26, 4); g.fill(); } g.restore(); }
  }),
  // 看板：横10種（512x128）と縦8種（128x384）を、上下2組
  signs: () => Tex.big([1024, 4608], g => {
    const F = '"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif', H = [['喫茶 夕凪', '#f6e7c8', '#7a1f2b'], ['BAR MIDNIGHT', '#17121f', '#ff4d7d'], ['ラーメン 一番星', '#c8202f', '#fff3dc'], ['24H STORE', '#f4f4f0', '#0a6f8f'], ['HOTEL 黄昏', '#1b1430', '#ffc46b'], ['レコード店', '#ffb03a', '#24130c'], ['CLUB NOIR', '#0d0c12', '#8fe6ff'], ['花屋 すみれ', '#efe9f7', '#5b3a8c'], ['CINEMA 9', '#8c1530', '#ffe9b8'], ['薬局', '#f1fbf6', '#0c7a58']], V = [['酒場', '#b81d2c', '#fff1d6'], ['映画館', '#16121e', '#ffcf70'], ['カラオケ', '#ff3f74', '#fff'], ['ホテル', '#1c1838', '#9be4ff'], ['珈琲', '#f3e4c6', '#4a2415'], ['居酒屋', '#f2ede2', '#b3202c'], ['BAR', '#121018', '#ff5c86'], ['書店', '#0e5f74', '#f2fbff']];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const H2 = [['大衆酒場 とんぼ', '#1d1420', '#ffb347'], ['焼肉 牛若丸', '#7c1018', '#ffe7b0'], ['MANGA CAFE', '#ffe14a', '#1c1a2a'], ['GAME ARCADE', '#2a0f58', '#5cf2ff'], ['寿司 いなせ', '#f6efe2', '#17356b'], ['中華 龍門', '#c8141e', '#ffd84a'], ['PACHINKO 777', '#ff2f7a', '#fff6c8'], ['古着 ほころび', '#e6dccb', '#4a2c20'], ['CURRY & BEER', '#f08a1c', '#2a1206'], ['LIVE HOUSE 灯', '#0b0d1c', '#b38cff']], V2 = [['ラーメン', '#ffcf2e', '#a3101c'], ['スナック', '#2b1040', '#ff8fd0'], ['焼鳥', '#a91420', '#fff0d0'], ['質屋', '#103a2c', '#ffe08a'], ['麻雀', '#0f5a3a', '#f4fff2'], ['整体', '#e8f4ff', '#1c4c9c'], ['おでん', '#3a1d10', '#ffb45c'], ['占い', '#38106a', '#ffd6ff']];
    const draw = (H, V, oy) => {
    H.forEach(([t, b, c], i) => { const x = (i % 2) * 512, y = oy + (i >> 1) * 128; g.fillStyle = b; g.fillRect(x, y, 512, 128); g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(x + 10, y + 10, 492, 108); g.fillStyle = c; g.font = '900 66px ' + F; g.fillText(t, x + 256, y + 68, 450); });
    V.forEach(([t, b, c], i) => { const x = i * 128, y = oy + 640; g.fillStyle = b; g.fillRect(x, y, 128, 384); g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(x + 8, y + 8, 112, 368); g.fillStyle = c; const n = t.length, s = Math.min(84, 330 / n); g.font = `900 ${s}px ` + F; [...t].forEach((q, k) => { if (q === 'ー') { g.save(); g.translate(x + 64, y + 192 + (k - (n - 1) / 2) * s * 1.08); g.rotate(Math.PI / 2); g.fillText(q, 0, 0); g.restore(); } else g.fillText(q, x + 64, y + 192 + (k - (n - 1) / 2) * s * 1.08); }); }); };
    draw(H, V, 0); draw(H2, V2, 1024); draw([['地下通路 ⇄ 駅前', '#123a8c', '#ffffff'], ['黄昏駅', '#f4f2ee', '#1f7a4a'], ['夕凪通り商店街', '#8c1530', '#ffe9b8'], ['黄昏港 朝市', '#0f4a68', '#fff3d0'], ['武器店 鉄火', '#1c1420', '#ff8a3c'], ['賞金稼ぎ事務所', '#f3e6cf', '#7a1630'], ['立体駐車場 空', '#1450a0', '#ffffff'], ['セーフハウス', '#2a1c48', '#ffd9a0'], ['家具 月の舟', '#1f5a66', '#ffe9b8'], ['古書 よみさし', '#3a261a', '#ffcf90'], ['薬局 白つめ草', '#f1fbf6', '#0c7a58'], ['黄昏湯', '#2a4a9a', '#ffffff'],
      ['夕闇市', '#1a0610', '#ff3b30'], ['裏棚', '#0e0b14', '#ffc040'], ['闇医院', '#e8efe6', '#b01020'], ['酒場 赤目', '#2a0508', '#ff5a3c'], ['ガロ解体', '#e8a020', '#1c1008'], ['闇市通り', '#5a0d14', '#ffd070'], ['赤提灯横丁', '#a01418', '#fff0d0'], ['積層団地', '#20303a', '#9fe0d8'], ['錆街', '#4a2418', '#ff9a5a'], ['密輸港', '#0a2430', '#ff6a4a'], ['出所は聞くな', '#120c18', '#c080ff'], ['何でも買う', '#ffd020', '#8a0c14'],
      ['極光中央駅', '#f4f8ff', '#1a4a9a'], ['極光百貨店', '#141226', '#ecd9a4'], ['NEON PALACE', '#140a34', '#5cffd0'], ['極光美術館', '#f2f0ea', '#2a2a34'], ['水際水族館', '#0a3a6a', '#bff4ff'], ['SKY MOTORS', '#e8eef6', '#c01838'], ['ミライ電装', '#06281f', '#4affb0'], ['CAFE AURORA', '#2a1a4a', '#ffc8f0'],
      ['極光庁', '#10182c', '#dfe8ff'], ['極光市', '#0c1630', '#7affd8'], ['屋上庭園', '#e8f6e4', '#2a7a4a'], ['時計 VERNIER', '#101014', '#d8c08a'], ['白磁 HAKUJI', '#fbfaf6', '#3a4a6a'], ['極光歌劇場', '#4a0c24', '#ffdf9a'], ['HOTEL AURORA', '#0c1c34', '#a0e8ff'], ['のりば', '#1a4a9a', '#ffffff']], [], 2048);
  }),
  sand: () => makeTex(512, 7, (u, v, o) => {
    const w = fbm(u, v, 4, 4), g = vnoise(u * 256, v * 256, 256, 9), rp = Math.sin((v * 22 + w * 5) * Math.PI * 2) * .5 + .5;
    const pb = smooth(.8, .92, vnoise(u * 64, v * 64, 64, 4)) * smooth(.45, .6, fbm(u, v, 6, 2, 30));
    o[0] = w * .9 + rp * .13 + g * .1 + pb * .16;
    const c = .82 + (w - .5) * .3 + (g - .5) * .16 + rp * .03;
    o[1] = c * .84 - pb * .08; o[2] = c * .70 - pb * .06; o[3] = c * .52 - pb * .04; o[4] = .96;
  }),
  plaster: () => makeTex(512, 6, (u, v, o) => {
    const w = fbm(u, v, 4, 5, 3), f = vnoise(u * 180, v * 180, 180, 8), rd = Math.abs(fbm(u, v, 5, 4, 20) - .5);
    const crack = (1 - smooth(0, .007, rd)) * smooth(.5, .66, fbm(u, v, 3, 3, 26)) * .8, hole = smooth(.62, .645, fbm(u, v, 3, 5, 40));
    const by = v * 24, row = Math.floor(by), bx = u * 12 + (row & 1) * .5, m = Math.min(smooth(0, .1, by % 1), smooth(0, .1, 1 - by % 1), smooth(0, .06, bx % 1), smooth(0, .06, 1 - bx % 1));
    const stain = smooth(.45, .8, fbm(u, v * .25, 8, 3, 60));
    o[0] = lerp(.9 + w * .4 + f * .06 - crack * .3 * (1 - hole), .35 + m * .3 + f * .12, hole);
    const c = .9 + (w - .5) * .28 + (f - .5) * .07 - crack * .3 - stain * .1, b = .56 + m * .14 + (vnoise(bx | 0, row, 24, 5) - .5) * .16;
    o[1] = lerp(c, b * 1.02, hole); o[2] = lerp(c * .97, b * .8, hole); o[3] = lerp(c * .91, b * .6, hole); o[4] = .93;
  }),
  concrete: () => makeTex(256, 5, (u, v, o) => {
    const w = fbm(u, v, 4, 5, 11), f = vnoise(u * 128, v * 128, 128, 2), pit = smooth(.86, .95, vnoise(u * 48, v * 48, 48, 6));
    o[0] = w * .5 + f * .08 - pit * .4; const c = .74 + (w - .5) * .4 + (f - .5) * .08 - pit * .2; o[1] = c; o[2] = c * .97; o[3] = c * .91; o[4] = .88;
  }),
  wood: () => makeTex(256, 5, (u, v, o) => {
    const p = v * 5, k = p | 0, e = Math.min(smooth(0, .06, p % 1), smooth(0, .06, 1 - p % 1)), g = fbm(u * .25 + k * .13, v, 32, 3, 12), t = vnoise(k, 0, 5, 3);
    o[0] = e * .8 + g * .25; const c = (.5 + g * .42 + t * .16) * (.35 + e * .65); o[1] = c; o[2] = c * .84; o[3] = c * .64; o[4] = .85;
  }),
  corr: () => makeTex(256, 16, (u, v, o) => {
    const s = Math.sin(u * Math.PI * 16), h = smooth(-.45, .45, s), r = smooth(.72, .8, fbm(u, v, 5, 5, 50)) * .6, w = fbm(u, v, 6, 4, 14);
    o[0] = h * .5 + r * .02; const c = .82 + (w - .5) * .3 - (1 - h) * .1; o[1] = lerp(c, .42, r); o[2] = lerp(c, .24, r); o[3] = lerp(c, .13, r); o[4] = lerp(.5, .95, r);
  }),
  metal: () => makeTex(256, 3, (u, v, o) => {
    const r = smooth(.52, .66, fbm(u, v, 5, 5, 70)), w = fbm(u, v, 8, 4, 15);
    o[0] = r * .3 + w * .2; const c = .86 + (w - .5) * .25; o[1] = lerp(c, .46 + w * .1, r); o[2] = lerp(c, .27 + w * .06, r); o[3] = lerp(c, .16, r); o[4] = lerp(.45, .95, r);
  }),
  cloth: () => makeTex(256, 4, (u, v, o) => {
    const a = Math.sin(u * Math.PI * 128), b = Math.sin(v * Math.PI * 128), w = fbm(u, v, 5, 4, 80), k = fbm(u, v, 7, 3, 90);
    o[0] = (a * b) * .1 + w * .9; const c = .84 + (w - .5) * .3 + a * b * .05 - smooth(.52, .56, k) * .2 + smooth(.62, .65, w) * .12; o[1] = c; o[2] = c; o[3] = c * .96; o[4] = .95;
  }),
  burlap: () => makeTex(256, 4, (u, v, o) => {
    const a = Math.sin(u * Math.PI * 96), b = Math.sin(v * Math.PI * 96), w = fbm(u, v, 5, 4, 80), k = fbm(u, v, 9, 3, 90);
    o[0] = a * b * .12 + w * .8; const c = .84 + (w - .5) * .34 + (k - .5) * .2 + a * b * .06; o[1] = c; o[2] = c * .98; o[3] = c * .92; o[4] = .96;
  }),
  gun: () => makeTex(256, 1.6, (u, v, o) => {
    const f = vnoise(u * 128, v * 128, 128, 21), w = fbm(u, v, 6, 4, 22), sc = smooth(.93, .97, vnoise(u * 9 + v * 2, v * 128, 128, 23));
    o[0] = f * .35 + w * .12; const c = .86 + (w - .5) * .25 + sc * .25; o[1] = o[2] = o[3] = c; o[4] = .7 + (w - .5) * .5 + f * .12 - sc * .2;
  }),
  noise: () => { const n = 128, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const u = (i % n) / n, v = (i / n | 0) / n; d[i * 4] = fbm(u, v, 4, 5, 33) * 255; d[i * 4 + 1] = fbm(u, v, 8, 4, 35) * 255; d[i * 4 + 3] = 255; } return dataTex(d, n); },
  // 砂煙・煙用の2x2アトラス
  puff() {
    const n = 512, h = 256, d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const cx = x / h | 0, cy = y / h | 0, s = cx + cy * 2, u = (x % h) / h, v = (y % h) / h, dx = u - .5, dy = v - .5;
      const w = fbm(u, v, 4, 5, 100 + s * 11), r = Math.hypot(dx, dy) * 2 + (w - .5) * .85, a = smooth(1, .15, r) * smooth(1, .8, Math.hypot(dx, dy) * 2) * (.45 + w * .8), j = (y * n + x) * 4;
      const c = clamp(.55 + (fbm(u, v, 5, 5, 140 + s * 9) - .5) * 1.1 + .25, 0, 1); d[j] = d[j + 1] = d[j + 2] = c * 255; d[j + 3] = clamp(a * 1.45, 0, 1) * 255;
    }
    const t = dataTex(d, n); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  },
  canvas(n, f, srgb = true) { const c = document.createElement('canvas'), [w, h] = [n].flat(); const k = Lite.on && w * (h || w) > 65536 ? .5 : 1, g = c.getContext('2d'); c.width = w * k; c.height = (h || w) * k; g.scale(k, k); f(g, n); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; },
  // 大きな一枚絵。初めて映すときに描き、GPUへ送り終えたら手元の画面を手放す。送り直しが要るときは、もう一度描かれる
  late(make) { let c = null; const t = new THREE.CanvasTexture(null), S = t.source; Object.defineProperty(S, 'data', { get: () => c ||= make(), set() {} }); t.onUpdate = () => { if (c) c.width = c.height = 0; c = null; }; return t; },
  big(n, f) { const t = Tex.late(() => Tex.canvas(n, f).image); t.colorSpace = THREE.SRGBColorSpace; return t; },
  glow: () => Tex.canvas(64, (g, n) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); }),
  flash: () => Tex.canvas(256, (g, n) => { // 星形のマズルフラッシュ
    const r = seeded(5); g.translate(128, 128); const st = (k, a, b, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < k * 2; i++) { const l = i & 1 ? b : a * (.6 + r() * .4), t = i / k * Math.PI; g.lineTo(Math.cos(t) * l, Math.sin(t) * l); } g.fill(); };
    st(9, 126, 40, 'rgb(255,70,110)'); st(9, 108, 34, 'rgb(255,168,50)'); st(8, 84, 28, 'rgb(255,232,120)'); st(7, 56, 24, '#fff');
  }),
  hole: () => Tex.canvas(128, (g) => {
    const r = seeded(3); g.translate(64, 64);
    let q = g.createRadialGradient(0, 0, 8, 0, 0, 56); q.addColorStop(0, 'rgba(225,212,190,.9)'); q.addColorStop(.45, 'rgba(200,185,160,.5)'); q.addColorStop(1, 'rgba(200,185,160,0)'); g.fillStyle = q; g.beginPath();
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, l = 26 + r() * 30; g.lineTo(Math.cos(a) * l, Math.sin(a) * l); } g.fill();
    g.strokeStyle = 'rgba(40,32,24,.55)'; for (let i = 0; i < 9; i++) { const a = r() * 6.283; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); g.lineTo(Math.cos(a + .2) * 26, Math.sin(a + .2) * 26); g.lineTo(Math.cos(a) * (32 + r() * 22), Math.sin(a) * (32 + r() * 22)); g.stroke(); }
    q = g.createRadialGradient(0, 0, 3, 0, 0, 17); q.addColorStop(0, 'rgba(8,6,5,1)'); q.addColorStop(.6, 'rgba(22,17,13,.95)'); q.addColorStop(1, 'rgba(50,40,30,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill();
  }),
};
