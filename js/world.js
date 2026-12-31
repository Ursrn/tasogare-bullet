// 街の土台：当たり判定、経路探索、広い街を軽く描く仕組みと、広場の組み立て（街全体の配置は city.js）
const CITY = { x0: -400, x1: 1460, z0: -168, zn: -234, z1: 146 }, RIM = 520; // RIM: 黄昏市、夕闇市、極光市の東の端。その先は旧払暁市（fugyo.js）。zn: 極光市中央駅だけは、街の北の端よりさらに奥までのびる
// 近くは細かい部品、遠くは建物の形だけを、区画ごとにまとめて描く
class CityBuilder {
  constructor() { this.m = new Map(); this.far = false; }
  add(mat, geo, m, color = 0xffffff) {
    const g = bake(geo, m), p = g.attributes.position, S = this.far ? 96 : 36, i = Math.floor((p.getX(0) + p.getX(1) + p.getX(2)) / 3 / S), j = Math.floor((p.getZ(0) + p.getZ(1) + p.getZ(2)) / 3 / S), k = (this.far ? 'f' : 'n') + i + ',' + j;
    let c = this.m.get(k); if (!c) this.m.set(k, c = { b: new Builder(), far: this.far, x: (i + .5) * S, z: (j + .5) * S }); const q = new THREE.Color(color); if (World.zones && mat !== 'lit' && mat !== 'shop') { let x = 0, y = 0, z = 0; const n = p.count, s = Math.max(1, n / 36 | 0); let k = 0; for (let v = 0; v < n; v += s, k++) { x += p.getX(v); y += p.getY(v); z += p.getZ(v); } x /= k; y /= k; z /= k; for (const o of World.zones) if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && y < o.y1 && y > (o.y0 ?? -9)) { q.multiply(o.c); break; } } // 部屋の中は、灯りの色で明るくしておく
    (c.b.parts[mat] ||= []).push({ g, c: q, bone: 0 }); return this;
  }
}
const HC = 8, HX = CITY.x0 - 24, HZ = CITY.zn - 14, HW = Math.ceil((CITY.x1 - CITY.x0 + 48) / HC), HH = Math.ceil((CITY.z1 - HZ + 24) / HC);
const hx = x => clamp((x - HX) / HC | 0, 0, HW - 1), hz = z => clamp((z - HZ) / HC | 0, 0, HH - 1);
// 置くだけで当たり判定も付く部品 [横の半分, 奥行きの半分, 高さ, 材質]。がれきは、つまずかずに踏んで越えられる高さにする
const STAMPBOX = { fheap: [1.15, 1.15, .28, 'concrete'], fslab: [1.3, .9, .28, 'concrete'], bike: [.2, .75, .95, 'metal'], wbox: [.5, .34, .8, 'wood'] };
const World = {
  boxes: [], tall: [], barrels: [], pits: [], cells: Array.from({ length: HW * HH }, () => []), qid: 0, prefabs: {}, chunks: [],
  // 当たり判定の箱。8m四方のマスに登録し、近くの箱だけを調べる
  solid(x0, y0, z0, x1, y1, z1, s, ref) { const b = { x0, y0, z0, x1, y1, z1, s, ref, q: 0 }; this.boxes.push(b); for (let j = hz(z0); j <= hz(z1); j++) for (let i = hx(x0); i <= hx(x1); i++) this.cells[j * HW + i].push(b); return b; },
  unsolid(b) { const i = this.boxes.indexOf(b); if (i < 0) return; this.boxes.splice(i, 1); for (let j = hz(b.z0); j <= hz(b.z1); j++) for (let i = hx(b.x0); i <= hx(b.x1); i++) { const c = this.cells[j * HW + i], k = c.indexOf(b); if (k >= 0) c.splice(k, 1); } },
  // 範囲内の箱を1度ずつ渡す
  near4(x0, z0, x1, z1, f) { const q = ++this.qid; for (let j = hz(z0); j <= hz(z1); j++) for (let i = hx(x0); i <= hx(x1); i++) for (const b of this.cells[j * HW + i]) if (b.q !== q) { b.q = q; f(b); } },
  // 壁・箱：見た目と当たり判定を同時に追加
  box(x, y, z, w, h, d, mat, col, surf, solid = true) { this.b.add(mat, Box(w, h, d), xf(x, y + h / 2, z), col); if (solid) return this.solid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, surf || mat); },
  // 地面の高さ。地下通路の中だけ低い
  base(x, z) { for (const p of this.pits) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) return p.y; return 0; },
  ray(o, d, max = 200, sunOnly) {
    let best = max, hit = null, ax = 0; const ix = 1 / d.x, iy = 1 / d.y, iz = 1 / d.z, q = ++this.qid;
    let ci = hx(o.x), cj = hz(o.z); const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, di = Math.abs(HC * ix), dj = Math.abs(HC * iz); let ti = d.x ? (HX + (ci + (si > 0 ? 1 : 0)) * HC - o.x) * ix : Infinity, tj = d.z ? (HZ + (cj + (sj > 0 ? 1 : 0)) * HC - o.z) * iz : Infinity;
    for (;;) {
      for (const b of this.cells[cj * HW + ci]) {
        if (b.q === q || b.ghost || (sunOnly && b.far)) continue; b.q = q; let t0 = (b.x0 - o.x) * ix, t1 = (b.x1 - o.x) * ix, a = 0; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; }
        let u0 = (b.y0 - o.y) * iy, u1 = (b.y1 - o.y) * iy; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; } if (u0 > t0) { t0 = u0; a = 1; } if (u1 < t1) t1 = u1; if (t0 > t1) continue;
        u0 = (b.z0 - o.z) * iz; u1 = (b.z1 - o.z) * iz; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; } if (u0 > t0) { t0 = u0; a = 2; } if (u1 < t1) t1 = u1;
        if (t0 > t1 || t0 < 0 || t0 >= best) continue; best = t0; hit = b; ax = a;
      }
      if (Math.min(ti, tj) > best) break; if (ti < tj) { ci += si; ti += di; if (ci < 0 || ci >= HW) break; } else { cj += sj; tj += dj; if (cj < 0 || cj >= HH) break; }
    }
    if (d.y < 0) { let t = -o.y * iy; const g = this.pits.length ? this.base(o.x + d.x * Math.max(t, 0), o.z + d.z * Math.max(t, 0)) : 0; if (g < 0) t = (g - o.y) * iy; if (t >= 0 && t < best) return { t, n: new V3(0, 1, 0), s: 'sand' }; }
    if (!hit) return null; const n = new V3(); n[['x', 'y', 'z'][ax]] = -Math.sign(d[['x', 'y', 'z'][ax]]); return { t: best, n, s: hit.s, b: hit };
  },
  los(a, b) { const d = b.clone().sub(a), l = d.length(); const h = this.ray(a, d.divideScalar(l), l); return !h || h.t > l - .1; },
  floor(x, z, y) { let f = this.base(x, z); for (const b of this.cells[hz(z) * HW + hx(x)]) if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.y1 <= y + .02 && b.y1 > f) f = b.y1; return x > 278 && x < 520 && z < -102 ? Term.ramp(x, z, y, f) : f; },
  // 立っている人の足もと。階段と床の間などの細いすき間は、両側に床があれば落ちずに渡れる
  foot(x, z, y) { const f = this.floor(x, z, y + .38); if (f > y - .42) return f; for (const [a, b] of [[.2, 0], [0, .2]]) { const p = this.floor(x + a, z + b, y + .1), q = this.floor(x - a, z - b, y + .1); if (Math.min(p, q) > y - .3) return Math.min(p, q); } return f; },
  // 掘り下げた所で、上に床もふたもない（車が落ちる）
  low(x, z) { return this.base(x, z) < 0 && this.floor(x, z, .05) < -.05; },
  inside(x, y, z) { for (const b of this.cells[hz(z) * HW + hx(x)]) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1) return true; return false; },
  // 半径rの円柱を動かす。止まるのは、いま動いたぶんで触れた面だけ。はじめから重なっている箱では遠い側へ飛ばさず、近い側へ少しずつ押し出す
  move(p, dx, dz, r, h, step = .38) {
    const n = Math.min(12, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / .4)) || 1, L = [], lo = p.y + step, hi = p.y + h, ex = r + Math.abs(dx) + .1, ez = r + Math.abs(dz) + .1; /* 速い動きは刻んで、薄い壁を抜けないようにする */
    this.near4(p.x - ex, p.z - ez, p.x + ex, p.z + ez, b => { if (b.y1 > lo && b.y0 < hi) L.push(b); }); const hit = b => p.x + r > b.x0 && p.x - r < b.x1 && p.z + r > b.z0 && p.z - r < b.z1;
    const go = (ax, d) => { if (!d) return; const o = p[ax], S = L.filter(hit); p[ax] += d; for (const b of L) if (hit(b) && !S.includes(b)) p[ax] = d > 0 ? Math.max(o, b[ax + '0'] - r - 1e-4) : Math.min(o, b[ax + '1'] + r + 1e-4); };
    for (let i = 0; i < n; i++) {
      const x = p.x, z = p.z, I = L.filter(b => hit(b) && b.y0 < p.y + h * .6); go('x', dx / n); go('z', dz / n); // 頭だけが重なる低い天井は、そのまま歩いて出られる
      for (const b of I) { if (!hit(b)) continue; const D = [['x', b.x0 - r - 1e-4 - p.x], ['x', b.x1 + r + 1e-4 - p.x], ['z', b.z0 - r - 1e-4 - p.z], ['z', b.z1 + r + 1e-4 - p.z]].sort((q, w) => Math.abs(q[1]) - Math.abs(w[1])), o = { x, z }; for (const [ax, d] of D) { const q = p[ax], m = Math.sign(d) * Math.min(Math.abs(d), .07 / n); if ((q - o[ax]) * d < 0) p[ax] = o[ax]; const u = p[ax]; go(ax, m); if (Math.abs(p[ax] - u) > 1e-5) break; p[ax] = q; } }
    }
    p.x = clamp(p.x, CITY.x0 + r, CITY.x1 - r); p.z = clamp(p.z, (p.x > 300 && p.x < 420 ? CITY.zn : CITY.z0) + r, CITY.z1 - r);
  },
  // 足もとの高さ y に立つ人の、頭の上にある天井の高さ
  lid(x, z, y, r) { let t = Infinity; this.near4(x - r, z - r, x + r, z + r, b => { if (b.y0 > y + 1 && b.y0 < t && x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) t = b.y0; }); return t; },
  // ---- 経路探索（1mグリッドA*） ----
  buildNav() {
    const n = this.N = CITY.x1 - CITY.x0, m = this.NZ = CITY.z1 - CITY.z0, g = this.grid = new Uint8Array(n * m), r = .42;
    const cells = (a, b, o, k) => { let i = Math.max(0, Math.ceil(a - r - .5 - o)), e = Math.min(k - 1, Math.floor(b + r - .5 - o)); if (i > e) i = e = clamp(Math.floor((a + b) / 2 - o), 0, k - 1); return [i, e]; }; // 薄い柵も必ず1マスはふさぐ
    const block = (x0, z0, x1, z1) => { const [i0, i1] = cells(x0, x1, CITY.x0, n), [j0, j1] = cells(z0, z1, CITY.z0, m); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) g[j * n + i] = 1; };
    for (const b of this.boxes) if (b.y1 > .38 && b.y0 < 1.7) block(b.x0, b.z0, b.x1, b.z1); for (const p of this.pits) for (const o of p.open || []) block(o[0], o[1], o[2], o[3]);
    this.gS = new Float32Array(n * m); this.from = new Int32Array(n * m); this.seen = new Int32Array(n * m); this.run = 0;
    // 出撃地点から到達できるマスだけを使う
    const ok = new Uint8Array(n * m), q = [[0, 30], ...Fug.seeds].map(p => this.cell(p[0], p[1])); for (const c of q) ok[c] = 1; while (q.length) { const c = q.pop(); for (const d of [1, -1, n, -n]) { const e = c + d; if (e >= 0 && e < n * m && Math.abs((e % n) - (c % n)) < 2 && !g[e] && !ok[e]) { ok[e] = 1; q.push(e); } } } this.freeN = 0; for (let i = 0; i < n * m; i++) if (ok[i]) this.freeN++; else g[i] = 1;
  },
  cell(x, z) { return clamp(z - CITY.z0 | 0, 0, this.NZ - 1) * this.N + clamp(x - CITY.x0 | 0, 0, this.N - 1); },
  pos(c) { return { x: c % this.N + CITY.x0 + .5, z: (c / this.N | 0) + CITY.z0 + .5 }; },
  // (x,z) から r 以内の、歩けるマスを1つ選ぶ
  around(x, z, r) { for (let i = 0; i < 24; i++) { const a = rand(6.283), d = Math.sqrt(Math.random()) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (px <= CITY.x0 || px >= CITY.x1 || pz <= CITY.z0 || pz >= CITY.z1) continue; const c = this.cell(px, pz); if (!this.grid[c]) return c; } return this.near(this.cell(x, z)); },
  near(c) { if (!this.grid[c]) return c; const n = this.N, m = this.NZ, cx = c % n, cy = c / n | 0; for (let r = 1; r < 9; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = cx + i, y = cy + j; if (x >= 0 && y >= 0 && x < n && y < m && !this.grid[y * n + x]) return y * n + x; } return c; },
  path(ax, az, bx, bz) {
    const n = this.N, m = this.NZ, g = this.grid, S = this.near(this.cell(ax, az)), E = this.near(this.cell(bx, bz)), run = ++this.run, ex = E % n, ey = E / n | 0, heap = [[0, S, 0]];
    this.gS[S] = 0; this.seen[S] = run; this.from[S] = -1; let guard = 0;
    while (heap.length && guard++ < 40000) {
      const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; heap[0] = last; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; const t = heap[c]; heap[c] = heap[i]; heap[i] = t; i = c; } }
      const c = top[1]; if (c === E) break; if (top[2] > this.gS[c] + .01) continue; const cx = c % n, cy = c / n | 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if (!i && !j) continue; const x = cx + i, y = cy + j; if (x < 0 || y < 0 || x >= n || y >= m) continue; const e = y * n + x; if (g[e] || (i && j && (g[cy * n + x] || g[y * n + cx]))) continue;
        const s = this.gS[c] + (i && j ? 1.414 : 1); if (this.seen[e] === run && s >= this.gS[e]) continue; this.seen[e] = run; this.gS[e] = s; this.from[e] = c;
        heap.push([s + Math.hypot(x - ex, y - ey) * 1.2, e, s]); let k = heap.length - 1; while (k) { const p = k - 1 >> 1; if (heap[p][0] <= heap[k][0]) break; const t = heap[p]; heap[p] = heap[k]; heap[k] = t; k = p; }
      }
    }
    if (this.seen[E] !== run) return []; const r = []; for (let c = E; c !== S && c >= 0; c = this.from[c]) r.push(this.pos(c)); return r.reverse();
  },

  // ---- 同じ部品の使い回し ----
  // fn が組む部品を1度だけ作り、近くにある分だけをまとめて描く。r: 描く距離、cap: 同時に描く最大数
  prefab(name, r, cap, fn) {
    const keep = this.b, b = this.b = new Builder(); fn(b); this.b = keep; const P = this.prefabs[name] = { r, cap, cells: new Map(), n: 0, meshes: [], total: 0 }, at = P.at = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16), ct = P.ct = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); at.setUsage(THREE.DynamicDrawUsage); ct.setUsage(THREE.DynamicDrawUsage);
    for (const k in b.parts) { const tint = k[0] === '*', mk = tint ? k.slice(1) : k, m = new THREE.InstancedMesh(b.geometry(k, UVS[mk]), this.mats[mk], 1); m.instanceMatrix = at; if (tint) m.instanceColor = ct; m.count = 0; m.frustumCulled = false; m.castShadow = !NOCAST.has(mk) && !(this.quality < 1 && SMALL.has(name)); m.receiveShadow = true; m.matrixAutoUpdate = false; this.scene.add(m); P.meshes.push(m); }
  },
  stamp(name, x, y, z, ry = 0, col = 0xffffff, sx = 1, sy = 1, sz = 1) { const P = this.prefabs[name], k = Math.floor(x / 24) + ',' + Math.floor(z / 24), c = new THREE.Color(col); let a = P.cells.get(k); if (!a) P.cells.set(k, a = []); a.push({ m: xf(x, y, z, 0, ry, 0, sx, sy, sz).elements, c: [c.r, c.g, c.b] }); P.total++; const q = STAMPBOX[name]; if (q && y < .3) City.put.sol(x, z, ry, q[0] * sx, q[1] * sz, q[2] * sy, q[3], y); },
  // 視点の近くにあって、画面に入りうるものだけを残す
  cull(cam, force) {
    const p = cam.position, e = cam.matrixWorld.elements, L = this.last ||= { x: 1e9, z: 0, a: 0, b: 0 }; if (!force && Math.abs(p.x - L.x) + Math.abs(p.z - L.z) + Math.abs(p.y - (L.y ?? p.y)) < 1.2 && e[8] * L.a + e[10] * L.b > .993) return; L.x = p.x; L.z = p.z; L.y = p.y; const l = Math.hypot(e[8], e[10]) || 1; L.a = e[8] / l; L.b = e[10] / l;
    const q = this.quality ?? 1, east = inFugyo(p.x); for (const c of this.chunks) { if (inFugyo(c.x) !== east || (east && Fug.veil(c, p))) { c.on = c.g.visible = false; continue; } // 旧払暁市と、ほかの街は同時に描かない
      const d = Math.max(Math.abs(c.x - p.x), Math.abs(c.z - p.z)) - c.s / 2; c.on = c.g.visible = d < c.r * (c.far ? this.reach ?? 1 : q); }
    const F = this.fr ||= new THREE.Frustum(), M = this.fm ||= new THREE.Matrix4(), S = this.fs ||= new THREE.Sphere(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, this.fv ||= new THREE.Matrix4()).multiplyMatrices(cam.projectionMatrix, this.fv.copy(cam.matrixWorld).invert())); S.radius = 27; S.center.y = 4;
    const ci = Math.floor(p.x / 24), cj = Math.floor(p.z / 24), vis = []; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const x = (ci + i + .5) * 24, z = (cj + j + .5) * 24, d = Math.hypot(x - p.x, z - p.z); if (d > 180) continue; S.center.x = x; S.center.z = z; if (d < 36 || F.intersectsSphere(S)) vis.push([d - 12, (ci + i) + ',' + (cj + j)]); } vis.sort((a, b) => a[0] - b[0]);
    for (const k in this.prefabs) { const P = this.prefabs[k], A = P.at.array, C = P.ct.array, R = P.r * q; let n = 0; for (const [d, key] of vis) { if (d > R) break; const a = P.cells.get(key); if (a) for (const o of a) { if (n >= P.cap) break; A.set(o.m, n * 16); C.set(o.c, n * 3); n++; } } P.at.needsUpdate = P.ct.needsUpdate = true; P.at.updateRange = { offset: 0, count: Math.max(16, n * 16) }; for (const m of P.meshes) { m.count = n; m.visible = n > 0; } }
  },

  // ---- 街の組み立て ----
  wall(x, z, len, h, axis, holes = [], mat = 'plaster', col = 0xd8c3a0, t = .32) { // holes: [中心, 幅, 下, 上]
    const put = (a, b, y0, y1) => { if (b - a < .02 || y1 - y0 < .02) return; const m = (a + b) / 2; axis === 'x' ? this.box(x + m, y0, z, b - a, y1 - y0, t, mat, col) : this.box(x, y0, z + m, t, y1 - y0, b - a, mat, col); };
    let c = -len / 2; for (const [m, w, y0, y1] of holes.sort((a, b) => a[0] - b[0])) {
      put(c, m - w / 2, 0, h); put(m - w / 2, m + w / 2, 0, y0); put(m - w / 2, m + w / 2, y1, h); c = m + w / 2;
      const L = (a, y, ww, hh, dd, cc, mt = 'metal') => axis === 'x' ? this.b.add(mt, Box(ww, hh, dd), xf(x + a, y, z), cc) : this.b.add(mt, Box(dd, hh, ww), xf(x, y, z + a), cc);
      L(m, y1 + .05, w + .1, .1, t + .08, 0x24222a); if (y0 > .1) L(m, y0 - .04, w + .24, .08, t + .14, 0x8d8a90, 'concrete'); else { L(m - w / 2 + .04, (y0 + y1) / 2, .08, y1 - y0, t + .05, 0x24222a); L(m + w / 2 - .04, (y0 + y1) / 2, .08, y1 - y0, t + .05, 0x24222a); }
    } put(c, len / 2, 0, h);
  },
  roof(x, z, w, d, h, col, solid = true) {
    if (solid) this.box(x, h, z, w + .5, .26, d + .5, 'metal', 0x24222a, 'concrete');
    const p = .4, t = .2, y = h + .26; for (const s of [-1, 1]) { this.box(x, y, z + s * (d / 2 - t / 2), w, p, t, 'plaster', col); this.box(x + s * (w / 2 - t / 2), y, z, t, p, d - 2 * t, 'plaster', col); }
    this.b.add('metal', Box(1.6, .9, 1.2), xf(x + w * .22, y + .45, z - d * .2), 0x9b9da4); this.b.add('metal', Cyl(.4, .4, .06, 16), xf(x + w * .22, y + .92, z - d * .2), 0x2a2a30);
  },
  house(x, z, w, d, h, col, o) {
    this.wall(x, z - d / 2 + .16, w, h, 'x', o.n, 'plaster', col); this.wall(x, z + d / 2 - .16, w, h, 'x', o.s, 'plaster', col); this.wall(x - w / 2 + .16, z, d - .64, h, 'z', o.w, 'plaster', col); this.wall(x + w / 2 - .16, z, d - .64, h, 'z', o.e, 'plaster', col); this.roof(x, z, w, d, h, col);
    for (const i of [-1, 0, 1]) this.b.add('lit', Box(w * .6, .05, .14), xf(x, h - .05, z + i * d * .28), 0xfff0d8);
  },
  // 看板。i: 0-9 横、10-17 縦。dir は面の向き（ラジアン）
  sign(x, y, z, ry, w, h, i, back = false) {
    const T = 4608, n = i > 35 ? i - 36 : i % 18, oy = i > 35 ? 2048 : i > 17 ? 1024 : 0, [u, v, uw, vh] = i > 35 || n < 10 ? [(n % 2) * .5, 1 - (oy + (n >> 1) * 128 + 128) / T, .5, 128 / T] : [(n - 10) * .125, 1 - (oy + 1024) / T, .125, 384 / T], g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let k = 0; k < 4; k++) a.setXY(k, u + a.getX(k) * uw, v + a.getY(k) * vh);
    const put = r => { const q = g.clone().applyMatrix4(xf(x + Math.sin(r) * .07, y, z + Math.cos(r) * .07, 0, r)).toNonIndexed(); const o = this.lay('sg', x, z); o.p.push(...q.attributes.position.array); o.u.push(...q.attributes.uv.array); }; put(ry); if (back) put(ry + Math.PI);
    this.b.add('metal', Box(w + .08, h + .08, .12), xf(x, y, z, 0, ry), 0x17161c);
  },
  // 灯りのにじみ（床や壁への照り返し）
  glow(x, y, z, w, h, col, flat = true, ry = 0) { if (flat && y < .3) Gfx.mark(x, z, w, h, new THREE.Color(col)); const g = new THREE.PlaneGeometry(w, h).applyMatrix4(flat ? xf(x, y, z, -Math.PI / 2, 0, ry) : xf(x, y, z, 0, ry)).toNonIndexed(), c = new THREE.Color(col), o = this.lay('gl', x, z); o.p.push(...g.attributes.position.array); o.u.push(...g.attributes.uv.array); for (let i = 0; i < 6; i++) o.c.push(c.r, c.g, c.b); },
  // 看板と照り返しは区画ごとに1枚の面へまとめる
  lay(t, x, z) { const S = 72, i = Math.floor(x / S), j = Math.floor(z / S), k = t + i + ',' + j; let o = this.flats.get(k); if (!o) this.flats.set(k, o = { t, x: (i + .5) * S, z: (j + .5) * S, p: [], u: [], c: [] }); return o; },
  // 1階の店構え
  shops(x, z, axis, dir, len, r, tall) {
    const ry = axis === 'x' ? (dir > 0 ? 0 : Math.PI) : dir * Math.PI / 2, fx = axis === 'x' ? 0 : dir, fz = axis === 'x' ? dir : 0, n = Math.max(1, Math.round(len / 5)), L = len / n;
    const P = (a, y, o, w, h, d, m, c) => this.b.add(m, axis === 'x' ? Box(w, h, d) : Box(d, h, w), xf(x + fx * o + (axis === 'x' ? a : 0), y, z + fz * o + (axis === 'x' ? 0 : a)), c);
    for (let i = 0; i < n; i++) {
      const a = (i + .5) * L - len / 2, q = r(), gx = x + (axis === 'x' ? a : 0), gz = z + (axis === 'x' ? 0 : a), w = L - .7;
      P(a, 3.05, .1, L, .16, .3, 'metal', 0x1c1a22); P(a - L / 2, 1.5, .08, .34, 3, .22, 'plaster', 0x55525c); P(a, .16, .06, w, .32, .14, 'metal', 0x26242c);
      if (q < .62) { // 明るい店
        const c = pick2(r, [0xffe2b8, 0xffd0a0, 0xe8f0ff, 0xffc8c0]); P(a, 1.62, .02, w, 2.6, .04, 'shop', c); for (let k = 0; k <= 3; k++) P(a - w / 2 + k * w / 3, 1.62, .07, .06, 2.6, .08, 'metal', 0x1a181f); P(a, 2.35, .07, w, .05, .08, 'metal', 0x1a181f); P(a + w / 6 - .12, 1.15, .11, .03, .5, .04, 'metal', 0xd8d8dc);
        this.glow(gx + fx * 2.3, .035, gz + fz * 2.3, axis === 'x' ? L * 1.3 : 5.4, axis === 'x' ? 5.4 : L * 1.3, new THREE.Color(c).multiplyScalar(.42));
      } else if (q < .82) { P(a, 1.62, .03, w, 2.6, .05, 'corr', pick2(r, [0x9aa0a8, 0x6d7480, 0x8d8378])); }
      else { P(a, 1.62, .02, w, 2.6, .04, 'glass', 0x20242e); for (let k = 0; k <= 2; k++) P(a - w / 2 + k * w / 2, 1.62, .06, .07, 2.6, .08, 'metal', 0x8b8d95); }
      if (r() < .82) { const k = r() * 10 | 0, sw = Math.min(w, 4); this.sign(gx + fx * .2, 3.62, gz + fz * .2, ry, sw, sw / 4, k); this.glow(gx + fx * 1.9, .04, gz + fz * 1.9, axis === 'x' ? sw : 3.4, axis === 'x' ? 3.4 : sw, new THREE.Color([0xffd9a0, 0xff4d7d, 0xff5040, 0xd8ecff, 0xffb45c, 0xffa038, 0x66d8ff, 0xc0a8ff, 0xff5a60, 0xa0ffd8][k]).multiplyScalar(.3)); }
      if (r() < .4 && q < .62) for (let k = 0; k < 8; k++) P(a - w / 2 + (k + .5) * w / 8, 2.86, .55, w / 8, .05, 1, 'cloth', k % 2 ? 0xe9e4e0 : pick2(r, [0x9c2438]));
      if (tall && r() < .6) { const k = 10 + (r() * 8 | 0), o = .62, e = a + L / 2 - .1; this.sign(x + fx * o + (axis === 'x' ? e : 0), 5.9 + r() * 1.6, z + fz * o + (axis === 'x' ? 0 : e), ry + Math.PI / 2, 1, 3, k, true); }
    }
  },
  block(x, z, w, d, h, col, sides, r, far) {
    this.b.add('tower', Box(w, h, d), xf(x, h / 2, z), col); const s = this.solid(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, 'concrete'); s.far = far; this.b.add('tower', Box(w * .5, 2.6, d * .5), xf(x, h + 1.3, z), col); this.b.add('metal', Box(w + .3, .4, d + .3), xf(x, h + .1, z), 0x2a2832);
    for (const q of sides) q === 'n' ? this.shops(x, z - d / 2, 'x', -1, w, r, h > 9) : q === 's' ? this.shops(x, z + d / 2, 'x', 1, w, r, h > 9) : q === 'w' ? this.shops(x - w / 2, z, 'z', -1, d, r, h > 9) : this.shops(x + w / 2, z, 'z', 1, d, r, h > 9);
  },
  crate(x, y, z, s, r = 0, c = 0xa98556) {
    const e = s * .09; this.b.add('wood', Box(s * .94, s * .94, s * .94), xf(x, y + s / 2, z, 0, r), c);
    const R = xf(x, y + s / 2, z, 0, r), A = (g, m) => this.b.add('wood', g, R.clone().multiply(m), new THREE.Color(c).multiplyScalar(.82).getHex()), q = s / 2 - e / 2;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { A(Box(e, s, e), xf(a * q, 0, b * q)); A(Box(s, e, e), xf(0, a * q, b * q)); A(Box(e, e, s), xf(a * q, b * q, 0)); } for (const a of [-1, 1]) { A(Box(s * 1.18, e * .8, e * .5), xf(0, 0, a * (q + .005), 0, 0, .785)); A(Box(e * .5, e * .8, s * 1.18), xf(a * (q + .005), 0, 0, .785)); }
    const k = s / 2 * (Math.abs(Math.cos(r)) + Math.abs(Math.sin(r))) * .93; this.solid(x - k, y, z - k, x + k, y + s, z + k, 'wood');
  },
  drum(x, z, c, y = 0) { this.b.add('metal', Cyl(.29, .29, .88, 18), xf(x, y + .44, z), c); for (const h of [.02, .3, .58, .87]) this.b.add('metal', new THREE.TorusGeometry(.293, .014, 6, 18).rotateX(Math.PI / 2), xf(x, y + h, z), c); this.solid(x - .27, y, z - .27, x + .27, y + .88, z + .27, 'metal'); },
  jersey(x, z, axis) { const g = prof([[-.3, 0], [.3, 0], [.3, .08], [.16, .32], [.09, .82], [-.09, .82], [-.16, .32], [-.3, .08]], 2.4, .015); this.b.add('concrete', g, xf(x, 0, z, 0, axis === 'x' ? 0 : Math.PI / 2), 0xc9c0ae); axis === 'x' ? this.solid(x - 1.2, 0, z - .24, x + 1.2, .82, z + .24, 'concrete') : this.solid(x - .24, 0, z - 1.2, x + .24, .82, z + 1.2, 'concrete'); },
  // 生け垣つきの植栽帯（遮蔽物）
  planter(x, z, len, axis, r) {
    const w = axis === 'x' ? len : .8, d = axis === 'x' ? .8 : len; this.b.add('concrete', Box(w, .52, d), xf(x, .26, z), 0x8f8d94); this.b.add('concrete', Box(w + .1, .07, d + .1), xf(x, .52, z), 0xb0aeb4); this.b.add('lit', Box(w - .1, .03, d + .03), xf(x, .06, z), 0xffca90);
    this.leaves(x, .8, z, w / 2 - .06, .3, d / 2 - .04, 150 * len, r, .085); this.solid(x - w / 2, 0, z - d / 2, x + w / 2, 1.02, z + d / 2, 'concrete');
  },
  leaves(x, y, z, a, b, c, n, r, s, ball) {
    const v = [], C = new THREE.Color(), out = [[], [], []]; for (let i = 0; i < n; i++) { let px = r() * 2 - 1, py = r() * 2 - 1, pz = r() * 2 - 1; if (ball) { const l = Math.hypot(px, py, pz) || 1, k = Math.pow(r(), .35) / l; px *= k; py *= k; pz *= k; } const X = x + px * a, Y = y + py * b, Z = z + pz * c, t = r() * 6.28, q = (r() - .3) * 1.4, S = s * (.6 + r() * .8), ux = Math.cos(t) * S, uz = Math.sin(t) * S, vx = -Math.sin(t) * S * .5 * Math.cos(q), vy = S * .5 * Math.sin(q), vz = Math.cos(t) * S * .5 * Math.cos(q); out[i % 3].push(X - ux, Y, Z - uz, X + vx, Y + vy, Z + vz, X + ux, Y, Z + uz, X - ux, Y, Z - uz, X + ux, Y, Z + uz, X - vx, Y - vy, Z - vz); }
    out.forEach((p, i) => { if (!p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); this.b.add('leaf', g, null, [0x3f8a56, 0x7cc05a, 0x24604e][i]); });
  },
  tree(x, z, h, r) {
    this.b.add('metal', Box(1.5, .03, 1.5), xf(x, .03, z), 0x2a2a30); const a = r() * 6.28; this.b.add('wood', limb([x, 0, z], [x + Math.cos(a) * .15, h * .55, z + Math.sin(a) * .15], .15, .1, 9), null, 0x6d5a4a);
    for (let i = 0; i < 6; i++) { const t = a + i * 1.05, l = 1 + r() * .7, Y = h * (.68 + r() * .3), e = [x + Math.cos(t) * l, Y, z + Math.sin(t) * l]; this.b.add('wood', limb([x + Math.cos(a) * .12, h * (.42 + i * .02), z + Math.sin(a) * .12], e, .06, .025, 6), null, 0x6d5a4a); this.leaves(e[0], Y + .2, e[2], 1.05, .75, 1.05, 170, r, .2, true); }
    this.leaves(x, h, z, 1.1, .8, 1.1, 190, r, .2, true); this.solid(x - .15, 0, z - .15, x + .15, h * .6, z + .15, 'wood');
  },
  lamp(x, z, dx, dz) { const b = this.b, h = 5.4; b.add('metal', Cyl(.05, .085, h, 10), xf(x, h / 2, z), 0x26252d); b.add('metal', Cyl(.13, .16, .5, 10), xf(x, .25, z), 0x26252d); b.add('metal', limb([x, h - .1, z], [x + dx * 1.5, h + .15, z + dz * 1.5], .035), null, 0x26252d); b.add('metal', Box(dx ? .8 : .26, .08, dz ? .8 : .26), xf(x + dx * 1.6, h + .17, z + dz * 1.6), 0x26252d); b.add('lit', Box(dx ? .7 : .2, .03, dz ? .7 : .2), xf(x + dx * 1.6, h + .12, z + dz * 1.6), 0xffe0b0); this.glow(x + dx * 1.6, .045, z + dz * 1.6, 7.5, 7.5, 0x5c4024); this.solid(x - .1, 0, z - .1, x + .1, h, z + .1, 'metal'); },
  vending(x, z, ry, c) { const M = xf(x, 0, z, 0, ry), A = (m, g, q, k) => this.b.add(m, g, M.clone().multiply(q), k); A('metal', rbox(1, 1.86, .74, .03), xf(0, .95, 0), c); A('shop', Box(.8, .95, .02), xf(0, 1.27, .375), 0xffffff); A('lit', Box(.8, .1, .02), xf(0, 1.8, .375), 0xe8f4ff); A('metal', Box(.6, .22, .02), xf(0, .4, .375), 0x111115); const s = Math.abs(Math.sin(ry)) > .5, a = s ? .38 : .5, b = s ? .5 : .38; this.solid(x - a, 0, z - b, x + a, 1.88, z + b, 'metal'); this.glow(x + Math.sin(ry) * 1.2, .05, z + Math.cos(ry) * 1.2, 2.6, 2.6, 0x4a6684); },
  car(x, z, ry, c, taxi) {
    const M = xf(x, 0, z, 0, ry), A = (m, g, q, k = c) => this.b.add(m, g, q ? M.clone().multiply(q) : M, k), dk = 0x141318;
    A('metal', prof([[-2.15, .4], [-2.17, .74], [-2.05, .86], [-1.55, .92], [-1.0, 1.36], [-.7, 1.43], [.1, 1.43], [.45, 1.36], [1.12, .93], [1.9, .8], [2.12, .66], [2.14, .4], [1.74, .34], [1.68, .54], [1.52, .68], [1.26, .68], [1.08, .54], [1.02, .3], [-1.02, .3], [-1.08, .54], [-1.26, .68], [-1.52, .68], [-1.68, .54], [-1.74, .34]], 1.76, .09));
    for (const s of [-1, 1]) { A('glass', prof([[-1.2, .95], [-.92, 1.3], [-.66, 1.36], [-.28, 1.36], [-.28, .95]], .02, .003), xf(s * .88, 0, 0), 0x1c2028); A('glass', prof([[-.2, .95], [-.2, 1.36], [.1, 1.36], [.38, 1.3], [.94, .95]], .02, .003), xf(s * .88, 0, 0), 0x1c2028); for (const w of [.18, -1.02]) A('metal', Box(.02, .03, .17), xf(s * .885, .84, w), 0xc8c8ce); A('metal', Box(.012, .52, .012), xf(s * .882, .65, .24), dk); A('metal', rbox(.1, .12, .2, .03), xf(s * .97, .98, -.72)); }
    A('glass', Box(1.5, .02, .78), xf(0, 1.158, -.79, .575), 0x1c2028); A('glass', Box(1.5, .02, .68), xf(0, 1.155, 1.28, -.68), 0x1c2028);
    for (const s of [-1, 1]) { for (const w of [-1.4, 1.38]) { A('cloth', Cyl(.325, .325, .22, 22).rotateZ(Math.PI / 2), xf(s * .78, .325, w), 0x18171a); A('metal', Cyl(.22, .22, .232, 10).rotateZ(Math.PI / 2), xf(s * .78, .325, w), 0xb9bcc4); A('metal', Cyl(.07, .07, .24, 10).rotateZ(Math.PI / 2), xf(s * .78, .325, w), dk); } A('lit', rbox(.42, .1, .06, .02), xf(s * .62, .68, -2.1), 0xeaf2ff); A('lit', rbox(.5, .09, .05, .02), xf(s * .58, .76, 2.15), 0xa00010); }
    A('metal', Box(1, .16, .05), xf(0, .5, -2.13), dk); A('metal', Box(.36, .12, .02), xf(0, .56, 2.165), 0xf0f0ea); if (taxi) A('lit', rbox(.5, .15, .18, .03), xf(0, 1.53, -.1), 0xffd070);
    const fx = Math.sin(ry), fz = Math.cos(ry); this.glow(x - fx * 3.6, .05, z - fz * 3.6, 3.4, 3.4, 0x3c444c); this.glow(x + fx * 2.9, .05, z + fz * 2.9, 2.4, 2.4, 0x5a0c12);
    const c1 = Math.abs(fz), s1 = Math.abs(fx), a = .88 * c1 + 2.12 * s1, b = .88 * s1 + 2.12 * c1; this.solid(x - a, 0, z - b, x + a, .93, z + b, 'metal'); const a2 = .82 * c1 + .95 * s1, b2 = .82 * s1 + .95 * c1; this.solid(x - a2, .93, z - b2, x + a2, 1.42, z + b2, 'metal');
  },
  truck(x, z, axis, c, k) { // 配送トラック
    const M = xf(x, 0, z, 0, axis === 'x' ? Math.PI / 2 : 0), A = (m, g, q, q2) => this.b.add(m, g, M.clone().multiply(q), q2); A('metal', rbox(2.2, 2.25, 4.2, .04), xf(0, 1.75, .95), c); A('metal', Box(2.215, .3, 4.1), xf(0, 1.4, .95), k); A('metal', Box(1.1, .3, 6), xf(0, .5, 0), 0x1a191e);
    A('metal', prof([[1.2, .45], [1.2, 2.35], [2.2, 2.35], [2.62, 1.45], [2.68, .45]], 2.05, .07), new THREE.Matrix4(), c); A('glass', Box(1.8, .02, .92), xf(0, 1.91, -2.45, 1.134), 0x1c2028); for (const s of [-1, 1]) { A('glass', prof([[1.45, 1.4], [1.45, 2.15], [2.12, 2.15], [2.42, 1.4]], .02, .003), xf(s * 1.025, 0, 0), 0x1c2028); for (const w of [-1.9, 1.7]) { A('cloth', Cyl(.4, .4, .3, 20).rotateZ(Math.PI / 2), xf(s * .88, .4, w), 0x18171a); A('metal', Cyl(.2, .2, .31, 10).rotateZ(Math.PI / 2), xf(s * .88, .4, w), 0xb0b2ba); } A('lit', Box(.3, .14, .05), xf(s * .75, .75, -2.69), 0xeaf2ff); A('lit', Box(.12, .3, .04), xf(s * .95, .75, 3.06), 0xa00010); }
    const [a, b] = axis === 'x' ? [3.05, 1.1] : [1.1, 3.05]; this.solid(x - a, 0, z - b, x + a, 2.88, z + b, 'metal');
  },
  hot(x, z) { const b = new Builder(); b.add('metal', new THREE.CapsuleGeometry(.24, .62, 6, 18), xf(0, .56, 0), 0xd3243a); b.add('metal', Cyl(.2, .22, .1, 16), xf(0, .05, 0), 0x2a2930); b.add('metal', Cyl(.11, .11, .14, 12, true), xf(0, 1.1, 0), 0x2a2930); b.add('metal', Cyl(.243, .243, .16, 18, true), xf(0, .56, 0), 0xf4e9da); const g = b.group(this.mats, .5, true); g.position.set(x, 0, z); this.scene.add(g); this.barrels.push({ g, x, z, type: 'barrel' }); },
  rubble(x, z, s, n, r, c = 0xb39a78) { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * s, k = (.06 + r() * r() * .32) * (1.2 - d / s * .6); this.b.add('concrete', FX.rock, xf(x + Math.cos(a) * d, k * .3, z + Math.sin(a) * d, r() * 6, r() * 6, r() * 6, k), new THREE.Color(c).multiplyScalar(.75 + r() * .4).getHex()); } },
  yatai(x, z, r, c) { // 屋台
    for (const a of [-1.4, 1.4]) for (const b of [-.8, .8]) this.b.add('wood', Box(.08, 2.4, .08), xf(x + a, 1.2, z + b), 0x5a3d2c); this.b.add('cloth', Box(3.3, .07, 2.2), xf(x, 2.45, z, .1), c); this.box(x, .78, z, 2.7, .07, 1.1, 'wood', 0xa07a58); this.box(x, 0, z + .4, 2.7, .78, .1, 'wood', 0x7a5640); for (let i = 0; i < 6; i++) this.b.add('cloth', Box(.42, .5, .02), xf(x - 1.13 + i * .452, 2.12, z + .95), 0x7d1c2c);
    for (const a of [-1.3, 0, 1.3]) { this.b.add('lit', new THREE.SphereGeometry(.15, 12, 9), xf(x + a, 2.15, z + 1.08, 0, 0, 0, 1, 1.3, 1), 0xff7a48); } this.glow(x, .05, z + 1.4, 5, 4.4, 0x6a2c18); for (let i = 0; i < 4; i++) { this.b.add('metal', Cyl(.15, .15, .04, 14), xf(x - .9 + i * .6, .84, z + r() * .2), 0x33323a); this.b.add('wood', Cyl(.16, .14, .05, 12), xf(x - 1 + i * .7, .5, z + 1.3), 0x9a6f48); this.b.add('metal', Cyl(.02, .02, .48, 6), xf(x - 1 + i * .7, .24, z + 1.3), 0x33323a); }
  },
  busstop(x, z) { for (const a of [-1.9, 1.9]) this.box(x + a, 0, z, .08, 2.5, .08, 'metal', 0x2a2932); this.b.add('metal', Box(4.2, .1, 1.7), xf(x, 2.55, z + .5), 0x2a2932); this.b.add('lit', Box(3.6, .03, .12), xf(x, 2.49, z + .5), 0xeaf4ff); this.b.add('glass', Box(3.7, 1.7, .03), xf(x, 1.45, z), 0x6a7c8c); this.solid(x - 1.9, .5, z - .04, x + 1.9, 2.4, z + .04, 'metal'); this.box(x - .3, .42, z + .45, 2.4, .07, .45, 'wood', 0x9a7355); for (const a of [-1.2, .6]) this.b.add('metal', Box(.06, .42, .4), xf(x + a, .21, z + .45), 0x2a2932); this.sign(x + 1.96, 1.35, z + .55, Math.PI / 2, .62, 1.86, 11, true); this.glow(x, .05, z + 1, 5, 3.6, 0x3a4c5c); },

  build(scene, touch) {
    this.scene = scene; this.b = new CityBuilder(); this.flats = new Map(); this.quality = touch ? .8 : 1; const r = seeded(42), b = this.b, noise = Tex.noise();
    // アニメ塗りの材質。広域のむらと足元の陰だけ残す
    const mk2 = (t, { ground, normalScale, metalness, emissiveIntensity = 1, flat = .55, road, ...o } = {}) => Toon.mat(t, { lamp: ground ? .3 : .8, ...o, emissiveIntensity, flat, vertexColors: !ground, vary: `uniform sampler2D nz;uniform float wet;${Gfx.PUD}`, uniforms: { nz: { value: noise }, wet: Env.wetU }, key: ground ? 'g' : 'w' + (road || ''),
      extra: `{vec2 q=vWp.xz+vWp.y*vec2(.7,.4);float a=smoothstep(.42,.56,texture2D(nz,q*.031).r);diffuseColor.rgb*=mix(vec3(.9,.89,.95),vec3(1.03),a);float up=step(.5,vWn.y),lo=step(-.5,vWp.y);diffuseColor.rgb*=1.-.42*wet*smoothstep(.12,.02,vWp.y)*lo;${ground ? '' : 'diffuseColor.rgb*=mix(mix(vec3(.7,.66,.82),vec3(1.),smoothstep(.05,.7,vWp.y)),vec3(1.),up);\n#if LO==0\ndiffuseColor.rgb*=1.-(1.-up)*.16*smoothstep(.5,.75,texture2D(nz,vec2((vWp.x+vWp.z)*.21,vWp.y*.018)).g);\n#endif\n'}}`,
      last: ground ? '\n#if LO==0\nfloat pd=gPud(nz,vWp.xz,wet)*step(-.3,vWp.y);if(pd>.01){vec3 rr=reflect(-wV,vec3(0.,1.,0.));outgoingLight=mix(outgoingLight,outgoingLight*.42+gAir(rr)*(.1+.55*pow(1.-max(wV.y,0.),3.)),pd);}\n#endif\n' : 'if(abs(vWn.y)<.5)outgoingLight+=diffuseColor.rgb*gNeon*exp(-max(vWp.y,0.)*.17)*step(-.3,vWp.y);' });
    const n2 = v => ({ normalScale: new THREE.Vector2(v, v) }), win = (t, cw) => mk2(t, { emissive: 0xffffff, emissiveIntensity: 1.5, flat: 0, win: cw });
    const M = this.mats = { plaster: mk2(Tex.panel(), { flat: .2 }), concrete: mk2(Tex.concrete(), n2(.6)), wood: mk2(Tex.wood(), n2(.7)), corr: mk2(Tex.corr(), { flat: 0 }), metal: mk2(Tex.paint(), { flat: 1, rim: .4, spec: .5, refl: .42 }), cloth: mk2(Tex.burlap(), n2(.6)), pave: mk2(Tex.pave(), { flat: .15, lamp: .3 }), tower: win(Tex.tower(), 2), zak: win(Tex.zak(), 3.2), apart: win(Tex.apart(), 4), brick: mk2(Tex.brick(), { flat: .1 }) };
    M.glass = Toon.mat({}, { rim: .3, spec: .6, refl: .85, key: 'glass', extra: '{float q=fract((vWp.x+vWp.z)*.55+vWp.y*.6);float k=step(.62,q)*step(q,.8)+step(.86,q)*step(q,.9);diffuseColor.rgb=mix(diffuseColor.rgb*1.25+vec3(.03,.04,.09),vec3(.6,.62,.86),k*.22);}' }); M.leaf = Toon.mat({}, { side: THREE.DoubleSide, key: 'leaf', extra: '{float t=gTime*1.1+vWp.x*.7+vWp.z*.5;diffuseColor.rgb*=.9+.16*sin(t+vWp.y*2.);}' });
    // 店先：ガラスの奥に棚がある。見る向きで奥がずれ、手前に空が映る
    M.shop = new THREE.MeshBasicMaterial({ vertexColors: true, map: Tex.shop().map }); M.shop.color.setScalar(1.5); M.shop.onBeforeCompile = s => { Object.assign(s.uniforms, Gfx.U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn;').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vWn=mat3(instanceMatrix)*normal;\n#else\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=mat3(modelMatrix)*normal;\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp,vWn;${Gfx.glsl(0)}`).replace('#include <map_fragment>', `vec3 N=normalize(vWn),V=normalize(vWp-cameraPosition);float nv=max(-dot(V,N),.18);vec3 T=cross(vec3(0.,1.,0.),N);vec2 o=vec2(dot(V,T),V.y)/nv*.28;diffuseColor*=texture2D(map,vMapUv+o*.75);`).replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,gSky(reflect(V,N)),.06+.5*pow(1.-nv,3.));\n#include <opaque_fragment>'); }; M.shop.customProgramCacheKey = () => 'shop'; M.lit = new THREE.MeshBasicMaterial({ vertexColors: true }); M.lit.color.setScalar(2.6);
    this.mk2 = mk2; City.build(this, r);
    // 中に入れる店2軒
    this.house(-14, -11, 12, 9, 3.5, 0xe6e0dc, { n: [[-2, 2, .8, 2.4], [3, 2, .8, 2.4]], s: [[-3.6, 2.6, .75, 2.5], [.6, 1.5, 0, 2.5], [3.9, 2.4, .75, 2.5]], w: [[0, 2, .8, 2.4]], e: [[-1.8, 1.5, 0, 2.5], [1.8, 2.2, .75, 2.5]] });
    this.house(16, 13, 10, 12, 3.6, 0x77727e, { n: [[-2.4, 1.5, 0, 2.5], [2, 2.4, .75, 2.5]], s: [[0, 2.6, .8, 2.5]], w: [[-3, 2.4, .75, 2.5], [1.5, 1.5, 0, 2.5]], e: [[-2, 1.5, 0, 2.5], [3, 2, .8, 2.5]] });
    this.sign(-13.6, 3.06, -6.32, 0, 4, 1, 0); this.sign(-7.82, 3.06, -11.2, Math.PI / 2, 3.6, .9, 0); this.sign(10.82, 3.1, 12.4, -Math.PI / 2, 4.4, 1.1, 1); this.sign(16.4, 3.1, 6.82, Math.PI, 4, 1, 1); this.glow(-13.6, .05, -4.6, 7, 4, 0x6a5034); this.glow(9.4, .05, 12.4, 4, 6.4, 0x6a1c34);
    this.box(-14, 0, -9.4, .24, 3.5, 5, 'plaster', 0x5a3038); this.box(-17.6, 0, -13.6, 2.6, 1, .8, 'wood', 0x5e3f30); for (const [x, z] of [[-10.6, -8.8], [-10.6, -13], [-17, -9.2]]) { this.box(x, 0, z, .8, .74, .8, 'wood', 0x7a543c); } this.box(18.6, 0, 11, 2.6, 1.05, .8, 'wood', 0x35242a); this.box(12.2, 0, 13.6, .5, 1.95, 1.6, 'shop', 0xffd0b0, 'wood'); this.box(14.6, 0, 16.8, 1.1, .74, 1.1, 'wood', 0x35242a);
    // 街区のビル
    this.block(14.5, -17, 10, 8, 16, 0x9aa0b0, ['n', 's', 'w', 'e'], r); this.block(-19, 17, 8, 10, 12.8, 0xb8a8a4, ['n', 's', 'w', 'e'], r); for (const q of this.boxes.slice(-2)) if (q.y1 > 10) q.far = 0;
    // 広場の噴水と彫刻
    b.add('concrete', Cyl(1.75, 1.85, .72, 32), xf(-1, .36, -1), 0x6d6a74); b.add('glass', Cyl(1.55, 1.55, .02, 32), xf(-1, .73, -1), 0x2c4452); b.add('lit', new THREE.TorusGeometry(1.86, .02, 6, 40).rotateX(Math.PI / 2), xf(-1, .1, -1), 0x7fd4ff); b.add('concrete', Cyl(.4, .5, .5, 16), xf(-1, .95, -1), 0x55525c); for (let i = 0; i < 3; i++) b.add('glass', new THREE.TorusGeometry(.95 - i * .24, .065, 10, 40), xf(-1, 2.15, -1, .5 + i * .8, i * 1.1, i * .5), 0xd8dce6); this.solid(-2.6, 0, -2.6, .6, .74, .6, 'concrete'); this.solid(-1.4, .74, -1.4, -.6, 3, -.6, 'metal'); this.glow(-1, .05, -1, 6.5, 6.5, 0x183c50);
    this.car(5.6, 3, .12, 0xc62a3c); this.car(-9, 23, Math.PI / 2, 0x1b1b22); this.car(22, 27.6, -Math.PI / 2, 0xf0b428, true); this.car(4, -20.5, Math.PI, 0xe8e8ec); this.car(-24, 27.8, -Math.PI / 2, 0x3c5a78);
    this.truck(27, -3, 'z', 0xe9e7ea, 0xd3304c); this.truck(-29.5, 4, 'z', 0x33424e, 0xe8b04a);
    this.planter(-4.5, 9, 4.4, 'x', r); this.planter(-8.4, 1, 3.4, 'z', r); this.planter(12, -4, 3.4, 'z', r); this.planter(-26, -22, 3.9, 'x', r); this.planter(20, -9, 3.4, 'z', r); this.planter(-3, 15.4, 3, 'z', r); this.planter(23, 6.4, 3, 'x', r); this.planter(-12, 7.4, 2.6, 'z', r);
    this.jersey(3, 12.6, 'x'); this.jersey(6.6, 12.6, 'x'); this.jersey(4.6, -9, 'x'); this.jersey(-3, -17, 'z'); this.jersey(10, 25, 'z'); this.jersey(-19, 24.6, 'x'); this.jersey(3.4, 27, 'z');
    for (const [x, y, z, s, q, c] of [[-5, 0, -7.4, 1.1, .1], [-3.9, 0, -7.7, .9, .1], [-4.8, 1.1, -7.5, .7, .3], [-23, 0, -4, 1.1, 0], [-23.1, 0, -5.3, .9, .2], [22.6, 0, 19, 1, .1], [30, 0, 14, 1.1, .1], [30.2, 0, 12.7, .9, .2], [-31, 0, 25, 1.1, .1], [-9, 0, -24, 1.1, .1], [-10.2, 0, -24.3, .9, 0], [24, 0, -27, 1.1, .1]]) this.crate(x, y, z, s, q, 0xb08a62);
    for (const [x, z, y, c] of [[-20.6, -9, -Math.PI / 2, 0xd3304c], [-20.6, -10.2, -Math.PI / 2, 0xeceaf0], [21.4, 14, Math.PI / 2, 0x2c6f98], [21.4, 15.2, Math.PI / 2, 0xd3304c], [-1.6, -28, 0, 0xeceaf0], [-.4, -28, 0, 0x2c6f98], [12.8, 32, Math.PI, 0xd3304c]]) this.vending(x, z, y, c);
    for (const [x, z] of [[2.4, -8.6], [-11.8, 9.4], [21.4, -6.6], [-22, -7.2], [7.8, -22.6], [-6.8, 9.8], [10.4, 22.4], [-27, 9]]) this.hot(x, z);
    this.busstop(-18, 31.4); this.busstop(20, 31.4); this.yatai(-9, 15.6, r, 0x9c2438); this.yatai(26, -13, r, 0x2a4a5c); this.yatai(-28, -14, r, 0x9c2438);
    // 工事の仮囲い
    for (const [x, z, ax] of [[-13, -1, 'x'], [-28, -9, 'z'], [29, 21, 'z'], [1.6, -14, 'x']]) for (let i = 0; i < 3; i++) { ax === 'x' ? this.box(x - 1.3 + i * 1.3, 0, z, 1.26, 1.9, .1, 'corr', 0xe8e8ee, 'metal') : this.box(x, 0, z - 1.3 + i * 1.3, .1, 1.9, 1.26, 'corr', 0xe8e8ee, 'metal'); }
    for (let i = 0; i < 9; i++) { const x = 3 + i * .5, z = -13 + (i % 2) * .5; if (i % 2) { b.add('cloth', Cyl(.03, .17, .6, 12), xf(x, .32, z), 0xff5a26); b.add('cloth', Box(.4, .04, .4), xf(x, .03, z), 0xff5a26); b.add('lit', Cyl(.088, .115, .1, 12, true), xf(x, .36, z), 0x6a6a70); } }
    for (const [x, z, h] of [[-6, 4.6, 5.6], [11.6, 1.4, 6], [-30, -29, 6.4], [31, 32, 5.8], [-3, 19, 5.2], [30, -29, 6.6], [-22, 8, 5.8], [13, 33, 5.6], [-8, 33, 5.4]]) this.tree(x, z, h, r);
    for (const [x, z, dx, dz] of [[1, 7, 1, 0], [1, -12, 1, 0], [9.6, -6, -1, 0], [9.6, 19, -1, 0], [-10, 19.4, 0, 1], [-26, 19.4, 0, 1], [25, 19.4, 0, 1], [-14, 31, 0, -1], [-2.6, 31.4, 0, -1], [27, 31, 0, -1], [-20, -2, 1, 0], [22, -18, 0, 1], [-14, -20, 0, -1]]) this.lamp(x, z, dx, dz);
    // 街路に渡した電球
    for (const [A, B] of [[[-8, 4.4, -8], [9.5, 5.6, -14]], [[-15, 5, 13], [11, 4.4, 9]], [[-8, 4, -14], [9.5, 6, -19]], [[1, 5.2, 7], [9.6, 5.2, 19]]]) { let q; const n = 16; for (let k = 0; k <= n; k++) { const t = k / n, e = [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - Math.sin(Math.PI * t) * .9, lerp(A[2], B[2], t)]; if (q) b.add('metal', limb(q, e, .012, .0121, 4), null, 0x121116); b.add('lit', new THREE.SphereGeometry(.055, 7, 5), xf(e[0], e[1] - .09, e[2]), 0xffc070); q = e; } }
    for (const c of b.m.values()) { const g = new THREE.Group(); for (const k in c.b.parts) { const m = new THREE.Mesh(slim(c.b.geometry(k, UVS[k])), M[k]); m.castShadow = !NOCAST.has(k) && (!c.far || k === 'plaster'); if (!c.far && ['tower', 'zak', 'apart'].includes(k)) this.tall.push(m); m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m); } scene.add(g); this.chunks.push({ g, x: c.x, z: c.z, s: c.far ? 96 : 36, r: c.far ? 230 : 62, far: c.far }); } this.b = null;
    const sm = this.signM = new THREE.MeshBasicMaterial({ map: Tex.signs() }), gm = this.glowM = new THREE.MeshBasicMaterial({ map: Tex.glow(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 }); sm.map.anisotropy = 4; sm.color.setScalar(1.35);
    // 看板：ふちまで灯りがまわり、古いものは時々またたく
    sm.onBeforeCompile = s => { s.uniforms.gTime = Gfx.U.gTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float gTime;').replace('#include <map_fragment>', `#include <map_fragment>\n{float id=floor(vMapUv.y*36.)+floor(vMapUv.x*8.)*7.+floor((vWp.x+vWp.z)*.06)*13.,r=fract(sin(id*78.2)*43758.5),l=dot(diffuseColor.rgb,vec3(.3,.55,.15)),s=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float f=r>.86?1.-.5*step(.93,fract(sin(floor(gTime*11.)*12.9+id)*437.5))*step(.5,sin(gTime*.7+id)):.97+.03*sin(gTime*2.+id);diffuseColor.rgb*=f*(.86+.5*smoothstep(.35,.9,s)*l+.16*l);}`); };
    for (const o of this.flats.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); if (o.t === 'gl') g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); const m = new THREE.Mesh(g, o.t === 'gl' ? gm : o.t === 'fs' ? Fug.signM : o.t === 'fg' ? Fug.wallM : sm); if (o.t === 'gl') m.renderOrder = 2; if (o.t === 'fg') { g.computeVertexNormals(); m.renderOrder = 1; m.receiveShadow = true; } m.matrixAutoUpdate = false; scene.add(m); this.chunks.push({ g: m, x: o.x, z: o.z, s: 72, r: o.t === 'gl' ? 70 : o.t === 'fg' ? 60 : 170, far: o.t !== 'gl' && o.t !== 'fg' }); } this.flats = null;
    this.vents = [[3.4, 7.5], [7.4, -14], [-14, 26.6], [16, 22], [-6, -20], ...City.vents].map(([x, z]) => { const m = new THREE.Mesh(Cyl(.36, .36, .02, 20), M.glass.clone()); m.material = this.mats.lit.clone(); m.material.vertexColors = false; m.material.color.set(0x2a2438); m.position.set(x, .03, z); scene.add(m); return { x, z }; });
    this.resetBarrels(); this.buildNav();
  },
  resetBarrels() { for (const o of this.barrels) { if (o.b) this.unsolid(o.b); o.hp = 45; o.dead = false; o.g.visible = true; o.b = this.solid(o.x - .27, 0, o.z - .27, o.x + .27, .88, o.z + .27, 'metal', o); } },
  sky(scene, sun, fog) {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sun: { value: sun }, fogC: { value: fog }, nz: { value: Tex.noise() }, gust: { value: 0 }, stars: { value: 1 }, cover: { value: 0 }, win: Gfx.U.gWin, ...Object.fromEntries(['T', 'A0', 'A1', 'H0', 'H1', 'SC', 'C0', 'C1', 'L0', 'L1'].map(k => [k, { value: new THREE.Color() }])) },
      vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 d;uniform vec3 sun,fogC;uniform sampler2D nz;uniform float gust,stars,cover,win;uniform vec3 T,A0,A1,H0,H1,SC,C0,C1,L0,L1;void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,sun),0.);float w=max(dot(normalize(v.xz),normalize(sun.xz)),-1.)*.5+.5;vec3 c=mix(mix(A0,A1,w),T,smoothstep(.0,.75,h));c=mix(c,mix(H0,H1,w),exp(-h*5.5));c+=SC*(smoothstep(.965,.968,s)*.35+smoothstep(.985,.987,s)*1.2);vec2 st=v.xz/(h+.15)*34.;float sr=fract(sin(dot(floor(st),vec2(12.99,78.23)))*43758.5);c+=step(.985,sr)*smoothstep(.22,.0,length(fract(st)-.5))*smoothstep(.3,.6,h)*1.6*stars;
      vec2 q=v.xz/(h+.26);float cn=texture2D(nz,q*.085).r*.62+texture2D(nz,q*vec2(.27,.21)).g*.38+cover;float cl=smoothstep(.53,.545,cn),ch=smoothstep(.585,.6,cn-dot(normalize(v.xz),normalize(sun.xz))*.01);vec3 cc=mix(mix(C0,C1,w),mix(L0,L1,w),ch);c=mix(c,cc,cl*smoothstep(.015,.16,h));
      // 空のいちばん下に、かすんだ遠い街並みを2重に描く
      for(int L=0;L<2;L++){float sc=L==0?46.:27.,ax=(atan(v.z,v.x)+3.1416)*sc/6.2832*4.,id=floor(ax),r1=fract(sin(mod(id,sc*4.)*(L==0?91.7:57.3)+3.)*43758.5),r2=fract(r1*37.7),H=(L==0?.05:.035)+r1*r1*(L==0?.13:.09),fx=fract(ax);float top=H-(r2>.7?abs(fx-.5)*.05:0.)-(r2<.2?step(.55,fx)*.03:0.);if(v.y>0.&&v.y<top){vec3 hz=mix(H0,H1,w);vec3 b=mix(hz,T*.6+fogC*.25,L==0?.26:.46);vec2 wc=vec2(fx*7.,v.y*170.);float wn=step(.5,fract(wc.x))*step(.45,fract(wc.y))*step(.66,fract(sin(dot(floor(wc)+id,vec2(12.9,78.2)))*437.5));b+=vec3(1.,.72,.4)*wn*win*(L==0?.1:.2);c=mix(c,b,.9);}}
      if(v.y<0.)c=fogC;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); s.frustumCulled = false; s.renderOrder = -1; this.skyM = m; return s;
  },
};
// GPUへ送ったあとは要らないので、手元の頂点データを手放してメモリを空ける
const slim = g => { g.computeBoundingSphere(); g.computeBoundingBox(); if (g.attributes.normal?.itemSize === 3) g.setAttribute('normal', tiny(g.attributes.normal.array)); for (const k in g.attributes) g.attributes[k].onUpload(function () { this.array = null; }); return g; };
const SMALL = new Set(['lantern', 'ac', 'bayD', 'unit', 'beer', 'crate']);
const UVS = { plaster: .33, concrete: .5, wood: .85, corr: .34, metal: .5, cloth: 1.5, leaf: 1, pave: .2, tower: 1 / 16, zak: 1 / 16, apart: 1 / 16, brick: .5, shop: .28, glass: 1, lit: 1 }, NOCAST = new Set(['tower', 'zak', 'apart', 'lit', 'pave', 'shop']);
const pick2 = (r, a) => a[r() * a.length | 0];
