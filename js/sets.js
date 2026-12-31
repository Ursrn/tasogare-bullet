// 装備セット：武器3つ、改造、上着と靴と道具、回復、スキン、バイクの組み合わせを3つまで覚えて、ひと押しで切り替える
// 保存は Hunter.s.sets。1つの中身は { n: 名前, e: 枠ごとの品, f: 銃ごとの改造, h: 回復, k: スキン, b: バイク }。空きは null。setOn は最後に選んだ番号（0 はなし）
// 改造の「調整」は、保存したときに一度払っているので、セットで戻すときは払わない
const SETN = 3, SETNAME = 8;
const Sets = {
  was: null, msg: '',
  get L() { return Hunter.s.sets; },
  name(i) { return this.L[i]?.n || `セット${i + 1}`; },
  // ---- 保存と読み込み。s は読み込み中の記録（控えの試し読みでも使うので、Hunter.s は見ない） ----
  fresh() { return Array(SETN).fill(null); },
  load(L, s) { return this.fresh().map((_, i) => this.read(Array.isArray(L) ? L[i] : null, s)); },
  read(o, s) {
    if (!o || typeof o !== 'object' || !o.e || typeof o.e !== 'object') return null; const own = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(s.owned, id), W = GUNS.map(k => o.e[k]); if (!W.every(id => own(id) && isGun(ITEM[id])) || new Set(W).size < W.length) return null;
    const e = {}, f = {}; for (const { id } of SLOTS) e[id] = GUNS.includes(id) || (own(o.e[id]) && ITEM[o.e[id]].slot === id) ? o.e[id] : null; const P = Parts.load({ own: s.life.parts.own, fit: o.f }).fit;
    for (const id of W) { const t = o.f?.[id]?.tune; f[id] = this.fit(P[id], Object.keys(TUNE).includes(t) ? t : null); }
    const slot = (id, k) => typeof id === 'string' && ITEM[id]?.slot === k; return { n: Card.text(o.n, SETNAME), e, f, h: slot(o.h, 'heal') && s.heals[o.h] ? o.h : 'h0', k: slot(o.k, 'skin') && s.skins[o.k] ? o.k : 'k_base', b: slot(o.b, 'bike') && s.life.bikes[o.b] ? o.b : BIKES[0].id };
  },
  // 改造は、付いていない所も null で持つ。見比べるときに並びをそろえるため
  fit(p, tune) { return { scope: p?.scope || null, muzzle: p?.muzzle || null, ammo: p?.ammo || null, tune: tune || null }; },

  // ---- いまの組み合わせ ----
  now() { const E = Hunter.s.equip, e = {}, f = {}; for (const { id } of SLOTS) e[id] = E[id] || null; for (const k of GUNS) f[E[k]] = this.fit(Life.s.parts.fit[E[k]], Life.s.tune[E[k]]); return { e, f, h: Heal.now.id, k: Hunter.s.skin || 'k_base', b: Bike.id }; },
  key(o) { return JSON.stringify([SLOTS.map(q => o.e[q.id]), GUNS.map(k => Object.values(o.f[o.e[k]])), o.h, o.k, o.b]); },
  // 使用中の番号。なければ -1
  using() { const k = this.key(this.now()), on = Hunter.s.setOn - 1, is = i => !!this.L[i] && this.key(this.L[i]) === k; return is(on) ? on : this.L.findIndex((_, i) => is(i)); },
  put(o) {
    const s = Hunter.s, P = Life.s.parts; for (const { id } of SLOTS) { s.equip[id] = o.e[id]; if (o.e[id]) s.seen[o.e[id]] = 1; }
    for (const id in o.f) { const q = {}; for (const c in PARTS) if (o.f[id][c]) q[c] = o.f[id][c]; if (Object.keys(q).length) P.fit[id] = q; else delete P.fit[id]; if (o.f[id].tune) Life.s.tune[id] = o.f[id].tune; else delete Life.s.tune[id]; }
    Heal.equip(o.h); Skin.wear(o.k, 1); Bike.ride(o.b, 1); Life.check(); Hunter.save();
  },

  // ---- 操作。どれも、ひとつ前の状態に戻せる ----
  mark() { this.was = { L: JSON.stringify(this.L), on: Hunter.s.setOn, o: this.now() }; },
  go(i) { const o = this.L[i]; if (!o || Link.deny()) return; if (this.using() === i) return this.tell(`「${this.name(i)}」を使用中です`); this.mark(); this.put(o); Hunter.s.setOn = i + 1; Hunter.save(); Sound.play('bolt', { vol: .6 }); Sound.play('swap', { vol: .5, delay: .1 }); this.tell(`「${this.name(i)}」に切り替えました`); },
  keep(i) { const old = this.L[i]; this.mark(); this.L[i] = { n: old?.n || '', ...this.now() }; Hunter.s.setOn = i + 1; Hunter.save(); Sound.play('magin', { vol: .7 }); this.tell(`いまの装備を「${this.name(i)}」に${old ? '上書き' : '保存'}しました`); },
  drop(i) { if (!this.L[i]) return; const n = this.name(i); this.mark(); this.L[i] = null; if (Hunter.s.setOn === i + 1) Hunter.s.setOn = 0; Hunter.save(); Sound.ui('uiBack'); this.tell(`「${n}」を消しました`); },
  undo() { const w = this.was; if (!w || Link.deny()) return; this.was = null; Hunter.s.sets = this.load(JSON.parse(w.L), Hunter.s); Hunter.s.setOn = w.on; this.put(w.o); Sound.play('bolt', { vol: .5 }); this.tell('元に戻しました'); },
  rename(i, v) { if (this.L[i]) { this.L[i].n = Card.text(v, SETNAME); Hunter.save(); } },
  tell(t) { this.msg = t; if (Home.slot !== 'set') Link.say(t); },

  // ---- 画面。装備の左の列のいちばん上に、入口と 1〜3 のボタンを置く ----
  tabs() { const u = this.using(); return `<button data-slot="set" aria-pressed="${Home.slot === 'set'}">セット<small>${u < 0 ? '保存と切り替え' : this.name(u)}</small></button><div class="stq">${this.L.map((o, i) => `<button data-st="${i}" class="num ${o ? '' : 'no'} ${u === i ? 'on' : ''}" aria-label="${o ? `「${this.name(i)}」に切り替える` : `セット${i + 1}は空き`}">${i + 1}</button>`).join('')}</div>`; },
  gun(o, k) { const id = o.e[k], it = ITEM[id], u = Parts.as(id, o.f[id], () => Thumb.img[Parts.key(it)]), n = Object.values(o.f[id]).filter(Boolean).length; return `<div class="s${it.star}"><img ${u ? `src="${u}"` : `data-sg="${it.id}" data-sf='${JSON.stringify(o.f[id])}'`} alt=""><b>${it.name}</b>${n ? `<small>改造${n}</small>` : ''}</div>`; },
  card(o, i, u) {
    if (!o) return `<article class="stc no"><h3>${this.name(i)}</h3><p>空いています</p><button class="go" data-sk="${i}">いまの装備を保存</button></article>`; const on = u === i, ch = u < 0 && Hunter.s.setOn === i + 1, G4 = [...['armor', 'boots', 'gadget'].map(k => [slotName(k), ITEM[o.e[k]]]), ['回復', ITEM[o.h]]], b = Thumb.img['car_' + o.b + Tune.pic(Tune.of(o.b))];
    return `<article class="stc ${on ? 'on' : ''}"><label><input data-sn="${i}" type="text" maxlength="${SETNAME}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="セット${i + 1}" value="${o.n}" aria-label="セット${i + 1}の名前"><button data-sd="${i}" aria-label="「${this.name(i)}」を消す">×</button></label>
      <div class="stb"><figure class="stk">${Skin.lazy(ITEM[o.k])}<figcaption>${ITEM[o.k].name}</figcaption>${on ? '<em>使用中</em>' : ch ? '<em class="ch">変更あり</em>' : ''}</figure><div class="stg">${GUNS.map(k => this.gun(o, k)).join('')}</div></div>
      <div class="str"><figure class="stm"><img ${b ? `src="${b}"` : `data-sb="${o.b}"`} alt=""><figcaption>${ITEM[o.b].name}</figcaption></figure>${G4.map(([n, it]) => `<span class="${it ? `s${it.star}` : 'no'}" title="${n}：${it ? it.name : 'なし'}">${it ? it.slot === 'heal' ? healArt(it) : Thumb.gear(it) : ''}<small>${n}</small></span>`).join('')}</div>
      <footer>${on ? '<button class="go" disabled>使用中</button>' : `<button class="go" data-st="${i}">切り替える</button><button data-sk="${i}">上書き</button>`}</footer></article>`;
  },
  gear() { const u = this.using(); $('items').innerHTML = this.L.map((o, i) => this.card(o, i, u)).join('') + `<div class="stf"><p role="status">${this.msg || '武器、改造、装備、スキン、バイクをまとめて保存できます。名前は押すと変えられます。'}</p>${this.was ? '<button data-su>元に戻す</button>' : ''}</div>`; $('detail').innerHTML = ''; clearTimeout(this.t); this.t = setTimeout(() => this.fill(), 40); },
  // 絵は、画面を出してから1枚ずつ作る
  fill() {
    if (G.state !== 'gear' || Home.slot !== 'set') return; const g = document.querySelector('#items img[data-sg]'), b = !g && document.querySelector('#items img[data-sb]'); if (!g && !b) return;
    if (g) { const id = g.dataset.sg, f = g.dataset.sf, u = Parts.as(id, JSON.parse(f), () => Thumb.gun(ITEM[id])); for (const q of document.querySelectorAll(`#items img[data-sg="${id}"]`)) if (q.dataset.sf === f) { q.src = u; q.removeAttribute('data-sg'); } }
    else { const id = b.dataset.sb, u = Car.icon(id, Tune.of(id)); for (const q of document.querySelectorAll(`#items img[data-sb="${id}"]`)) { q.src = u; q.removeAttribute('data-sb'); } } this.t = setTimeout(() => this.fill(), Gfx.lite ? 120 : 16);
  },
  click(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.st !== undefined) { const i = +d.st; if (this.L[i]) this.go(i); else { this.msg = ''; Home.slot = 'set'; Home.sel = null; Sound.ui('uiTab'); } } else if (d.sk !== undefined) this.keep(+d.sk); else if (d.sd !== undefined) this.drop(+d.sd); else if (d.su !== undefined) this.undo(); else return; Home.gear();
  },
  init() {
    for (const k of ['slots', 'items']) $(k).addEventListener('click', e => this.click(e)); $('slots').addEventListener('click', e => { if (e.target.closest('[data-slot]')) this.msg = ''; }, true);
    const I = $('items'); I.addEventListener('change', e => { const i = e.target.dataset.sn; if (i === undefined) return; this.rename(+i, e.target.value); e.target.value = this.L[i].n; const s = $('slots').querySelector('[data-slot=set] small'); if (s && this.using() === +i) s.textContent = this.name(+i); }); I.addEventListener('keydown', e => { if (e.target.dataset.sn !== undefined && e.key === 'Enter' && !e.isComposing) e.target.blur(); });
  },
};
