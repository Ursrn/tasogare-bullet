// 新春大抽選会：正月の10日間、1日1回無料のルーレット。ハズレなし。画面は「黄昏の正月」（nyui.js）の中の1枚
// 確率と賞を変えるときは FUKU だけを直す。w: 10000分のいくつか（合計を10000にする）、g: 賞金、tix: 副賞のチケット [種類（all は全種類）, 枚数]、fr: 欠片、f: 称号
const FUKU = [
  { n: '1等', w: 1, g: 100000000, s: '1億', tix: ['all', 10], f: 'fu1', c: 'url(#nyG)', k: '#7a0a10', p: '称号「一億の初夢」、名札の地「金箔」、全チケット10枚ずつ' },
  { n: '2等', w: 10, g: 10000000, s: '1000万', tix: ['all', 3], f: 'fu2', c: '#17121a', k: '#ffd76a', p: '称号「千万の招き猫」、全チケット3枚ずつ' },
  { n: '3等', w: 300, g: 1000000, s: '100万', tix: ['all', 1], c: '#6a2a9a', k: '#fff', p: '全チケット1枚ずつ' },
  { n: '4等', w: 1000, g: 300000, s: '30万', tix: ['skin bike', 1], c: '#1c4a8a', k: '#fff', p: 'スキンとバイクのチケット1枚ずつ' },
  { n: '5等', w: 3000, g: 100000, s: '10万', tix: ['std', 1], c: '#1c7a5a', k: '#fff', p: '常設チケット1枚' },
  { n: '6等', w: 5689, g: 30000, s: '3万', fr: 3, c: '#fff3dc', k: '#a01218', p: '欠片3個' },
];
const FUSEG = [0, 5, 4, 3, 5, 4, 2, 5, 1, 5, 4, 3, 5, 4, 2, 3], FUA = 360 / FUSEG.length; // 盤のマス。真上から右回り
FEATS.push({ id: 'fu1', g: 'town', r: 4, name: '一億の初夢', text: '新春大抽選会で1等を当てる', f: () => Life.flag('fu1') ? 1 : 0, n: 1 }, { id: 'fu2', g: 'town', r: 3, name: '千万の招き猫', text: '新春大抽選会で2等を当てる', f: () => Life.flag('fu2') ? 1 : 0, n: 1 });
PLATE.push({ id: 'kinpaku', name: '金箔', f: 'fu1' });

