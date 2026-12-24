// ホーム画面、依頼、ガチャ、装備、結果の画面
const Thumb = {
  img: {},
  // ゲームと同じ塗りと輪郭線で、背景の透けた絵を作る
  shoot(w, h, draw) {
    const R = G.R, s = 2; R.setPixelRatio(1); R.setSize(w * s, h * s, false); Post.size(w * s, h * s, 1); const u = Post.mat.uniforms, o = [u.speed.value, u.hit.value]; u.cut.value = 1; u.speed.value = u.hit.value = 0; let url = '';
    try { draw(w / h); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, w, h); url = c.toDataURL(); } finally { u.cut.value = 0; [u.speed.value, u.hit.value] = o; G.resize(); } return url;
  },
  stage() { const S = new THREE.Scene(), L = new THREE.DirectionalLight(0xffe0c8, 3.6); L.position.set(3, 4, 2.5); S.add(L, new THREE.HemisphereLight(0xd8d0ff, 0xc890a8, 2.6)); return S; },
  gun(it) {
    if (this.img[it.id]) return this.img[it.id]; const A = G.gun, m = A.model(it), g = m.g, S = this.stage(), hid = [m.hand, m.rh, m.flash, m.shell].filter(Boolean), vis = hid.map(o => o.visible), was = g.visible, q = g.rotation.clone();
    hid.forEach(o => { o.visible = false; }); g.visible = true; g.rotation.set(0, 0, 0); S.add(g); S.updateMatrixWorld(true);
    const b = new THREE.Box3(); g.traverseVisible(o => { if (o.isMesh) b.union(new THREE.Box3().setFromObject(o)); }); const c = b.getCenter(new V3()), z = b.getSize(new V3());
    const url = this.img[it.id] = this.shoot(480, 220, a => { const cam = new THREE.PerspectiveCamera(20, a, .012, 8), t = Math.tan(Math.PI / 18), d = Math.max(z.z / 2 / a, z.y / 2) * 1.1 / t; cam.position.set(c.x + d, c.y + d * .1, c.z - d * .16); cam.lookAt(c); Post.render(G.R, new THREE.Scene(), cam, S, cam); });
    A.holder.add(g); g.visible = was; g.rotation.copy(q); hid.forEach((o, i) => { o.visible = vis[i]; }); return url;
  },
  face(n) {
    const k = 'face' + n; if (this.img[k]) return this.img[k]; const S = this.stage(), e = this.model ||= new Enemy(0, G.bossE.mesh.material); e.mesh.geometry = Enemy.geo[n];
    Object.assign(e, { alive: true, phase: 0, walk: 0, crouch: 0, aim: 0, aimP: 0, hurt: 0, kick: 0, yaw: n % 2 ? .45 : -.4 }); e.p.set(0, 0, 0); e.root.visible = true; e.pose(); S.add(e.root);
    return this.img[k] = this.shoot(320, 300, a => { const c = new THREE.PerspectiveCamera(27, a, .05, 600); c.position.set(0, 1.5, 1.95); c.lookAt(0, 1.41, 0); Post.render(G.R, S, c); });
  },
  // 上着・靴・道具の絵
  gear(it) {
    const c = it.col, K = '#1a1024', w = '#fff6f0', art = { armor: `<path d="M34 16l-20 12 7 26 9-3v45h40V51l9 3 7-26-20-12-16 9z" fill="${c}"/><path d="M34 16l16 30 16-30-16 9zM50 46v50" fill="${w}"/><path d="M38 66h7M55 66h7" /><path d="M21 54l9-3M79 54l-9-3" />`,
      boots: `<path d="M26 14h26v36l28 14q8 4 8 14v8H26z" fill="${c}"/><path d="M22 84h68v10H22z" fill="${w}"/><path d="M42 34h12M42 44h12M52 56l10-8"/><path d="M26 22h26" />`,
      mag: `<path d="M20 22h20l8 66H28zM54 22h20l8 66H62z" fill="${c}"/><path d="M22 34h20M24 50h20M26 66h20M56 34h20M58 50h20M60 66h20"/><path d="M24 22l4-10h8l3 10M58 22l4-10h8l3 10" fill="${w}"/>`,
      nade: `<path d="M16 44h68v42q0 8-8 8H24q-8 0-8-8z" fill="${c}"/><path d="M14 36h72v18H14z" fill="${w}"/><circle cx="50" cy="54" r="5" fill="${K}"/><path d="M28 36V20q8-8 16 0v16M56 36V20q8-8 16 0v16" fill="${c}"/>`,
      glove: `<path d="M30 92V60L14 46q-4-8 6-9l13 9V18q6-7 11 0v20-26q6-7 11 0v26-22q6-7 11 0v24-14q6-6 10 0v40l-6 18v8z" fill="${c}"/><path d="M28 80h44v14H28z" fill="${w}"/>`,
      book: `<path d="M20 12h54q8 0 8 8v72H28q-8 0-8-8z" fill="${c}"/><path d="M28 84h54v8H28q-5-4 0-8z" fill="${w}"/><path d="M34 28h34v18H34z" fill="${w}"/><path d="M70 12v44l-6-6-6 6V12" fill="#ffb020"/>`,
      eye: `<path d="M8 50q42-46 84 0-42 46-84 0z" fill="${w}"/><circle cx="50" cy="50" r="19" fill="${c}"/><circle cx="50" cy="50" r="8" fill="${K}"/><path d="M50 22v12M50 66v12M22 50h12M66 50h12"/>` }[it.art || it.slot];
    return `<svg viewBox="0 0 100 104" stroke="${K}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art}</svg>`;
  },
  of(it) { return WDEF[it.slot] ? `<img src="${this.gun(it)}" alt="">` : this.gear(it); },
};

