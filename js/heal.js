// 戦闘中に使う回復アイテム。何度でも使えて、使うたびにクールタイムがある
// up: 体力の上限に対する回復の割合、t: 回復にかかる秒数、cd: クールタイム、dr: 効いている間に減らすダメージ
const HEALS = [
  { id: 'h0', star: 0, name: '救急スプレー', note: '吹きつけるだけ。しみるのは、効いている証拠。', up: .45, t: .8, cd: 25, cost: 0, col: '#6df0b0', art: '<path d="M17 20h14v22H17z" fill="#f4f7fa"/><path d="M17 27h14v9H17z" fill="#e8304a"/><path d="M22.500 28.500h3v2h2v3h-2v2h-3v-2h-2v-3h2z" fill="#fff"/><path d="M19 14h10l2 6H17z" fill="#8a93a4"/><path d="M21 8h6v6h-6z" fill="#e8304a"/><path d="M19 10l-8-4M19 11.500H9M19 13l-8 4" stroke="#6df0b0" stroke-width="2" fill="none"/>' },
  { id: 'h1', star: 4, name: '夕凪サイダー', note: '泡が消えるまで、傷がふさがりつづける。', up: .95, t: 7, cd: 35, cost: 1500, col: '#ffb84a', art: '<path d="M20 6h8v7l5 7v21q0 3-3 3H18q-3 0-3-3V20l5-7z" fill="#ff9a3a"/><path d="M15 24h18v12H15z" fill="#fff2d8"/><path d="M15 32q5-4 9 0t9 0v4H15z" fill="#ff5a6e"/><path d="M19 4h10v4H19z" fill="#3a4a6a"/><path d="M18 21l3-5" stroke="#fff" stroke-width="2"/>' },
  { id: 'h2', star: 5, name: '鉄火の気つけ薬', note: '効き目は短い。その間だけ、痛みを忘れる。', up: .3, t: .6, cd: 32, dr: .4, hold: 6, cost: 3000, col: '#b48cff', art: '<path d="M10 34L32 12l5 5-22 22z" fill="#c8d2e4"/><path d="M14 34l14-14 3 3-14 14z" fill="#a060ff"/><path d="M30 8l11 11-3 3L27 11z" fill="#3a3450"/><path d="M36 12l5-5 2 2-5 5z" fill="#8a93a4"/><path d="M11 33l5 5-3 1-5 4 3-6z" fill="#6a7488"/>' },
];
for (const h of HEALS) { h.slot = 'heal'; ITEM[h.id] = h; }
const healArt = h => `<svg viewBox="0 0 48 48" aria-hidden="true">${h.art}</svg>`;
const Heal = {
  cd: 0, left: 0, hold: 0,
  get now() { return ITEM[Hunter.s.heal] || HEALS[0]; }, has(id) { return id === 'h0' || !!Hunter.s.heals[id]; },
  reset() { this.cd = this.left = this.hold = 0; this.told = 0; this.draw(); },
  use() {
    const P = G.player, h = this.now; if (G.state !== 'play' || G.safe || P.hp <= 0 || this.left > 0) return; if (this.cd > 0) { Sound.play('dry', { vol: .4 }); return; } if (P.hp >= G.maxHp - .5) return G.feed('けがはない');
    this.cd = h.cd; this.left = h.up; this.cur = h; this.hold = h.hold || 0; Sound.play('heal', { vol: .8 }); G.feed(`${h.name}を使った`); const e = $('mend'); e.style.setProperty('--h', h.col); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.fx = h.t; if (!Hunter.s.healed) { Hunter.s.healed = 1; Hunter.save(); } this.draw();
  },
  // 受けるダメージの倍率
  guard() { return this.hold > 0 ? 1 - this.cur.dr : 1; },
  tick(dt) {
    const P = G.player; if (P.hp <= 0) this.left = this.hold = 0; if (this.cd > 0 && (this.cd -= dt) <= 0) { this.cd = 0; Sound.play('blip', { vol: .4 }); } if (this.hold > 0) this.hold -= dt;
    if (this.left > 0) { const n = Math.min(this.left, this.cur.up / this.cur.t * dt); this.left = this.left - n < 1e-6 ? 0 : this.left - n; P.hp = Math.min(G.maxHp, P.hp + n * G.maxHp); if (Math.random() < dt * 14) { const c = new THREE.Color(this.cur.col), a = rand(6.28); FX.streak.spark(new V3(P.p.x + Math.cos(a) * .5, P.p.y + rand(.3, 1.3), P.p.z + Math.sin(a) * .5), new V3(0, rand(1, 2), 0), .5, [c.r * 2, c.g * 2, c.b * 2]); } }
    if (P.hp < G.maxHp * .4 && !this.cd && !this.told && !G.safe && !Hunter.s.healed) { this.told = 1; Radio.push('minato', `surprise|けが、していますね。${document.body.classList.contains('touch') ? '緑の十字のボタン' : 'Fキー'}で手当てを！　撃ちながらでも使えます。`, 3); } this.draw();
  },
  draw() {
    const h = this.cur && this.cd > 0 ? this.cur : this.now, low = G.player && G.player.hp < G.maxHp * .5 && !this.cd, s = [h.id, Math.ceil(this.cd), this.cd ? Math.ceil(this.cd / h.cd * 72) : 0, low, this.left > 0, this.hold > 0].join(); if (s === this.sg) return; this.sg = s; const b = $('bh'); b.style.setProperty('--h', h.col); b.style.setProperty('--p', (this.cd / h.cd * 360).toFixed(0) + 'deg'); b.classList.toggle('wait', this.cd > 0); b.classList.toggle('low', !!low); $('bhn').textContent = this.cd ? Math.ceil(this.cd) : ''; $('hp').classList.toggle('mending', this.left > 0); $('hp').classList.toggle('guard', this.hold > 0); $('hp').style.setProperty('--h', h.col);
  },
  buy(id) { const h = ITEM[id], s = Hunter.s; if (this.has(id)) return; if (s.money < h.cost) { this.msg = `あと ${yen(h.cost - s.money)} 足りません。`; return; } s.money -= h.cost; s.heals[id] = 1; this.msg = ''; this.equip(id); Sound.play('coin', { vol: .7 }); },
  equip(id) { if (!this.has(id)) return; Hunter.s.heal = id; Hunter.save(); this.draw(); },
  gear() {
    const sel = ITEM[Home.sel]?.slot === 'heal' ? ITEM[Home.sel] : this.now, own = this.has(sel.id), on = sel === this.now, fx = (a, b) => `<div class="fx"><span>${a}</span><b class="num">${b}</b></div>`;
    $('items').innerHTML = HEALS.map(h => `<button class="it s${h.star}" data-i="${h.id}" aria-pressed="${h === sel}"><span class="art">${healArt(h)}</span><b>${h.name}</b><small class="num">${this.has(h.id) ? `クールタイム ${h.cd}秒` : yen(h.cost)}</small>${h === this.now ? '<em>装備中</em>' : ''}</button>`).join('');
    $('detail').innerHTML = `<div class="big s${sel.star}">${healArt(sel)}</div><div class="spec"><h3>${sel.name}</h3><p>${sel.note}</p>${fx('回復する体力', `上限の${Math.round(sel.up * 100)}%`)}${fx('回復にかかる時間', sel.t < 1 ? 'すぐ' : `${sel.t}秒`)}${sel.dr ? fx(`使ってから${sel.hold}秒間のダメージ`, `-${sel.dr * 100}%`) : ''}${fx('クールタイム', `${sel.cd}秒`)}<p class="hint">何度でも使えます。撃ちながらでも使えます。</p>${on ? '<button disabled>装備中</button>' : own ? `<button class="go" data-he="${sel.id}">装備する</button>` : `<button class="go" data-hb="${sel.id}">${yen(sel.cost)} で買う</button>`}${this.msg ? `<p>${this.msg}</p>` : ''}</div>`;
  },
  init() { $('slots').addEventListener('click', () => { this.msg = ''; }, true); $('detail').addEventListener('click', e => { const b = e.target.closest('[data-hb]'), q = e.target.closest('[data-he]'); if (b) this.buy(b.dataset.hb); else if (q) { this.equip(q.dataset.he); Sound.play('bolt', { vol: .5 }); } else return; Home.gear(); }); },
};
