// みんなの掲示板：ゲームを開いた人なら、だれでも読めて書ける。LINK≡ の MESSAGES の「掲示板」に出る
// 書き込みは、公開の中継所（Nostr）に預ける。端末どうしは直接つながらないので、ほかの人に IP アドレスは伝わらない。掲示板を見ている間だけつなぐ
// 知らない人の書き込みが届くので、必ず Board.read() を通す。署名、手間の証明（連投よけ）、文字、期限を確かめ、個人情報や危ない言葉が入ったものは出さない
const BRELAYS = ['relay.primal.net', 'relay.damus.io', 'nos.lol', 'relay.snort.social', 'nostr-pub.wellorder.net', 'relay.nostr.net', 'yabu.me', 'nostr-01.yakihonne.com'].map(h => 'wss://' + h);
const BMODS = ['51c0a8131b5e8c9fd9bbce1de3e67f0b9d2987f12e49db267fd9f84b7ea538d4']; // 管理人の掲示板ID。ここに入れた人は、だれの書き込みでも、全員の画面から消せる
const BTAG = 'tasogare-bullet-board-1', BROOT = 'b7a9f4c0d1e25836974a0c6e8d3f1b52a4c6e80919d7f3b5082c4e6a7f901d3b'; // 掲示板の目印と、部屋の番号（NIP-28）
const BDAYS = 30, BMAX = 200, BPOW = 14, BWAIT = 20000, BREP = 3; // 残す日数、文字数、手間の証明の強さ、次に書けるまで、かくす通報の数

// ---- SHA-256。手間の証明で何万回も計算するので、待ち時間のない書き方にする ----
const bK = new Uint32Array(64), bH = new Uint32Array(8), bW = new Uint32Array(64);
{ let n = 0; const f = x => (x - Math.floor(x)) * 2 ** 32; for (let c = 2; n < 64; c++) { let p = true; for (let i = 2; i * i <= c; i++) if (c % i === 0) { p = false; break; } if (!p) continue; if (n < 8) bH[n] = f(Math.sqrt(c)); bK[n++] = f(Math.cbrt(c)); } }
const bSha = m => {
  const L = m.length, b = new Uint8Array((L + 9 + 63) >> 6 << 6), v = new DataView(b.buffer), h = Uint32Array.from(bH), w = bW; b.set(m); b[L] = 128; v.setUint32(b.length - 4, L * 8);
  for (let o = 0; o < b.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getUint32(o + i * 4); for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + w[i - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10); }
    let [A, B, C, D, E, F, G1, H] = h; for (let i = 0; i < 64; i++) { const t = H + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) + (E & F ^ ~E & G1) + bK[i] + w[i] | 0, u = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ A & C ^ B & C) | 0; H = G1; G1 = F; F = E; E = D + t | 0; D = C; C = B; B = A; A = t + u | 0; }
    h[0] += A; h[1] += B; h[2] += C; h[3] += D; h[4] += E; h[5] += F; h[6] += G1; h[7] += H;
  } return h;
};
const bHex = h => Array.from(h, q => q.toString(16).padStart(8, '0')).join(''), bBytes = s => Uint8Array.from(s.match(/../g), q => parseInt(q, 16)), bToHex = b => Array.from(b, q => q.toString(16).padStart(2, '0')).join('');
const bEnc = new TextEncoder(), bSum = e => bSha(bEnc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))), bSleep = t => new Promise(r => setTimeout(r, t));

