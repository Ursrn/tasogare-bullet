// 侵入禁止区域 東街区の人と戦い：4つの組織、極光市政府軍、残った住民
// 区域の持ち場（WARD.spots）と街区ごとに、主人公のまわりの人だけを出す。戦いの場所と顔ぶれは毎回変わる
// 弾、体力、倒れ方、当たり判定は、ふつうの敵（enemies.js）と同じ物を使う。2人以上で遊ぶときは、それぞれの端末で動く
const WFAC = {
  A: { name: 'ラ・ソンブラ', one: 'ラ・ソンブラの構成員', col: '#f0484e', mark: 'S' }, B: { name: 'クラウンズ', one: 'クラウンズの構成員', col: '#a868f4', mark: 'C' }, C: { name: '極楽連合', one: '極楽連合の構成員', col: '#f4c440', mark: '極' }, D: { name: 'ヴォルク', one: 'ヴォルクの構成員', col: '#4ca4ec', mark: 'V' },
  G: { name: '極光市政府軍', one: '政府軍の兵士', col: '#62cc78', mark: '軍' }, N: { name: '抗争地帯', col: '#ff8a3c', mark: '×' },
};
const WGANG = ['A', 'B', 'C', 'D'];
// 銃ごとの撃ち方。range: 取りたい間合い
const WARMS = {
  ak: { range: 17, acc: .95, dmg: 1.05, burst: [2, 4], gap: .12, rest: [.9, 2.2], snd: 'ak', rate: 1 }, smg: { range: 12, acc: .85, dmg: .8, burst: [3, 5], gap: .085, rest: [.8, 1.9], snd: 'smg', rate: .95 }, pistol: { range: 11, acc: .9, dmg: .95, burst: [1, 3], gap: .24, rest: [.7, 1.6], snd: 'ak', rate: 1.35 },
  shot: { range: 8, acc: 1.15, dmg: 1.5, burst: [1, 1], gap: .5, rest: [1.3, 2.4], snd: 'shotgun', rate: 1 }, m4: { range: 20, acc: 1.1, dmg: 1, burst: [2, 3], gap: .1, rest: [.8, 1.8], snd: 'rifle', rate: 1.04 },
};
// 主人公に対する強さ。3人に囲まれて立ち止まると、3秒ほどで倒れる
const WHARD = { hp: 1.75, acc: 2.3, dmg: 2.3, rest: .6, see: 34, call: 30, hold: 13 };
// 持ち場ごとの姿勢。gun: 銃を手に持って立つ
const WPOST = { gate: ['gun'], guard: ['gun'], watch: ['gun', 'cross', 'phone'], chat: ['cross', 'hip', 'idle'], lean: ['cross', 'phone'], base: ['idle', 'cross', 'phone', 'hip'], deal: ['cross', 'gun', 'hip'], desk: ['idle'], shop: ['hip', 'idle', 'cross'], home: ['idle', 'cross', 'phone'], in: ['idle', 'phone', 'cross'], wait: ['idle', 'cross'] };
// どこも押さえきれていない街区の、たまり場
const WHANG = [['shops', 1312, 6], ['shops', 1346, -2], ['shops', 1362, 21], ['shops', 1301, 45], ['shops', 1366, 45], ['south', 1316, 78], ['south', 1352, 92], ['south', 1331, 108], ['south', 1370, 66], ['north', 1240, -146], ['north', 1330, -142], ['north', 1420, -146], ['north', 1392, -156], ['north', 1300, -158]];
FSAY.war = ['残った住民', ['撃ち合いが始まったら、しゃがむ。それだけは子どもでも知ってる。', '出ていけって言われてもね。行くあての書いてある紙は、くれなかったよ。', 'smile|銀砂通りの食堂、まだやってるよ。今日は豆だけど。', '検問の兵隊さんは、写真と顔を三回見くらべる。', 'sad|向かいの棟、昨日から灯りがつかないんだ。', '壁の色が変わったら、その晩は水をためておくの。', '北へは行くな。いまの持ち主を、誰も知らない。', '倉庫のほうの音は、聞かなかったことにしてる。', 'smile|洗濯物？　干すよ。平気な顔をしてると、平気になるから。', '緑の灯りの退避口、政府軍の幕屋の横さ。帰るなら、暗くなる前に。']];

