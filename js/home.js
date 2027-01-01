// ホーム画面、依頼、ガチャ、装備、結果の画面
const Thumb = {
  img: {},
  // ゲームと同じ塗りと輪郭線で、背景の透けた絵を作る
  shoot(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; try { this.frame(w, h, Gfx.lite ? 1 : 2, draw, c.getContext('2d')); return c.toDataURL(); } finally { this.back(); } },
  // w×h の s 倍で1度描き、g の画面いっぱいに写す
  frame(w, h, s, draw, g) {
    const R = G.R, C = g.canvas; G.fit(w * s, h * s, 1); const u = Post.mat.uniforms, o = [u.speed.value, u.hit.value]; u.cut.value = 1; u.speed.value = u.hit.value = 0; const K = Gfx.studio();
    try { draw(w / h); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, C.width, C.height); g.drawImage(R.domElement, 0, 0, C.width, C.height); } finally { Gfx.studio(K); u.cut.value = 0; [u.speed.value, u.hit.value] = o; }
  },
  // 画面の大きさを元に戻す。端末の画面で隠れている間は、何枚か続けて描けるように少し待つ
  back() { clearTimeout(this.bt); if (!Link.solid) return G.resize(); this.off = 1; if (Spin.on || Fitting.on) return; /* 立体の表示が同じ大きさで描き続ける */ this.bt = setTimeout(() => { if (this.off && !Spin.on && !Fitting.on) G.resize(); }, 600); },
  stage() { const S = new THREE.Scene(), L = new THREE.DirectionalLight(0xffe0c8, 3.6); L.position.set(3, 4, 2.5); S.add(L, new THREE.HemisphereLight(0xd8d0ff, 0xc890a8, 2.6)); return S; },
  gun(it) {
    const k = Parts.key(it); if (this.img[k]) return this.img[k]; const A = G.gun, had = A.models[k], m = A.model(it), g = m.g, S = this.stage(), hid = [m.hand, m.rh, m.rh2, m.flash, m.shell].filter(Boolean), vis = hid.map(o => o.visible), was = g.visible, q = g.rotation.clone();
    m.show?.(); hid.forEach(o => { o.visible = false; }); g.visible = true; g.rotation.set(0, 0, 0); S.add(g); S.updateMatrixWorld(true);
    const b = new THREE.Box3(); g.traverseVisible(o => { if (o.isMesh) b.union(new THREE.Box3().setFromObject(o)); }); const c = b.getCenter(new V3()), z = b.getSize(new V3());
    const url = this.img[k] = this.shoot(480, 220, a => { const cam = new THREE.PerspectiveCamera(20, a, .012, 8), t = Math.tan(Math.PI / 18), d = Math.max(z.z / 2 / a, z.y / 2) * 1.1 / t; cam.position.set(c.x + d, c.y + d * .1, c.z - d * .16); cam.lookAt(c); Post.render(G.R, new THREE.Scene(), cam, S, cam); });
    A.holder.add(g); g.visible = was; g.rotation.copy(q); hid.forEach((o, i) => { o.visible = vis[i]; }); if (!had) { A.holder.remove(g); g.traverse(o => o.geometry?.dispose()); delete A.models[k]; } return url; // 絵だけ残して、使わない銃は片づける
  },
  face(n) {
    const k = 'face' + n; if (this.img[k]) return this.img[k]; const S = this.stage(), e = this.model ||= new Enemy(0, G.bossE.mesh.material); e.mesh.geometry = Foes.geo(n);
    Object.assign(e, { alive: true, phase: 0, walk: 0, crouch: 0, aim: 0, aimP: 0, hurt: 0, kick: 0, yaw: n % 2 ? .45 : -.4 }); e.p.set(0, 0, 0); e.root.visible = true; e.pose(); S.add(e.root);
    return this.img[k] = this.shoot(320, 300, a => { const c = new THREE.PerspectiveCamera(27, a, .05, 600); c.position.set(0, 1.5, 1.95); c.lookAt(0, 1.41, 0); Post.render(G.R, S, c); });
  },
  // 上着・靴・道具の絵
  gear(it) {
    const c = it.col, K = '#1a1024', w = '#fff6f0', art = Lim.ART[it.art]?.(c, w, K) || { armor: `<path d="M34 16l-20 12 7 26 9-3v45h40V51l9 3 7-26-20-12-16 9z" fill="${c}"/><path d="M34 16l16 30 16-30-16 9zM50 46v50" fill="${w}"/><path d="M38 66h7M55 66h7" /><path d="M21 54l9-3M79 54l-9-3" />`,
      boots: `<path d="M26 14h26v36l28 14q8 4 8 14v8H26z" fill="${c}"/><path d="M22 84h68v10H22z" fill="${w}"/><path d="M42 34h12M42 44h12M52 56l10-8"/><path d="M26 22h26" />`,
      mag: `<path d="M20 22h20l8 66H28zM54 22h20l8 66H62z" fill="${c}"/><path d="M22 34h20M24 50h20M26 66h20M56 34h20M58 50h20M60 66h20"/><path d="M24 22l4-10h8l3 10M58 22l4-10h8l3 10" fill="${w}"/>`,
      nade: `<path d="M16 44h68v42q0 8-8 8H24q-8 0-8-8z" fill="${c}"/><path d="M14 36h72v18H14z" fill="${w}"/><circle cx="50" cy="54" r="5" fill="${K}"/><path d="M28 36V20q8-8 16 0v16M56 36V20q8-8 16 0v16" fill="${c}"/>`,
      glove: `<path d="M30 92V60L14 46q-4-8 6-9l13 9V18q6-7 11 0v20-26q6-7 11 0v26-22q6-7 11 0v24-14q6-6 10 0v40l-6 18v8z" fill="${c}"/><path d="M28 80h44v14H28z" fill="${w}"/>`,
      book: `<path d="M20 12h54q8 0 8 8v72H28q-8 0-8-8z" fill="${c}"/><path d="M28 84h54v8H28q-5-4 0-8z" fill="${w}"/><path d="M34 28h34v18H34z" fill="${w}"/><path d="M70 12v44l-6-6-6 6V12" fill="#ffb020"/>`,
      patch: `<path d="M22 66L66 22q8-6 14 0t0 14L36 80q-8 6-14 0t0-14z" fill="${c}"/><path d="M40 48l14-14 14 14-14 14z" fill="${w}"/><path d="M50 40v0M58 48v0M50 56v0M44 48v0"/><path d="M30 28l44 44" stroke="${c}" stroke-width="13"/>`,
      watch: `<path d="M50 18V8M42 8h16"/><circle cx="50" cy="56" r="36" fill="${c}"/><circle cx="50" cy="56" r="27" fill="${w}"/><path d="M50 56V38M50 56l13 9" stroke-width="5"/><path d="M50 33v4M50 75v4M27 56h4M69 56h4"/><path d="M24 78Q6 90 12 100" stroke="${c}" stroke-width="5"/>`,
      eye: `<path d="M8 50q42-46 84 0-42 46-84 0z" fill="${w}"/><circle cx="50" cy="50" r="19" fill="${c}"/><circle cx="50" cy="50" r="8" fill="${K}"/><path d="M50 22v12M50 66v12M22 50h12M66 50h12"/>` }[it.art || it.slot];
    return `<svg viewBox="0 0 100 104" stroke="${K}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art}</svg>`;
  },
  of(it) { if (it.slot === 'bike') return `<img src="${Car.icon(it.id)}" alt="">`; if (it.slot === 'skin') return `<img src="${Skin.img(it)}" alt="">`; return WDEF[it.slot] ? `<img src="${this.gun(it)}" alt="">` : this.gear(it); },
  // 銃がたくさん並ぶ画面では、絵を少しずつ作って差しこむ
  lazy(it) { if (!WDEF[it.slot] || this.img[Parts.key(it)]) return this.of(it); clearTimeout(this.lt); this.lt = setTimeout(() => this.fill(), 30); return `<img data-gun="${it.id}" alt="">`; },
  fill() { if (!G.menu()) return; const q = document.querySelector('img[data-gun]'); if (!q) return; const id = q.dataset.gun, u = this.gun(ITEM[id]); for (const i of document.querySelectorAll(`img[data-gun="${id}"]`)) { i.src = u; i.removeAttribute('data-gun'); } this.lt = setTimeout(() => this.fill(), 16); },
};

