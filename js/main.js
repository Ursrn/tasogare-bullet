// ゲーム本体：操作、プレイヤー、依頼の進行、HUD
const $ = id => document.getElementById(id);
const SAVE = 'dustfront.v1';
// 街の上に重ねる画面。この中の指は、視点の操作に使わずそのまま届ける（スクロールできるように）
const OVER = '.panel,#vaq,#dos,#tl,#muster';
const G = {
  time: 0, state: 'home', mission: ENDLESS, mods: null, touch: matchMedia('(pointer:coarse)').matches, enemies: [], moveAmt: 0, trauma: 0, inSun: true,
  opt: { sens: 1, vol: .9, assist: true, oldAim: false, auto: false, rotate: true, blood: true, fxs: !matchMedia('(prefers-reduced-motion:reduce)').matches, dmg: true, talk: true, mark: true, signs: true, tps: true, bgm: .55, best: 0 },
  input: { x: 0, y: 0, fire: false, ads: false, pressed: false, lx: 0, ly: 0, keys: {} },
  player: { p: new V3(0, 0, 30), v: new V3(), eye: new V3(0, 1.65, 30), yaw: 0, pitch: 0, hp: 100, crouch: 0, crT: 0, sprint: 0, walk: 0, air: false, vy: 0, hurtT: 9, h: 1.65 },

  init() {
    Hunter.load(); Skin.init(); Dmg.init(); try { Object.assign(this.opt, JSON.parse(localStorage.getItem(SAVE) || '{}')); } catch (e) {}
    const R = this.R = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance' });
    R.toneMapping = THREE.NoToneMapping; Post.init(R); R.shadowMap.enabled = true; R.shadowMap.type = this.touch ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; R.autoClear = false;
    this.pr = this.prMax = Math.min(devicePixelRatio || 1, this.touch ? 1.8 : 2); if (!this.touch) this.pr = this.prMax = Math.max(1.4, this.pr);
    const S = this.scene = new THREE.Scene(), sun = this.sunDir = new V3(-.6, .42, -.5).normalize(); S.fog = new THREE.FogExp2(new THREE.Color(.62, .36, .52), .0095);
    this.camera = new THREE.PerspectiveCamera(74, 1, .05, 600); this.camera.rotation.order = 'YXZ'; S.add(this.camera);
    const sky = World.sky(S, sun, S.fog.color); for (const k in TIMES.dusk) if (World.skyM.uniforms[k]?.value?.isColor) World.skyM.uniforms[k].value.copy(TIMES.dusk[k]); const pm = new THREE.PMREMGenerator(R), es = new THREE.Scene(); es.add(sky); const env = pm.fromScene(es, .03).texture; S.environment = env; S.add(sky);
    const L = this.sun = new THREE.DirectionalLight(0xffc090, 4.4); S.add(this.hemi = new THREE.HemisphereLight(0xb0c0ff, 0xd8a090, 1.9)); L.castShadow = true; const q = this.shR = 27, n = this.touch ? 1536 : 2560; L.shadow.mapSize.set(n, n); Object.assign(L.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 170 }); L.shadow.bias = -.0006; L.shadow.normalBias = .035; S.add(L, L.target);
    Gfx.init(); FX.init(S, sun); Arms.init(); World.build(S, this.touch); Term.init(); TUI.init(); Env.init();
    S.traverse(o => { if (o.material?.isMeshStandardMaterial) o.material.envMapIntensity = 1.35; }); FX.blood.material.envMapIntensity = .35;
    Enemy.geo = [0, 1, 2, 3, 4, 5].map(n => slim(suitGeo(n))); const em = Toon.mat({ map: Tex.wool().map }, { flat: 1, rim: 1, spec: 0, kd: 'v', key: 'foe' }); for (let i = 0; i < 7; i++) { const e = new Enemy(i % 3, em); e.base = i % 3; this.enemies.push(e); S.add(e.root); }
    const bs = this.bossE = new Enemy(3, em); bs.isBoss = true; this.enemies.push(bs); S.add(bs.root); Aim.init(S);
    // ホーム画面に立つ主人公
    const hu = this.hunter = Hero.build(); hu.root.position.set(5.2, 0, -3); hu.root.rotation.y = .3; S.add(hu.root);
    const gb = new Builder(); gb.add('m', new THREE.SphereGeometry(.034, 14, 12), xf(0, 0, 0, 0, 0, 0, 1, 1.15, 1), 0x4a4f33); gb.add('m', Cyl(.013, .016, .03, 10), xf(0, .045, 0), 0x8a8a80); gb.add('m', Box(.012, .055, .008), xf(.022, .03, 0, 0, 0, .25), 0x8a8a80); this.nadeG = gb.geometry('m', 10); this.nadeM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .3 }); this.nades = [];
    this.gun = new Arsenal(env, sun); City.dress(S); Folk.init(em); Cyber.init(); this.body = new Walker(em); S.add(this.body.root);
    Gfx.apply(); this.resize(); addEventListener('resize', () => this.resize()); visualViewport?.addEventListener('resize', () => this.resize());
    { const m = World.siteM = new THREE.Mesh(new THREE.RingGeometry(7.1, 7.5, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: .8, depthWrite: false, fog: false })); m.visible = false; S.add(m); } this.bind(); this.ui(); Talk.init(); Shop.init(); Play.init(); Home.init(); Market.init(); Heal.init(); Sets.init(); Deco.init(); Range.init(); Hall.init(); Muster.init(); Race.init(); Base.init(); Pad.init(); Guide.init(); Net.init(); Env.set(Life.look(), 'clear', true); this.newRun(); Link.init(); Bank.init(); Fresh.init(); this.enter();
  },

  // 起動したら、そのまま街から始める。保存データがあれば前にいた場所へ、なければ中央繁華街へ
  enter() {
    this.boot = true; Roam.spawn(Hunter.s.at); try { Roam.start(); } finally { this.boot = false; } this.tick(.016); Warm.first(); this.up = true; /* ここまでは、街に出る前の絵を描かない */ this.render(); Warm.reset();
    if (Hunter.bad) this.later(2.2, () => this.banner('新しく始めます', 'セーブデータを読めなかったため、控えを残しました')); else if (Roam.job) this.later(2.2, () => Roam.job && this.banner(Roam.job.title, '受けていた仕事を続ける'));
    if (!Hunter.s.how) Home.how(() => this.release()); else if (!this.touch) this.feed('画面をクリックすると視点を動かせます');
  },
  // 街や依頼の途中で、世界を止めておくとき
  held() { return this.state === 'pause' || this.still() || (this.state === 'play' && !$('how').hidden); },

  // ---- 画面。縦持ちでは表示を90度回し、端末を横にして遊べる ----
  resize() {
    if (this.touch && Net.typing()) return;
    const W = innerWidth, H = innerHeight, rot = this.rot = this.touch && this.opt.rotate && H > W, w = this.W = rot ? H : W, h = this.H = rot ? W : H, s = $('app').style;
    s.width = w + 'px'; s.height = h + 'px'; s.transform = rot ? `translateX(${W}px) rotate(90deg)` : 'none'; document.body.classList.toggle('tall', h > w); document.body.classList.toggle('rot', rot); document.body.classList.toggle('touch', this.touch);
    Thumb.off = 0; this.fit(w, h, this.pr); this.camera.aspect = this.gun.cam.aspect = w / h; this.camera.updateProjectionMatrix(); Pad.apply(); if (this.up && this.held() && !Link.solid) this.render();
  },
  // 描く大きさを変える。同じ大きさなら、画面のメモリを取り直さない
  fit(w, h, k) { const c = this.R.domElement, z = `${w},${h},${k}`; if (z === this.fz && c.width === Math.floor(w * k)) return; this.fz = z; this.R.setDrawingBufferSize(w, h, k); Post.size(w, h, k); },
  menu() { return !['play', 'pause', 'dying', 'talk'].includes(this.state); },
  still() { return ['missions', 'gacha', 'gear', 'map', 'bed', 'profile', 'database', 'shop', 'deco', 'report', 'arcade', 'term', 'range', 'hall', 'forge', 'auction', 'newyear', 'race', 'base', 'tale', 'pad', 'photo'].includes(this.state) || Link.is(this.state); }, // 背景を動かさない画面
  pt(e) { return this.rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY }; },

  bind() {
    const I = this.input, app = $('app'), look = new Map(); let stick = null;
    const TAPS = '[data-b],#act,#lkpop,#fresh,#offer [data-o]', over = (b, e) => { const r = b.getBoundingClientRect(), m = 6; return r.width > 0 && e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; };
    for (const t of ['touchstart', 'touchmove', 'gesturestart', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(t, e => { if (this.state === 'play' && !e.target.closest(OVER)) e.preventDefault(); }, { passive: false });
    const setT = () => { if (!this.touch) { this.touch = true; this.resize(); } };
    app.addEventListener('pointerdown', e => {
      Sound.init(); if (this.state !== 'play' || e.target.closest(OVER)) return; if (e.pointerType === 'touch') setT();
      const btn = e.target.closest(TAPS); if (btn && e.pointerType !== 'mouse') { const now = ['fire', 'jump', 'dodge', 'knife', 'gas', 'brake', 'drift'].includes(btn.dataset.b); if (now) this.press(btn.dataset.b, true, btn); else btn.classList.add('dn'); look.set(e.pointerId, { ...this.pt(e), b: btn, act: btn.id === 'act' && Roam.act?.id, tap: !now, still: !btn.matches('#bf,#ba') }); /* tap: 離したときに効くボタン。still: 押している間は視点を動かさないボタン */ try { app.setPointerCapture(e.pointerId); } catch (x) {} return; }
      if (e.pointerType === 'mouse') { if (!document.pointerLockElement && !this.noLock) { this.lock(); } if (e.button === 0) { if (this.nadeOn) this.throwNade(); else I.fire = I.pressed = true; } if (e.button === 2) { if (this.nadeOn) Aim.ready(false); else I.ads = true; } this.drag = this.noLock; return; }
      const p = this.pt(e); try { app.setPointerCapture(e.pointerId); } catch (x) {}
      if (p.x < this.W * .42 && !stick) { stick = { id: e.pointerId, x: p.x, y: p.y }; const s = $('stick'); s.style.left = p.x + 'px'; s.style.top = p.y + 'px'; s.classList.add('on'); } else look.set(e.pointerId, p);
    });
    app.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { if (this.state === 'play' && (document.pointerLockElement || this.drag)) { const k = .0021 * this.opt.sens * (this.camera.fov / 74); I.lx += e.movementX * k; I.ly += e.movementY * k; } return; }
      const p = this.pt(e);
      if (stick?.id === e.pointerId) { const R = 52; let x = (p.x - stick.x) / R, y = (p.y - stick.y) / R; const l = Math.hypot(x, y); I.run = l > 1.25 && y < -.7 * l; if (l > 1) { x /= l; y /= l; } I.x = x; I.y = y; $('knob').style.transform = `translate(${x * 40}px,${y * 40}px)`; $('stick').classList.toggle('run', I.run); return; }
      const l = look.get(e.pointerId); if (l?.tap) { if (l.b.matches('.tb:not(#bm),#act') && Math.hypot(p.x - l.x, p.y - l.y) > 20) { l.b.classList.remove('dn'); look.set(e.pointerId, p); return; } /* 指をすべらせたら、ボタンは取り消して視点を動かす */ l.b.classList.toggle('dn', over(l.b, e)); } if (l && !l.still) { const k = .0062 * this.opt.sens * (this.camera.fov / 74), dx = p.x - l.x, dy = p.y - l.y, a = 1 + Math.min(1, Math.hypot(dx, dy) / 28) * .7; I.lx += dx * k * a; I.ly += dy * k * a; l.x = p.x; l.y = p.y; }
    });
    const up = e => { if (e.pointerType === 'mouse') { if (e.button === 0) I.fire = false; if (e.button === 2) I.ads = false; this.drag = false; return; } if (stick?.id === e.pointerId) { stick = null; I.x = I.y = 0; I.run = false; $('stick').classList.remove('on', 'run'); $('knob').style.transform = ''; } const l = look.get(e.pointerId); look.delete(e.pointerId); if (!l?.b) return; if (!l.tap) return this.press(l.b.dataset.b, false, l.b); l.b.classList.remove('dn'); if (e.type === 'pointerup' && this.state === 'play' && over(l.b, e)) this.tap(l); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); for (const t of ['touchend', 'click']) document.addEventListener(t, () => Sound.init()); document.addEventListener('click', e => Sound.press(e), true); document.addEventListener('input', e => { if (e.target.type === 'range' && !(this.slT > performance.now())) { this.slT = performance.now() + 80; Sound.ui('uiTap', .8 + .5 * (e.target.value - e.target.min) / (e.target.max - e.target.min)); } });
    addEventListener('keydown', e => { if (this.state !== 'play' || !$('how').hidden) return; const c = e.code; if (/^(Space|Tab|Arrow)/.test(c)) e.preventDefault(); if (e.repeat) return; I.keys[c] = true; if (c === 'KeyR') this.gun.startReload(); if (c === 'Space') this.jump(); if (c === 'KeyC' || c === 'ControlLeft') this.crouch(); if (c === 'KeyG') Aim.ready(!this.nadeOn); if (c === 'KeyQ') { Aim.ready(false); this.gun.next(); } if (c === 'KeyE') Roam.use(); if (c === 'KeyF') Heal.use(); if (c === 'KeyX') Dodge.use(); if (c === 'KeyZ') Knife.use(); if (c === 'KeyT') Buddy.use(); if (c === 'KeyB') Bike.hop(); if (c === 'KeyO') Photo.open(); if (c === 'KeyN' && FM.on) FM.next(); if (c === 'KeyM' && Roam.on) { Home.street = true; Home.map(); } if (c === 'KeyV') { this.opt.tps = $('tps').checked = !this.opt.tps; this.save(); } const n = { Digit1: 0, Digit2: 1, Digit3: 2 }[c]; if (n !== undefined) this.gun.change(this.gun.order[n]); if (c === 'KeyP' || (c === 'Escape' && !document.pointerLockElement)) Roam.on ? Link.open() : this.pause(); if (c === 'KeyL') Link.open(); });
    addEventListener('keyup', e => { I.keys[e.code] = false; }); addEventListener('wheel', e => { if (this.state === 'play' && Math.abs(e.deltaY) > 4 && !this.gun.swapTo) { const o = this.gun.order; this.gun.change(o[(o.indexOf(this.gun.cur.id) + (e.deltaY > 0 ? 1 : 2)) % 3]); } }, { passive: true });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && this.state === 'play' && !this.touch && !this.noLock) this.pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Roam.on) Roam.keep(); if (this.state === 'play' && $('how').hidden) this.pause(); } }); addEventListener('pagehide', () => { if (Roam.on) Roam.keep(); }); addEventListener('blur', () => { I.keys = {}; I.fire = false; });
    this.release = () => { stick = null; look.clear(); Object.assign(I, { x: 0, y: 0, fire: false, ads: false, run: false, keys: {} }); Drive.pd = {}; $('stick').classList.remove('on', 'run'); document.querySelectorAll('[data-b]').forEach(b => b.classList.remove('on')); document.querySelectorAll('.dn').forEach(b => b.classList.remove('dn')); };
  },
  lock() { try { const p = $('gl').requestPointerLock(); p?.catch?.(() => { this.noLock = true; }); } catch (e) { this.noLock = true; } },
  // 撃つ、ジャンプ、回避以外のボタン。指を離したときに効き、ボタンの外で離すと取り消し
  tap({ b, act }) {
    if (b.id === 'act') { if (act && act === Roam.act?.id) { Sound.ui('uiTap'); Roam.use(); } return; } if (b.id === 'lkpop') return Link.tapPop(); if (b.id === 'fresh') return Fresh.go(); if (b.dataset.o) return Offer.answer(b.dataset.o === '1');
    this.press(b.dataset.b, true, b); this.press(b.dataset.b, false, b);
  },
  press(b, on, el) {
    const I = this.input; if (b === 'ads') { if (on) { Aim.ready(false); I.ads = !I.ads; if (I.ads) Aim.snap = .3; el.classList.toggle('on', I.ads); } return; } if (b === 'crouch') { if (on) this.crouch(); return; }
    if (b === 'radio') { if (on) FM.next(); return; } el.classList.toggle('on', on); if (['gas', 'brake', 'drift'].includes(b)) { Drive.pd[b] = on; return; } if (b === 'bike') { el.classList.remove('on'); if (on) Bike.hop(); return; } if (b === 'fire') { if (this.nadeOn) { if (on) this.throwNade(); return; } I.fire = !!document.querySelector('[data-b=fire].on'); if (on) { I.pressed = true; if (!Aim.target(.06)) Aim.snap = Math.max(Aim.snap, .16); } } if (!on) return;
    if (b === 'nade') return Aim.ready(!this.nadeOn); if (['reload', 'swap'].includes(b)) Aim.ready(false); if (b === 'reload') this.gun.startReload(); if (b === 'jump') this.jump(); if (b === 'heal') Heal.use(); if (b === 'dodge') Dodge.use(); if (b === 'knife') Knife.use(); if (b === 'mate') Buddy.use(); if (b === 'swap') this.gun.next(); if (b === 'map') { Sound.ui('uiTap'); el.classList.remove('on'); if (Roam.on) { Home.street = true; Home.map(); } } if (b === 'pause') { Sound.ui('uiBack'); el.classList.remove('on'); Roam.on ? Link.open() : this.pause(); }
  },
  // 着地の少し前に押しても、足場を離れた直後に押しても跳べる
  jump() { this.player.jumpT = .2; },
  crouch() { // ダッシュ中はスライディング
    const P = this.player; if (P.sprint > .5 && !P.air && !P.slide) { P.slide = .75; P.crT = 1; const l = Math.hypot(P.v.x, P.v.z) || 1; P.sx = P.v.x / l; P.sz = P.v.z / l; Sound.play('body', { vol: .45 }); for (let i = 0; i < 4; i++) FX.step(P.p, true); } else P.crT ^= 1; this.crBtn();
  },
  crBtn() { document.querySelector('[data-b=crouch]').classList.toggle('on', !!this.player.crT); },

  ui() {
    const o = this.opt; $('sens').value = o.sens; $('vol').value = o.vol; $('bgm').value = o.bgm; Music.vol = o.bgm; Sound.vol = o.vol; $('auto').checked = o.auto; $('assist').checked = o.assist; $('oldaim').checked = o.oldAim; $('rotate').checked = o.rotate; $('gore').checked = o.blood; $('fxs').checked = o.fxs; $('dmgn').checked = o.dmg; $('tks').checked = o.talk; $('hl').checked = o.mark; $('sgn').checked = o.signs; $('tps').checked = o.tps;
    const save = () => { Object.assign(o, { sens: +$('sens').value, vol: +$('vol').value, bgm: +$('bgm').value, auto: $('auto').checked, assist: $('assist').checked, oldAim: $('oldaim').checked, rotate: $('rotate').checked, blood: $('gore').checked, fxs: $('fxs').checked, dmg: $('dmgn').checked, talk: $('tks').checked, mark: $('hl').checked, signs: $('sgn').checked, tps: $('tps').checked }); Sound.setVol(o.vol); Music.setVol(o.bgm); this.save(); this.resize(); }; for (const i of ['sens', 'vol', 'bgm', 'auto', 'assist', 'oldaim', 'rotate', 'gore', 'fxs', 'dmgn', 'tks', 'hl', 'sgn', 'tps']) $(i).addEventListener('input', save);
    const gq = () => { [...$('gfxq').children].forEach((b, i) => b.setAttribute('aria-pressed', i === o.gfx + 1)); $('gfxt').textContent = Gfx.TEXT[o.gfx + 1]; $('gfxre').hidden = Gfx.lite === Lite.on; $('gfxrt').textContent = Gfx.lite ? 'いまは画面だけ軽くなっています。続きから始まります' : '小さくした絵を元に戻します。続きから始まります'; }; $('gfxre').lastElementChild.onclick = () => Lite.reload(); [...$('gfxq').children].forEach((b, i) => { b.onclick = () => { Gfx.set(i - 1); gq(); }; }); gq();
    $('again').onclick = () => this.sortie(this.mission); $('resume').onclick = () => this.play(); $('quit').onclick = () => Roam.on ? Link.open() : this.finish(false, true);
    for (const b of document.querySelectorAll('.optbtn')) b.onclick = () => { $('opts').hidden = false; }; $('optclose').onclick = () => { if (this.state === 'settings') return Link.back(); $('opts').hidden = true; };
    this.radar = $('radar').getContext('2d');
  },
  save() { try { localStorage.setItem(SAVE, JSON.stringify(this.opt)); } catch (e) {} },
  go(s) {
    if (Link.is(s) && !Roam.on && !Link.mid) { this.boot = true; Roam.start(true); this.boot = false; this.tick(.016); } // 依頼の結果から端末を開くときは、先に街へ戻る
    if (s !== 'play') { Motor.hush(); Charge.drop(); } if (s !== this.state) { VA.close(); DOS.close(); if (s !== 'photo') Photo.drop(); } if (!['gacha', 'forge', 'auction'].includes(s)) Spin.stop(); if (!['gacha', 'personnel', 'shop', 'auction'].includes(s)) Fitting.stop(); const was = this.state, lk = Link.is(s), hold = lk || s === 'photo'; Link.leave(was, s); this.state = s; if (!['play', 'pause', 'dying'].includes(s)) onceOff(); // hold: 街や依頼の途中で端末を開いている。景色はそのまま残す
    if (was !== s && !lk && !Link.closing && this.opt.fxs && (this.menu() || (s === 'play' && !['pause', 'talk', 'dying'].includes(was))) && document.body.dataset.s) { const w = $('wipe'); w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); }
    $('quit').textContent = Roam.on ? 'LINK≡を開く' : '依頼をやめる'; $('plink').hidden = Roam.on; document.body.classList.toggle('roam', Roam.on); this.hunter.root.visible = this.menu() && !hold; if (this.menu() && !hold) { Folk.hide(); this.body.root.visible = false; }
    document.body.dataset.s = s; Music.duck(s === 'pause' || s === 'talk' || (lk && Link.mid)); if (this.menu() && !(lk && Link.mid)) Music.play(s === 'shop' || s === 'forge' || s === 'auction' || Coop.place ? 'shop' : s === 'gacha' ? 'gacha' : Roam.on && Term.fl ? 'term' : Roam.on ? Fz.song() : 'home');
    this.release(); $('opts').hidden = true; this.resize(); if (s !== 'play' && document.pointerLockElement) document.exitPointerLock(); Link.went(was, s);
  },
  sortie(m) { if (m === ROAM && !Roam.on) return Roam.start(); if (m !== ROAM) { if (Roam.on) Roam.stop(); Radio.clear(); Env.auto = Env.gloom = false; Env.set('dusk', 'clear', true); if (m.boss) Thumb.face(BOSSES[m.boss].geo); Folk.portrait('minato'); } this.mission = m; this.newRun(); if (m !== ROAM) { Music.play('battle'); Link.on('mission', m); } this.play(); },
  play() { if (this.boot) { this.go('play'); this.lastT = 0; return; } Sound.init(); this.go('play'); if (!this.touch) this.lock(); this.lastT = 0; },
  pause() { if (this.state === 'play') this.go('pause'); },
  newRun() {
    Link.mid = false; const M = this.mods = Hunter.mods(); this.loaded = JSON.stringify([Hunter.s.equip, Life.s.tune, Life.s.parts.fit]); this.maxHp = 100 + M.hp; Heal.reset(); Buddy.reset(); Haz.clear(); this.gun.load(M);
    const P = this.player; Object.assign(P, { yaw: 0, pitch: 0, hp: this.maxHp, crouch: 0, crT: 0, sprint: 0, vy: 0, air: false, airT: 0, jumpT: 0, slide: 0, lift: 0, climb: null, hurtT: 9 }); Dodge.reset(); this.slow = 0; this.killAt = -9; P.p.set(0, 0, 30); P.v.set(0, 0, 0); P.eye.set(0, 1.65, 30); this.body.reset(Math.PI); this.cd = undefined;
    this.wave = 0; this.score = 0; this.kills = 0; this.heads = 0; this.shotsN = 0; this.hits = 0; this.nadeN = 3 + M.nade; this.earn = 0; this.cleared = 0; this.mt = 0; this.done = false; this.bossUp = false; $('bossbar').hidden = true; $('banner').classList.remove('on'); this.queue = 0; Aim.ready(false); Arena.clear(); this.waveT = 2.2; this.trauma = 0; for (const e of this.enemies) { e.alive = false; e.root.visible = false; } for (const n of this.nades) { this.scene.remove(n.m); if (n.foe) this.scene.remove(n.foe); } this.nades = []; Throw.clear(); World.resetBarrels(); FX.clear(); Arms.clear(); Dmg.clear(); Banter.clear(); this.gun.reset(); $('feed').replaceChildren(); this.fuse = [];
  },

  // ---- 射撃 ----
  bullet(spread, w, i) {
    const c = this.camera, a = rand(6.283), r = spread * Math.sqrt(Math.random()), d = new V3(Math.cos(a) * r, Math.sin(a) * r, -1).normalize().applyQuaternion(c.quaternion), o = Aim.bend(d) && this.opt.tps ? this.fromBody(d) : c.position; Foes.thru = !!w.pierce; if (!i) { this.shotsN++; this.counted = false; }
    const h = w.wall ? Star.through(w, o, d) : World.ray(o, d, 150), L = h ? h.t : 150; let best = L, en = null, part; const at = (e, m) => e.hit(o, d, m) || (w.beam ? Charge.near(e, o, d, m, w.beam) : null); for (const e of this.enemies) { const q = at(e, best); if (q) { best = q.t; en = e; part = q.part; } }
    if (w.pierce && en) for (const e of this.enemies.slice()) if (e !== en && e.alive) { const q = at(e, L); if (q) { best = Math.max(best, q.t); const n = w.dmg * Star.thin(w, q.t) * (q.part === 'head' ? w.head * (1 + this.mods.head) : w.soft || 1); this.damage(e, n, d, q.part, w.kind); Parts.hit(w, e, n, d); } } // 狙撃銃と徹甲弾は、並んだ相手を貫く
    if (w.wall) Star.marks(o, d, best); const end = o.clone().addScaledVector(d, best), tail = w.beam ? o.clone().addScaledVector(d, Math.min(L, 90)) : end; Coop.shot(w, tail, i, (en && !w.beam ? 2 : h ? 1 : 0) + (w.weak ? 4 : 0)); if (i < 1 || i % 3 === 0) Arms.tracer(w, this.gun.toWorld(w.m.muzzle), tail, i); if (w.beam && en && h && !h.b?.ref) { FX.impact(tail, h.n, h.s, 1); Arms.impact(w, tail, h.n, i); }
    if (en && part === 'shield') { FX.impact(end, d.clone().negate(), 'metal', w.pellets ? .6 : 1, i > 1); if (this.time !== this.hitS) { this.hitS = this.time; const m = $('hitm'); m.className = ''; void m.offsetWidth; m.className = 'on guard'; } return Foes.chip(en, w.dmg * (w.soft ? .5 : 1)); }
    if (en) { if (!this.counted) { this.hits++; this.counted = true; } const n = w.dmg * Parts.fall(w, best) * Star.thin(w, best) * (part === 'head' ? w.head * (1 + this.mods.head) : (part === 'leg' ? .7 : 1) * (w.soft || 1)); this.damage(en, n, d, part, w.kind); Parts.hit(w, en, n, d); Star.hit(w, en, end, d); if (!w.pellets || i % 3 === 0) Arms.strike(w, end, d, part === 'head', !en.alive); if (en.mark) FX.impact(end, d.clone().negate(), 'wood', .5, i > 1); else if (!w.pellets || i % 3 === 0) FX.bleed(end, d, part === 'head', !en.alive); return; }
    Star.miss(w); if (h) { if (h.b?.ref) this.hitBarrel(h.b.ref, w.dmg); FX.impact(end, h.n, h.s, w.pellets ? .62 : 1, i > 1); Arms.impact(w, end, h.n, i); if (!h.b?.ref) { FX.decal(end, h.n, w.pellets ? .09 : .13); if (w.bounce) Parts.bounce(w, end, d, h.n, best, i); } }
  },
  // ランチャー：榴弾を放つ。何かに当たるとすぐに爆発する
  launch(spread, w) {
    this.shotsN++; const c = this.camera, a = rand(6.283), r = spread * Math.sqrt(Math.random()), d = new V3(Math.cos(a) * r, Math.sin(a) * r + .03, -1).normalize().applyQuaternion(c.quaternion), p = this.opt.tps ? this.fromBody(d).clone() : c.position.clone(); p.addScaledVector(d, .5); const m = new THREE.Mesh(this.nadeG, this.nadeM); m.castShadow = true; m.scale.setScalar(.8); this.scene.add(m); m.position.copy(p); const n = { m, p, v: d.clone().multiplyScalar(44 * (w.fly || 1)), t: 4, hot: w }; this.nades.push(n); Coop.toss(n);
  },
  // 三人称視点：画面中央の先にある点へ、主人公の位置から撃つ。手前の壁や柱に隠れた相手には当たらない
  aimFrom() { const c = this.camera; if (!this.opt.tps) return c.position.clone(); const f = new V3(0, 0, -1).applyQuaternion(c.quaternion); return c.position.clone().addScaledVector(f, Math.max(0, this.player.eye.clone().sub(c.position).dot(f))); },
  fromBody(d) { const o = this.aimFrom(), h = World.ray(o, d, 150); let L = h ? h.t : 150, on = false; for (const e of this.enemies) { const q = e.hit(o, d, L); if (q) { L = q.t; on = true; } } const p = o.clone().addScaledVector(d, L), E = this.player.eye.clone(); E.y -= .12; if (on || p.distanceTo(E) > 1.2) d.copy(p).sub(E).normalize(); return E; },
  muzzle(w) {
    if (Roam.on && !Coop.place) { Roam.alert(this.player.p, w.flash < .15 ? 14 : 34 * (w.loud || 1)); Folk.panic(this.player.p, 42); }
    const p = this.gun.toWorld(w.m.muzzle), f = new V3(0, 0, -1).applyQuaternion(this.camera.quaternion); Arms.muzzle(w, p, f);
    const ej = () => { const q = this.gun.toWorld(w.m.port), v = new V3(rand(1.5, 2.6), rand(1.2, 2.2), rand(-.1, .7)).applyQuaternion(this.camera.quaternion).add(this.player.v); FX.shells.add(q, v, w.kind === 'shotgun' ? 1.9 : w.kind === 'pistol' ? .8 : 1, 14, w.shellC, 'shell'); }; if (!w.boom && !w.charge) w.kind === 'shotgun' || w.kind === 'sniper' ? this.later(w.kind === 'sniper' ? .55 : .42, ej) : ej();
  },
  later(t, f) { this.fuse.push({ t, f }); },
  damage(e, n, dir, part, kind) {
    if (!e.alive || e.yd) return; if (e.mark) return e.take(n, part, kind); if (e.war && !Duo.by) War.struck(e); if (Duo.guest && !e.war) return Duo.strike(e, n, dir, part, kind); if (e.bar) return Trio.guard(e, n); if (e.calm) { e.spot = 1.4; Roam.alert(e.p, kind === 'knife' ? 7 : 30); } if (e.boss && part === 'head') n *= .5; if (e.T?.armor && part === 'head') n *= e.T.armor; if (e.titan) n = e.take(n, part); if (e.T?.on) n = Foes[e.T.on](e, n, dir, part, kind); const ally = kind === 'ally', by = Duo.by; e.hp -= n; if (!by) Dmg.hit(e, n, { head: part === 'head', kill: e.hp <= 0, kind }); e.hurt = .28; e.spot = Math.max(e.spot, .45); e.shown = 2; const dead = e.hp <= 0; if (by) { /* 相手が撃った分。音と印は、相手の端末で出る */ } else if (!ally || dead) { const m = $('hitm'); m.className = ''; void m.offsetWidth; m.className = dead ? 'kill' : 'on'; } if (!by && (!ally && this.time !== this.hitS || dead)) { const hd = part === 'head'; Sound.play(dead ? 'mark2' : 'mark', { vol: .55 }); Sound.play(hd ? 'skull' : 'flesh', { vol: hd ? 1.1 : 1, pos: e.p, ref: 14 }); if (dead) Sound.play('down', { vol: .7 }); } if (!ally && !by) this.hitS = this.time;
    if (dead) { e.kill(dir); if (e.war) War.fell(e, this.player); if (e.T?.end) Foes.burst(e); if (part === 'head' && !ally) Quest.headed(e); Heat.kill(e); if (!e.war) Duo.dead(e, dir, part === 'head' && !ally); if (by) this.feed(`${Coop.name(by)}が${e.titan || (e.T?.geo && !e.boss) ? e.T.name : '敵'}を撃破`); else this.credit(e, part === 'head', ally); }
  },
  // 倒した人への賞金と記録
  credit(e, head, ally) {
    if (!ally) Star.kill(e, head); Buddy.gain(.6); if (ally) Buddy.say('kill', 0, 22); Post.burst(.95); if (head) { Post.impact(); this.stop = Math.max(this.stop || 0, .055); } this.kills++; const hd = head && !ally; Life.stat('kills'); if (hd) { Life.stat('heads'); Radio.say('head'); } const s = (hd ? 150 : 100) + this.wave * 10; if (hd) this.heads++; this.combo = this.time - this.killAt < 3 ? this.combo + 1 : 1; this.killAt = this.time; this.score += s * this.combo; const g = (hd ? 20 : 10) + Math.min(this.combo - 1, 4) * 5; this.earn += g; if (Roam.on) { Hunter.earn(Math.round(g * (1 + this.mods.gold))); Hunter.save(); } if (this.combo > 1) this.banner(`${this.combo}連続撃破!!`, `賞金 +${g} G`); if (!this.queue && !this.enemies.some(q => q.alive)) { this.slow = .9; Post.impact(); }
      this.feed(`${ally ? CAST[Buddy.cur].name + 'が' : ''}${hd ? 'ヘッドショット' : (e.titan || (e.T?.geo && !e.boss) ? e.T.name : '敵') + 'を撃破'}　+${g} G`); if (this.mission.type !== 'endless' && this.kills % 8 === 0) { this.gun.supply(.08); this.nadeN = Math.min(4 + this.mods.nade, this.nadeN + 1); this.feed('敵の弾を少し拾った'); }
  },
  feed(t) { Duo.tell('f', t); const li = document.createElement('li'); li.textContent = t; $('feed').prepend(li); while ($('feed').children.length > 4) $('feed').lastChild.remove(); setTimeout(() => li.remove(), 3200); },
  hitBarrel(b, n) { if (b.dead) return; b.hp -= n; if (b.hp <= 0) { b.dead = true; Coop.cast('ba', World.barrels.indexOf(b)); this.later(rand(.05, .16), () => { b.g.visible = false; World.unsolid(b.b); this.explode(new V3(b.x, .3, b.z)); }); } },
  // foe: 敵や相手の爆発。敵には当たらない。'pal' なら自分にも当たらない。echo: 相手の端末で起きた爆発の写し
  explode(p, w, foe, echo) {
    const dm = w ? w.dmg : 260, R = w ? 5.6 * (w.blast || 1) : 7.5; FX.explode(p, !!w); const P = this.player, d = P.eye.distanceTo(p); this.shake(clamp(1.5 - d / 18, 0, 1)); if (d < 9) Sound.deafen(); const S = w ? 4.6 : 6.5; if (d < S && foe !== 'pal' && World.los(P.eye, p.clone().setY(Math.max(1, p.y)))) this.hurt((1 - d / S) * (foe ? 46 : w ? 60 : 95), p); if (foe || echo) return; let struck = false;
    for (const e of this.enemies) if (e.alive) { const q = e.chestP.distanceTo(p); if (q < R + 1 && e.shp > 0) Foes.chip(e, 170); if (q < R && World.los(e.chestP, p.clone().setY(Math.max(.9, p.y)))) { const n = (1 - q / R * .8) * dm, D = e.p.clone().sub(p); struck ||= !e.pal; this.damage(e, n, D, 'body', w && 'launcher'); if (w) Parts.hit(w, e, n, D); } }
    if (struck && w?.slash) Slash.add(w);
    for (const b of World.barrels) if (!b.dead && Math.hypot(b.x - p.x, b.z - p.z) < 5) this.hitBarrel(b, 99);
  },
  throwNade() {
    if (this.safe || this.load || this.rider || !this.nadeN || this.gun.throwT > 0) return; Aim.ready(false); this.nadeN--; this.gun.throwT = .55; this.gun.reloading = 0; Sound.play('pin', { vol: .7 });
    this.later(.24, () => { const m = new THREE.Mesh(this.nadeG, this.nadeM), { p, v } = Aim.toss(); m.castShadow = true; this.scene.add(m); const n = { m, p, v, t: 2.3 }; this.nades.push(n); Coop.toss(n); });
  },
  shake(n) { this.trauma = Math.min(1, this.trauma + n); },
  hurt(n, from) {
    if (Duo.real) return Duo.hit(n, from); const P = this.player; if (P.hp <= 0 || this.done || this.state !== 'play' || Coop.place || Dodge.guard()) return; P.hp -= n *= Book.dm() * (1 - this.mods.dr) * Heal.guard() * Buddy.guard * Heat.guard(); P.hurtT = 0; this.hurtN = (this.hurtN || 0) + 1; this.body.flinch(from, n); this.shake(.16 + n * .008); Pain.hit(n, from); this.gun.sx.v += rand(-.8, .8); this.gun.sr.v += rand(-1.5, 1.5);
    if (P.hp <= 0) Yusa.cont(P); if (P.hp <= 0 && Roam.on && Roam.saver) { Roam.saver = 0; P.hp = 50; this.slow = .8; this.feed('予備の血で踏みとどまった'); Sound.play('rare', { vol: .5 }); } const e = document.createElement('i'); e._a = Math.atan2(from.x - P.p.x, from.z - P.p.z); $('dirs').append(e); setTimeout(() => e.remove(), 900); if (P.hp <= 0) { P.hp = 0; this.deadT = 0; this.state = 'dying'; this.release(); Duo.fallen(); }
  },

  // ---- 1フレーム ----
  tick(dt) {
    if (this.slow > 0) { this.slow -= dt; dt *= .28; } if (this.stop > 0) { this.stop -= dt; dt *= .06; } this.time += dt; this.dt = dt; Post.update(dt); Gfx.tick(dt, this.menu() ? this.hunter.root.position : this.player.p); const S = this.state;
    if (this.menu()) { // 夕日を背にした主人公を映す
      const c = this.camera, h = this.hunter, p = h.root.position, a = c.aspect, tall = a < 1, t = this.time; h.hold(Hunter.hero()); h.update(t);
      const d = tall ? 4.4 : 2.72, sx = Math.sin(t * .22) * .12; c.position.set(p.x + .35 + sx, tall ? 1 : 1.1, p.z + d); c.lookAt(p.x + (tall ? 0 : -.74 * Math.min(1.25, a / 1.8)) + sx * .4, tall ? .72 : 1.3, p.z); c.fov = tall ? 48 : 41; c.updateProjectionMatrix(); c.updateMatrixWorld(); FX.update(dt, c); City.update(dt, c.position); Env.tick(dt, c.position); Sound.setWind(FX.gust); this.sunFollow(p); return;
    }
    for (const f of this.fuse.slice()) if ((f.t -= dt) <= 0) { this.fuse.splice(this.fuse.indexOf(f), 1); f.f(); }
    this.move(dt); if (S === 'play') { Roam.on ? Roam.tick(dt) : this.missionTick(dt); if (this.state !== 'play') return; this.shoot(dt); }
    const ek = Buddy.slowE; for (const e of this.enemies) Duo.think(e, e.titan ? dt : dt * ek, this.wave); if (Coop.on) { Coop.tick(dt); Duo.tick(dt); } Haz.tick(dt * Buddy.slowK); Buddy.tick(dt); if (Roam.on) { if (!Race.on) { Folk.tick(dt); Cyber.tick(); Traffic.tick(dt); } Drive.tick(dt); Rail.tick(dt); Term.tick(dt); } if (Talk.on) { Talk.tick(dt); Radio.tick(dt); } this.nadeTick(dt); FX.update(dt, this.camera); City.update(dt, this.player.eye); Env.tick(dt, this.player.eye); Aim.tick(dt); Arena.tick(dt); this.gun.update(dt, this.look); Arms.tick(dt); Parts.tick(dt); Star.tick(dt); Knife.tick(dt); Throw.tick(dt); Ammo.tick(dt); Sound.setWind(FX.gust); this.sunFollow(this.player.p); this.hud(dt); Dmg.tick(dt); Banter.tick(dt);
    if (S === 'dying' && (this.deadT += dt) > 2.4) Roam.on ? Duo.fell() || Roam.faint() : this.finish(false);
  },
  sunFollow(p) { const L = this.sun, u = this.shR * 2 / L.shadow.mapSize.x * 8, x = Math.round(p.x / u) * u, z = Math.round(p.z / u) * u; L.target.position.set(x, (Term.fl || Coop.place) && p.y > 3 ? Math.round(p.y) : 0, z); L.position.copy(L.target.position).addScaledVector(this.sunDir, 95); },
  shoot() {
    const I = this.input; if (this.player.climb) { I.pressed = false; return; } if (this.load) { I.fire = I.pressed = I.ads = false; return; } if (this.rider) { I.fire = I.pressed = I.ads = false; return; } if (this.safe) { if (I.pressed && !this.touch && !(this.safeT > this.time)) { this.safeT = this.time + 5; this.feed('市民の区域では撃てない'); } I.fire = I.pressed = I.ads = false; if (this.nadeOn) Aim.ready(false); return; } let f = I.fire, pr = I.pressed; if (this.opt.auto && this.touch && !f) { const c = this.camera, d = new V3(0, 0, -1).applyQuaternion(c.quaternion), o = this.aimFrom(), h = World.ray(o, d, 60), L = h ? h.t : 60; if ((!this.opt.oldAim && Aim.t && Aim.t.a < .035) || this.enemies.some(e => !e.pal && e.hit(o, d, L))) { f = true; pr = this.gun.cool <= 0; } }
    if (this.gun.cur.charge) Charge.step(f, I.pressed); else if (f || pr) this.gun.tryFire(pr); I.pressed = false; if (!this.gun.cur.ammo && this.gun.since > .3 && this.gun.cur.left) this.gun.startReload();
  },
  // 車や電車に乗っているあいだの動き。操作と視点は乗り物が受けもつ
  ride(dt) {
    const P = this.player, I = this.input, k = I.keys, C = this.camera, live = this.state === 'play'; let x = I.x + (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), y = I.y + (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0); if (!live) x = y = 0; const lx = I.lx, ly = I.ly; I.lx = I.ly = 0; this.look = { x: 0, y: 0 }; P.jumpT = 0; P.hurtT += dt; if (P.hurtT > (Roam.tonic > 0 ? 2.2 : 4.5) && P.hp > 0) P.hp = Math.min(this.maxHp, P.hp + 16 * dt); Heal.tick(dt); this.trauma = Math.max(0, this.trauma - dt * 1.7);
    this.rider.move(dt, lx, ly, x, y); C.updateProjectionMatrix(); C.updateMatrixWorld(); const e = C.matrixWorld.elements; Object.assign(Sound.listener, { x: C.position.x, y: C.position.y, z: C.position.z, rx: e[0], rz: e[2] }); this.inSun = false;
  },
  // 暗転のあいだに場面を替える
  // 主人公のひとりごと。眺めたときに出る
  muse(t) { const e = $('muse'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.style.animationDuration = `${Math.max(4, 2 + t.length * .1)}s`; e.classList.add('on'); },
  fade(f) { if (this.fading) return; this.fading = true; const e = $('fade'); e.classList.add('on'); setTimeout(() => { this.fading = false; f(); Gfx.arrive(); e.classList.remove('on'); }, 300); },
  move(dt) {
    if (this.rider) return this.ride(dt);
    const P = this.player, I = this.input, k = I.keys, live = this.state === 'play'; let x = I.x + (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), y = I.y + (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0); if (!live) x = y = 0; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    // 視点
    let lx = I.lx, ly = I.ly; I.lx = I.ly = 0; if (this.touch && this.opt.assist && live && !this.nadeOn) [lx, ly] = Aim.help(lx, ly, dt);
    if (this.gun.cur.scope) { const z = lerp(1, this.gun.cur.slow || .32, this.gun.ads); lx *= z; ly *= z; } this.look = { x: lx, y: ly }; P.yaw -= lx; if (ly > 0 && this.gun.recP > 0) { const c = Math.min(ly, this.gun.recP); this.gun.recP -= c; this.gun.curP -= Math.min(c, this.gun.curP); ly -= c; } P.pitch = clamp(P.pitch - ly, -1.45, 1.45);
    const sprint = live && (k.ShiftLeft || I.run) && y < -.5 && !this.load && !I.fire && !I.ads && !this.gun.reloading; P.slide = Math.max(0, P.slide - dt); if (sprint && P.crT && !P.slide) { P.crT = 0; this.crBtn(); }
    const cl = Climb.tick(dt, live, x, y); Dodge.tick(dt, live && !cl, x, y); P.jumpT -= dt; if (!cl && live && !P.dodge && P.jumpT > 0 && P.airT < .13 && P.vy <= .01) { P.jumpT = 0; P.vy = 5.7 * (1 + this.mods.jump); P.air = true; P.airT = 1; P.slide = 0; FX.pops.add(P.p, POP.puffring, 1.9, .35, [1.3, 1.1, 1.5], { ring: 1, flat: 1 }); if (P.crT) { P.crT = 0; this.crBtn(); } Sound.play('step', { vol: .8, rate: 1.15 }); } P.sprint = damp(P.sprint, sprint ? 1 : 0, 10, dt); P.crouch = damp(P.crouch, P.crT, 11, dt);
    const sp = 4.1 * lerp(1, 1.55, P.sprint) * lerp(1, .52, P.crouch) * lerp(1, this.gun.cur.stride || .58, this.gun.ads) * (this.load ? .68 : this.gun.cur.speed) * (1 + this.mods.speed + (Roam.on && Roam.fast > 0 ? Roam.fastK : 0)), s = Math.sin(P.yaw), c = Math.cos(P.yaw), ac = P.air ? 4.5 : 11; if (cl) { /* 登っている間は動きを止める */ } else if (P.dodge) { /* 速さは Dodge が決める */ } else if (P.slide) { const q = 4 + P.slide * 6.5; P.v.x = P.sx * q; P.v.z = P.sz * q; } else { P.v.x = damp(P.v.x, (x * c + y * s) * sp, ac, dt); P.v.z = damp(P.v.z, (y * c - x * s) * sp, ac, dt); }
    const ox = P.p.x, oz = P.p.z; if (!cl) World.move(P.p, P.v.x * dt, P.v.z * dt, .3, 1.7); const d = Math.hypot(P.p.x - ox, P.p.z - oz); Arena.hold(P.p); if (Roam.on) Traffic.push(P.p);
    // 段に上がると頭が天井につかえる所へは、進まない
    const low = (x, z) => { const f = World.foot(x, z, P.p.y); return f > P.p.y + .01 && World.lid(x, z, P.p.y, .3) < f + 1.7; }; if (!cl && low(P.p.x, P.p.z) && !low(ox, oz)) { const { x, z } = P.p; low(x, oz) ? low(ox, z) ? P.p.set(ox, P.p.y, oz) : P.p.x = ox : P.p.z = oz; }
    const fl = World.foot(P.p.x, P.p.z, P.p.y), top = P.vy > 0 ? World.lid(P.p.x, P.p.z, P.p.y, .3) - 1.701 : Infinity; if (cl) P.airT = 0; else if (P.air || P.p.y > fl + .42) { P.air = true; P.airT += dt; if (!P.dodge || !P.dair) P.vy -= 13.5 * dt; const up = P.p.y; P.p.y += P.vy * dt; if (P.p.y > top) { P.p.y = Math.min(P.p.y, Math.max(up, top)); P.vy = 0; } /* 頭が天井に当たったら、そこから落ちる */ if (P.p.y <= fl) { if (P.vy < -2.5) { FX.pops.add(P.p, POP.puffring, 2.4, .4, [1.3, 1.1, 1.5], { ring: 1, flat: 1 }); this.gun.land = -.07; Sound.play('step', { vol: 1 }); for (let i = 0; i < 4; i++) FX.step(P.p, true); } P.lift = clamp(fl - P.p.y, 0, .5); P.p.y = fl; P.vy = 0; P.air = false; P.airT = 0; } } else { P.p.y = damp(P.p.y, fl, 18, dt); P.airT = 0; } P.lift = damp(P.lift, 0, 13, dt);
    this.moveAmt = damp(this.moveAmt, P.air ? .2 : clamp(d / dt / 4.1, 0, 1.4), 9, dt); const ow = P.walk; if (!P.air) P.walk += d * lerp(1.75, 1.35, P.sprint); if (Math.floor(ow / Math.PI + .5) !== Math.floor(P.walk / Math.PI + .5) && !this.opt.tps) { Sound.play('step', { vol: lerp(.32, .6, P.sprint) * (1 - P.crouch * .6) }); Fz.step(.4); FX.step(P.p, P.sprint > .5); }
    Heal.tick(dt); P.hurtT += dt; if (P.hurtT > (Roam.tonic > 0 ? 2.2 : 4.5) && P.hp > 0) P.hp = Math.min(this.maxHp, P.hp + 16 * dt);
    // カメラ
    this.trauma = Math.max(0, this.trauma - dt * 1.7); const q = this.trauma * this.trauma, T = this.time * 31, C = this.camera, g = this.gun, bob = this.moveAmt * (1 - g.ads * .75), dead = this.state === 'dying' ? smooth(0, .9, this.deadT || 0) : 0;
    P.eye.set(P.p.x, P.p.y - P.lift + lerp(1.65, 1.08, P.crouch) - dead * 1.3 - Math.abs(Math.cos(P.walk)) * .032 * bob + g.land * .9, P.p.z); C.position.copy(this.opt.tps ? Gfx.eye(dt, P.eye) : P.eye); if (!this.opt.tps) C.position.x += Math.cos(P.yaw) * Math.sin(P.walk) * .02 * bob; C.position.z -= Math.sin(P.yaw) * Math.sin(P.walk) * .02 * bob;
    C.rotation.set(clamp(P.pitch + g.curP + Math.sin(T * 1.1) * q * .045, -1.54, 1.54), P.yaw + g.curY + Math.sin(T * .93 + 2) * q * .045, Math.sin(T * 1.23 + 4) * q * .05 + dead * 1.1 - x * .006 * (1 - g.ads) + smooth(0, .3, P.slide) * .05); Gfx.sway(C, dt);
    const sc = !!g.cur.scope && g.ads > .7 && live; if (sc !== this.scoped) { this.scoped = sc; document.body.classList.toggle('scoped', sc); document.body.classList.toggle('heat', sc && !!g.cur.heat); this.cd = undefined; } if (this.opt.tps && !sc) this.follow(dt, dead); this.body.root.visible = this.opt.tps && !sc && this.cd > .75; if (this.opt.tps) this.body.tick(dt);
    const tall = C.aspect < 1 ? 1.12 : 1; C.fov = damp(C.fov - (this.pf || 0), lerp(this.W / this.H > 1.9 ? 62 : 68, g.cur.scope ? g.cur.fov : Math.max(30, g.cur.fov * .9), g.ads * g.ads) * tall + P.sprint * 5, 24, dt) + (this.pf = Gfx.punch); if (Talk.on) Talk.cam(dt); C.updateProjectionMatrix(); C.updateMatrixWorld(); const e = C.matrixWorld.elements; Object.assign(Sound.listener, { x: C.position.x, y: C.position.y, z: C.position.z, rx: e[0], rz: e[2] });
    if ((this.sunT = (this.sunT || 0) - dt) < 0) { this.sunT = .12; this.inSun = !World.ray(C.position, this.sunDir, 60, true); }
  },
  // 肩ごしのカメラ。壁や天井に当たるところまで寄せる
  follow(dt, dead) {
    const P = this.player, C = this.camera, a = this.gun.ads * this.gun.ads * (3 - 2 * this.gun.ads), q = C.quaternion, R = new V3(1, 0, 0).applyQuaternion(q), B = new V3(0, 0, 1).applyQuaternion(q), at = Gfx.es.clone(); at.y += lerp(.1, .04, a) + dead * .9; const side = lerp(.62, .7, a), s = World.ray(at, R, side + .2); at.addScaledVector(R, s ? Math.max(0, s.t - .2) : side);
    const far = lerp(3.2 + P.sprint * .35 + Gfx.back(dt), 2.05, a) + dead * 1.4, h = World.ray(at, B, far + .25), d = h ? Math.max(.12, h.t - .25) : far; this.cd ??= far; this.cd = d < this.cd ? d : damp(this.cd, d, 7, dt); C.position.copy(at).addScaledVector(B, this.cd); C.position.y = Math.max(C.position.y, World.base(C.position.x, C.position.z) + .18);
  },
  nadeTick(dt) {
    for (const n of this.nades.slice()) { if (n.sunk > 0 && Star.sink(n, dt)) continue; n.t -= dt; n.v.y -= (n.hot ? 7 : 9.8) * dt; if (n.hot) { Arms.trail(n, dt); const D = n.v.clone().normalize(); if (this.enemies.some(e => e.alive && e.hit(n.p, D, n.v.length() * dt + .2))) n.t = 0; } const L = n.v.length() * dt, d = n.v.clone().normalize(), h = L > 1e-5 && World.ray(n.p, d, L + .05); if (h && n.hot) { n.p.addScaledVector(d, Math.max(0, h.t - .1)); n.t = 0; } else if (h) { n.p.addScaledVector(d, Math.max(0, h.t - .05)); const k = n.v.dot(h.n); if (k < -1) { Sound.play(h.s === 'sand' ? 'sand' : 'stone', { vol: .5, pos: n.p }); FX.impact(n.p, h.n, h.s, .4, true); } n.v.addScaledVector(h.n, -1.42 * k).multiplyScalar(h.n.y > .5 ? .72 : .8); } else n.p.addScaledVector(n.v, dt); if (n.p.y < .04) n.p.y = .04; if (n.foe) { n.foe.position.set(n.p.x, World.floor(n.p.x, n.p.z, n.p.y + .1) + .07, n.p.z); n.foe.material.opacity = .5 + .45 * Math.sin(this.time * 22); } n.m.position.copy(n.p); n.m.rotation.x += n.v.length() * dt * 2.2; n.m.rotation.z += n.v.length() * dt; if (n.t <= 0 && n.hot?.pull && n.sunk === undefined) { Star.sink(n, dt); continue; } if (n.t <= 0) { this.scene.remove(n.m); this.nades.splice(this.nades.indexOf(n), 1); if (n.foe) this.scene.remove(n.foe); this.explode(n.p.clone().setY(Math.max(.15, n.p.y)), n.hot, n.foe || (n.pal && 'pal')); } }
  },
  // ---- 依頼の進行 ----
  missionTick(dt) {
    const M = this.mission, T = M.type; Arena.set(2, 5, 70, 'mission'); Roam.show(Arena.act() || Buddy.near()); this.regroup(dt); if (T === 'endless') return this.waves(dt);
    if (this.done) { if ((this.doneT -= dt) <= 0) this.finish(true); return; }
    if (this.waveT > 0) { if ((this.waveT -= dt) <= 0) { this.wave = M.lv; this.spT = 0; this.queue = T === 'head' || T === 'survive' ? 99 : M.n; this.banner(T === 'boss' ? `賞金首 ${M.name}` : M.name, goalText(M)); G.hurtN = 0; Math.random() < .5 ? Radio.say('arena') : Minato.say('take', this.mission); } return; }
    this.mt += dt; Radio.watch(dt); const boss = this.bossE, live = this.enemies.filter(e => e.alive && !e.isBoss).length;
    if (T === 'boss' && !this.bossUp && (this.mt > 14 || this.kills >= 3)) { boss.boss = BOSSES[M.boss]; if (this.spawnOne(boss)) { this.bossUp = true; $('bossbar').hidden = false; $('bossname').textContent = M.name; this.banner(M.name, '賞金首が現れた'); Radio.say('boss'); Radio.cutin(M.name, Thumb.face(BOSSES[M.boss].geo), yen(M.reward) + ' の賞金首'); Music.play('boss'); Post.burst(.9); Sound.play('down', { vol: .8 }); } }
    if (this.queue && live < M.max && (this.spT -= dt) < 0) { const e = this.enemies.find(e => !e.isBoss && !e.root.visible); if (e && this.spawnOne(e)) { if (this.queue !== 99) this.queue--; this.spT = rand(.5, 1.8); } }
    this.leftN = live + this.queue; if (T === 'rush' && M.limit - this.mt < 30) Radio.say('time'); if ((T === 'survive' && this.mt > M.n / 2) || ((T === 'kill' || T === 'rush') && this.leftN <= M.n / 2)) { if (!this.half) { this.half = 1; Radio.say('half'); } } else this.half = 0;
    if (T === 'rush' && this.mt >= M.limit && this.leftN) return this.finish(false);
    const ok = T === 'head' ? this.heads >= M.n : T === 'survive' ? this.mt >= M.n : T === 'boss' ? this.bossUp && !boss.alive : !this.leftN;
    if (ok) { Result.seal(); this.done = true; this.doneT = 2.6; this.slow = Math.max(this.slow, .7); $('bossbar').hidden = true; this.banner('依頼達成!!', `報酬 ${M.reward.toLocaleString()} G`); Minato.won(this.mission); Link.on('cleared', M); Life.log(M.name, M.reward); Life.stat('jobs'); Life.gain(40 + M.reward / 40 | 0); Buddy.gain(18); Life.pass(90); Sound.play('rare', { vol: .6 }); }
  },
  progress() {
    const M = this.mission; if (this.waveT > 0 || this.done) return ''; return { kill: () => `残り ${this.leftN}人`, rush: () => `残り ${this.leftN}人　${mmss(M.limit - this.mt)}`, head: () => `ヘッドショット ${this.heads}/${M.n}`, survive: () => `あと ${mmss(M.n - this.mt)}`, boss: () => this.bossUp ? '賞金首を倒せ' : '手下を倒しておびき出せ', endless: () => `残り ${this.leftN || 0}人` }[M.type]();
  },
  // 街が広いので、遠くに置き去りにした敵は近くへ回り込ませる
  regroup(dt) { if ((this.rgT = (this.rgT || 0) - dt) > 0) return; this.rgT = 1; for (const e of this.enemies) if (e.alive && !e.see && !e.home && Math.hypot(e.p.x - this.player.p.x, e.p.z - this.player.p.z) > 52) { const hp = e.hp; if (this.spawnOne(e)) e.hp = hp; } },
  // 見えない場所を選んで敵を出す
  spawnOne(e) {
    let c = null, bs = -1e9; for (let i = 0; i < 40; i++) { const q = World.pos(World.around(this.player.p.x, this.player.p.z, 42)), d = Math.hypot(q.x - this.player.p.x, q.z - this.player.p.z); if (d < 17 || !Arena.has(q, 3)) continue; const s = (World.los(new V3(q.x, 1.5, q.z), this.player.eye) ? -30 : 0) - Math.abs(d - 25) + rand(8); if (s > bs) { bs = s; c = q; } }
    if (c) e.spawn(c.x, c.z, this.wave); return !!c;
  },
  waves(dt) {
    const live = this.enemies.filter(e => e.alive).length; this.leftN = live + this.queue;
    if (this.waveT > 0) { if ((this.waveT -= dt) <= 0) { this.wave++; this.queue = 3 + this.wave * 2; this.spT = 0; this.banner(`ウェーブ ${this.wave}`, `相手は${this.queue}人`); } return; }
    if (!this.leftN) { this.score += 200 * this.wave; this.waveT = 5; this.cleared = this.wave; this.nadeN = Math.min(4 + this.mods.nade, this.nadeN + 2); this.gun.supply(.55); this.banner('制圧完了', '弾薬を補給しました'); return; }
    if (this.queue && live < Math.min(3 + this.wave, 7) && (this.spT -= dt) < 0) { const e = this.enemies.find(e => !e.isBoss && !e.root.visible); if (e && this.spawnOne(e)) { this.queue--; this.spT = rand(.5, 1.8); } }
  },
  banner(a, b) { Duo.tell('b', a, b); const e = $('banner'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  finish(win, quit) {
    Link.mid = false; Arena.clear(); Aim.ready(false); Roam.show(null); const M = this.mission, end = M.type === 'endless', nb = end && this.score > this.opt.best; if (nb) { this.opt.best = this.score; this.save(); }
    const pay = Hunter.settle({ mission: M, win, earn: this.earn, waves: this.cleared }); this.done = false; for (const e of this.enemies) { e.alive = false; e.root.visible = false; } Haz.clear(); Buddy.hide(); Radio.clear(); Env.set(Life.look(), 'clear', true);
    this.go('over'); Home.result({ win, quit, pay, best: nb, late: M.type === 'rush' && !win && !quit && this.player.hp > 0 });
  },
  set(id, v) { const c = this.cache ||= {}; if (c[id] !== v) { c[id] = v; $(id).textContent = v; } },
  hud(dt) {
    const g = this.gun, w = g.cur, P = this.player; this.set('ammo', w.ammo); this.set('left', w.left + Ammo.extra(w.kind)); Wbar.draw(g); this.set('wname', w.name); this.set('wcal', w.cal); this.set('nadeN', this.nadeN); this.set('hpn', Math.ceil(P.hp)); this.set('score', `${(Roam.on ? Hunter.s.money : this.earn).toLocaleString()} G`); this.set('wv', Roam.on ? (Roam.job ? Roam.job.title : (City.here?.name || Roam.dist?.name || '')) : this.mission.type !== 'endless' ? this.mission.name : this.wave ? `ウェーブ ${this.wave}` : '準備中'); this.set('en', Roam.on ? Roam.goal() : this.progress()); if (this.bossUp) $('bossfill').style.transform = `scaleX(${clamp(this.bossE.hp / this.bossE.maxHp, 0, 1)})`;
    $('ammo').classList.toggle('low', w.ammo <= w.mag * .25); $('hpb').style.transform = `scaleX(${P.hp / this.maxHp})`; Pain.tick(); $('hpb').classList.toggle('low', P.hp < this.maxHp * .35); $('blood').style.opacity = clamp(1 - P.hp / this.maxHp / .75, 0, 1) * .85 + Math.max(0, .35 - P.hurtT) * 1.3;
    this.set('tip', g.reloading ? 'リロード中' : !w.ammo && !w.left ? Ammo.any() ? '弾切れ　武器を切り替え' : '弾切れ　スマホか店で補給しよう' : w.ammo && w.ammo <= w.mag * .2 && !this.touch ? 'Rでリロード' : '');
    const s = (g.spread() / Math.tan(this.camera.fov * Math.PI / 360)) * this.H / 2 + 3 + g.sz.x * 60, X = $('cross'); X.style.setProperty('--s', s.toFixed(1) + 'px'); X.style.opacity = this.scoped ? 0 : clamp(1 - (this.opt.tps ? 0 : g.ads * 2.4) - P.sprint, 0, 1) * (g.reloading ? .25 : 1); for (const e of $('dirs').children) e.style.transform = `rotate(${(P.yaw - e._a + Math.PI)}rad)`;
    if ((this.rdT = (this.rdT || 0) - dt) < 0) { this.rdT = .05; const c = this.radar, n = 176, k = 4.1; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.save(); c.beginPath(); c.arc(88, 88, 86, 0, 7); c.clip(); c.fillStyle = 'rgba(20,12,28,.72)'; c.fillRect(0, 0, n, n); c.translate(88, 88); c.rotate(P.yaw); c.scale(k, k); if (Fz.key) c.translate(Fz.drift.x * .2, Fz.drift.z * .2); c.translate(-P.p.x, -P.p.z); c.fillStyle = 'rgba(246,241,245,.5)'; World.near4(P.p.x - 22, P.p.z - 22, P.p.x + 22, P.p.z + 22, b => { if (b.y1 > P.p.y + .5 && b.y0 < P.p.y + 1.5) c.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); }); for (const e of this.enemies) if (e.alive && !e.veil && (e.shown > 0 || e.see)) { c.fillStyle = '#ff3f68'; c.beginPath(); c.arc(e.p.x, e.p.z, e.isBoss && !e.war ? 2.1 : 1.25, 0, 7); c.fill(); } if (Buddy.out) { const q = Buddy.p.p; c.fillStyle = CAST[Buddy.cur].col; c.beginPath(); c.arc(q.x, q.z, 1.2, 0, 7); c.fill(); } Arena.draw(c); Coop.radar(c); Street.radar(c); if (Roam.on) { c.fillStyle = 'rgba(255,63,104,.3)'; for (const t of TURF) { c.beginPath(); c.arc(t.x, t.z, t.r, 0, 7); c.fill(); } c.fillStyle = '#fff'; for (const k in Folk.cast) { const q = Folk.cast[k]; if (!q.off && q.root.visible) { c.beginPath(); c.arc(q.p.x, q.p.z, .9, 0, 7); c.fill(); } } c.fillStyle = '#ffb020'; if (Drive.car) { const q = Drive.car; c.fillRect(q.x - 1.2, q.z - 1.2, 2.4, 2.4); } Guide.radar(c); if (Fz.key === 'f_slum') { const x = DEPOT.door.x - P.p.x, z = DEPOT.door.z - P.p.z, m = Math.min(1, 18.5 / Math.hypot(x, z)); c.fillStyle = '#40d8ff'; c.save(); c.translate(P.p.x + x * m, P.p.z + z * m); c.rotate(-P.yaw); c.beginPath(); c.moveTo(0, -2.6); c.lineTo(2.3, -.6); c.lineTo(2.3, 2); c.lineTo(-2.3, 2); c.lineTo(-2.3, -.6); c.fill(); c.restore(); } /* アジトの方角 */ const q = Roam.job || (Guide.sel() ? null : Roam.pin); if (q) { const dx = q.x - P.p.x, dz = q.z - P.p.z, l = Math.hypot(dx, dz), m = Math.min(1, 18.5 / l); c.fillStyle = Roam.job ? '#ffb020' : '#fff'; c.beginPath(); c.arc(P.p.x + dx * m, P.p.z + dz * m, 2, 0, 7); c.fill(); } } c.restore(); if (Race.on) Race.radar(c); if (Fz.key) Fz.stat(c); if (Race.on) return; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(88, 78); c.lineTo(95, 96); c.lineTo(88, 92); c.lineTo(81, 96); c.fill(); }
  },
  render() { if (Thumb.off) this.resize(); Lite.feet(); if (this.state === 'deco') return Deco.now.view(); if (this.state === 'photo') return Photo.on && Photo.view(); const R = this.R; if (!Coop.place && !Kura.on) World.cull(this.camera); Term.cull(this.camera); if (this.touch) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = (this.fr = (this.fr || 0) + 1) % (this.lean ? 3 : 2) === 0; } const g = (this.state === 'play' || this.state === 'pause' || this.state === 'dying') && !this.safe && !this.load && !this.rider; Post.render(R, this.scene, this.camera, g && !this.opt.tps && !this.scoped && this.gun.scene, this.gun.cam); },
  // 街で立ち止まっているとき。人や敵の絵の下ごしらえは、動いていないあいだに少しずつ進める
  idle() { const P = this.player; return this.state === 'play' && this.safe && !Talk.on && this.time > 4 && Math.hypot(P.v.x, P.v.z) < .1; },
  loop(t) {
    requestAnimationFrame(q => this.loop(q)); if ((this.state === 'home' && !Link.busy || this.idle()) && (this.wT = (this.wT || 0) + 1) % 45 === 44) Folk.warm() || Foes.warm(); if (this.held()) { this.lastT = t; return; } const ms = t - (this.lastT || t - 16); if (ms < 7) return; this.lastT = t; this.tick(clamp(ms / 1000, .001, .05)); this.render(); Warm.tick();
    Auto.frame(ms);
  },
};
// 起動（読み込み表示を先に描いてから組み立てる。部品がすべて届くのを待つ）
requestAnimationFrame(() => setTimeout(() => { const go = () => {
  try { G.init(); Mdl.boot(); if (!/notloop/.test(location.hash)) requestAnimationFrame(t => G.loop(t)); }
  catch (e) { console.error(e); bootFail(); }
  }, run = () => Lite.fell ? Lite.ask(go) : go(); document.readyState === 'loading' ? addEventListener('DOMContentLoaded', run, { once: true }) : run();
}, 30));