const yen = n => `${n.toLocaleString()} G`, stars = n => n ? '★'.repeat(n) : '初期装備', slotName = id => SLOTS.find(s => s.id === id).name;
const Home = {
  slot: 'rifle', sel: null, last: 1,
  init() {
    for (const b of document.querySelectorAll('.back')) b.onclick = () => this.home();
    $('toMis').onclick = $('rnext').onclick = () => this.missions(); $('toGacha').onclick = $('rgacha').onclick = () => this.gacha(); $('toGear').onclick = () => this.gear();
    $('toHow').onclick = () => this.how(); $('pull1').onclick = () => this.pull(1); $('pull10').onclick = () => this.pull(10);
    $('case').onclick = () => this.open(); $('rvall').onclick = () => { for (const c of $('cards').children) this.flip(c); }; $('rvclose').onclick = () => { $('reveal').hidden = true; this.gacha(); }; $('rvagain').onclick = () => this.pull(this.last);
    $('posters').onclick = e => { const m = e.target.closest('[data-m]'); if (m) this.start([...MISSIONS, ENDLESS].find(q => q.id === m.dataset.m)); };
    $('slots').onclick = e => { const b = e.target.closest('[data-slot]'); if (b) { this.slot = b.dataset.slot; this.sel = null; this.gear(); } };
    $('items').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { this.sel = b.dataset.i; this.gear(); } };
    $('detail').onclick = e => { const b = e.target.closest('[data-eq]'); if (!b) return; if (b.dataset.eq === 'off') Hunter.unequip(this.slot); else Hunter.equip(b.dataset.eq); Sound.play('bolt', { vol: .5 }); this.gear(); };
    $('cards').onclick = e => { const c = e.target.closest('.card'); if (!c) return; if (!c.classList.contains('up')) return this.flip(c); Hunter.equip(c.dataset.i); Sound.play('bolt', { vol: .5 }); this.marks(); };
    addEventListener('keydown', e => { if (e.code !== 'Escape' || !G.menu()) return; if (!$('how').hidden) { $('how').hidden = true; return; } if ($('opts').hidden && $('reveal').hidden && G.state !== 'home') this.home(); });
    this.drag(); this.home(false);
  },
  // 表示を回しているあいだは指の向きと画面の向きが食い違うので、スクロールを自前で動かす
  drag() {
    let d = null, block = 0; const box = e => { for (let n = e.target; n && n.id !== 'app'; n = n.parentElement) { const s = getComputedStyle(n), x = /auto|scroll/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1, y = /auto|scroll/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1; if (x || y) return n; } };
    addEventListener('pointerdown', e => { d = null; if (!G.rot || e.pointerType === 'mouse' || G.state === 'play' || e.target.closest('input')) return; const n = box(e); if (n) { const p = G.pt(e); d = { n, id: e.pointerId, x: p.x, y: p.y, vx: 0, vy: 0, t: e.timeStamp }; } });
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
  home(go = true) {
    if (Roam.on) return Roam.back();
    const s = Hunter.s, n = Hunter.next(); this.purse(); $('rank').textContent = `${Hunter.rank()}の賞金稼ぎ　通算 ${yen(s.total)}`; $('nextM').textContent = n ? `次は「${n.name}」　${yen(n.reward)}` : '全依頼達成'; $('newDot').hidden = !this.fresh().length; if (go) G.go('home');
  },
  fresh(slot) { return Object.keys(Hunter.s.owned).filter(i => ITEM[i].star && !Hunter.s.seen[i] && (!slot || ITEM[i].slot === slot)); },
  how(then) { $('how').hidden = false; $('howok').onclick = () => { $('how').hidden = true; Hunter.s.how = true; Hunter.save(); then?.(); }; $('howok').focus({ preventScroll: true }); },
  start(m) { const go = () => G.sortie(m); Hunter.s.how ? go() : this.how(go); },

  // ---- 依頼 ----
  missions() {
    this.purse(); const s = Hunter.s, best = G.opt.best, next = Hunter.next();
    $('posters').innerHTML = [...MISSIONS, ENDLESS].map(m => {
      const end = m.type === 'endless', open = end || Hunter.unlocked(m), done = s.cleared[m.id], lv = end ? 0 : Math.min(5, Math.ceil(m.lv / 2));
      return `<article class="poster ${m.type} ${open ? '' : 'lock'} ${m === next ? 'next' : ''}"><div class="pic">${open ? `<img src="${Thumb.face(m.face)}" alt="">` : '<b>？</b>'}${done ? '<i class="done">達成</i>' : ''}</div>
        <h3>${open ? m.name : '未公開の依頼'}</h3><p>${open ? m.text : 'ひとつ前の依頼を達成すると受けられます。'}</p><p class="goal">${open ? goalText(m) : ''}${lv && open ? `<span aria-label="難しさ 5段階の${lv}">${'●'.repeat(lv)}${'○'.repeat(5 - lv)}</span>` : ''}</p>
        <div class="pay num">${end ? (best ? `最高 ${best.toLocaleString()}点` : '制圧ごとに増額') : yen(m.reward)}${!end && open && !done ? `<small>初回 +${yen(m.reward / 2)}</small>` : ''}</div><button data-m="${m.id}" class="go" ${open ? '' : 'disabled'}>${open ? '出撃する' : '未公開'}</button></article>`;
    }).join('');
    G.go('missions'); const P = $('posters'), t = P.querySelector('.next') || P.firstElementChild; P.scrollLeft = t.offsetLeft - (P.clientWidth - t.offsetWidth) / 2;
  },

  // ---- ガチャ ----
  gacha() {
    this.purse(); const s = Hunter.s, top = ITEMS.filter(i => i.star === 5);
    $('show').innerHTML = `<div class="hero">${Thumb.of(ITEM.r4)}</div><div class="prize">${top.filter(i => i.id !== 'r4').map(i => `<figure>${Thumb.of(i)}<figcaption>${i.name}</figcaption></figure>`).join('')}</div><h3>★5「残照」ほか${top.length - 1}種</h3>`;
    const b = (id, n, c) => { $(id).innerHTML = `<b>${n}回</b><span class="num">${yen(c)}</span>`; $(id).classList.toggle('poor', s.money < c); }; b('pull1', 1, PULL.one); b('pull10', 10, PULL.ten); $('pullmsg').textContent = '';
    $('pity').textContent = `10回まとめて回すと★4以上が1つ確定。あと${PULL.pity - s.since5}回以内に★5が必ず出ます。`;
    $('odds').innerHTML = [5, 4, 3].map(n => { const l = ITEMS.filter(i => i.star === n); return `<p><b class="s${n}">★${n}　${Math.round(PULL.rate[n] * 100)}%</b>（1種あたり${(PULL.rate[n] * 100 / l.length).toFixed(2)}%）<br>${l.map(i => i.name).join('、')}</p>`; }).join('') + `<p>同じ物が出ると強化されます（最大Lv.${PULL.maxLv}）。最大まで強化した物は G に換わります（★3 ${PULL.back[3]}、★4 ${PULL.back[4]}、★5 ${PULL.back[5]}）。</p>`;
    G.go('gacha');
  },
  pull(n) {
    const out = Hunter.pull(n); if (!out) { const need = (n === 10 ? PULL.ten : PULL.one) - Hunter.s.money, t = `あと ${yen(need)} 足りません。依頼で稼ぎましょう。`; Sound.play('dry', { vol: .6 }); if ($('reveal').hidden) $('pullmsg').textContent = t; else $('rvagain').textContent = 'G が足りません'; return; }
    this.last = n; this.purse(); const R = $('reveal'), best = Math.max(...out.map(r => r.it.star)); R.className = `panel shut b${best} ${n > 1 ? 'ten' : 'one'}${G.opt.fxs ? '' : ' calm'}`; R.hidden = false; $('rvagain').textContent = `もう${n}回　${yen(n === 10 ? PULL.ten : PULL.one)}`;
    $('cards').innerHTML = out.map(({ it, isNew, lv, back }) => `<button class="card s${it.star}" data-i="${it.id}" data-star="${it.star}" aria-label="伏せたカード"><span class="bk"></span><span class="fr"><i class="st">${stars(it.star)}</i><span class="art">${Thumb.of(it)}</span><b>${it.name}</b><small>${isNew ? `${slotName(it.slot)}・新` : back ? `+${yen(back)}` : `Lv.${lv}に強化`}</small><em></em></span></button>`).join('');
    Sound.play('swap', { vol: .7 }); $('case').focus({ preventScroll: true });
  },
  open() {
    const R = $('reveal'); if (!R.classList.contains('shut')) return; R.classList.remove('shut'); R.classList.add('opened'); Sound.play('magin', { vol: .8 }); Sound.play('down', { vol: .6 }); if (R.classList.contains('b5')) Sound.play('rare', { vol: .7, delay: .15 });
    if (R.classList.contains('one')) setTimeout(() => { const c = $('cards').firstElementChild; if (c) this.flip(c); }, G.opt.fxs ? 420 : 0);
  },
  flip(c) { if (c.classList.contains('up')) return; c.classList.add('up'); const it = ITEM[c.dataset.i]; c.setAttribute('aria-label', `${stars(it.star)} ${it.name}`); Sound.play('flip', { vol: .8 }); if (it.star === 5) Sound.play('rare', { vol: .7 }); else if (it.star === 4) Sound.play('coin', { vol: .5 }); this.marks(); if (![...$('cards').children].some(q => !q.classList.contains('up'))) $('reveal').classList.add('all'); },
  marks() { const e = Hunter.s.equip; for (const c of $('cards').children) { const on = e[ITEM[c.dataset.i].slot] === c.dataset.i; c.classList.toggle('on', on); c.querySelector('em').textContent = on ? '装備中' : 'タップで装備'; } },

  // ---- 装備 ----
  gear() {
    const s = Hunter.s, list = ITEMS.filter(i => i.slot === this.slot); this.purse(); const top = $('items').scrollTop, same = G.state === 'gear';
    $('slots').innerHTML = SLOTS.map(q => `<button data-slot="${q.id}" aria-pressed="${q.id === this.slot}">${q.name}${this.fresh(q.id).length ? '<i></i>' : ''}</button>`).join('');
    const sel = ITEM[this.sel] || ITEM[s.equip[this.slot]] || list.find(i => s.owned[i.id]) || list[0]; if (this.sel && s.owned[sel.id] && !s.seen[sel.id]) { s.seen[sel.id] = 1; Hunter.save(); }
    $('items').innerHTML = list.map(i => { const o = s.owned[i.id]; return `<button class="it s${i.star} ${o ? '' : 'none'}" data-i="${i.id}" aria-pressed="${i === sel}"><span class="art">${Thumb.of(i)}</span><b>${o ? i.name : '未入手'}</b><small>${stars(i.star)}${o > 1 ? `　Lv.${o}` : ''}</small>${s.equip[i.slot] === i.id ? '<em>装備中</em>' : o && i.star && !s.seen[i.id] ? '<em class="new">新着</em>' : ''}</button>`; }).join('');
    const o = s.owned[sel.id], on = s.equip[sel.slot] === sel.id, gun = WDEF[sel.slot]; let body;
    if (gun) {
      const w = Hunter.weapon(sel, o || 1), c = Hunter.weapon(ITEM[s.equip[sel.slot]]), row = (n, f, max, t) => { const a = f(w), b = f(c), p = v => clamp(v / max * 100, 3, 100).toFixed(0); return `<div class="bar"><span>${n}</span><i><u style="width:${p(a)}%"></u>${on ? '' : `<s style="left:${p(b)}%"></s>`}</i><b class="num">${t(w)}</b></div>`; };
      body = `<p>${w.cal}</p>` + row('威力', q => q.dmg * (q.pellets || 1), sel.slot === 'shotgun' ? 300 : 130, q => Math.round(q.dmg) + (q.pellets ? `×${q.pellets}` : '')) + row('連射', q => q.rpm, sel.slot === 'shotgun' ? 110 : 1000, q => q.rpm) + row('弾数', q => q.mag, sel.slot === 'shotgun' ? 12 : 60, q => q.mag) + row('当てやすさ', q => 1 / q.hip, sel.slot === 'shotgun' ? 36 : 66, q => Math.round(1 / q.hip)) + (on ? '' : '<p class="hint">白い線は、いま装備している物の値です。</p>');
    } else { const f = Hunter.effects(sel, o || 1); body = Object.keys(f).map(k => `<div class="fx"><span>${FX_TEXT[k][0]}</span><b class="num">${FX_TEXT[k][1](f[k])}</b></div>`).join(''); }
    $('detail').innerHTML = `<div class="big s${sel.star} ${o ? '' : 'none'}">${Thumb.of(sel)}</div><div class="spec"><h3>${o ? sel.name : '未入手'} <small class="s${sel.star}">${stars(sel.star)}${o ? `　Lv.${o}` : ''}</small></h3><p>${o ? sel.note : 'ガチャで手に入ります。'}</p>${body}${!o ? '' : on ? (gun ? '<button disabled>装備中</button>' : '<button data-eq="off">外す</button>') : `<button class="go" data-eq="${sel.id}">装備する</button>`}</div>`;
    if (!same) G.go('gear'); $('items').scrollTop = same ? top : 0;
  },

  // ---- 結果 ----
  result({ win, quit, pay, best, late, roam }) {
    const M = G.mission, end = M.type === 'endless', acc = G.shotsN ? Math.round(G.hits / G.shotsN * 100) : 0; $('over').classList.toggle('win', !!win || end);
    $('rhead2').textContent = win ? '依頼達成' : quit ? '撤退' : end ? '夜が明けた' : late ? '時間切れ' : '依頼失敗'; $('rsub').textContent = end ? `終わらない夜　${G.score.toLocaleString()}点${best ? '（自己ベスト更新）' : `（自己ベスト ${G.opt.best.toLocaleString()}点）`}` : M.name;
    if (roam !== undefined) { $('rhead2').textContent = '街歩きの成果'; $('rsub').textContent = roam ? `街の仕事を${roam}件こなした` : '賞金は受け取り済みです'; } $('pay').innerHTML = pay.rows.map(([n, v]) => `<div><span>${n}</span><b class="num">+${yen(v)}</b></div>`).join('') + `<div class="sum"><span>手に入れた賞金</span><b class="num">${yen(pay.total)}</b></div>`;
    const st = [['撃破', G.kills], ['ヘッドショット', G.heads], ['命中率', acc + '%']]; if (end) st.unshift(['ウェーブ', G.wave]); $('rstat').innerHTML = st.map(([a, b]) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('');
    $('rnext').textContent = win ? '次の依頼へ' : '依頼を選ぶ'; $('rgacha').classList.toggle('can', Hunter.s.money >= PULL.one); this.home(false); if (pay.total) Sound.play('coin', { vol: .7 });
  },
};