const slotTag = it => it.slot === 'skin' ? 'スキン' : it.slot === 'bike' ? 'バイク' : KINDS[it.slot] || slotName(it.slot);
const yen = n => `${n.toLocaleString()} G`, stars = n => n ? '★'.repeat(n) : '初期装備', slotName = id => SLOTS.find(s => s.id === id).name;
const Home = {
  slot: 'w1', sel: null, last: 1,
  init() {
    for (const b of document.querySelectorAll('.back')) b.onclick = () => this.back();
    $('rnext').onclick = () => this.goDue ? Report.go() : this.missions('main'); $('rgacha').onclick = () => this.gacha();
    $('pull1').onclick = () => this.pull(1); $('pull10').onclick = () => this.pull(10);
    $('case').onclick = () => this.open(); $('rvall').onclick = () => { this.run++; for (const c of $('cards').children) this.flip(c); }; $('rvclose').onclick = () => { this.run++; $('reveal').hidden = true; this.gacha(); }; $('rvagain').onclick = () => this.pull(this.last);
    
    $('slots').onclick = e => { const b = e.target.closest('[data-slot]'); if (b) { this.slot = b.dataset.slot; this.sel = null; this.gear(); } };
    $('kinds').onclick = e => { const k = e.target.closest('[data-k]'); if (!k) return; this.kind = this.kind === k.dataset.k ? '' : k.dataset.k; this.sel = null; $('items').scrollTop = 0; Sound.ui('uiTab'); this.gear(); $('items').scrollTop = 0; };
    $('items').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { this.sel = b.dataset.i; this.gear(); } };
    $('detail').onclick = e => { if (e.target.closest('[data-bench]')) return Parts.open(this.sel || Hunter.s.equip[this.slot]); const b = e.target.closest('[data-eq]'); if (!b) return; if (b.dataset.eq === 'off') Hunter.unequip(this.slot); else Hunter.equip(b.dataset.eq, this.slot); Sound.play('bolt', { vol: .5 }); this.gear(); };
    Show.init(); Tailor.init(); Spin.init(); Fitting.init(); VA.init(); DOS.init(); Atelier.init();
    $('cards').onclick = e => { const c = e.target.closest('.card'); if (!c) return; if (!c.classList.contains('up')) return this.flip(c); ITEM[c.dataset.i].slot === 'skin' ? Skin.wear(c.dataset.i, 1) : Hunter.equip(c.dataset.i); Sound.play('bolt', { vol: .5 }); this.marks(); };
    addEventListener('keydown', e => { if (e.code !== 'Escape' || !G.menu() || Show.on || !$('gcut').hidden) return; if (!$('how').hidden) { $('how').hidden = true; return; } if (!$('reveal').hidden) return; if (Link.is(G.state)) return Link.back(); if ($('opts').hidden) this.back(); });
    this.drag(); this.hub(); Report.init(); this.home(false);
  },
  // 表示を回しているあいだは指の向きと画面の向きが食い違うので、スクロールを自前で動かす
  drag() {
    let d = null, block = 0; const box = e => { for (let n = e.target; n && n.id !== 'app'; n = n.parentElement) { const s = getComputedStyle(n), x = /auto|scroll/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1, y = /auto|scroll/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1; if (x || y) return n; } };
    addEventListener('pointerdown', e => { d = null; if (!G.rot || e.pointerType === 'mouse' || (G.state === 'play' && !e.target.closest(OVER)) || e.target.closest('input')) return; const n = box(e); if (n) { const p = G.pt(e); d = { n, id: e.pointerId, x: p.x, y: p.y, vx: 0, vy: 0, t: e.timeStamp }; } });
    addEventListener('pointermove', e => {
      if (!d || d.id !== e.pointerId || d.end) return; const p = G.pt(e), x = p.x - d.x, y = p.y - d.y; if (!d.on && Math.hypot(x, y) < 8) return; d.on = true; const dt = Math.max(1, e.timeStamp - d.t); d.vx = lerp(d.vx, x / dt, .5); d.vy = lerp(d.vy, y / dt, .5); d.n.scrollLeft -= x; d.n.scrollTop -= y; d.x = p.x; d.y = p.y; d.t = e.timeStamp;
    });
    const up = e => {
      if (!d || d.id !== e.pointerId || !d.on) return; block = e.timeStamp + 350; const q = d; q.end = true; if (e.timeStamp - q.t > 80) return; let t = performance.now(), fx = q.n.scrollLeft, fy = q.n.scrollTop;
      const go = n => { if (d !== q) return; const dt = Math.min(40, n - t); t = n; const k = Math.exp(-dt / 320); fx -= q.vx * dt; fy -= q.vy * dt; q.vx *= k; q.vy *= k; q.n.scrollLeft = fx; q.n.scrollTop = fy; if (Math.hypot(q.vx, q.vy) > .02) requestAnimationFrame(go); }; requestAnimationFrame(go);
    }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('click', e => { if (e.timeStamp < block) { e.stopPropagation(); e.preventDefault(); block = 0; } }, true);
  },
  purse() { for (const p of document.querySelectorAll('.purse')) p.textContent = yen(Hunter.s.money); },
  // 街の中から開いた画面は街へ、それ以外はホームへ戻る
  back() { if (Parts.shut()) return; const lk = Link.is(G.state); if (lk && Link.pop()) return; if (Shop.back()) return; if (G.state === 'pad') return Pad.close(); if (G.state === 'photo') return Photo.back(); if (G.state === 'deco') Deco.now.close(); if (Roam.on && this.street) { if (lk) return Link.close(); this.street = false; return Roam.back(); } this.home(); },
  fresh(slot) { if (slot === 'skin') return Object.keys(Hunter.s.skins || {}).filter(i => !Hunter.s.seen[i]); return Object.keys(Hunter.s.owned).filter(i => ITEM[i]?.star && !Hunter.s.seen[i] && (!slot || (GUNS.includes(slot) ? isGun(ITEM[i]) : ITEM[i].slot === slot))); },
  // 初回は短い案内で、どこをタップしても進む。LINK≡から開いたときは全文を出し、ボタンで閉じる
  how(then) {
    const e = $('how'), first = !Hunter.s.how, t0 = performance.now(), go = () => { e.onclick = null; e.hidden = true; Hunter.s.how = true; Hunter.save(); then?.(); }; e.hidden = false; e.classList.toggle('first', first); $('howok').textContent = first ? 'タップしてはじめる' : '閉じる'; e.querySelector('.hf').scrollTop = 0;
    e.onclick = q => { if (q.target.closest('#bkhow') || performance.now() - t0 < 350) return; if (first || q.target.closest('#howok')) go(); }; $('howok').focus({ preventScroll: true });
  },
  start(m) { if (Link.deny() || Fz.cut()) return; if (Coop.on) { Sound.play('dry', { vol: .5 }); return Link.say('この依頼は1人用です。友達とは「物語」やほかの依頼で遊べます。'); } const go = () => G.sortie(m); Hunter.s.how ? go() : this.how(go); },

  // ---- ガチャ ----
  gacha() {
    Clock.sync(); this.purse(); Market.draw();
    G.go('gacha');
  },
  // 全部そろったあとのスキンのガチャは、1回ごとに警告を出し、もう一度押したら回す
  warn(n) { if ($('reveal').hidden) Market.draw(); this.sure = n; Sound.ui('uiTap'); if ($('reveal').hidden) { const b = $(n === 10 ? 'pull10' : 'pull1'); $('pullmsg').textContent = '全部そろっています。引いても、かぶりだけです。'; b.querySelector('b').textContent = 'それでも引く'; b.classList.add('sure'); } else { $('rvfrag').textContent = '全部そろっています。引いても、かぶりだけです。'; $('rvagain').textContent = `それでも引く　${yen(Skin.fee(Market.tab) * n)}`; } },
  pull(n) {
    if (this.lock > performance.now()) return; if (Market.moved()) { this.run++; $('reveal').hidden = true; this.gacha(); $('pullmsg').textContent = '品ぞろえが替わりました。確かめてから、もう一度引いてください。'; return Sound.play('dry', { vol: .6 }); } if (Market.tab === 'frag') return Market.trade(); if (['bike', 'real'].includes(Market.tab)) return VA.pull(n); if (Market.tab === 'dos') return DOS.pull(n); const sk = SkLim.is(Market.tab); if (sk && !Skin.left(Market.tab).length && Hunter.s.money >= Skin.fee(Market.tab) * n && this.sure !== n) return this.warn(n); this.sure = false; const cost = sk ? Skin.fee(Market.tab) * n : Market.fee(n), out = sk ? Skin.pull(n, Market.tab) : Hunter.pull(n); if (!out) { if (Till.lack(cost)) return; const need = cost - Hunter.s.money, t = `あと ${yen(need)} 足りません。依頼で稼ぎましょう。`; Sound.play('dry', { vol: .6 }); if ($('reveal').hidden) $('pullmsg').textContent = t; else $('rvagain').textContent = 'G が足りません'; return; }
    Spin.stop(); Fitting.stop(); this.last = n; this.purse(); const fr = sk ? out.reduce((a, r) => a + r.frag, 0) : n * FRAG.per; $('rvfrag').textContent = !fr ? '' : `欠片 +${fr}　いま ${Hunter.s.frag.toLocaleString()} 個`; const R = $('reveal'), best = Math.max(...out.map(r => r.it.star)); R.className = `panel shut b${best} ${n > 1 ? 'ten' : 'one'}${sk ? ' sk' : ''}${G.opt.fxs ? '' : ' calm'}`; const m = G.opt.fxs || GLog.skip ? GLog.mode : 0; this.quick = 0; if (sk && n > 1 && G.opt.fxs && !m) for (const r of out) r.up = Tailor.ups(r.it.star); R.hidden = false; $('rvagain').textContent = Till.more = `もう${n}${sk ? '着' : '回'}　${yen(cost)}`;
    const cards = () => { $('cards').innerHTML = out.map(({ it, isNew, lv, back, frag, up }) => `<button class="card s${up ? up[0] : it.star}" data-i="${it.id}" data-star="${it.star}" aria-label="伏せたカード"><span class="bk"></span><span class="fr"><i class="st">${stars(it.star)}</i><span class="art">${Thumb.of(it)}</span><b>${it.name}</b><small>${isNew ? sk && n > 1 ? '初入手' : `${slotTag(it)}・新` : sk ? n > 1 ? `欠片 +${frag}` : `かぶり・欠片 +${frag}個` : back ? `+${yen(back)}` : `Lv.${lv}に強化`}</small><em></em></span></button>`).join(''); };
    this.out = out; this.run = (this.run || 0) + 1; /* 前の回のめくりかけを止める */ if (m) return this.fast(m, cards); if (G.opt.fxs) { R.classList.remove('shut'); R.classList.add('wait'); if (!sk) cards(); return (sk ? Tailor : Show).play(out, () => { if (sk) cards(); R.classList.remove('wait'); R.classList.add('opened'); this.quick === 2 ? this.flat() : this.auto(0); }); }
    cards(); Sound.play('swap', { vol: .7 }); $('case').focus({ preventScroll: true });
  },
  // 演出を短くして結果を出す。m: 1 ★5と★6の名乗りだけ、2 結果だけ
  fast(m, cards) {
    const R = $('reveal'), miss = this.out.map(r => r.it).filter(k => k.slot === 'skin' && !Thumb.img['sk_' + k.id]); R.classList.remove('shut'); R.classList.add('wait'); this.quick = m;
    const go = () => { Tailor.el.hidden = true; cards(); R.classList.remove('wait'); R.classList.add('opened'); if (m === 2 || !this.out.some(r => r.it.star >= 5)) return this.flat(); [...$('cards').children].forEach((c, i) => { if (this.out[i].it.star < 5) this.flip(c, 1); }); this.auto(0); }; miss.length ? Tailor.prep(miss, go) : go();
  },
  // 残りの札を全部開く。続けて押したときに、もう1度引いてしまわないよう少し待つ
  flat() { this.run = (this.run || 0) + 1; this.lock = performance.now() + 600; for (const c of $('cards').children) this.flip(c, 1); Sound.play(this.out.some(r => r.it.star >= 5) ? 'rare' : 'coin', { vol: .7 }); },
  // 「まとめて飛ばす」：どの場面からでも、残りの演出を飛ばして結果へ
  rush() { Sound.ui('uiTap'); this.quick = 2; if (Show.on) { Show.big = Show.beat = Show.off = 0; return Show.end(); } if (Tailor.on) return Tailor.end(); Show.drop(); this.flat(); },
  open() {
    const R = $('reveal'); if (!R.classList.contains('shut')) return; R.classList.remove('shut'); R.classList.add('opened'); Sound.play('magin', { vol: .8 }); Sound.play('down', { vol: .6 }); if (R.classList.contains('b5') || R.classList.contains('b6')) Sound.play('rare', { vol: .7, delay: .15 });
    if (R.classList.contains('one')) setTimeout(() => { const c = $('cards').firstElementChild; if (c) this.flip(c); }, G.opt.fxs ? 420 : 0);
  },
  // 端から順にめくる。大当たりは手前で止めて、名乗りを挟む
  auto(i) {
    const L = [...$('cards').children], c = L[i], run = this.run = (this.run || 0) + (i ? 0 : 1); if (!c || $('reveal').hidden) return; const r = this.out[i], next = () => { if (this.run === run) setTimeout(() => { if (this.run === run) this.auto2(i + 1, run); }, r.it.star > 3 ? 260 : 130); }; if (c.classList.contains('up')) return this.quick ? this.auto2(i + 1, run) : next();
    const big = r.it.star >= 5 || (r.it.star === 4 && L.length === 1 && !this.quick), open = () => { if (this.run !== run || c.classList.contains('up')) return next(); if (big) { (r.it.slot === 'skin' ? Tailor : Show).cut(r, () => { this.flip(c, 1); next(); }); if (L.length > 1) $('gcut').insertAdjacentHTML('beforeend', '<button class="gall">まとめて飛ばす</button>'); } else { this.flip(c); next(); } }; if (r.up) Tailor.promo(c, r, open, () => this.run === run && !c.classList.contains('up')); else if (r.it.slot === 'skin' && L.length === 1) open(); else if (r.it.star > 3) { c.classList.add('near'); Sound.play('heart', { vol: .9 }); setTimeout(open, r.it.star === 6 ? 1300 : r.it.star === 5 ? 800 : 350); } else open();
  },
  auto2(i, run) { if (this.run === run) this.auto(i); },
  flip(c, quiet) { if (c.classList.contains('up')) return; c.classList.add('up'); const it = ITEM[c.dataset.i]; if (it.slot === 'skin') { Tailor.dye(c, it.star); c.classList.remove('charge', 'rose'); } c.setAttribute('aria-label', `${stars(it.star)} ${it.name}`); c.classList.remove('near'); Sound.play('flip', { vol: .8 }); if (quiet); else if (it.star >= 5) Sound.play('rare', { vol: .7 }); else if (it.star === 4) Sound.play('coin', { vol: .5 }); this.marks(); if (![...$('cards').children].some(q => !q.classList.contains('up'))) $('reveal').classList.add('all'); },
  marks() { const e = Hunter.s.equip; for (const c of $('cards').children) { const i = c.dataset.i, sk = ITEM[i].slot === 'skin', on = sk ? Skin.is(ITEM[i]) : Object.values(e).includes(i); c.classList.toggle('on', on); c.querySelector('em').textContent = sk ? on ? '着用中' : c.parentNode.children.length > 1 ? '着替える' : 'タップで着替える' : on ? '装備中' : 'タップで装備'; } },

  // ---- 装備 ----
  // 武器の種類で絞りこむ見出し。もう一度押すと全部に戻る
  kindBar(on) { $('kinds').hidden = !on; if (!on) return; const s = Hunter.s, nw = k => ITEMS.some(i => i.slot === k && i.star && s.owned[i.id] && !s.seen[i.id]); $('kinds').innerHTML = `<button data-k="" aria-pressed="${!this.kind}" style="--k:#f4f1ea">すべて</button>` + Object.keys(KINDS).map(k => `<button data-k="${k}" aria-pressed="${this.kind === k}" style="--k:${KLOOK[k][0]}">${kindIcon(k)}<small>${{ smg: 'サブマシン', shotgun: 'ショット' }[k] || KINDS[k]}</small>${nw(k) ? '<i></i>' : ''}</button>`).join(''); },
  gear() {
    const s = Hunter.s, G0 = GUNS.includes(this.slot), order = Object.keys(KINDS), list = ITEMS.filter(i => G0 ? isGun(i) && (!this.kind || i.slot === this.kind) : i.slot === this.slot); if (G0) list.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot) || !!s.owned[b.id] - !!s.owned[a.id] || b.star - a.star); $('items').classList.toggle('guns', G0); this.kindBar(G0); this.purse(); const top = $('items').scrollTop, same = G.state === 'gear'; if (!same) { Parts.on = null; Parts.draw(); }
    $('locker').classList.toggle('setting', this.slot === 'set'); $('slots').innerHTML = Sets.tabs() + SLOTS.map(q => `<button data-slot="${q.id}" aria-pressed="${q.id === this.slot}">${q.name}${GUNS.includes(q.id) ? kindTag(ITEM[s.equip[q.id]].slot) : ''}${this.fresh(q.id).length ? '<i></i>' : ''}</button>`).join('') + `<button data-slot="heal" aria-pressed="${this.slot === 'heal'}">回復<small>${Heal.now.name}</small></button><button data-slot="skin" aria-pressed="${this.slot === 'skin'}">見た目<small>${Skin.now.name}</small>${this.fresh('skin').length ? '<i></i>' : ''}</button>`; if (['skin', 'heal', 'set'].includes(this.slot)) { ({ skin: Skin, heal: Heal, set: Sets })[this.slot].gear(); if (!same) G.go('gear'); $('items').scrollTop = same ? top : 0; return; }
    const eq = ITEM[s.equip[this.slot]], sel = ITEM[this.sel] || (list.includes(eq) && eq) || list.find(i => s.owned[i.id]) || list[0]; if (this.sel && s.owned[sel.id] && !s.seen[sel.id]) { s.seen[sel.id] = 1; Hunter.save(); }
    let kd = ''; $('items').innerHTML = list.map(i => { const o = s.owned[i.id]; let hd = ''; if (G0 && i.slot !== kd) { kd = i.slot; const L = list.filter(q => q.slot === kd); hd = `<h4 style="--k:${KLOOK[kd][0]}">${kindIcon(kd)}<b>${KINDS[kd]}</b><small>${KSAY[kd]}</small><span class="num">${L.filter(q => s.owned[q.id]).length}/${L.length}</span></h4>`; } return hd + `<button class="it s${i.star} ${o ? '' : 'none'}" data-i="${i.id}" aria-pressed="${i === sel}"><span class="art">${Thumb.lazy(i)}</span><b>${o ? i.name : '未入手'}</b><small>${stars(i.star)}${o > 1 ? `　Lv.${o}` : ''}</small>${G0 && GUNS.some(k => s.equip[k] === i.id) ? `<em>${slotName(GUNS.find(k => s.equip[k] === i.id))}</em>` : s.equip[i.slot] === i.id ? '<em>装備中</em>' : o && i.star && !s.seen[i.id] ? '<em class="new">新着</em>' : ''}</button>`; }).join('');
    const o = s.owned[sel.id], on = s.equip[this.slot] === sel.id, gun = WDEF[sel.slot]; let body;
    if (gun) {
      const w = Hunter.weapon(sel, o || 1), c = Hunter.weapon(ITEM[s.equip[this.slot]]), row = (n, f, max, t) => { const a = f(w), b = f(c), p = v => clamp(v / max * 100, 3, 100).toFixed(0); return `<div class="bar"><span>${n}</span><i><u style="width:${p(a)}%"></u>${on ? '' : `<s style="left:${p(b)}%"></s>`}</i><b class="num">${t(w)}</b></div>`; };
      body = `<p>${KINDS[sel.slot]}　${w.cal}</p>${sel.trait ? `<p class="trait"><b>${sel.trait[0]}</b>${sel.trait[1]}</p>` : ''}` + row('威力', q => q.dmg * (q.pellets || 1), 260, q => Math.round(q.dmg) + (q.pellets ? `×${q.pellets}` : '')) + row('連射', q => q.rpm, 1200, q => q.rpm) + row('弾数', q => q.mag, 110, q => q.mag) + row('当てやすさ', q => 1 / q.hip, 66, q => Math.round(1 / q.hip)) + (on ? '' : '<p class="hint">白い線は、いま装備している物の値です。</p>');
    } else { const f = Hunter.effects(sel, o || 1); body = Object.keys(f).map(k => `<div class="fx"><span>${FX_TEXT[k][0]}</span><b class="num">${FX_TEXT[k][1](f[k])}</b></div>`).join(''); }
    $('detail').innerHTML = `<div class="big s${sel.star} ${o ? '' : 'none'}">${Thumb.of(sel)}</div><div class="spec"><h3>${o ? sel.name : '未入手'} <small class="s${sel.star}">${stars(sel.star)}${o ? `　Lv.${o}` : ''}</small></h3><p>${o ? sel.note : sel.made ? '武器店「鉄火」の店の中でだけ買えます。店主の認定試験に合格すると、注文できます。' : sel.tek ? '武器店「鉄火」の店の中で、8,000 G で買えます。' : sel.auc ? '闇オークションにだけ出る一点物です。会場は臨海地区の第五倉庫。' : sel.vault ? '極光銀行の地下金庫で買えます。入れるのはブラック会員だけです。' : sel.yusa ? '街を歩いていると現れる「遊び人」遊佐 玄に勝つと手に入ります。' : sel.raid ? `${TITANS[sel.raid].name}などの3人レイドでもらう討伐印と、集会所で交換できます。` : sel.lim ? (u => `限定装備のガチャ「${u.t}」にだけ出ます。${u.on ? `いま開催中です（${Market.date(u.end)}まで）。` : `次は${Market.date(u.from)}からです。`}`)(Lim.when(sel)) : 'ガチャで手に入ります。'}</p>${body}${!o ? '' : on ? (gun ? '<button disabled>装備中</button>' : '<button data-eq="off">外す</button>') : `<button class="go" data-eq="${sel.id}">${gun ? `${slotName(this.slot)}に装備` : '装備する'}</button>`}${gun && o ? `<button class="tn" data-bench>${Parts.chips(sel.id)}<b>改造する</b></button>` : ''}</div>`;
    if (!same) G.go('gear'); $('items').scrollTop = same ? top : 0;
  },

  // ---- 結果 ----
  result({ win, quit, pay, best, late }) {
    const M = G.mission, end = M.type === 'endless', acc = G.shotsN ? Math.round(G.hits / G.shotsN * 100) : 0; $('over').classList.toggle('win', !!win || end);
    $('rhead2').textContent = win ? '依頼達成' : quit ? '撤退' : end ? '夜が明けた' : late ? '時間切れ' : '依頼失敗'; $('rsub').textContent = end ? `終わらない夜　${G.score.toLocaleString()}点${best ? '（自己ベスト更新）' : `（自己ベスト ${G.opt.best.toLocaleString()}点）`}` : M.name;
    { if (!win && !quit) Minato.run = -1; const lv = Math.max(1, Minato.lvOf(M)), [f, t] = Minato.split(Minato.pick((win ? 'win' : 'lose') + lv, quit ? ['無事に戻ってくれて、よかったです。', 'smile|引き返せるのも、腕のうちですよ。', '仕切り直しましょう。お茶、いれておきますね。'] : MINATO[win ? 'win' : 'lose'][lv - 1])); $('rmin').innerHTML = `<img src="${Folk.portrait('minato', f === 'angry' ? 'n' : f)}" alt=""><span>${t}</span>`; }
    $('pay').innerHTML = pay.rows.map(([n, v]) => `<div><span>${n}</span><b class="num">+${yen(v)}</b></div>`).join('') + `<div class="sum"><span>手に入れた賞金</span><b class="num">${yen(pay.total)}</b></div>`;
    const st = [['撃破', G.kills], ['ヘッドショット', G.heads], ['命中率', acc + '%']]; if (end) st.unshift(['ウェーブ', G.wave]); $('rstat').innerHTML = st.map(([a, b]) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('');
    if (pay.due) $('pay').innerHTML += `<p class="due">依頼の報酬 <b class="num">${yen(pay.due)}</b> は、賞金稼ぎ事務所で報告すると受け取れます。${pay.ex ? `<br>トドメの上乗せ <b class="num">+${yen(pay.ex)}</b> をふくみます。` : ''}</p>`; $('rnext').textContent = pay.due ? '事務所へ報告に行く' : win ? '次の依頼へ' : '依頼を選ぶ'; this.goDue = !!pay.due; $('rgacha').classList.toggle('can', Hunter.s.money >= PULL.one); this.home(false); if (pay.total) Sound.play('coin', { vol: .7 });
  },
};