const _d = new V3(), _q = new V3();
class Fighter extends Person {
  constructor(fac, i) {
    const L = WLOOK[fac], k = i % L.length, look = L[k]; super('w_' + fac + k, look, true, WBody.on); this.fac = fac; this.no = i; this.war = 1; this.isBoss = true; /* ふつうの敵の使い回しに混ざらないようにする印 */ this.live = false; G.scene.remove(this.root); this.scl = this.root.scale.x; this.off = true; this.key = 'war' + fac + i; if (WBody.on && look.n) WBody.wear(this);
    if (fac === 'V') { this.name = this.role = FSAY.war[0]; this.org = '旧払暁市　侵入禁止区域'; this.n = i * 3; this.talk = () => { const S = FSAY.war[1], t = S[this.n = (this.n + 1) % S.length]; Talk.open(this, { start: [[null, 'a']], nodes: { a: { t: [t], ch: [['ほかには', 'b'], ['気をつけて', null]] }, b: { t: [S[(this.n + 1) % S.length]], ch: [['そうか', null]] } } }, { quick: 1 }); }; return; }
    this.T = { ...GUNNER, ...WARMS[look.gun], id: 'gun', geo: 1, name: WFAC[fac].one, hp: look.big ? 1.3 : 1 }; this.TM = { ...this.T, acc: this.T.acc * WHARD.acc, dmg: this.T.dmg * WHARD.dmg }; Aim.dress(this); const s = this.tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: Aim.red, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, fog: false })); s.material.color.setScalar(1.7); s.renderOrder = 20; s.visible = false; G.scene.add(s);
  }
  // 現れる。role: post 持ち場、patrol 見回り、raid 攻めこむ、back 引きあげる
  come(x, z, yaw, role, o = {}) {
    Object.assign(this, { gen: (this.gen || 0) + 1, live: true, off: false, alive: true, t: 0, yaw, crouch: 0, crT: 0, aim: 0, aimP: 0, state: 'idle', path: [], pi: 0, repath: 0, see: false, sees: false, seeT: rand(.4), spot: 0, burst: 0, shotT: 0, dieT: 0, hurt: 0, kick: 0, walk: 0, stuck: 0, shown: 0, calm: true, flee: null, job: false, acc: 0, fr: this.no, tgt: null, lost: 0, alarm: 0, limp: 0, role, q: null, goal: false, lead: null, home: { x, z, yaw }, post: 'idle', say: false, mood: 'n', un: 0, vis: false, turn: 0, reach: 0, mute: false, scare: 0, quiet: 0, ran: 0, hear: null, out: false, wt: 0, idT: rand(12, 30), to0: null, ...o });
    const lv = WARD.block(x, z)?.lv || 2; this.lv = lv; this.hp = this.maxHp = (92 + lv * 9 + (this.fac === 'G' ? 26 : 0)) * (this.fac === 'V' ? 1 : WHARD.hp) * (this.T?.hp || 1); this.p.set(x, 0, z); this.v.set(0, 0, 0); this.y0 = 0; G.scene.add(this.root); this.root.visible = this.mesh.visible = true; this.root.rotation.set(0, 0, 0); if (this.fac !== 'V') { if (!G.enemies.includes(this)) G.enemies.push(this); this.draw(role !== 'post' || (this.pst || 'gun') === 'gun' || this.fac === 'G'); } this.pose(0); return this;
  }
  // 銃を手に取る、しまう
  draw(on) { this.armed = on; this.hands = on ? null : Person.prototype.hands; this.bones[BONE.gun].scale.setScalar(on ? 1 : .001); if (this.nb) { this.lod = this.lods[on ? 1 : 0]; if (this.gunM) this.gunM.visible = on; } if (!on) this.post = this.pst && this.pst !== 'gun' ? this.pst : 'idle'; else this.post = 'idle'; }
  gone() { this.live = false; this.off = true; this.alive = false; this.root.visible = false; G.scene.remove(this.root); if (this.tip) this.tip.visible = false; if (this.q) { this.q.u = null; this.q = null; } const i = G.enemies.indexOf(this); if (i >= 0) G.enemies.splice(i, 1); this.tgt = this.lead = null; if (Lite.on) this.sleep(); }
  hit(o, d, max) { return this.fac === 'V' ? null : Enemy.prototype.hit.call(this, o, d, max); }
  pose() { if (this.nb) return this.pose2(); if (this.alive) return super.pose(); Enemy.prototype.pose.call(this); }
  // 新しい体（fwbody.js）の姿勢。決めることは今までの体と同じで、関節の長さ、下ろした腕、銃を握る手首が違う
  pose2() {
    const B = this.bones, k = BONE, rg = this.rig, W0 = WBody, L = this.alive ? 0 : this.limp || 0, w = Math.min(1, this.walk / 1.2) * (1 - L), sp = Math.max(1.2, this.walk), J = Gait.jog(sp) * w, c = this.crouch * (1 - L), n = this.phase / 6.2832, co = Math.cos(this.phase), F = W0.F, a = this.aim, T = this._t ||= Array.from({ length: 12 }, () => new V3()), Q = this._qs ||= [0, 1, 2, 3].map(() => new THREE.Quaternion()), E = W0.E, ph0 = this.phase0 ??= rand(6);
    if (this.alive) { this.root.position.set(this.p.x, (this.hop || 0) + (this.y0 || 0), this.p.z); this.root.rotation.set(0, this.yaw, 0); }
    const still = (1 - w) * (1 - L), br = Math.sin(G.time * 1.7 + ph0), ws = (this.ws || 0) * still * (1 - c), hy = lerp(rg.hy - c * .42 - w * .035 - J * .045 + Gait.bob(n, sp) * w - L * .05 + br * .003 * still, (this.sitH || .55) + .02, (this.sit || 0) * (1 - L)), py = -co * lerp(.09, .17, J) * w, roll = Math.sin(this.phase) * .05 * w + ws * .05, sx = ws * .034, hz = -.02 * J - c * .05, st = (this.sit || 0) * (1 - L);
    B[0].position.set(sx, hy, hz); B[0].rotation.set(.1 * J + c * .10, py + ws * .06, roll);
    const lean = .03 + w * .05 + J * .16 + c * .16 - this.hurt * .7 + br * .008 * still, tw = (.36 * a * (this.armed ? 1 : 0) - py * 1.3 * (1 - a)) * (1 - L) - ws * .05, cr = -roll * .85 + L * .15; B[1].position.set(sx * 1.15, hy + .088, hz + .01 * J); B[1].rotation.set(lean + L * -.25 - this.aimP * a * .5, tw, cr);
    const hd = B[k.head]; hd.position.set(...rg.hd); if (this.alive) hd.rotation.set(-lean * .8 - this.aimP * a * .4 + this.nod + Math.sin(G.time * .9 + ph0) * .015 + this.reach * Math.sin(G.time * 3.7) * .035 + (this.post === 'phone' && !this.armed ? .34 * (1 - Math.min(1, this.walk)) : 0) + (a > .5 && this.armed ? .05 : 0), -tw * .85 + this.turn + (this.hl || 0), -cr * .8 + (a > .5 && this.armed ? -.10 : 0)); else hd.rotation.set(-lean * .8 - .45 * L, 0, .5 * L);
    // 銃と両腕。q は銃の向き、rh と lh は手首の位置
    const g = B[k.gun], q = Q[0].identity(), rh = T[0], lh = T[1], pis = this.look.gun === 'pistol' || this.look.gun === 'sword', fo = this.fo, on = this.armed && !L; let gr = 0, gl = 0, cx = 0;
    if (this.armed) {
      const hv = Math.sin(this.phase * 2) * w; rh.set(-.150 - co * .02 * J, .075 + hv * .012, .175 + co * .03 * J * w); T[2].set(pis ? -.055 : -.135, (pis ? .345 : .300) + br * .003, (pis ? .385 : .165) - this.kick * .05); rh.lerp(T[2], a); if (L) rh.lerp(T[2].set(-.50, .20, .05), L);
      q.setFromEuler(E.set(.52 + hv * .04, .88 - co * .14 * J * w, co * .05 * J)); q.slerp(Q[1].setFromEuler(E.set(-lean - this.aimP * .55 - this.kick * .3, -tw, 0)), a); if (L) q.slerp(Q[1].setFromEuler(E.set(.4, -1.2, 1.4)), L); gr = 1 - L * .7;
      if (fo?.tilt) q.multiply(Q[1].setFromEuler(E.set(-fo.tilt * (1 - L), 0, 0)));
      g.quaternion.copy(q); g.position.set(.012, .062, .118).applyQuaternion(q).add(rh); g.updateMatrix(); lh.set(...(fo?.rel || (pis ? [.030, -.075, -.115] : [.062, -.050, .150]))).applyQuaternion(q).add(g.position); gl = 1 - L; if (fo?.lh) lh.lerpVectors(T[2].set(...fo.lh[0]), T[10].set(...fo.lh[1]), a); if (L) lh.lerp(T[2].set(.5, .46, .06), L);
    } else { this._h ||= new V3(); Person.prototype.hands.call(this, rh, lh, w, J, co); if (this.post === 'idle' || w > .5) { const u = this.post === 'idle' ? 1 : w; rh.lerp(T[2].set(-(this.ax || .262), -.128 + J * .12, .030 + (.13 + J * .16) * w * co + J * .06), u * (1 - this.reach)); lh.lerp(T[2].set(this.ax || .262, -.128 + J * .12, .030 - (.13 + J * .16) * w * co + J * .06), u * (1 - this.reach * .8)); } if (st && this.post === 'idle') { const u = st * (1 - this.reach); rh.lerp(T[2].set(-.115, .030 + br * .003, .235), u); lh.lerp(T[2].set(.115, .030 + br * .003, .235), u); } if (this.cl && !st) { const u = this.cl * (1 - w) * (1 - this.reach) * (this.post === 'idle' ? 1 : 0); rh.lerp(T[2].set(-.030, -.075 + br * .003, .168), u); lh.lerp(T[2].set(.036, -.060 + br * .003, .160), u); } if (this.own && this.post === 'hip') lh.lerp(T[2].set(...Town.X[4]), (1 - w) * (1 - this.reach * .8)); if (this.post === 'cross') { const u = (1 - w) * (1 - this.reach); rh.lerp(T[2].set(.085, .150, .205), u); lh.lerp(T[10].set(-.105, .185, .170), u); cx = u; if (this.own) { rh.lerp(T[2].set(...Town.X[0]), u); lh.lerp(T[10].set(...Town.X[1]), u); } } g.position.set(0, .2, .2); if (L) { rh.lerp(T[2].set(-.50, .20, .05), L); lh.lerp(T[2].set(.5, .46, .06), L); } }
    this.ease?.(rh, lh);
    const po = on ? lerp(.45, .75, a) : .20, S1 = T[3].set(-rg.sh[0], rg.sh[1], rg.sh[2]), S2 = T[4].set(rg.sh[0], rg.sh[1], rg.sh[2]), wr = ik(B[k.uar], B[k.far], S1, rh, rg.l1, rg.l2, T[5].set(-po, -1, on ? -.45 : -.9).lerp(T[2].set(-1, -.75, -.25), this.own ? cx : 0), F), wl = ik(B[k.ual], B[k.fal], S2, lh, rg.l1, rg.l2, T[6].set(po * .8, -1, on ? .05 : -.9).lerp(T[2].set(1, -.6, this.post === 'hip' ? -.9 : -.25), this.own ? this.post === 'hip' ? 1 - w : cx : 0), F); W0.hand(B, 15, -1, wr, q, gr); W0.hand(B, 14, 1, wl, q, gl, fo?.own || fo?.lh); if (this.own) { const y = Town.X, h = this.post === 'hip' ? 1 - w : 0; if (cx > .01) { B[15].quaternion.slerp(Q[3].setFromEuler(E.set(...y[2])), cx); B[14].quaternion.slerp(Q[3].setFromEuler(E.set(...y[3])), cx); } else if (h > .01) B[14].quaternion.slerp(Q[3].setFromEuler(E.set(...y[5])), h); } else if (cx > .01) { B[15].quaternion.slerp(Q[3].setFromEuler(E.set(0, -1.35, .15)), cx); B[14].quaternion.slerp(Q[3].setFromEuler(E.set(0, 1.35, -.15)), cx); }
    // 足
    const go = Math.hypot(this.v.x, this.v.z) > .3 ? Math.atan2(this.v.x, this.v.z) - this.yaw : 0, X = Math.sin(go), Z = Math.cos(go), bk = Z < -.3 ? .5 : 1, o = this.lo ||= {}, hs = Math.sin(py), hc = Math.cos(py);
    for (const [t, s, f, sd, off] of [[k.thl, k.shl, k.ftl, 1, 0], [k.thr, k.shr, k.ftr, -1, .5]]) {
      Gait.leg(n + off, sp, o); const kn = c * (sd < 0 ? 1 : 0), y = .1 + (o.y - .1) * bk * Math.max(w, this.tr || 0) * (1 - c * .4) + L * .05 + kn * .06 * (1 - w), hp = T[7].set(sx + sd * rg.hx * hc, hy - .025 + sd * Math.sin(roll) * .09, hz - sd * rg.hx * hs), A = T[8].set(sd * (lerp(rg.st - .01, .09, w) + L * .13 + c * .04) + o.x * X * w, y, o.x * Z * w + (1 - w) * (sd * (.09 + .05 * a) + c * sd * .19) + L * .1), A2 = st ? A.lerp(T[11].set(sd * (this.mU ? .085 : .13), .1 + (this.sitY || 0), .47), st) : A, W = ik(B[t], B[s], hp, A, rg.k1, rg.k2, T[9].set(sd * (this.toe ?? .20), st, 1), st ? T[10].set(0, st, 1) : F);
      B[f].position.set(0, -rg.k2, 0); B[f].quaternion.copy(W).invert().multiply(Q[2].setFromEuler(E.set(o.r * w * (1 - st) * (bk < 1 ? .3 : 1) + L * .8 + kn * .7 * (1 - w), sd * (this.toe ?? .17), 0)));
    }
    this.root.updateMatrixWorld(true); this.headP.set(0, .155, .02).applyMatrix4(hd.matrixWorld); this.eye.copy(this.headP); this.chestP.set(0, .28, 0).applyMatrix4(B[1].matrixWorld); this.hipP.setFromMatrixPosition(B[0].matrixWorld);
  }
  // 近くと遠くで、見せる物を切り替える。体は6mほど、顔と銃は12mほどで軽い形になる
  seen(show, d) { const n = this.hn = d < (this.hn ? 13.5 : 12) && !(this.low && d > 6); this.mesh.visible = show; this.head.visible = show && n; this.fhead.visible = show && !n; if (this.gunM) this.gunM.visible = show && n && this.armed; this.mesh.castShadow = d < 20; }
  // まばたき、視線、表情
  blinking(dt, open = 0) {
    if (!this.nb) return super.blinking(dt, open); const U = this.U, t = G.time; if ((this.nb1 -= dt) < 0) { this.nb1 = Math.random() < .2 ? .25 : rand(2, 5); this.kb = 0; } this.kb = Math.min(1, this.kb + dt / .2); const f = this.look.n.f, m = !this.alive ? [-.3, .25, .2, 1] : this.scare > 0 ? [-.4, .55, -.8, -.10] : this.hurt > .1 ? [-.6, .7, 1, .5] : this.tgt || this.alarm > t ? [-.55, 0, 1, .16] : f.calm || [-.12, 0, .35, .18], e = 1 - Math.exp(-10 * dt);
    this.kq = lerp(this.kq ?? m[3], m[3], e); U.kB.value = Math.max(this.kq, this.kb < 1 ? Math.sin(Math.min(1, this.kb * 1.25) * Math.PI) : 0); U.kS.value = lerp(U.kS.value, m[0], e); U.kM.value = lerp(U.kM.value, Math.max(m[1], open * .7), 1 - Math.exp(-24 * dt)); U.kW.value = lerp(U.kW.value, m[2], e); U.hT.value = t; if (!this.tgt) U.kG.value.set(Math.sin(t * .7 + this.no * 2) * Math.sin(t * .31) * .5, 0); else U.kG.value.set(0, 0); const s = Math.min(this.walk, 4) * .004; U.hL.value.set(0, 0, -s);
  }
  // ---- 毎フレーム ----
  update(dt) {
    if (!this.live) return; const P = G.player, C = G.camera.matrixWorld.elements, d = this.d = Math.hypot(P.p.x - this.p.x, P.p.z - this.p.z), ah = -(this.p.x - C[12]) * C[8] - (this.p.z - C[14]) * C[10];
    // 見えない相手は描かない。遠い相手は、考えるのも動かすのも間引く
    this.un = this.vis || d < 28 || this.shown > 0 || this.fac === 'V' ? 0 : this.un + dt; const show = d < 110 && (ah > -2 || d < 12) && this.un < .5; if (!this.nb) { this.mesh.visible = show; this.face.visible = show && d < 26; this.mesh.castShadow = d < 20 && !Lite.on; } if (Lite.on && show && !this.lod) { if (Lite.woke === G.time) this.mesh.visible = false; else { Lite.woke = G.time; this.wake(); } } if (this.lod) { const g = this.lod[d > (this.mesh.geometry === this.lod[1] ? 10 : 11.5) * (this.nb ? .55 : 1) && !(G.scoped && ah > 0 && d < 40) ? 1 : 0]; if (this.mesh.geometry !== g) this.mesh.geometry = g; if (this.nb) this.seen(show, G.scoped && ah > 0 && d < 40 ? 5 : d); }
    this.acc += dt; const skip = (d > 80 ? 6 : d > 50 ? 4 : d > 28 ? 2 : 1) * (show ? 1 : 2); if (++this.fr % skip) return; dt = Math.min(.2, this.acc); this.acc = 0; this.t += dt; if (!this.alive) { if (!this.nb) this.face.visible = show && d < 26; else if (d < 14) this.blinking(dt); this.dying(dt); if (this.dieT > 11) this.gone(); return; }
    this.hurt = Math.max(0, this.hurt - dt); this.kick = damp(this.kick, 0, 14, dt); this.shown = Math.max(0, this.shown - dt); if (this.fac === 'V') this.folk(dt, d); else { this.look0(d); this.tgt ? this.fight(dt) : this.rest(dt, d); }
    if (!show) return; this.tr = damp(this.tr || 0, this.trr || 0, 10, dt); this.trr = 0; this.ws = damp(this.ws || 0, this.armed && this.tgt || this.walk > .3 ? 0 : Math.tanh(Math.sin(G.time * .33 + (this.phase0 || 0) * 3) * 3), 2, dt); this.reach = damp(this.reach, this.say && !this.armed ? 1 : 0, 6, dt); this.pose(dt); if (d < 15 && this.lod) this.blinking(dt, this.say ? .5 + .5 * Math.sin(G.time * 17) * Math.sin(G.time * 7.3) : 0);
  }
  // ---- 気づく ----
  look0(d) {
    if (G.time < this.seeT) return; const P = G.player, hot = this.alarm > G.time; this.seeT = G.time + (this.tgt ? .2 : .36) + Math.random() * .1;
    // 主人公。政府軍は、撃たれるまでは敵と見なさない
    let me = false; if (War.hates(this) && P.hp > 0 && G.state === 'play' && !Coop.place) { const f = Math.cos(Math.atan2(P.p.x - this.p.x, P.p.z - this.p.z) - this.yaw), r = this.tgt === P ? 60 : hot ? 48 : (f > .2 ? WHARD.see : 9) * (P.crouch > .5 ? .6 : 1); me = d < r && World.los(this.eye, P.eye); }
    if (this.tgt === P) { this.see = me; this.lost = me ? 0 : this.lost + .3; if (this.lost > WHARD.hold || P.hp <= 0) this.drop(); } else { this.see = false; this.spot = me ? this.spot + (d < 12 ? .85 : .42) * (hot ? 2 : 1) : Math.max(0, this.spot - .15); if (this.spot > .8 && (!this.tgt || d < 12 || !this.sees)) return this.engage(P); }
    if (this.tgt === P && this.see) return;
    // ほかの組織と政府軍
    if (this.quiet > G.time) return; const R = hot || this.role === 'raid' || this.tgt ? 38 : War.lull > G.time ? 8 : 21; let b = null, bs = R; for (const u of War.live) if (u.alive && u.fac !== this.fac && u.fac !== 'V') { const x = u.p.x - this.p.x, z = u.p.z - this.p.z, l = Math.hypot(x, z), f = hot || this.tgt ? 1 : Math.cos(Math.atan2(x, z) - this.yaw), s = l * (f > .1 ? 1 : 2.4) - (u === this.tgt ? 5 : 0); if (s < bs) { bs = s; b = u; } }
    if (this.tgt && this.tgt !== P) { if (!this.tgt.alive || !this.tgt.live) { this.sees = false; this.tgt = null; if (b && World.los(this.eye, b.chestP)) this.engage(b); else this.drop(); return; } this.sees = World.los(this.eye, this.tgt.chestP); this.lost = this.sees ? 0 : this.lost + .3; if (!this.sees && b && b !== this.tgt && World.los(this.eye, b.chestP)) this.engage(b); else if (this.lost > 7) this.drop(); }
    else if (b && World.los(this.eye, b.chestP)) this.engage(b);
  }
  engage(t) {
    if (this.tgt === t) return; const P = G.player, me = t === P, first = !this.tgt; this.tgt = t; this.calm = !me; this.lost = 0; this.sees = !me; this.see = me; this.spot = me ? 1 : 0; this.state = 'move'; this.repath = 0; this.burst = 0; this.shotT = rand(.35, .8); this.say = false; this.alarm = G.time + 9; if (!this.armed) this.draw(true); this.reach = 0;
    if (first) { War.call(this, t); if (this.d < 34) Sound.play('fcall', { vol: .7, pos: this.p, ref: 9, rate: rand(.9, 1.15) }); }
  }
  // 見失った、相手が倒れた。しばらく警戒してから、持ち場へ戻る
  drop() { this.tgt = null; this.see = this.sees = false; this.calm = true; this.spot = 0; this.state = 'idle'; this.path = []; this.crT = 0; this.alarm = G.time + rand(3, 6); if (this.role === 'raid' && Math.random() < .4) this.role = 'back'; }
  // ---- 撃ち合い ----
  fight(dt) {
    const P = G.player, T = this.tgt, me = T === P, tp = T.p, te = T.eye, dx = tp.x - this.p.x, dz = tp.z - this.p.z, D = Math.hypot(dx, dz), can = me ? this.see : this.sees; let sp = 0, want = Math.atan2(dx, dz);
    if (this.hp < this.maxHp * .28 && !this.ran && !me) { this.ran = 1; if (Math.random() < .45) { this.role = 'back'; this.drop(); this.alarm = G.time + 12; return; } }
    if (this.state === 'move') { const n = this.path[this.pi]; if (n) { sp = can && D < 18 ? (me ? 3.2 : 2.4) : me ? 4.7 : 3.9; const a = this.toward(n, sp, dt); if (!can) want = a; } if ((this.repath -= dt) < 0 || !n) { if (can && D < this.T.range + 12) { this.state = 'hold'; this.repath = me ? rand(1.3, 2.8) : rand(2.4, 5); this.crT = Math.random() < .45 ? 1 : 0; } else if (War.turn(this)) this.plan(tp, te, D); } }
    else if ((this.repath -= dt) < 0 || (!can && this.lost > 1.2)) { this.crT = 0; if (War.turn(this)) { this.plan(tp, te, D); this.state = 'move'; } }
    // 物かげに居つづけると、手榴弾であぶり出される
    if (me && this.no % 3 === 0 && !Lite.on) { this.ncd = (this.ncd ?? rand(4, 8)) - dt * (P.crouch > .5 || !can ? 1.7 : 1); if (this.ncd < 0 && D > 8 && D < 30 && P.hp > 0 && !G.nades.some(n => n.foe) && this.lost < 6) { this.ncd = rand(8, 13); this.toss(P.p, D); } }
    this.step(dt, sp, want); this.aim = damp(this.aim, can ? 1 : .2, 8, dt); this.aimP = damp(this.aimP, Math.atan2(te.y - .15 - this.eye.y, D), 8, dt); let dy = want - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    if (can && this.aim > .8 && Math.abs(dy) < .3 && (this.shotT -= dt) < 0) { if (this.burst <= 0) this.burst = this.T.burst[0] + rand(this.T.burst[1]) | 0; if (me) { const T0 = this.T; this.T = this.TM; this.fire(D, this.lv + 2); this.T = T0; } else this.shoot(T, D); this.shotT = --this.burst > 0 ? this.T.gap : rand(...this.T.rest) * (me ? WHARD.rest : 1.25); }
  }
  toss(q, D) { const a = new V3(this.p.x, 1.7, this.p.z), t = clamp(D / 12, .8, 1.9), v = new V3((q.x + rand(-1.4, 1.4) - a.x) / t, (q.y + .2 - a.y) / t + 4.9 * t, (q.z + rand(-1.4, 1.4) - a.z) / t); Foes.lob(a, v, t + 1.2, q); this.shown = 2.5; Sound.play('pin', { vol: .8, pos: this.p, ref: 12 }); }
  // 相手が見えて、物かげに近い場所を選ぶ
  plan(tp, te, D) { let best = -1e9, at = null, sx = null, sz = 0; /* 主人公を追うとき、2人に1人は横や背中へ回りこむ */ if (tp === G.player.p && this.no % 2) { const y = G.player.yaw; sx = -Math.sin(y); sz = -Math.cos(y); } const N = World.N; for (let i = 0; i < 9; i++) { const c = i < 6 ? World.around(this.p.x, this.p.z, 11) : World.around(tp.x, tp.z, this.T.range), q = World.pos(c), a = Math.hypot(q.x - tp.x, q.z - tp.z), m = Math.hypot(q.x - this.p.x, q.z - this.p.z); if (a < 5 || q.x < WARD.x0 - 40) continue; let cov = 0; for (const e of [1, -1, N, -N]) if (World.grid[c + e]) cov++; const s = (World.los(_q.set(q.x, 1.4, q.z), te) ? 9 : 0) + cov * 2 - m * .35 - Math.abs(a - this.T.range) * .35 + rand(3) + (sx === null ? 0 : 5 * (1 - (sx * (q.x - tp.x) + sz * (q.z - tp.z)) / (a || 1))); if (s > best) { best = s; at = q; } } if (at) this.go2(at.x, at.z); this.repath = rand(2.5, 5); }
  go2(x, z) { this.path = World.path(this.p.x, this.p.z, x, z); this.pi = 0; }
  // 道のりの次の点へ向かう速さを決める。返り値は、その向き
  toward(n, sp, dt) { const x = n.x - this.p.x, z = n.z - this.p.z, l = Math.hypot(x, z) || 1; if (l < .45) this.pi++; this.v.x = damp(this.v.x, x / l * sp, 9, dt); this.v.z = damp(this.v.z, z / l * sp, 9, dt); return Math.atan2(x, z); }
  // 足を進め、体を向ける
  step(dt, sp, want, turn = 6) {
    if (!sp) { this.v.x = damp(this.v.x, 0, 10, dt); this.v.z = damp(this.v.z, 0, 10, dt); } if (this.d < 45) for (const u of War.live) if (u !== this && u.alive) { const x = this.p.x - u.p.x, z = this.p.z - u.p.z, l = Math.hypot(x, z); if (l < .75 && l > .001) { this.v.x += x / l * 5 * dt; this.v.z += z / l * 5 * dt; } }
    const ox = this.p.x, oz = this.p.z; let mv = 0; if (sp || Math.abs(this.v.x) + Math.abs(this.v.z) > .02) { World.move(this.p, this.v.x * dt, this.v.z * dt, .28, 1.7); mv = Math.hypot(this.p.x - ox, this.p.z - oz); } if (sp && mv < sp * dt * .25) { if ((this.stuck += dt) > .8) { this.stuck = 0; this.path = []; this.repath = 0; } } else this.stuck = 0;
    this.walk = damp(this.walk, mv / Math.max(dt, 1e-3), 10, dt); const op = this.phase; this.phase += mv * 6.2832 / Gait.cycle(this.walk); if (this.d < 24 && Math.floor(op / Math.PI) !== Math.floor(this.phase / Math.PI) && mv > .004) { Sound.play('step', { vol: .5, pos: this.p, ref: 2.5 }); if (this.d < 14) FX.step(this.p, this.walk > 3); }
    if (want !== undefined) { let dy = want - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += clamp(dy * 9, -turn, turn) * dt; if (this.walk < .3) this.trr = clamp(Math.abs(dy) * 1.2, 0, .6); } this.crouch = damp(this.crouch, this.crT, 7, dt);
  }
  // 人どうしの1発。主人公を撃つときは Enemy.fire を使う
  shoot(T, D) {
    const mz = new V3(0, .004, .5).applyMatrix4(this.bones[BONE.gun].matrixWorld), hit = Math.random() < clamp(.68 - D / 62, .12, .6) * this.T.acc * (this.state === 'move' ? .55 : 1) * (T.crouch > .5 ? .75 : 1), to = T.chestP.clone(); if (!hit) { to.x += rand(-1, 1) * .9; to.y += rand(-.6, .9); to.z += rand(-1, 1) * .9; } const dir = to.sub(mz), L = dir.length(); dir.divideScalar(L || 1); this.kick = 1; this.shown = Math.max(this.shown, .4);
    const h = World.ray(mz, dir, 90), end = mz.clone().addScaledVector(dir, h ? Math.min(h.t, hit ? L : 90) : hit ? L : 70); if (this.d < 95) FX.streak.tracer(mz, end, this.fac === 'G' ? [2.6, 4.2, 1.8] : [4.6, 2.9, 1.1]);
    if (hit && (!h || h.t > L - .4)) { T.take(rand(8, 14) * WHARD.hp * this.T.dmg * (this.look.gun === 'shot' ? clamp(1.8 - D / 14, .5, 1.6) : 1), dir, this); if (this.d < 40) FX.bleed(end, dir, false, !T.alive); } else if (h && this.d < 46) { FX.impact(end, h.n, h.s, .7); FX.decal(end, h.n, .1); if (h.b?.ref) G.hitBarrel(h.b.ref, 6); } this.flash(mz, dir); War.bang(this);
  }
  flash(mz, dir) { if (this.d < 70) { FX.glow.emit({ x: mz.x, y: mz.y, z: mz.z, vx: 0, vy: 0, vz: 0, r: 7, gC: 4.5, b: 1.8, a: 1, s0: .7, s1: .32, life: .055, fin: 999 }); if (this.d < 34) FX.smoke(mz, dir, .5); } const T = this.T; Sound.play(T.snd, { vol: .95, pos: mz, ref: 9, rev: .6, rate: T.rate, block: !this.vis }); if (this.tgt === G.player) War.bang(this); }
  // ほかの組織の弾が当たった
  take(n, dir, from) { this.hp -= n; this.hurt = .28; this.alarm = G.time + 9; if (this.hp <= 0) { this.kill(dir); War.fell(this, from); if (this.d < 60) Sound.play('flesh', { vol: .8, pos: this.p, ref: 10 }); } else if (!(this.quiet > G.time) && (!this.tgt || (this.tgt !== from && Math.random() < .3 && !this.see))) this.engage(from); }
  // ---- 戦っていない間 ----
  rest(dt, d) {
    let sp = 0, want; const hot = this.alarm > G.time, P = G.player, q = this.q; this.crT = 0; this.aim = damp(this.aim, hot && this.armed ? .3 : 0, 5, dt); this.aimP = damp(this.aimP, 0, 5, dt); const n = this.path[this.pi], run = this.role === 'raid' || (this.role === 'back' && hot);
    if (n) { sp = this.role === 'raid' && this.lead?.live && Math.hypot(this.lead.p.x - this.p.x, this.lead.p.z - this.p.z) < 1.8 ? 2 : run ? 3.4 : 1.3; if (this.role === 'patrol' && d < 7 && this.fac === 'G' && Math.sin(G.time * .4 + this.no) > .6) sp = 0; else want = this.toward(n, sp, dt); }
    else if (War.turn(this)) this.next(d);
    if (!sp) { if (hot && this.hear) want = Math.atan2(this.hear.x - this.p.x, this.hear.z - this.p.z); else if (this.fac === 'G' && d < 7 && Math.abs(P.p.y) < 1.5) want = Math.atan2(P.p.x - this.p.x, P.p.z - this.p.z); else if (q && !n) want = q.yaw; else if (this.idY !== undefined) want = this.idY; }
    // 話し相手と交代でしゃべる。近くの主人公のほうへ顔を向ける
    const m = q?.pal?.u; this.say = !hot && !sp && !!m && m.alive && !m.tgt && Math.sin(G.time * .5 + q.x) > 0 === q.x < q.pal.x; if (m && !hot && !sp && !n) want = Math.atan2(m.p.x - this.p.x, m.p.z - this.p.z); if (this.d < 26) this.gaze(d < 7 ? P.p : m ? m.p : null, dt); if (this.armed && !hot && q && this.pst !== 'gun' && this.fac !== 'G' && this.t > 6 && !this.tgt) this.draw(false); this.step(dt, sp, want, 4);
  }
  // 次にすること。道を探すので、1フレームに1人だけ
  next(d) {
    const h = this.home; this.idY = undefined; if (this.role === 'raid' && this.t > 55) this.role = 'back'; if (this.role === 'raid') { const g = this.to0, r = this.rival(); if (r) { this.alarm = G.time + 12; return this.go2(r.p.x, r.p.z); } if (g && Math.hypot(g.x - this.p.x, g.z - this.p.z) > 5) return this.go2(g.x + rand(-3, 3), g.z + rand(-3, 3)); if ((this.wt = (this.wt || 0) + 1) > 3) { this.role = 'back'; this.wt = 0; } const q = World.pos(World.around(this.p.x, this.p.z, 9)); this.go2(q.x, q.z); return; }
    if (this.role === 'back') { const b = WARD.bases[this.fac], l = Math.hypot(b.x - this.p.x, b.z - this.p.z); if (l > 46) { const k = 38 / l, q = World.pos(World.near(World.cell(lerp(this.p.x, b.x, k) + rand(-6, 6), lerp(this.p.z, b.z, k) + rand(-6, 6)))); return this.go2(q.x, q.z); } if (l < 9) { this.role = 'post'; this.home = { x: this.p.x, z: this.p.z, yaw: this.yaw }; return; } return this.go2(b.x, b.z); }
    if (this.role === 'patrol') { const L = this.lead; if (L && L !== this && L.live && L.alive) { const x = L.p.x - Math.sin(L.yaw) * 2.2 + Math.cos(L.yaw) * 1.3, z = L.p.z - Math.cos(L.yaw) * 2.2 - Math.sin(L.yaw) * 1.3; if (Math.hypot(x - this.p.x, z - this.p.z) > 1.2) this.go2(x, z); else this.idY = L.yaw; return; } const R = this.route; if (!R?.length) { this.role = 'back'; return; } const g = R[this.ri = ((this.ri ?? -1) + 1) % R.length]; return this.go2(g.x, g.z); }
    const o = Math.hypot(h.x - this.p.x, h.z - this.p.z); if (o > .9 && !this.out) return this.go2(h.x, h.z); if (this.alarm > G.time) return; if (o <= .9 && !this.out && o > .15 && !this.q?.y) { this.p.x = damp(this.p.x, h.x, .5, .05); this.p.z = damp(this.p.z, h.z, .5, .05); } if ((this.idT -= .3) > 0) return; this.idT = this.out ? rand(18, 40) : rand(5, 12); this.out = !this.out && !['gate', 'desk'].includes(this.q?.k); if (this.out) { const q = World.pos(World.around(h.x, h.z, 6)); if (Math.abs(q.x - h.x) + Math.abs(q.z - h.z) < 11) this.go2(q.x, q.z); this.idY = rand(6.28); }
  }
  // 攻めこんだ先で、まだ出会っていない相手
  rival() { let b = null, bs = 60; for (const u of War.live) if (u.alive && u.role === 'raid' && u.fac !== this.fac) { const l = Math.hypot(u.p.x - this.p.x, u.p.z - this.p.z); if (l < bs) { bs = l; b = u; } } return b; }
  // ---- 住民 ----
  folk(dt, d) {
    const P = G.player, q = this.q; if (this.scare > 0 && (this.scare -= dt) <= 0) { this.scare = 0; this.mood = 'n'; this.crT = 0; this.path = []; this.post = 'idle'; } const n = this.path[this.pi]; this.mute = this.scare > 0; if (this === Talk.p) { this.walk = damp(this.walk, 0, 9, dt); return; }
    if (this.scare > 0) { this.mood = 'surprise'; if (n) { this.post = this.walk > 1 ? 'idle' : 'fear'; this.crouch = damp(this.crouch, .25, 6, dt); this.go(dt, 4); } else { this.post = 'fear'; this.crouch = damp(this.crouch, .9, 6, dt); this.walk = damp(this.walk, 0, 9, dt); } return; }
    this.crouch = damp(this.crouch, 0, 6, dt); if (n) { this.post = 'idle'; this.gaze(d < 4 ? P.p : null, dt); this.go(dt, this.sp || 1.3); return; } this.walk = damp(this.walk, 0, 9, dt); this.post = this.pst || 'idle'; const m = q?.pal?.u; this.say = d < 14 && !!m && !m.path[m.pi] && Math.sin(G.time * .5 + q.x) > 0 === q.x < q.pal.x; this.gaze(d < 4 ? P.p : m ? m.p : null, dt); this.face2(d < 2.6 ? Math.atan2(P.p.x - this.p.x, P.p.z - this.p.z) : q ? q.yaw : this.yaw, dt, 3);
    if ((this.idT -= dt) < 0 && War.turn(this)) { this.idT = q?.k === 'wait' ? rand(7, 13) : rand(14, 34); War.stroll(this); }
  }
  panic(p) { if (this.scare > 0 && this.path[this.pi]) { this.scare = Math.max(this.scare, 7); return; } this.scare = rand(8, 13); this.say = false; let b = null, bs = -1e9; for (const s of WARD.spots) if (s.fac === 'V' && !s.bad && (s.k === 'in' || s.k === 'home')) { const a = Math.hypot(s.x - this.p.x, s.z - this.p.z); if (a > 34) continue; const v = Math.hypot(s.x - p.x, s.z - p.z) - a * 1.2 + (s.k === 'in' ? 9 : 0) - (s.to > G.time ? 14 : 0); if (v > bs) { bs = v; b = s; } } if (b) { b.to = G.time + 14; this.go2(b.x + rand(-1, 1), b.z + rand(-1, 1)); } }
}

