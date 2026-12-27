// 施設の案内：街に浮かぶ施設の名前、レーダーと地図のアイコン、目印までの道の矢印、地図の「施設をさがす」
// 主要な施設。[短い名前, 色, 絵, レーダーの端にも出すか]。ここに足すと、街、レーダー、地図のすべてに出る
const FAC = {
  gunshop: ['武器店', '#ff7a3c', 'gun', 1], office: ['事務所', '#ffc83c', 'doc', 1], safe: ['セーフハウス', '#4be08a', 'home', 1], iro: ['服屋', '#ff78c4', 'wear'], stT: ['黄昏駅', '#62b8ff', 'rail'], store: ['24H STORE', '#3fe0d0', 'bag'],
  uradana: ['裏棚', '#c79aff', 'bag', 1], garo: ['ガロ解体', '#ffa04a', 'fix'], clinic: ['闇医院', '#7df0b0', 'med'], akame: ['酒場 赤目', '#ff6a6a', 'cup'],
  stK: ['中央駅', '#62b8ff', 'rail', 1], depart: ['百貨店', '#ff78c4', 'bag'], motors: ['SKY MOTORS', '#ffa04a', 'car'], palace: ['ゲームセンター', '#c79aff', 'play'], aurora: ['カフェ', '#e8b878', 'cup'],
  f_arms: ['銃砲店', '#ff7a3c', 'gun', 1], f_market: ['黒市場', '#c79aff', 'bag'], f_doc: ['医院', '#7df0b0', 'med'], f_info: ['情報屋', '#62b8ff', 'info'], f_diner: ['食堂', '#e8b878', 'cup'],
};
const FACI = {
  gun: 'M3 7h17v4h-7l-1 3H9l-1 5H4l2-8H3zM17 7V5', doc: 'M6 5h12v16H6zM9 5V3h6v2M9 11h6M9 15h6', home: 'M3 12L12 4l9 8M6 10v10h12V10M10 20v-5h4v5', wear: 'M8 4L3 8l2 4 2-1v9h10v-9l2 1 2-4-5-4c-1 3-7 3-8 0z', rail: 'M6 4h12v12H6zM6 10h12M9 13h.1M15 13h.1M8 16l-3 5M16 16l3 5',
  bag: 'M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2', fix: 'M14 4a5 5 0 0 0-4 7l-7 7 3 3 7-7a5 5 0 0 0 7-6l-3 3-3-1-1-3 3-3z', med: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', cup: 'M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 5h-2M8 5V3M12 5V3', car: 'M3 16v-4l3-6h12l3 6v4zM3 12h18M6 16v3M18 16v3', play: 'M7 8h10a4 4 0 0 1 4 5l-1 4-4-2H8l-4 2-1-4a4 4 0 0 1 4-5zM8 10v3M6.500 11.500h3M16 11.500h.1', info: 'M12 4h.1M9 10h3v9M8 19h8',
};
const Guide = {
  L: [], n: 0, t: 0, way: null, wT: 0, to: null, FAR: 95, NEAR: 26,
  init() {
    const b = this.box = document.createElement('div'); b.id = 'signs'; b.setAttribute('aria-hidden', 'true'); $('hud').prepend(b); for (let i = 0; i < 7; i++) { const e = document.createElement('div'); e.hidden = true; b.append(e); this.L.push({ e, p: null, up: 0, d: -1 }); }
    // 道に置く矢印。進む向きへ流れる
    const s = new THREE.Shape(); s.moveTo(-.52, -.42); s.lineTo(0, .16); s.lineTo(.52, -.42); s.lineTo(.52, -.02); s.lineTo(0, .56); s.lineTo(-.52, -.02); s.closePath(); const m = this.arrow = new THREE.InstancedMesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4ff4e0, transparent: true, opacity: .9, depthWrite: false, fog: false, side: THREE.DoubleSide }), 14); m.count = 0; m.visible = false; m.frustumCulled = false; G.scene.add(m);
  },
  svg(k) { return `<svg viewBox="0 0 24 24"><path d="${FACI[k]}"/></svg>`; },
  // 一覧に添える印
  tag(p) { const F = FAC[p.id]; return `<b class="fi" style="--c:${F ? F[1] : '#d8d2dc'}">${F ? this.svg(F[2]) : p.icon || { info: '耳', black: '闇' }[p.id] || '・'}</b>`; },
  doors(p) { return p.dr ||= DOORS.filter(d => d.name === p.name && d.x > p.x0 - 1 && d.x < p.x1 + 1 && d.z > p.z0 - 1 && d.z < p.z1 + 1); },
  // 施設へ向かう先。建物の真ん中ではなく、いちばん近い入口の前
  door(p) { const P = G.player.p; let b = null, bs = 1e9; if (p.x1 != null) for (const d of this.doors(p)) { const l = Math.hypot(d.x - P.x, d.z - P.z); if (l < bs) { bs = l; b = d; } } return b ? { x: b.x + b.fx * 1.2, z: b.z + b.fz * 1.2, name: p.name } : p; },
  find(q) { if (q.fac === undefined) q.fac = PLACES.find(p => !p.hide && p.x === q.x && p.z === q.z) || null; return q.fac; },
  // 目印をつけた施設
  sel() { return Roam.pin && !Roam.pin.r ? this.find(Roam.pin) : null; },
  aim(q) { if (!q || q.r) return q; const p = this.find(q); if (!p || City.here === p) return q; const d = this.door(p); return d === p ? q : { ...d, name: q.name }; },
  // いま矢印で案内する先。仕事の最中と、駅の中や旧払暁市（電波がずれる）では出さない
  goal() { return Roam.job || Duo.out || Heat.on || !G.safe || Fz.key || Term.fl != null || Term.guide ? null : Roam.pin || Report.at(); },
  // 地図の「施設をさがす」から：目印をつけて、すぐ街へ戻る
  go(p) { Roam.pin = { x: p.x, z: p.z, name: p.name }; this.start(); },
  start() { const q = Roam.pin; if (!q) return; Home.street = false; Roam.back(); this.to = null; G.feed(`${q.name}へ案内します　${Roam.far(this.aim(q))}m`); },
  // 目印が、いまいる街の中にあるか
  can(q) { return !!q && Roam.on && !Link.mid && !Base.on && !Race.on && !Hall.on && !Range.on && cityOf(q.x) === cityOf(G.player.p.x); },
  list(vid) { const c = { tasogare: 0, yami: 1, kyoku: 2, fugyo: 3 }[vid]; return Object.keys(FAC).map(k => PLACES.find(p => p.id === k && !p.hide)).filter(p => p && cityOf(p.x) === c); },

  // ---- 毎フレーム ----
  off() { if (this.n) { this.n = 0; for (const l of this.L) { l.p = null; l.e.hidden = true; } } if (this.arrow) this.arrow.visible = false; },
  tick(dt) {
    if (Race.on || Range.on || Hall.on || Base.on || City.here || Term.fl != null || (Fz.key && Fz.key !== 'f_slum')) { this.off(); if (!City.here || Base.on || Hall.on || Range.on || Race.on) return; }
    else this.signs(dt); this.route(dt);
  },
  // 施設の名前。主要な施設は遠くから、ほかの店は近づいたら出す
  signs(dt) {
    if (!G.opt.signs || !G.safe) { if (this.n) { this.n = 0; for (const l of this.L) { l.p = null; l.e.hidden = true; } } return; }
    if ((this.t -= dt) < 0) { this.t = .2; this.pick(); }
    for (const l of this.L) { if (!l.p) continue; const s = this.at(l.q); if (!s) { l.e.hidden = true; continue; } l.e.hidden = false; l.up = damp(l.up, l.to, 10, dt); l.e.style.transform = `translate(${clamp(s.x, l.w / 2 + 6, G.W - l.w / 2 - 6).toFixed(1)}px,${(s.y - l.up).toFixed(1)}px)`; }
  },
  at(q) { const v = (this.v ||= new V3()).set(q.x, 4.3, q.z).applyMatrix4(G.camera.matrixWorldInverse); if (v.z > -1) return null; v.applyMatrix4(G.camera.projectionMatrix); return Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1 ? null : { x: (v.x + 1) / 2 * G.W, y: (1 - v.y) / 2 * G.H }; },
  pick() {
    const P = G.player.p, sel = Roam.pin && this.find(Roam.pin) || (!Roam.job && Report.at() && this.find(Report.at())), C = []; for (const p of PLACES) { if (p.hide || p === sel || Math.abs(p.x - P.x) > 140 || Math.abs(p.z - P.z) > 140) continue; const F = FAC[p.id], q = this.door(p), d = Math.hypot(q.x - P.x, q.z - P.z); if (d > (F ? this.FAR : this.NEAR) || d < 2.5) continue; const s = this.at(q); if (s) C.push({ p, F, q, d, s, k: d - (F ? 40 : 0) }); }
    C.sort((a, b) => a.k - b.k); const put = []; for (const c of C) { c.w = 24 + (c.F ? c.F[0] : c.p.name).length * 13 + 34; c.up = 0; const hit = () => put.find(o => Math.abs(o.s.x - c.s.x) < (o.w + c.w) / 2 && Math.abs(o.s.y - o.up - c.s.y + c.up) < 25); let o, g = 0; while ((o = hit()) && g++ < 4) c.up = o.up + c.s.y - o.s.y + 26; if (o || (c.up > 80)) continue; put.push(c); if (put.length === this.L.length) break; }
    // 同じ施設は同じ札を使い続け、ちらつかせない
    const free = this.L.filter(l => !put.some(c => c.p === l.p)); this.n = put.length; for (const c of put) { let l = this.L.find(l => l.p === c.p); if (!l) { l = free.pop(); l.p = c.p; l.up = c.up; l.d = -1; const op = Folk.open(c.p.id); l.e.className = (c.F ? 'key' : '') + (op ? '' : ' cl'); l.e.style.setProperty('--c', c.F ? c.F[1] : '#e8e2ec'); l.e.innerHTML = `${c.F ? this.svg(c.F[2]) : ''}<span>${c.F ? c.F[0] : c.p.name}</span><i></i>`; } l.q = c.q; l.w = c.w; l.to = c.up; const m = Math.round(c.d), op = Folk.open(c.p.id); if (l.d !== m || l.op !== op) { l.d = m; l.op = op; l.e.classList.toggle('cl', !op); l.e.lastChild.textContent = op ? `${m}m` : '営業時間外'; } } for (const l of free) if (l.p) { l.p = null; l.e.hidden = true; }
  },
  // ---- 目印までの道 ----
  route(dt) {
    const g = this.goal(), P = G.player.p, m = this.arrow; if (!g || !G.opt.signs || cityOf(g.x) !== cityOf(P.x)) { this.way = this.to = null; m.visible = false; return; } const q = this.aim(g); this.wT -= dt;
    // 近い点を先のほうへ追いかけ、道から外れたときだけ引き直す
    if (this.way && this.to === g) { const W = this.way; let b = this.i, bs = 1e9; for (let k = Math.max(0, this.i - 6); k < Math.min(W.length, this.i + 40); k++) { const l = Math.hypot(W[k].x - P.x, W[k].z - P.z); if (l < bs) { bs = l; b = k; } } this.i = b; this.gap = bs; }
    if ((this.to !== g || !this.way || this.gap > 6) && (this.to !== g || this.wT < 0)) { this.to = g; const W = World.path(P.x, P.z, q.x, q.z); this.wT = W.length > 1 ? 1.5 : 5; this.i = 0; this.gap = 0; this.way = W.length > 1 ? W.map((a, i) => { let x = 0, z = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(W.length - 1, i + 2); k++) { x += W[k].x; z += W[k].z; n++; } return { x: x / n, z: z / n }; }) : null; }
    const W = this.way; if (!W || Math.hypot(q.x - P.x, q.z - P.z) < 3) { m.visible = false; return; } const M = this.M ||= new THREE.Matrix4(); let n = 0, l = -((G.time * 2.4) % 2.4) + 2.4; for (let k = this.i, s = 0; k < W.length - 1 && n < 14; k++) { const a = W[k], b = W[k + 1], e = Math.hypot(b.x - a.x, b.z - a.z); s += e; if (s < l) continue; const at = l; l += 2.4; if (s < 1.6) continue; const c = W[Math.min(W.length - 1, k + 2)], o = W[Math.max(0, k - 1)], y = Math.atan2(-(c.x - o.x), -(c.z - o.z)), f = Math.min(1, (s - 1) / 2) * (n > 10 ? (14 - n) / 4 : 1); const u = clamp(1 - (s - at) / Math.max(e, .01), 0, 1), x = lerp(a.x, b.x, u), z = lerp(a.z, b.z, u); M.makeRotationY(y); M.scale((this.sc ||= new V3()).set(f, 1, f)); M.setPosition(x, World.floor(x, z, .4) + .07, z); m.setMatrixAt(n++, M); } m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
  },

  // ---- 絵。x, y に半径 r の丸いアイコンを描く ----
  badge(g, x, y, r, p, o = 1) {
    const F = FAC[p.id]; g.save(); g.translate(x, y); g.globalAlpha = o; g.fillStyle = F ? F[1] : '#f4f1ea'; g.strokeStyle = '#0b090e'; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#0b090e'; if (F) { const s = r * 1.24 / 24; g.scale(s, s); g.translate(-12, -12); g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.stroke((this.pt ||= {})[F[2]] ||= new Path2D(FACI[F[2]])); } else { g.font = `900 ${r * 1.15}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.icon || { info: '耳', black: '闇' }[p.id] || '・', 0, r * .06); } g.restore();
  },
  // レーダー。c は街の座標のまま。武器店や事務所は、遠くても縁に出して方角を示す
  radar(c) {
    const P = G.player.p, k = 1 / 4.1, put = (q, r, p, o) => { c.save(); c.translate(q.x, q.z); c.rotate(-G.player.yaw); c.scale(k, k); this.badge(c, 0, 0, r, p, o); c.restore(); };
    if (this.way && this.arrow.visible) { c.strokeStyle = '#4ff4e0'; c.lineWidth = .9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(P.x, P.z); for (let i = this.i; i < Math.min(this.way.length, this.i + 45); i++) c.lineTo(this.way[i].x, this.way[i].z); c.stroke(); }
    const sel = !Roam.job && this.sel(), far = G.safe && !Roam.job && !Fz.key && Term.fl == null; for (const q of PLACES) { const F = FAC[q.id]; if (q === sel) continue; if (!F?.[3] && (Math.abs(q.x - P.x) > 50 || Math.abs(q.z - P.z) > 50)) continue; if (q.hide) { c.fillStyle = '#38ffd0'; c.beginPath(); c.arc(q.x, q.z, 1.2, 0, 7); c.fill(); continue; } const a = this.door(q), x = a.x - P.x, z = a.z - P.z, l = Math.hypot(x, z); if (l < 18) put(a, F ? 15 : 11, q); else if (F?.[3] && far && cityOf(q.x) === cityOf(P.x)) { const m = 17.8 / l; put({ x: P.x + x * m, z: P.z + z * m }, 12, q, .92); } else if (l < 23) put(a, 11, q); }
    if (sel) { const a = this.door(sel), x = a.x - P.x, z = a.z - P.z, m = Math.min(1, 17 / (Math.hypot(x, z) || 1)), t = { x: P.x + x * m, z: P.z + z * m }; c.fillStyle = '#fff'; c.beginPath(); c.arc(t.x, t.z, 4.6, 0, 7); c.fill(); put(t, 15, sel); }
  },
  // 地図。主要な施設は大きく、名前つきで描く
  map(g, X, Z, V) {
    const S = Home.sites().filter(p => p.x > V.x0 && p.x < V.x1 && (p.id !== 'black' || Folk.open('black'))), sel = Roam.pin && this.find(Roam.pin); if (this.way && this.way.length && this.to && Roam.on && cityOf(this.to.x) === cityOf((V.x0 + V.x1) / 2)) { g.save(); g.lineJoin = g.lineCap = 'round'; for (const [w, c] of [[13, '#0b090e'], [7, '#4ff4e0']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); this.way.forEach((q, i) => i < this.i ? 0 : g.lineTo(X(q), Z(q))); g.stroke(); } g.restore(); }
    for (const p of S) if (!FAC[p.id]) this.badge(g, X(p), Z(p), 21, p, Folk.open(p.id) ? 1 : .55); for (const p of S) { const F = FAC[p.id]; if (!F) continue; const x = X(p), y = Z(p), o = Folk.open(p.id) ? 1 : .6; this.badge(g, x, y, sel === PLACES.find(q => q.id === p.id) ? 36 : 30, p, o); g.save(); g.font = '900 32px "Zen Kaku Gothic New","Hiragino Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#0b090e'; const w = g.measureText(F[0]).width / 2 + 6, tx = clamp(x, w, g.canvas.width - w), ty = y + 66 > g.canvas.height ? y - 50 : y + 50; g.strokeText(F[0], tx, ty); g.fillStyle = o < 1 ? '#b9aec6' : '#fff'; g.fillText(F[0], tx, ty); g.restore(); }
  },
  // 地図の右側。いまの目印と、主要な施設のボタン
  side(vid) {
    const q = Roam.pin, L = this.list(vid), S = Home.sites(); return `${q ? `<div class="gd"><button data-a="lead" ${this.can(q) ? '' : 'disabled'}><b>${q.name}</b><small>${this.can(q) ? 'へ案内を始める' : cityOf(q.x) !== cityOf(G.player.p.x) ? 'は別の街。近くの地区へ移動してから' : 'に目印'}</small></button><button data-a="unpin">消す</button></div>` : ''}<div class="fac" role="group" aria-label="施設をさがす">${L.map(p => `<button data-f="${S.findIndex(s => s.id === p.id)}" class="${Folk.open(p.id) ? '' : 'cl'}">${this.tag(p)}<span>${FAC[p.id][0]}<small>${!Folk.open(p.id) ? '営業時間外' : Roam.on && !Base.on && cityOf(p.x) === cityOf(G.player.p.x) ? Roam.far(this.door(p)) + 'm' : lkArea(p.d || areaAt(p.x, p.z).id)?.name || ''}</small></span></button>`).join('')}</div>`;
  },
};