const Fuku = {
  MARK: 'tb.fuku', spin: 0, rot: 0,
  // 結果は「人ごとの印、年、日」から決まる。だから控えを読み込んだり、別の端末で開いたりして引き直しても、同じ日は同じ賞になる
  // 印は一度決めたら変えない。セーブになければ、フレンドのコード、口座番号、この端末の印の順に借りる。端末の印は控えに入れない（tasogare. で始めない）
  key(s = Hunter.s) {
    if (!s.fk) { let m = ''; try { m = localStorage.getItem(this.MARK) || ''; } catch (e) {} s.fk = s.net?.code || s.bank?.no || (this.ok(m) ? m : Net.id(12)); }
    try { if (!localStorage.getItem(this.MARK)) localStorage.setItem(this.MARK, s.fk); } catch (e) {} return s.fk;
  },
  ok: v => typeof v === 'string' && /^\w{7,16}$/.test(v),
  num(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((2097151 & b) * 4294967296 + (a >>> 0)) / 9007199254740992; },
  rank(k, y, d) { let r = Math.floor(this.num(`${k}/${y}/${d}/fuku`) * 10000); return FUKU.findIndex(q => (r -= q.w) < 0); },
  // 控え NY.s.fu: 日ごとの [賞, 渡したか]。回す前に賞を書き、盤が止まってから渡す。途中で閉じても、次に開いたときに渡る
  load(o) { const s = {}; for (const d in o || {}) if (+d >= 1 && +d <= NYD.days && Array.isArray(o[d]) && FUKU[o[d][0]]) s[+d] = [o[d][0], o[d][1] ? 1 : 0]; return s; },
  get today() { return NY.s.fu[NY.now.d]; },
  draw() { const s = NY.s, d = NY.now.d; if (!NY.on || s.fu[d]) return null; s.fu[d] = [this.rank(this.key(), NY.now.y, d), 0]; Hunter.save(); return s.fu[d]; },
  tix(q) { return !q.tix ? [] : q.tix[0] === 'all' ? TIX.map(t => t.id) : q.tix[0].split(' '); },
  pay() {
    const L = Object.values(NY.s.fu).filter(o => !o[1]); if (!L.length) return; for (const o of L) { const q = FUKU[o[0]]; o[1] = 1; Hunter.earn(q.g); for (const t of this.tix(q)) Tix.add(t, q.tix[1]); if (q.fr) Hunter.s.frag += q.fr; if (q.f) Life.set(q.f); } Hunter.save(); Life.check();
  },

  // ---- 盤 ----
  wheel(rot) {
    const P = (a, r) => { const t = (a - 90) * Math.PI / 180; return `${(150 + Math.cos(t) * r).toFixed(1)} ${(150 + Math.sin(t) * r).toFixed(1)}`; };
    return `<svg class="fkw" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="148" fill="#5c080e"/><circle cx="150" cy="150" r="141" fill="none" stroke="url(#nyG)" stroke-width="13"/>${Array.from({ length: 32 }, (_, i) => `<circle class="${i % 2 ? 'o' : ''}" cx="${P(i * 11.25, 141).split(' ')[0]}" cy="${P(i * 11.25, 141).split(' ')[1]}" r="3.600" fill="#fffbe0"/>`).join('')}<g class="fkr" style="transform:rotate(${rot}deg)">${FUSEG.map((r, i) => { const q = FUKU[r], a = i * FUA; return `<path d="M150 150L${P(a - FUA / 2, 133)}A133 133 0 0 1 ${P(a + FUA / 2, 133)}Z" fill="${q.c}" stroke="#f0c050" stroke-width="1.500"/><g transform="rotate(${a} 150 150)" fill="${q.k}" text-anchor="middle" font-weight="900"><text x="150" y="43" font-size="14">${q.n}</text><text transform="translate(150 ${r === 1 ? 74 : 70}) rotate(90)" y="5" font-size="${r === 1 ? 14 : 16}">${q.s}</text></g>`; }).join('')}</g><circle cx="150" cy="150" r="47" fill="url(#nyG)"/><circle cx="150" cy="150" r="41" fill="#a81218"/></svg>`;
  },
  stop(r) { const L = FUSEG.map((q, i) => i).filter(i => FUSEG[i] === r); return -pick(L) * FUA + rand(-.36, .36) * FUA; },
  view(o) {
    const w = NY.now, q = o && !this.spin ? FUKU[o[0]] : null; if (q && FUSEG[((Math.round(-this.rot / FUA) % 16) + 16) % 16] !== o[0]) this.rot = this.stop(o[0]);
    return `<div class="fk${q ? ' fkdone' : ''}${this.spin ? ' fkgo' : ''}"><div class="fkl"><div class="fkb">${this.wheel(this.rot)}<i class="fkp"></i><button data-ny="${o ? 'fskip' : 'fspin'}" class="fkh" ${q ? 'disabled' : ''}>${q ? q.n : this.spin ? 'とばす' : '回す'}</button></div></div>
      <div class="fkt"><h3>新春大抽選会</h3>${q ? `<div class="fkres r${o[0]}" role="status"><b>${q.n}</b><strong class="num">+${yen(q.g)}</strong><p>${q.p}</p></div>` : `<p class="fkm">${this.spin ? 'さあ、どこで止まるか' : '1日1回無料、ハズレなし。真ん中を押すと回ります。'}</p>`}
      <table><thead><tr><th>賞</th><th>賞金</th><th>副賞</th><th>確率</th></tr></thead><tbody>${FUKU.map((k, i) => `<tr class="${q && i === o[0] ? 'on' : ''}"><th>${k.n}</th><td class="num">${k.s} G</td><td>${k.p}</td><td class="num">${k.w / 100}%</td></tr>`).join('')}</tbody></table>
      <p class="fkn">${q ? `${w.d < NYD.days ? '次は、日付が変わったら回せます。' : '今年の抽選会は、これで終わりです。'}手持ちの上限をこえた賞金は、口座に入ります。` : '当たる確率は表のとおりで、マスの広さとは違います。'}</p>${q ? '<button data-ny="top" class="go">戻る</button>' : ''}</div></div>${NYUI.flakes(q && o[0] < 3 ? 34 : 8)}`;
  },
  async start() {
    if (this.spin || this.today || !await NYUI.sure()) return; if (!NY.on) return NYUI.show('top'); const o = this.draw(); if (!o) return NYUI.draw();
    const to = this.stop(o[0]), from = this.rot % 360; if (!G.opt.fxs) { this.rot = to; return this.end(); }
    this.spin = 1; NYUI.busy = 1; NYUI.draw(); const T = 6200, end = to - 360 * Math.ceil((to - from) / 360) + 360 * 7, t0 = performance.now(), e = $('nybox').querySelector('.fkr'), p = $('nybox').querySelector('.fkp'); this.to = end; let n = Math.floor(from / FUA + .5); Sound.play('rise', { vol: .4 }); Sound.play('suzu', { vol: .6 });
    const f = now => {
      if (!this.spin) return; if (!e.isConnected || G.state !== 'newyear') return this.end(); const u = Math.min(1, (now - t0) / T), a = this.rot = from + (end - from) * (1 - Math.pow(1 - u, 3.4)), k = Math.floor(a / FUA + .5); e.style.transform = `rotate(${a}deg)`;
      if (k !== n) { n = k; if (now - (this.tk || 0) > 45) { this.tk = now; Sound.play('woodhit', { vol: .35, rate: 1.7 }); } p.classList.toggle('t'); } if (u < 1) requestAnimationFrame(f); else setTimeout(() => this.spin && this.end(), 450);
    }; requestAnimationFrame(f);
  },
  end() {
    if (this.spin) this.rot = this.to; this.spin = 0; NYUI.busy = 0; const r = this.today?.[0] ?? 5; this.pay(); if (G.state !== 'newyear' || NYUI.v !== 'fuku') return; NYUI.draw(); $('nybox').querySelector('.fk')?.classList.add('fknew'); Sound.play(r < 2 ? 'grand' : r < 4 ? 'rare' : 'chime', { vol: .8 }); Sound.play('coin', { vol: .8, delay: .3 }); if (r < 2) { this.big(r); for (let i = 0; i < 6; i++) Sound.play('hanabi', { vol: .55, delay: .5 + i * .7 }); }
  },
  // 1等と2等だけの大きな演出。押すと閉じる
  big(r) { const q = FUKU[r], e = document.createElement('button'); e.className = `fkbig r${r}`; e.innerHTML = `<div class="nyray" aria-hidden="true"></div><span>大当たり</span><b>${q.n}</b><strong class="num">${yen(q.g)}</strong><small>押すと閉じます</small>${NYUI.flakes(48)}`; e.onclick = v => { v.stopPropagation(); e.remove(); }; $('nybox').append(e); },
};
NYUI.fuku = function () { return Fuku.view(Fuku.today); };
{
  const c = NYUI.click, r = Hunter.read, i = Shop.init;
  NYUI.click = function (e) { const a = e.target.closest('[data-ny]')?.dataset.ny; if (a === 'fskip') { if (Fuku.spin) Fuku.end(); return; } if (a === 'fspin') return NY.on ? Fuku.start() : undefined; return c.call(this, e); };
  Hunter.read = function (o) { r.call(this, o); this.s.fk = Fuku.ok(o.fk) ? o.fk : ''; };
  // 印を早めに決めて保存しておく。回している途中で閉じた分も、ここで渡す
  Shop.init = function (...a) { i.apply(this, a); setInterval(() => { if (!Hunter.s?.how || document.hidden || Fuku.spin) return; if (!Hunter.s.fk) { Fuku.key(); Hunter.save(); } if (Hunter.s.ny?.fu && Object.values(Hunter.s.ny.fu).some(o => !o[1])) Fuku.pay(); }, 3000); };
}