const War = {
  on: false, all: [], live: [], fights: [], wanted: 0, tt: 0, next: 0, hold: {}, n: 0,
  hates(u) { return u.fac === 'G' ? this.wanted > G.time : u.fac !== 'V'; },
  // 重い考えごとは、1フレームに1人ずつ
  turn(u) { if (this.took === G.time) return false; this.took = G.time; return true; },
  get cap() { return Lite.on || Gfx.lite ? { f: 9, v: 4, sk: 3, each: 4 } : { f: 15, v: 7, sk: 5, each: 5 }; },
  // 体を1人ずつ作る。奥へ向かう間に終わる
  make() { const c = this.cap, L = [...'GABCDV'].map(f => [f, this.all.filter(u => u.fac === f).length, f === 'V' ? c.v : f === 'G' ? c.each + 1 : c.each]), q = L.filter(l => l[1] < l[2]).sort((a, b) => a[1] - b[1])[0]; if (!q) { this.ready = 1; return; } if (WBody.on) { const W = WLOOK[q[0]], F = W[q[1] % W.length].n.f; if (F.cut !== 'none' && !WKao.hairs[F.cut]) return void WKao.hair(F.cut); if (!F.G3) return void (F.G3 = WKao.bones(F.s || 'm', F.g)); } /* 髪、顔、体を別のコマに分けて作る */ const u = new Fighter(q[0], q[1]); this.all.push(u); if (u.nb) { const W = []; u.root.traverse(o => { if (o.material) W.push(o); }); Warm.make(W); G.R.initTexture(WBody.T[u.look.n.t || 'w' + u.look.n.b]); } /* 出会う前に、材質の計算と絵の送りを済ませる */ },
  free(f) { return this.all.find(u => u.fac === f && !u.live); },
  put(f, x, z, yaw, role, o) { const u = this.free(f); if (!u) return null; u.come(x, z, yaw, role, o); if (!this.live.includes(u)) this.live.push(u); return u; },
  // 主人公から見えない場所か
  hid(x, z, near = 16) { const P = G.player, C = G.camera.matrixWorld.elements, dx = x - P.p.x, dz = z - P.p.z, d = Math.hypot(dx, dz); if (d < near) return false; if (d > 100) return true; if (d > 30 && (-(x - C[12]) * C[8] - (z - C[14]) * C[10]) / d < .1) return true; return !World.los(G.camera.position, _d.set(x, 1.5, z)) && !World.los(G.camera.position, _q.set(x, .7, z)); },
  // ---- 区域への出入り ----
  start() { this.on = true; this.next = G.time + rand(16, 28); this.fights = []; this.turnHold(); if (!this.seen) this.seen = 1; const S = WARD.spots; if (!this.tied) { this.tied = 1; for (const [b, x, z] of WHANG) { const p = World.pos(World.near(World.cell(x, z))), a = Math.random() * 6.28, q = World.pos(World.near(World.cell(p.x + 1.6, p.z + .6))); for (const [k, t] of [[p, a], [q, a + 3]]) S.push({ x: k.x, z: k.z, yaw: t, k: 'chat', fac: 'N', b, hg: 1 }); } for (const s of S) { const c = World.cell(s.x, s.z); if (World.grid[c]) { const p = World.pos(World.near(c)); if (Math.hypot(p.x - s.x, p.z - s.z) < 3) { s.x = p.x; s.z = p.z; } else s.bad = 1; } } for (const s of S) if (['chat', 'deal', 'base', 'wait'].includes(s.k)) s.pal = S.find(o => o !== s && o.k === s.k && o.fac === s.fac && Math.hypot(o.x - s.x, o.z - s.z) < 3.4) || null; } },
  // 決まった持ち主のいない街区は、来るたびに顔ぶれが変わる
  turnHold() { for (const b of WARD.blocks) if (b.fac === 'N') { const a = pick(WGANG), c = pick(WGANG.filter(f => f !== a)); this.hold[b.id] = [a, c]; } this.hT = G.time + 420; },
  own(b) { return b ? b.fac === 'N' ? this.hold[b.id]?.[0] || 'A' : b.fac : 'G'; },
  stop() { this.on = false; for (const u of this.live) u.gone(); this.live = []; this.fights = []; this.cars?.(0); this.wanted = 0; this.huT = undefined; },
  // ---- 毎フレーム ----
  tick(dt) {
    const P = G.player.p, x = P.x, k = Fz.key, near = (k === 'f_war' || (k === 'f_seal' && x > 1176)) && Roam.on && !Base.on; if (k === 'f_seal' || k === 'f_war') { if (!this.ready && (this.mk = (this.mk || 0) - dt) < 0 && (!WBody.on || (WBody.want(), WBody.ready))) { this.mk = k === 'f_war' ? .06 : .16; this.make(); } } else { if (this.on) this.stop(); if (this.wb && WBody.ready) { this.wb = 0; WBody.rest2(); } if (Lite.on && this.fat) { this.fat = 0; for (const u of this.all) u.sleep(); } /* 超軽量では、街を離れたら体を手放す */ return; } if (!near) { if (this.on) this.stop(); return; } if (!this.on) { this.start(); this.fat = this.wb = 1; }
    for (const u of this.live) { if (u.live && !u.root.visible) u.gone(); if (u.fac === 'V') u.update(dt); } if (this.live.some(u => !u.live)) this.live = this.live.filter(u => u.live);
    this.apart(dt); if ((this.tt -= dt) < 0) { this.tt = .32; if (WBody.ready) this.live.slice().sort((a, b) => a.d - b.d).forEach((u, i) => u.low = i > 6); /* 細かい顔は、近い7人まで */ this.people(P); this.watch(P); this.hunt(P); } this.move?.(dt); if (this.ui) this.ui(dt, P);
  },
  // 同じ場所に重なって立たない
  apart(dt) {
    const L = this.live, m = 2.2 * dt, mv = (u, x, z) => { for (const [h, k] of [[x, z], [z, -x], [-z, x]]) { const a = u.p.x + h, b = u.p.z + k; if (!World.grid[World.cell(a + h * 3, b + k * 3)] && !World.grid[World.cell(a, b)]) { u.p.x = a; u.p.z = b; return; } } }; for (let i = 0; i < L.length; i++) { const u = L[i]; if (!u.alive) continue; for (let j = i + 1; j < L.length; j++) { const v = L[j]; if (!v.alive) continue; let x = u.p.x - v.p.x, z = u.p.z - v.p.z; if (x > .8 || x < -.8 || z > .8 || z < -.8) continue; let l = Math.hypot(x, z); if (l > .8) continue; if (l < .02) { x = Math.sin(i * 2.4); z = Math.cos(i * 2.4); l = 1; } const k = Math.min(m, .4) / l; mv(u, x * k, z * k); mv(v, -x * k, -z * k); } }
  },
  // 持ち場に人を出し、離れた人を片づける
  people(P) {
    const c = this.cap, L = this.live, F = L.filter(u => u.fac !== 'V'), posts = F.filter(u => u.q).length, V = L.length - F.length; for (const u of L) { const d = Math.hypot(u.p.x - P.x, u.p.z - P.z); if ((d > 92 || (d > 70 && !u.tgt) || (d > 46 && u.role === 'back' && !u.tgt)) && this.hid(u.p.x, u.p.z)) u.gone(); }
    const S = WARD.spots, seek = ok => { let b = null, bs = 66; for (const s of S) { if (s.bad || s.u || s.cd > G.time || !ok(s)) continue; const d = Math.hypot(s.x - P.x, s.z - P.z) + (s.k === 'gate' ? -4 : 0) + (s.j ||= Math.random() * 12); if (d > bs || d < 12) continue; b = s; bs = d; } return b && this.hid(b.x, b.z, 14) ? b : (b && (b.cd = G.time + 1.5), null); };
    const cnt = {}; for (const u of F) if (u.q) cnt[u.q.b] = (cnt[u.q.b] || 0) + 1; if (posts < c.f - c.sk && F.length < c.f) { const s = seek(s => s.fac !== 'V' && (cnt[s.b] || 0) < (WARD.blocks.find(b => b.id === s.b)?.n || 4) + (s.k === 'gate' ? 2 : 0)); if (s) { const f = s.fac === 'N' ? this.hold[s.b][s.x > 1335 || s.z > 90 ? 1 : 0] : s.fac, u = this.put(f, s.x, s.z, s.yaw, 'post', { pst: f === 'G' ? 'gun' : pick(WPOST[s.k] || ['gun']) }); if (u) { u.q = s; s.u = u; u.draw(u.pst === 'gun'); } } }
    if (V < c.v) { const s = seek(s => s.fac === 'V'); if (s) { const u = this.put('V', s.x, s.z, s.yaw, 'post', { pst: pick(WPOST[s.k]), sp: rand(1.1, 1.5), idT: rand(4, 26) }); if (u) { u.q = s; s.u = u; if (this.loud > G.time) u.panic(this.loudP); } } }
    // 見回り。政府軍は大通りを、組織は自分の縄張りの通りを歩く
    if (F.length < c.f - 1 && !(this.ptT > G.time)) { this.ptT = G.time + rand(9, 18); const army = !F.some(u => u.role === 'patrol' && u.fac === 'G'), b = WARD.block(P.x, P.z), f = army && !(b && b.fac === 'C') ? 'G' : this.own(b); if (F.some(u => u.role === 'patrol' && u.fac === f)) return; const R = this.route(f, P); if (R.length > 1) { const s = R.find(q => this.hid(q.x, q.z, 26) && Math.hypot(q.x - P.x, q.z - P.z) < 74); if (s) { const i = R.indexOf(s), r = [...R.slice(i), ...R.slice(0, i)], a = this.put(f, s.x, s.z, 0, 'patrol', { route: r, ri: 0 }), g = a && World.pos(World.near(World.cell(s.x + 1.4, s.z + 1.4))), m = a && this.put(f, g.x, g.z, 0, 'patrol', { lead: a }); if (m) a.lead = a; } } }
  },
  route(f, P) { const L = [], add = (x, z) => { const q = World.pos(World.near(World.cell(x, z))); if (Math.hypot(q.x - P.x, q.z - P.z) < 88) L.push(q); }; if (f === 'G') { for (const [x, z] of [[1262, -8], [1300, -7], [1340, -7], [1371, -8], [1284, -30], [1295, 30], [1284, 52], [1330, 52], [1366, 58], [1250, 58], [1230, 58], [1284, 90], [1296, 128], [1250, 137], [1390, -8], [1430, -8], [1392, 52]]) add(x, z); } else for (const b of WARD.blocks) if (this.own(b) === f || (b.fac === 'N' && this.hold[b.id].includes(f))) for (const [u, v] of [[.06, .1], [.5, .06], [.94, .12], [.94, .55], [.9, .94], [.5, .95], [.08, .9], [.06, .5]]) add(lerp(b.x0, b.x1, u), lerp(b.z0, b.z1, v)); if (L.length < 2) return L; const s = L[Math.random() * L.length | 0], R = [s], T = new Set(L.filter(q => q !== s)); while (T.size && R.length < 6) { const e = R[R.length - 1]; let b = null, bs = 1e9; for (const q of T) { const d = Math.hypot(q.x - e.x, q.z - e.z) + Math.random() * 14; if (d < bs) { bs = d; b = q; } } T.delete(b); R.push(b); } return R; },
  // ---- 抗争 ----
  // 銃声の場所をまとめ、終わった戦いを消す。間をおいて、新しい戦いを起こす
  watch(P) {
    const had = this.fights.length; this.fights = this.fights.filter(f => G.time - f.at < 6); if (had && !this.fights.length) this.lull = G.time + rand(24, 45); // 撃ち合いのあとは、しばらく静かになる
    if (this.hT < G.time && !this.fights.length) this.turnHold(); if (this.wanted && this.wanted < G.time) { this.wanted = 0; G.feed('政府軍の警戒が解けた'); for (const u of this.live) if (u.fac === 'G' && u.tgt === G.player) u.drop(); }
    for (const f of this.fights) if (G.time - f.t0 > 27 && !f.over && !f.s.has('me')) { f.over = 1; const N = {}; for (const u of this.live) if (u.alive && u.fac !== 'V' && Math.hypot(u.p.x - f.x, u.p.z - f.z) < 40) N[u.fac] = (N[u.fac] || 0) + u.hp; const w = Object.keys(N).sort((a, b) => N[b] - N[a])[0]; for (const u of this.live) if (u.alive && u.fac !== 'V' && u.tgt && u.tgt !== G.player && Math.hypot(u.p.x - f.x, u.p.z - f.z) < 40) { if (u.fac !== w) { u.role = 'back'; if (u.q) { u.q.cd = G.time + 60; u.q.u = null; u.q = null; } } u.quiet = G.time + (u.fac === w ? 9 : 16); u.drop(); } } // 長引いたら、押されたほうが引きあげる
    if (this.raidOn) { if (this.fights.length) this.raidOn = Math.max(this.raidOn, G.time + 8); if (this.help && this.help.t < G.time) { this.aid(this.help); this.help = null; } if (this.raidOn < G.time) { this.raidOn = 0; this.next = G.time + rand(45, 95); } } else if (this.next < G.time && !Heat.on && G.state === 'play') { this.next = G.time + 5; this.raid(P); }
  },
  bang(u) { const f = this.fights.find(f => Math.hypot(f.x - u.p.x, f.z - u.p.z) < 34), t = u.tgt === G.player ? 'me' : u.tgt?.fac; if (f) { f.at = G.time; f.n++; f.s.add(u.fac); if (t) f.s.add(t); f.x = lerp(f.x, u.p.x, .06); f.z = lerp(f.z, u.p.z, .06); } else this.fights.push({ x: u.p.x, z: u.p.z, at: G.time, t0: G.time, n: 1, s: new Set([u.fac, t].filter(Boolean)) }); if ((this.bT || 0) < G.time) { this.bT = G.time + .6; this.scare(u.p, 40); } },
  // 主人公を狩りに来る。縄張りに長くいると、見えない所から3人組が近づく。政府軍の街区にいる間は来ない
  hunt(P) {
    if (!(this.huT ??= G.time + rand(20, 35)) || this.huT > G.time || G.state !== 'play' || Coop.place || Heat.on) return; const b = WARD.block(P.x, P.z), f = b && this.own(b); this.huT = G.time + 8; if (!b || f === 'G' || this.live.some(u => u.tgt === G.player)) return; const room = this.cap.f + 2 - this.live.filter(u => u.fac !== 'V').length; if (room < 2) return;
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, r = rand(24, 40), q = World.pos(World.near(World.cell(P.x + Math.sin(a) * r, P.z + Math.cos(a) * r))); if (q.x < WARD.x0 + 2 || !this.hid(q.x, q.z, 20)) continue; let L = null, n = 0; for (let k = 0; k < Math.min(Lite.on ? 2 : 3, room); k++) { const p = World.pos(World.near(World.cell(q.x + (k % 2) * 1.6, q.z + (k > 1 ? 1.6 : 0)))), u = this.put(f, p.x, p.z, Math.atan2(P.x - p.x, P.z - p.z), 'raid', { to0: G.player.p, alarm: G.time + 40 }); if (!u) break; L ||= u; u.lead = L; n++; } if (n) { this.huT = G.time + rand(50, 85); if (Math.random() < .7) Sound.play('fcall', { vol: .8, pos: q, ref: 14, rate: .85 }); } return; }
  },
  // 2つの勢力を、見えない所からぶつける
  raid(P) {
    const c = this.cap, room = c.f + 1 - this.live.filter(u => u.fac !== 'V').length; if (room < 4 && !this.live.some(u => !u.tgt && u.role === 'patrol')) return; let at = null; for (let i = 0; i < 14 && !at; i++) { const a = Math.random() * 6.283, r = rand(26, 58), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r, b = WARD.block(x, z); if (!b || x > WARD.x1 - 8) continue; const q = World.pos(World.near(World.cell(x, z))); if (PLACES.some(p => q.x > p.x0 && q.x < p.x1 && q.z > p.z0 && q.z < p.z1)) continue; at = { ...q, b }; } if (!at) return;
    const b = at.b, h = b.fac === 'N' ? this.hold[b.id] : [b.fac, null], f1 = h[0], f2 = h[1] && Math.random() < .7 ? h[1] : f1 === 'G' ? pick(WGANG) : Math.random() < .3 ? 'G' : pick(WGANG.filter(f => f !== f1)), n = Math.min(Lite.on ? 2 : 3, room >> 1), base = Math.random() * 6.283; let ok = 0;
    [f1, f2].forEach((f, s) => { for (let i = 0; i < 10; i++) { const a = base + s * Math.PI + rand(-.7, .7), r = rand(12, 24), q = World.pos(World.near(World.cell(at.x + Math.sin(a) * r, at.z + Math.cos(a) * r))); if (q.x < WARD.x0 + 2 || !this.hid(q.x, q.z, 22)) continue; let L = null; for (let k = 0; k < n; k++) { const p = World.pos(World.near(World.cell(q.x + (k % 2) * 1.6, q.z + (k > 1 ? 1.6 : 0)))), u = this.put(f, p.x, p.z, Math.atan2(at.x - p.x, at.z - p.z), 'raid', { to0: at, alarm: G.time + 30 }); if (!u) break; L ||= u; u.lead = L; ok |= 1 << s; } break; } });
    if (ok !== 3) return; this.raidOn = G.time + 26; if (f1 !== 'G' && f2 !== 'G' && Math.random() < .55) this.help = { ...at, t: G.time + rand(12, 20) };
  },
  // 政府軍が駆けつける
  aid(at) { if (this.carAid?.(at)) return; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, q = World.pos(World.near(World.cell(at.x + Math.sin(a) * 26, at.z + Math.cos(a) * 26))); if (q.x < WARD.x0 + 2 || !this.hid(q.x, q.z, 24)) continue; for (let k = 0; k < 2; k++) this.put('G', q.x + k * 1.2, q.z, 0, 'raid', { to0: at, alarm: G.time + 30 }); return; } },
  // 仲間に知らせる
  call(u, t) { for (const o of this.live) if (o !== u && o.alive && o.fac === u.fac && Math.hypot(o.p.x - u.p.x, o.p.z - u.p.z) < (t === G.player ? WHARD.call : 17)) { o.alarm = G.time + 9; o.hear = { x: t.p.x, z: t.p.z }; if (t !== G.player) continue; o.spot = Math.max(o.spot, .75); if (!o.tgt) { o.go2(t.p.x + rand(-6, 6), t.p.z + rand(-6, 6)); } } },
  // 主人公の銃声。組織は身構え、住民は逃げる
  hear(p, r) { if (!this.on) return; for (const u of this.live) if (u.alive && u.fac !== 'V' && !u.tgt && Math.hypot(u.p.x - p.x, u.p.z - p.z) < r) { u.alarm = G.time + 7; u.hear = { x: p.x, z: p.z }; if (this.hates(u)) u.spot = Math.max(u.spot, .45); } this.scare(p, r + 8); },
  scare(p, r) { this.loud = G.time + 6; this.loudP = { x: p.x, z: p.z }; for (const u of this.live) if (u.fac === 'V' && u !== Talk.p && Math.hypot(u.p.x - p.x, u.p.z - p.z) < r) u.panic(p); },
  // 主人公が撃った相手
  struck(e) { if (e.fac === 'G') { if (!this.wanted) { G.banner('政府軍を敵に回した', '離れて待てば、警戒は解ける'); Sound.play('bolt', { vol: .5 }); } this.wanted = G.time + 70; } if (e.tgt !== G.player) e.engage(G.player); else { e.alarm = G.time + 9; e.lost = 0; } },
  fell(u, by) { if (u.q) { u.q.cd = G.time + rand(80, 150); u.q.u = null; u.q = null; } u.role = 'dead'; u.see = u.sees = false; u.calm = true; if (by === G.player) { Life.stat('warK'); this.kd = (this.kd || 0) + 1; } },
  // 住民の次の行き先。近くの持ち場へ歩く。検問の前では立ち止まる
  stroll(u) { const L = WARD.spots.filter(s => s.fac === 'V' && !s.u && !s.bad && s !== u.q && Math.hypot(s.x - u.p.x, s.z - u.p.z) < 46); if (!L.length) return; const s = pick(L); if (u.q) u.q.u = null; u.q = s; s.u = u; u.pst = pick(WPOST[s.k]); u.go2(s.x, s.z); if (u.path.length > 90) { u.path = []; } },
};
// ---- ほかの仕組みとのつなぎ ----
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(Fz, 'tick', function (g, dt, now) { g(dt, now); if (!now) War.tick(dt); });
  wrap(Roam, 'alert', function (g, p, r) { War.hear(p, r); g(p, r); });
  wrap(Roam, 'arrive', function (g, q) { if (War.on) War.stop(); g(q); });
  wrap(Folk, 'near', function (g, P) { const b = g(P); if (b || !War.on) return b; let r = null, bs = 2.6; for (const u of War.live) if (u.fac === 'V' && !u.mute) { const d = Math.hypot(u.p.x - P.x, u.p.z - P.z); if (d < bs) { bs = d; r = u; } } return r; });
}