// ---- 書いてはいけないもの。送る前にも、受けとったときにも調べる ----
const Manner = {
  // 個人情報や、知らない人とつながってしまうもの
  priv: [
    [/https?:|www\.|[a-z0-9-]+\.(?:com|net|org|jp|io|me|gg|tv|xyz|info|app|link|site|top|cc|ly|be)(?![a-z])/i, 'リンク'], [/[\w.+-]+@[\w-]+/, 'メールアドレス'], [/(?:^|[^\w])@[a-z0-9_.]{3,}/i, 'SNSのID'], [/(?:line|ライン|discord|ディスコード|insta|インスタ|twitter|tiktok|カカオ)\s*(?:の)?\s*(?:id|アイディー|アカウント|垢)/i, 'SNSのID'],
    [/(?<!\d)0\d{1,4}[-\s‐－ー.()]*\d{1,4}[-\s‐－ー.()]*\d{3,4}(?!\d)/, '電話番号'], [/〒|(?:^|\D)\d{3}[-‐－ー]\d{4}(?!\d)/, '郵便番号'], [/(?:東京都|北海道|京都府|大阪府|[一-龠]{2,3}県).{1,12}[市区町村郡].{0,14}\d/, '住所'], [/\d{1,3}丁目|\d{1,4}番地/, '住所'],
    [/(?:^|[^A-Z0-9])(?=[2-9A-Z]{0,8}-?[2-9A-Z]{0,4}\d)[2-9A-HJ-NP-Z]{4}-?[2-9A-HJ-NP-Z]{4}(?![A-Z0-9])/, 'フレンドコード'], [/(?:^|[^\d,])\d{6}(?![\d,]|\s*(?:G|円|人|点|回|体|ダメージ))/, '部屋の番号'],
  ],
  // ひらがなにそろえた文で調べる。ふつうの言葉（パチンコ、外人 など）に当たらないように、前後も見る
  bad: /死ね|氏ね|タヒね|ぶっ?殺す|ぶっころす|殺してやる|殺すぞ|ころすぞ|自殺しろ|消えろかす|きちがい|がいじ(?!ん)|せっくす|(?<!ぱ)ちんこ|(?<!ぱ)ちんぽ|まんこ|おめこ|(?<!ぐ)れいぷ|ぽるの|ぱぱ活|援交|売春|裏垢|えろ(?:画像|動画|写)|fuck|nigg|porn|\bsex\b/i,
  flat(t) { return t.normalize('NFKC').replace(/[\s・.,、。*_~|\/\\-]/g, '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)); },
  // 問題があれば、その種類を返す
  find(t) { const n = String(t).normalize('NFKC'), p = this.priv.find(([r]) => r.test(n)); return p ? p[1] : this.bad.test(this.flat(t)) || this.bad.test(n) ? '人を傷つける言葉や、性的な言葉' : ''; },
};

const Board = {
  KEY: 'tasogare.board', view: 'all', C: new Map(), P: new Map(), del: new Set(), rep: new Map(), hid: new Set(), ban: new Set(), show: new Set(), menu: null, re: null, busy: false, sure: null, q: [], at: 0,
  // ---- 保存。k: 署名の合鍵（この端末だけが持つ）、out: 自分の書き込み（中継所が失くしていたら、もう一度預ける）、mute と hide: 表示しない人と書き込み ----
  get s() {
    if (this._s) return this._s; let o = {}; try { o = JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch (e) {} const H = v => (Array.isArray(v) ? v : []).filter(q => this.okHex(q)).slice(-300);
    return this._s = { ok: o.ok ? 1 : 0, k: this.okHex(o.k) ? o.k : '', p: this.okHex(o.p) ? o.p : '', mute: H(o.mute), hide: H(o.hide), out: (Array.isArray(o.out) ? o.out : []).filter(e => e && this.okHex(e.id) && Array.isArray(e.tags)).slice(-30) };
  },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.s)); } catch (e) {} },
  okHex(v) { return typeof v === 'string' && /^[0-9a-f]{64}$/.test(v); }, get me() { return this.s.p; }, get mod() { return !!this.me && BMODS.includes(this.me); },
  lib() { return this.wait ||= import('./vendor/secp256k1.js?v=1').catch(e => { this.wait = null; throw e; }); },
  async key() { const L = await this.lib(), s = this.s; if (!s.k || !s.p) { const k = L.utils.randomSecretKey(); s.k = bToHex(k); s.p = bToHex(L.schnorr.getPublicKey(k)); this.save(); } return L; },
  id(p) { return p.slice(0, 6).toUpperCase(); },

  // ---- 中継所 ----
  on() { return G.state === 'messages' && Mail.tab === 'board' && !!this.s.ok; },
  open() { if (this.live) return; this.live = true; this.at = performance.now(); this.key().then(() => this.draw(), () => { this.err = 'lib'; this.draw(); }); for (const u of BRELAYS) this.dial(u); this.iv = setInterval(() => this.tick(), 1000); },
  close() { if (!this.live) return; this.live = false; clearInterval(this.iv); for (const c of this.C.values()) { c.dead = true; try { c.ws.close(); } catch (e) {} } this.C.clear(); this.q = []; },
  redo() { this.close(); this.draw(); },
  tick() { if (!this.on()) return this.close(); const t = performance.now(); for (const [u, c] of this.C) if (c.ws.readyState > 1 && t - c.t > Math.min(120000, 8000 * 2 ** c.n)) this.dial(u, c.n + 1); this.head(); },
  dial(u, n = 0) {
    let ws; try { ws = new WebSocket(u); } catch (e) { return; } const c = { ws, n, t: performance.now(), got: 0, seen: new Set(), end: 0, no: '' }; this.C.set(u, c); const since = Math.floor(Date.now() / 1000) - BDAYS * 86400;
    ws.onopen = () => { const F = [{ kinds: [42], '#t': [BTAG], since, limit: 100 }, { kinds: [5, 1984], '#t': [BTAG], since, limit: 200 }]; if (BMODS.length) F.push({ kinds: [43, 44], authors: BMODS, '#t': [BTAG], limit: 200 }); ws.send(JSON.stringify(['REQ', 'b', ...F])); this.head(); };
    ws.onmessage = m => {
      if (c.dead) return; let d; try { d = JSON.parse(m.data); } catch (e) { return; } if (!Array.isArray(d)) return;
      if (d[0] === 'EVENT' && d[2] && ++c.got < 1500) { if (this.q.length < 2000) { this.q.push([d[2], u, c]); this.pump(); } }
      if (d[0] === 'EOSE') { c.end = 1; c.n = 0; this.pump(); this.head(); }
      if (d[0] === 'CLOSED') { c.no = String(d[2]).slice(0, 80); this.head(); }
      if (d[0] === 'OK') { const p = this.P.get(d[1]); if (d[2]) { c.seen.add(d[1]); p?.at.add(u); } else c.no = String(d[3]).slice(0, 80); this.later(); }
    };
    ws.onclose = () => { c.t = performance.now(); if (!c.dead) this.head(); };
  },
  // 届いたものを順に確かめる。画面が止まらないように、少しずつ進める
  async pump() {
    if (this.pumping) return; this.pumping = true; let n = 0; try {
      const L = await this.lib(); while (this.q.length) { const [e, u, c] = this.q.shift(), p = this.P.get(e.id); if (p) { p.at.add(u); c.seen.add(p.id); continue; } if (await this.read(e, L)) { c.seen.add(e.id); this.put(e, u); } if (++n % 8 === 0) { this.later(); await bSleep(0); } }
      for (const [u, c] of this.C) if (c.end === 1) { c.end = 2; this.again(u, c); }
    } catch (e) { this.err = 'lib'; } this.pumping = false; this.later();
  },
  tag(e, k) { return e.tags.find(t => t[0] === k)?.[1]; },
  // 本物の書き込みか。id は中身から計算し直し、署名も確かめる
  async read(e, L) {
    const now = Date.now() / 1000; if (!e || !this.okHex(e.id) || !this.okHex(e.pubkey) || !/^[0-9a-f]{128}$/.test(e.sig) || !Number.isInteger(e.created_at) || typeof e.content !== 'string' || e.content.length > 1000 || !Array.isArray(e.tags) || e.tags.length > 12 || !e.tags.every(t => Array.isArray(t) && t.length < 8 && t.every(q => typeof q === 'string' && q.length < 400))) return false;
    if (![5, 42, 43, 44, 1984].includes(e.kind) || !e.tags.some(t => t[0] === 't' && t[1] === BTAG) || e.created_at > now + 600) return false; const mod = e.kind === 43 || e.kind === 44; if (mod ? !BMODS.includes(e.pubkey) : e.created_at < now - BDAYS * 86400) return false;
    const h = bSum(e); if (bHex(h) !== e.id) return false; if ((e.kind === 42 || e.kind === 1984) && (Math.clz32(h[0]) < BPOW || !(+e.tags.find(t => t[0] === 'nonce')?.[2] >= BPOW))) return false; try { return await L.schnorr.verifyAsync(bBytes(e.sig), bBytes(e.id), bBytes(e.pubkey)); } catch (q) { return false; }
  },
  put(e, u) {
    const E = e.tags.filter(t => t[0] === 'e').map(t => t[1]); if (e.kind === 5) for (const i of E) this.del.add(i + e.pubkey); if (e.kind === 43) for (const i of E) this.hid.add(i); if (e.kind === 44) for (const t of e.tags) if (t[0] === 'p') this.ban.add(t[1]);
    if (e.kind === 1984) for (const i of E) { if (!this.rep.has(i)) this.rep.set(i, new Set()); this.rep.get(i).add(e.pubkey); }
    if (e.kind !== 42) return; let card = {}; try { card = JSON.parse(this.tag(e, 'card')); } catch (q) {} const dv = card?.t === 'dev' && DEVS.includes(e.pubkey); card = Card.read(card); if (dv) card.t = 'dev'; if (Manner.find(card.n)) card.n = Card.NAME; const t = Card.text(e.content, BMAX), re = e.tags.find(q => q[0] === 'e' && q[3] === 'reply')?.[1];
    if (this.P.size > 600) { const o = [...this.P.values()].sort((a, b) => a.a - b.a)[0]; this.P.delete(o.id); } this.P.set(e.id, { id: e.id, p: e.pubkey, a: e.created_at * 1000, t, card, re: this.okHex(re) ? re : null, at: new Set(u ? [u] : []), ng: e.pubkey === this.me ? '' : t ? Manner.find(t) : '空' });
  },
  // 自分の書き込みを失くしている中継所へ、もう一度預ける
  again(u, c) { const old = Date.now() / 1000 - BDAYS * 86400; for (const e of this.s.out.slice(-12)) if (e.created_at > old && !c.seen.has(e.id) && c.ws.readyState === 1) c.ws.send(JSON.stringify(['EVENT', e])); },

  // ---- 書く ----
  // 手間の証明をつけて署名し、つながっている中継所すべてに預ける
  async post(kind, content, tags, pow) {
    const L = await this.key(), e = { pubkey: this.me, created_at: Math.floor(Date.now() / 1000), kind, tags: [...tags, ['t', BTAG]], content }; let h;
    if (pow) { const n = ['nonce', '0', String(BPOW)]; e.tags.push(n); for (let i = 0; ; i++) { n[1] = String(i); h = bSum(e); if (Math.clz32(h[0]) >= BPOW) break; if (i % 600 === 599) await bSleep(0); } } else h = bSum(e);
    e.id = bHex(h); e.sig = bToHex(await L.schnorr.signAsync(bBytes(e.id), bBytes(this.s.k))); this.s.out = [...this.s.out, e].slice(-30); this.save(); this.put(e); const m = JSON.stringify(['EVENT', e]); for (const c of this.C.values()) if (c.ws.readyState === 1) c.ws.send(m); return e;
  },
  async say() {
    const i = $('btext'), t = Card.text(i.value, BMAX), now = Date.now(); if (!t || this.busy) return; const ng = Manner.find(t) || (t.toUpperCase().normalize('NFKC').replace(/[^0-9A-Z]/g, '').includes(Pals.s.code || '-') ? 'フレンドコード' : ''); if (ng) return Link.say(ng.startsWith('人を') ? `${ng}が入っているので、書き込めません。` : `「${ng}」のように見える所があるので、書き込めません。だれでも読める場所です。`);
    const M = [...this.P.values()].filter(p => p.p === this.me), last = Math.max(0, ...M.map(p => p.a)); if (now - last < BWAIT) return Link.say(`続けて書くときは、あと${Math.ceil((BWAIT - now + last) / 1000)}秒待ってください。`); if (M.some(p => p.t === t && now - p.a < 36e5)) return Link.say('同じ文を、さっき書き込んでいます。');
    const c = Card.mine(), bad = Manner.find(c.n); if (bad) return Link.say(`名札の名前に「${bad}」が入っています。マイページで変えてください。`); this.busy = true; this.foot(); const re = this.P.get(this.re), T = [['e', BROOT, '', 'root'], ['card', JSON.stringify(c)], ['expiration', String(Math.floor(now / 1000) + BDAYS * 86400)]]; if (re) T.push(['e', re.id, '', 'reply'], ['p', re.p]);
    try { await this.post(42, t, T, true); if ($('btext')) $('btext').value = ''; this.re = null; if (this.view !== 'mine') this.view = 'all'; } catch (e) { console.warn('書き込めませんでした', e); Link.say('書き込めませんでした。少し待って、もう一度試してください。'); } this.busy = false; if (this.on()) { this.draw(); $('mlog').scrollTop = 1e6; }
  },
  erase(p) { this.s.out = this.s.out.filter(e => e.id !== p.id); this.post(5, '', [['e', p.id], ['k', '42']]).then(() => { Link.say('消すように、中継所へ伝えました。'); this.draw(); }, () => Link.say('消せませんでした。もう一度試してください。')); },
  report(p) { this.hide(p); Link.say('通報しました。この書き込みは、もう表示しません。'); this.post(1984, '', [['e', p.id, 'other'], ['p', p.p, 'other']], true).catch(() => {}); },
  hide(p) { this.s.hide = [...this.s.hide, p.id].slice(-300); this.save(); }, mute(p) { this.s.mute = [...this.s.mute, p.p].slice(-300); this.save(); Link.say(`ID ${this.id(p.p)} の書き込みは、もう表示しません。「決まりと設定」で戻せます。`); },

  // ---- 見せる書き込みを選ぶ ----
  gone(p) { return this.del.has(p.id + p.p) || BMODS.some(m => this.del.has(p.id + m)) || this.hid.has(p.id) || this.ban.has(p.p) || !!p.ng || this.s.mute.includes(p.p) || this.s.hide.includes(p.id); },
  list() {
    const by = new Map(), same = new Set(), L = [...this.P.values()].filter(p => !this.gone(p)).sort((a, b) => a.a - b.a || (a.id < b.id ? -1 : 1)).filter(p => {
      if (p.p === this.me) return true; const w = (by.get(p.p) || []).filter(t => p.a - t < 3e5); if (w.length >= 6) return false; w.push(p.a); by.set(p.p, w); const k = Manner.flat(p.t); if (k.length > 12 && same.has(k)) return false; same.add(k); return true; }); // 1人が5分に6つまで。同じ長文の貼りつけは最初の1つだけ
    if (this.view === 'mine') return L.filter(p => p.p === this.me); if (this.view === 're') return L.filter(p => p.p !== this.me && this.P.get(p.re)?.p === this.me); return L;
  },

  // ---- 画面 ----
  later() { clearTimeout(this.dt); this.dt = setTimeout(() => { if (this.on()) this.draw(); }, 120); },
  draw() {
    if (Mail.tab !== 'board') return; const s = this.s; Pals.tabs(); if (!s.ok) this.view = 'rule'; else if (G.state === 'messages') this.open(); const B = (k, i, n, t) => `<button data-bv="${k}" aria-pressed="${this.view === k}" ${s.ok || k === 'rule' ? '' : 'disabled'}><span class="cic plus">${i}</span><span><b>${n}</b><small>${t}</small></span></button>`;
    $('mlist').innerHTML = B('all', '板', 'みんなの書き込み', `${BDAYS}日たつと消えます`) + B('re', '返', '自分への返信', '自分の書き込みに付いた返事') + B('mine', '私', '自分の書き込み', s.p ? 'あなたのID ' + this.id(s.p) : 'まだありません') + B('rule', '！', '決まりと設定', 'はじめに読んでください'); this.head(); this.foot(); this.view === 'rule' ? this.drawRule() : this.drawLog();
  },
  state() { const n = [...this.C.values()].filter(c => c.ws.readyState === 1).length, e = [...this.C.values()].filter(c => c.end).length; return this.err === 'lib' ? '部品を読み込めませんでした。開き直してください' : n ? e ? `だれでも読めます　中継所 ${n}/${BRELAYS.length}` : '読み込んでいます…' : performance.now() - this.at < 12000 ? '接続しています…' : 'つながりません。電波を確かめてください'; },
  head() { if (Mail.tab !== 'board' || G.state !== 'messages') return; $('mhead').style.setProperty('--c', '#ffb43a'); const h = `<span><b>みんなの掲示板</b><small>${this.s.ok ? this.state() : 'ゲームを開いた人なら、だれでも読めて書けます'}</small></span>${this.s.ok ? '<button data-b="re">つなぎ直す</button>' : ''}`; if (this._h !== h || !$('mhead').querySelector('[data-b]')) { this._h = h; $('mhead').innerHTML = h; } },
  foot() {
    if (!this.s.ok) return Pals.foot('bno', '<button data-b="ok" class="go">わかった。掲示板をひらく</button>'); if (this.view === 'rule') return Pals.foot('brule', '<p>困った書き込みは「…」から通報できます。</p>');
    Pals.foot('board', `<div id="bre" class="bre" hidden></div><input id="btext" type="text" maxlength="${BMAX}" autocomplete="off" enterkeyhint="send" placeholder="みんなに書き込む" aria-label="掲示板に書き込む"><button data-b="say" class="go">書き込む</button>`);
    const p = this.P.get(this.re), b = $('mre').querySelector('[data-b=say]'); $('bre').hidden = !p; $('bre').innerHTML = p ? `<span>${p.card.n}に返信：${p.t}</span><button data-b="nore">やめる</button>` : ''; b.disabled = this.busy; b.textContent = this.busy ? '送信中…' : '書き込む';
  },
  drawLog() {
    const E = $('mlog'), L = this.list().slice(-150), k = 'b:' + this.view, end = E.scrollHeight - E.scrollTop - E.clientHeight < 60 || Pals.lc !== k; Pals.lc = k; let d = ''; const ready = [...this.C.values()].some(c => c.end);
    const h = L.map(p => {
      const q = Pals.day(p.a), H = q !== d ? `<p class="dy">${q}</p>` : '', me = p.p === this.me, r = this.P.get(p.re); d = q; if (!me && (this.rep.get(p.id)?.size || 0) >= BREP && !this.show.has(p.id)) return `${H}<div class="bp bfold" data-id="${p.id}"><p>通報が多いので、かくしています。</p><button data-b="show">見る</button></div>`;
      const X = this.menu === p.id ? `<div class="bact">${me ? `<button data-b="del">${this.sure === p.id ? '本当に消す' : '消す'}</button>` : `<button data-b="rep">通報する</button><button data-b="hide">これをかくす</button><button data-b="mute">この人を表示しない</button>`}${this.mod && !me ? `<button data-b="mdel">全員の画面から消す</button><button data-b="mban">この人を止める</button>` : ''}</div>` : '';
      return `${H}<div class="bp ${me ? 'me' : ''}" data-id="${p.id}">${Card.icon(p.card)}<div><div class="bh"><b>${p.card.n}</b>${BMODS.includes(p.p) ? '<em>管理人</em>' : ''}${p.card.t === 'dev' ? Dev.chip() : ''}<small>${p.card.t === 'dev' ? '' : Card.title(p.card) + '　'}${Hof.star(p.card.h)}Lv.${p.card.l}　ID ${this.id(p.p)}</small><time class="num">${me ? (p.at.size ? `${p.at.size}か所に保存　` : 'まだ保存されていません　') : ''}${Pals.time(p.a)}</time></div>${p.re ? `<p class="bq">${r && !this.gone(r) ? `${r.card.n}：${r.t}` : '（消えた書き込みへの返信）'}</p>` : ''}<p>${p.t}</p>${X}</div><div class="bb"><button data-b="reply" aria-label="返信">返信</button><button data-b="menu" aria-label="そのほか" aria-expanded="${this.menu === p.id}">…</button></div></div>`;
    }).join('') || `<p class="none0">${!ready ? '書き込みを読み込んでいます…' : { all: 'まだ書き込みはありません。最初の1つをどうぞ。', re: '自分への返信は、まだありません。', mine: '自分の書き込みは、まだありません。' }[this.view]}</p>`;
    if (E._b === h && E.querySelector('.bp,.none0')) return; E._b = h; const y = E.scrollTop; E.innerHTML = h; E.scrollTop = end ? 1e6 : y;
  },
  drawRule() {
    const s = this.s; $('mlog').innerHTML = `<div class="padd"><p><b>知らない人も読んで、書き込める場所です。</b>本名、学校、住所、電話番号、連絡先、フレンドコードは書かないでください。知らない人と、ゲームの外で会ったり連絡を取ったりしないでください。</p>
      <p>書き込みと名札（名前、称号、アイコン、レベル）は、外部の公開中継所に預けられ、インターネットのだれでも見られます。${BDAYS}日たつと、または「消す」を押すと、ゲームには出なくなりますが、中継所から完全に消えるとは限りません。</p><p>中継所には、あなたの IP アドレス（回線の番号）が伝わります。ほかのプレイヤーには伝わりません。危ない言葉や連絡先は自動でかくしますが、すべては防げません。</p>${s.ok
      ? `<div class="pin"><button data-b="unmute" ${s.mute.length + s.hide.length ? '' : 'disabled'}>表示しない人と書き込みを元に戻す（${s.mute.length + s.hide.length}）</button></div><div class="pin"><button data-b="id">自分のIDをコピー</button><button data-b="diag">接続の様子をコピー</button><button data-b="off">掲示板を使わない</button></div>` : '<p>お金はかかりません。登録もいりません。</p>'}</div>`;
  },
  copy(t, m) { const no = () => Link.say('コピーできませんでした。'); navigator.clipboard ? navigator.clipboard.writeText(t).then(() => Link.say(m), no) : no(); },
  diag() { return `黄昏バレット 掲示板の接続\n${[...this.C].map(([u, c]) => `${c.ws.readyState === 1 ? '○' : '×'} ${u.slice(6)} 受信${c.got} 保存${c.seen.size}${c.end ? '' : ' 応答なし'}${c.no ? ' ' + c.no : ''}`).join('\n')}`; },
  click(e) {
    if (Mail.tab !== 'board') return; const b = e.target.closest('button'), d = b?.dataset; if (!b) return; if (d.bv) { this.view = d.bv; this.menu = null; return this.draw(); } const p = this.P.get(b.closest('.bp')?.dataset.id), a = d.b; if (!a) return; if (a !== 'del') this.sure = null;
    ({
      ok: () => { this.s.ok = 1; this.save(); this.view = 'all'; }, off: () => { this.s.ok = 0; this.save(); this.close(); }, re: () => this.redo(), say: () => this.say(), nore: () => { this.re = null; }, reply: () => { this.re = p.id; this.foot(); $('btext').focus(); }, menu: () => { this.menu = this.menu === p.id ? null : p.id; }, show: () => this.show.add(p.id),
      rep: () => this.report(p), hide: () => this.hide(p), mute: () => this.mute(p), del: () => { if (this.sure === p.id) { this.sure = null; this.erase(p); } else this.sure = p.id; }, unmute: () => { this.s.mute = []; this.s.hide = []; this.save(); Link.say('元に戻しました。'); },
      mdel: () => this.post(43, '', [['e', p.id]]).then(() => this.draw()), mban: () => this.post(44, '', [['p', p.p]]).then(() => this.draw()), id: () => this.key().then(() => this.copy(this.me, '自分のIDをコピーしました。'), () => {}), diag: () => this.copy(this.diag(), '接続の様子をコピーしました。'),
    })[a]?.(); this.draw();
  },
  init() {
    $('mbox').addEventListener('click', e => this.click(e)); $('mbox').addEventListener('keydown', e => { if (e.target.id === 'btext' && e.key === 'Enter' && !e.isComposing) this.say(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.hidAt = Date.now(); else if (this.live && Date.now() - this.hidAt > 15000) this.redo(); });
  },
};
