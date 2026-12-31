// 試着：衣装を立体のまま着せて、専用の待機モーションを動かして見せる。ガチャとキャラクター画面で使う
// 街を歩く体（Guest）をそのまま使うので、動きは街と同じ。描き方は Spin と同じで、ゲームの描画器で描いて2Dの画面へ写す。形は見せている1着だけを作る
class Model extends Guest {
  static make(k) { const now = Skin.now, head = Hero.head; try { Skin.now = k; Hero.head = Hero.makeHead(); const m = new Model(); m.head0 = Hero.head; m.stage = 1; Object.assign(m.q, { time: 0, safe: true }); m.q.player.hurtT = 9; m.q.gun.cur = Coop.arm(ITEM.p0); m.hol = 1; m.root.visible = true; return m; } finally { Skin.now = now; Hero.head = head; } }
  turn(a) { this.byaw = a; this.q.player.yaw = a - Math.PI; }
  tick(dt) { this.q.time += dt; super.tick(dt); }
}
const Fitting = {
  W: 300, H: 400, k: null, m: null, host: null, on: false,
  get cv() { return this._c ||= Object.assign(document.createElement('canvas'), { className: 'ficv' }); },
  // host には、先に止まった絵を入れておく。立体が描けたら入れ替わる
  mount(host, k) {
    if (!host) return this.stop(); if (this.k !== k || !this.on) { this.free(); this.k = k; this.yaw = .32; this.vy = 0; this.t = 0; [this.W, this.H] = this.cine ? G.W < G.H ? [400, Math.min(900, Math.round(400 * G.H / G.W))] : [Math.min(900, Math.round(400 * G.W / G.H)), 400] : k.slot === 'bike' ? G.state === 'auction' ? [560, 300] : [400, 300] : [300, 400]; } this.host = host; const c = this.cv, s = Gfx.lite ? 1 : 2; if (c.width !== this.W * s || c.height !== this.H * s) { c.width = this.W * s; c.height = this.H * s; } c.style.opacity = this.m ? 1 : 0; host.append(c); host.classList.toggle('live', !!this.m); if (this.m) this.draw(0); if (!this.on) { this.on = true; this.last = 0; this.lost = 0; requestAnimationFrame(n => this.loop(n)); }
  },
  free() { const m = this.m; this.m = null; this.k = null; this.S = null; this.host?.classList.remove('live'); if (!m) return; if (m.bike) return m.free(); m.guns = {}; m.hold.clear(); Skin.free(m.root); },
  stop() { if (!this.on && !this.m) return; this.on = false; this.free(); this.host = null; this.grab = null; if (this._c) { this._c.width = this._c.height = 0; this._c.remove(); } if (Link.is(G.state)) Thumb.back(); },
  loop(n) {
    if (!this.on) return; requestAnimationFrame(q => this.loop(q)); if (!this.host?.isConnected || !this.host.offsetParent) { if (++this.lost > 20) this.stop(); return; } this.lost = 0; if (document.hidden || !(Link.solid || G.state === 'auction') || (!$('reveal').hidden && !this.cine)) { this.last = 0; return; }
    const ms = this.last ? n - this.last : 50; if (ms < (Gfx.lite ? 45 : 30)) return; this.last = n; this.draw(Math.min(.06, ms / 1000));
  },
  draw(dt) {
    if (!this.m && Mdl.busy(this.k)) return; if (!this.m) { this.m = this.k.slot === 'bike' ? Bike.model(this.k) : Model.make(this.k); this.S = Thumb.stage(); this.S.add(this.m.root); if (this.k.run) this.S.add(Bike.night(this.k.run)); } const m = this.m; if (!this.grab) { if (m.bike && !this.k.run && !Gfx.lite && G.opt.fxs) this.yaw += dt * .45; this.yaw += this.vy * dt; this.vy *= Math.exp(-dt * 3.4); } m.turn(this.yaw); m.tick(dt); const c = this.cam ||= new THREE.PerspectiveCamera(27.5, this.W / this.H, .05, 60); c.aspect = this.W / this.H; c.updateProjectionMatrix(); if (m.bike) { const r = this.k.run, d = r ? 1.18 : G.state === 'auction' ? this.k.code?.[11] ? .98 : .8 : 1, x = r ? -1.05 : 0; c.position.set(x, 1.25 * d, 4.5 * d); c.lookAt(x, this.k.code?.[11] ? .82 : .6, 0); } else { c.position.set(0, 1.36, 4.5); c.lookAt(0, 1.18, 0); } this.cine?.(c, dt); c.updateMatrixWorld();
    Thumb.frame(this.W, this.H, Gfx.lite ? 1 : 2, () => Post.render(G.R, this.S, c), this.cv.getContext('2d')); Thumb.off = 1; if (!this.host.classList.contains('live')) { this.host.classList.add('live'); this.cv.style.opacity = 1; }
  },
  init() {
    const c = this.cv; c.addEventListener('pointerdown', e => { if (this.grab) return; this.grab = { id: e.pointerId, x: G.pt(e).x, t: e.timeStamp }; this.vy = 0; try { c.setPointerCapture(e.pointerId); } catch (x) {} }); c.addEventListener('pointermove', e => { const g = this.grab; if (!g || g.id !== e.pointerId) return; const x = G.pt(e).x, d = (x - g.x) * .012; this.yaw += d; this.vy = lerp(this.vy, d / Math.max(.004, (e.timeStamp - g.t) / 1000), .4); g.x = x; g.t = e.timeStamp; }); const up = e => { if (this.grab?.id !== e.pointerId) return; if (e.timeStamp - this.grab.t > 90) this.vy = 0; this.vy = clamp(this.vy, -9, 9); this.grab = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  },
};
