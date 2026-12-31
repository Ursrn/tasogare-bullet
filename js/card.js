// 名札：マイページで決める名前、称号、アイコン。友達の画面では、頭の上とチャットに出る
// 相手から届く名札は、どんな中身でも安全に表示できるように、必ず Card.read() を通す
const CARDICON = [
  ['夕日', '<path d="M3 17h18v2H3zM6 21h12v1.500H6zM5 15a7 7 0 0 1 14 0zM11 2h2v4h-2zM3.200 6.600l1.400-1.400 2.600 2.600-1.400 1.400zM19.400 5.200l1.400 1.400-2.600 2.600-1.400-1.400z"/>'], ['三日月', '<path d="M15 2a10 10 0 1 0 7 15A9 9 0 0 1 15 2z"/>'], ['弾丸', '<path d="M8 10c0-4 2-7 4-8 2 1 4 4 4 8v6H8zM7.500 17.500h9V22h-9z"/>'], ['照準', '<path fill-rule="evenodd" d="M11 1h2v3.100A8 8 0 0 1 19.900 11H23v2h-3.100a8 8 0 0 1-6.900 6.900V23h-2v-3.100A8 8 0 0 1 4.100 13H1v-2h3.100A8 8 0 0 1 11 4.100zM12 6.200a5.800 5.800 0 1 0 0 11.600 5.800 5.800 0 0 0 0-11.600zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>'],
  ['黒猫', '<path fill-rule="evenodd" d="M4 2l5 4h6l5-4v11c0 5-3.500 9-8 9s-8-4-8-9zM7.500 11.500l3.500 1.500-.8 1.600-2.700-.8zM16.500 11.500L13 13l.8 1.600 2.700-.8z"/>'], ['狐面', '<path fill-rule="evenodd" d="M3 2l6 5h6l6-5-1 10-8 10L4 12zM7 11l4 2.500-3.500.500zM17 11l-4 2.500 3.500.500z"/>'], ['烏', '<path d="M2 11l5-1c1-4 4-6 8-5l3 2 4 1-4 2c0 5-3 8-8 8l-3 4H5l2-5c-2-1-4-3-5-6z"/>'], ['花', '<path fill-rule="evenodd" d="M12 2c3 0 4 3 3 5.500C17.500 6 21 7 21.500 10s-2 4.500-4.500 4.500c2 2 2 5-.5 6.500S12 20.500 12 18c0 2.500-2 4.500-4.500 3S5 16.500 7 14.500C4.500 14.500 2 13 2.500 10S6.500 6 9 7.500C8 5 9 2 12 2zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/>'],
  ['稲妻', '<path d="M14 1L4 14h6l-2 9 12-14h-7z"/>'], ['王冠', '<path d="M2 6l5 5 5-8 5 8 5-5-2 12H4zM4 20h16v2H4z"/>'], ['刃', '<path d="M21 2l-2 7-9 9-3-3 9-9zM5.500 14.500l4 4-1.500 1.500-1.500-1L4 22l-2-2 3-2.500-1-1.500z"/>'], ['星', '<path d="M12 1.500l3.200 7 7.300.800-5.500 5 1.600 7.500L12 18l-6.600 3.800L7 14.300l-5.500-5 7.300-.800z"/>'],
  ['灯', '<path d="M10 1h4v3h-4zM7 5h10l2 4H5zM6 10h12l-2 9H8zM7 20h10v2H7z"/>'], ['雫', '<path d="M12 1c4 6 7 9 7 13.500a7 7 0 0 1-14 0C5 10 8 7 12 1z"/>'], ['丼', '<path d="M2 11h20c0 5-3 8-6 9v2H8v-2c-3-1-6-4-6-9zM13 9l7-8 1.500 1.200L16 9zM8 9l7-8 1.500 1.200L11 9z"/>'], ['歯車', '<path fill-rule="evenodd" d="M10 1h4l.6 3 2.200.9L19.400 3 22 5.700l-1.800 2.500.9 2.200 2.900.6v3l-2.900.6-.9 2.200 1.800 2.500-2.600 2.700-2.600-1.900-2.200.9L14 23h-4l-.6-3-2.200-.9L4.600 21 2 18.300l1.800-2.500-.9-2.200L0 13v-2l2.900-.6.9-2.200L2 5.700 4.600 3l2.600 1.900L9.400 4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>'],
];
const CARDCOL = ['#ff3f68', '#ff8a2a', '#ffc22e', '#4ad08a', '#35c8e0', '#5a8cff', '#a478ff', '#e8e4f0'];
// 名札の地。見た目は css/plate.css の .pb-（id）。g: Gで買う値段、f: 開くための実績（FEATS の id）。どちらも書かなければ、はじめから選べる。dev: 開発者だけの地で、ほかの人の一覧には出ず、名のっても映らない（js/dev.js）
const PLATE = [
  { id: 'none', name: 'いつもの' }, { id: 'dawn', name: 'DAWN', dev: 1 },
  { id: 'ichi', name: '市松', g: 1000 }, { id: 'take', name: '青竹', g: 1000 }, { id: 'ame', name: '雨の路地', g: 2000 }, { id: 'toge', name: '立入禁止', g: 2000 }, { id: 'yoi', name: '宵闇', g: 3000 }, { id: 'nami', name: '青海波', g: 3000 }, { id: 'yuu', name: '夕焼け', g: 5000 },
  { id: 'sakura', name: '夜桜', f: 'met' }, { id: 'kyo', name: '極光', f: 'kyo' }, { id: 'hoshi', name: '星空', f: 'tw10' }, { id: 'tetsu', name: '鉄板', f: 'tek1' }, { id: 'sumi', name: '墨流し', f: 'bk25' }, { id: 'yuki', name: '雪明かり', f: 'day30' }, { id: 'hi', name: '漆黒と緋', f: 'dire' }, { id: 'kin', name: '金襴', f: 'g1m' },
];
const Card = {
  MAX: 10, NAME: '賞金稼ぎ',
  // 画面にそのまま入れても崩れない文字だけにする。記号は全角に替え、見えない制御文字は消す
  text(v, n) { return [...String(v ?? '').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '').replace(/[<>&"']/g, c => ({ '<': '＜', '>': '＞', '&': '＆', '"': '”', "'": '’' })[c])].slice(0, n).join('').trim(); },
  fresh() { return { n: '', t: 'rank', i: 0, c: 4, b: 'none', own: {} }; },
  load(o) { const s = this.fresh(); if (!o || typeof o !== 'object') return s; const q = this.read(o), own = {}; for (const p of PLATE) if (p.g && o.own && o.own[p.id]) own[p.id] = 1; if (Dev.plate(o.b)) q.b = o.b; return { n: this.text(o.n, this.MAX), t: o.t === 'dev' ? 'dev' : q.t, i: q.i, c: q.c, b: q.b, own }; },
  // 相手の名札
  read(o) {
    const v = o && typeof o === 'object' ? o : {}, n = (q, a, b) => Number.isFinite(q) ? clamp(q | 0, a, b) : a; return { n: this.text(v.n, this.MAX) || this.NAME, t: FEATS.some(f => f.id === v.t) ? v.t : 'rank', i: n(v.i, 0, CARDICON.length - 1), c: n(v.c, 0, CARDCOL.length - 1), b: PLATE.some(p => p.id === v.b && !p.dev) ? v.b : 'none', l: n(v.l, 1, 999), h: n(v.h, 0, 999), r: n(v.r, 0, RANKS.length - 1), k: typeof v.k === 'string' && Object.hasOwn(ITEM, v.k) && ITEM[v.k].slot === 'skin' ? v.k : 'k_base' };
  },
  get s() { return Hunter.s.card ||= this.fresh(); },
  mine() { const s = this.s, k = Dev.me ? o => Dev.keep(o) : o => this.read(o); return k({ ...s, t: this.has(s.t) ? s.t : 'rank', b: this.can(s.b) ? s.b : 'none', l: Life.level(), h: Life.s.hof.n, r: RANKS.findIndex(r => r[1] === Hunter.rank()), k: Skin.id }); },
  title(c) { return c.t === 'dev' ? Dev.NAME : c.t === 'rank' ? RANKS[c.r][1] : FEATS.find(f => f.id === c.t).name; },
  // 称号は、賞金の通算で決まる「格」と、達成した実績の名前から選ぶ
  has(t) { const f = FEATS.find(f => f.id === t); return t === 'rank' || (t === 'dev' && Dev.me) || (!!f && (Life.flag('f_' + t) || Life.val(f) >= f.n)); },
  can(id) { const p = PLATE.find(p => p.id === id); return !!p && (p.dev ? Dev.me : p.g ? !!this.s.own?.[id] : !p.f || this.has(p.f)); },
  // まだ使えない地は、押すと見本の名札で試せる（saw）。買うか、条件を見るかは一覧の下に出す
  saw: null,
  bar() {
    const p = PLATE.find(p => p.id === this.saw); if (!p) return ''; const f = p.f && FEATS.find(f => f.id === p.f), n = p.g - Hunter.s.money, v = f && Math.min(f.n, Life.val(f));
    return `<div class="cbq"><p><b>「${p.name}」を試着中</b>${f ? `実績「${f.name}」で開く：${f.text}${f.n > 1 ? `<span class="num">${v.toLocaleString()}/${f.n.toLocaleString()}</span>` : ''}` : n > 0 ? `あと ${yen(n)} 足りません` : '買うと、いつでも付け替えられます'}</p><button data-cq="no">やめる</button>${f ? '' : `<button class="go" data-cq="buy" ${n > 0 ? 'disabled' : ''}><span class="num">${yen(p.g)}</span> で買う</button>`}</div>`;
  },
  buy() { const p = PLATE.find(p => p.id === this.saw), S = Hunter.s; if (!p?.g || this.can(p.id) || S.money < p.g) return; S.money -= p.g; (this.s.own ||= {})[p.id] = 1; this.saw = null; Life.stat('buy'); this.put('b', p.id); Home.purse(); Sound.play('coin', { vol: .7 }); },
  icon(c) { return `<span class="cic${c.t === 'dev' ? ' dvi' + (G.opt.fxs ? ' mv' : '') : Feat.top(c.t) ? ' gki' : ''}${c.b && c.b !== 'none' ? ' pb pb-' + c.b : ''}" style="--c:${CARDCOL[c.c]}"><svg viewBox="0 0 24 24" aria-hidden="true">${CARDICON[c.i][1]}</svg></span>`; },
  // 動く地の重ね。名札を全部出す所だけに敷く（css/dawn.css）。名前が DAWN なら、絵の文字が名前を兼ねる（own）
  layer(b, n = '') { return b === 'dawn' ? `<span class="pbx${G.opt.fxs ? ' mv' : ''}${/^dawn$/i.test(n.normalize('NFKC')) ? ' own' : ''}" aria-hidden="true"><span class="kx"><span class="kg"><span class="ks"><span class="ka"></span><span class="kb"></span></span><span class="kl"></span></span><span class="kd"></span><span class="kw"></span></span></span>` : ''; },
  view(c) { return `${this.layer(c.b, c.n)}${this.icon(c)}<span class="cnm">${c.t === 'dev' ? Dev.chip() : Feat.chip(c)}<b>${c.n}</b></span><i class="num">${Hof.star(c.h)}Lv.${c.l}</i>`; },

  // ---- マイページ ----
  edit: false,
  head() { this.saw = null; return `<div class="pl0 mycard"><div id="mycard">${this.view(this.mine())}</div><p>${Hunter.rank()}　黄昏市 ${Life.s.day}日目</p><button id="cardb" aria-pressed="${this.edit}">${this.edit ? '実績を見る' : '名札を変える'}</button></div>`; },
  form() {
    const s = this.s, T = [{ id: 'rank', name: Hunter.rank(), text: '通算の賞金で変わる、いまの格' }, ...FEATS.filter(f => this.has(f.id))], left = FEATS.length + 1 - T.length;
    return `<div class="ped"><label for="cname">名前<span>${this.MAX}文字まで</span></label><input id="cname" type="text" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${this.NAME}" value="${s.n}"><h4>アイコン</h4><div class="cis">${CARDICON.map(([n], i) => `<button data-ci="${i}" aria-label="${n}" aria-pressed="${i === s.i}">${this.icon({ i, c: s.c })}</button>`).join('')}</div><div class="ccs">${CARDCOL.map((c, i) => `<button data-cc="${i}" aria-label="色 ${i + 1}" aria-pressed="${i === s.c}" style="--c:${c}"></button>`).join('')}</div>
      <h4>名札の地<span>友達の画面にも出ます</span></h4><div class="cbs">${PLATE.filter(p => !p.dev || Dev.me).map(p => { const ok = this.can(p.id); return `<button data-cb="${p.id}" class="${ok ? '' : 'no'}${p.id === this.saw ? ' saw' : ''}" aria-pressed="${p.id === this.mine().b}"><i class="pb pb-${p.id}">${this.layer(p.id)}</i><b>${p.name}</b><small>${p.dev ? '開発者だけ' : ok ? '' : p.g ? `<span class="num">${yen(p.g)}</span>` : FEATS.find(f => f.id === p.f).name}</small></button>`; }).join('')}</div>${this.bar()}
      <h4>称号${left ? `<span>あと${left}個は、実績を達成すると選べます</span>` : ''}</h4><div class="cts">${Dev.me ? `<button data-ct="dev" class="dvt" aria-pressed="${s.t === 'dev'}">${Dev.MARK}${Dev.NAME}</button>` : ''}${T.map(f => `<button data-ct="${f.id}" aria-pressed="${f.id === (this.has(s.t) ? s.t : 'rank')}">${f.r ? `<i>${FEATR[f.r]}</i>` : ''}${f.name}</button>`).join('')}</div></div>`;
  },
  // 名前の入力中は、欄を作り直さずに見本だけ替える
  put(k, v) { this.s[k] = v; Hunter.save(); this.show(); Net.changed(); },
  show() { const c = this.mine(); $('mycard').innerHTML = this.view(this.saw ? { ...c, b: this.saw } : c); },
  init() {
    $('pbox').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (b.id === 'cardb') { this.saw = null; this.edit = !this.edit; $('feats').scrollTop = 0; return Home.profile(); } const k = ['ci', 'cc', 'ct', 'cb', 'cq'].find(k => d[k] !== undefined); if (!k) return; if (k === 'cb') this.saw = this.can(d.cb) ? null : d.cb;
      if (k === 'cq') { if (d.cq === 'buy') this.buy(); this.saw = null; this.show(); } else if (this.saw && k === 'cb') this.show(); else this.put({ ci: 'i', cc: 'c', ct: 't', cb: 'b' }[k], k === 'ct' || k === 'cb' ? d[k] : +d[k]); const y = $('feats').scrollTop; $('feats').innerHTML = this.form(); $('feats').scrollTop = y; if (this.saw && k === 'cb') $('feats').querySelector('.cbq').scrollIntoView({ block: 'nearest' }); });
    $('pbox').addEventListener('input', e => { if (e.target.id === 'cname' && !e.isComposing) this.put('n', this.text(e.target.value, this.MAX)); });
    for (const t of ['compositionend', 'focusout']) $('pbox').addEventListener(t, e => { if (e.target.id !== 'cname') return; this.put('n', this.text(e.target.value, this.MAX)); if (t === 'focusout') e.target.value = this.s.n; });
    $('pbox').addEventListener('keydown', e => { if (e.target.id === 'cname' && e.key === 'Enter' && !e.isComposing) e.target.blur(); });
  },
};
