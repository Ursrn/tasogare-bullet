// セーブの控え：今の進み具合を1つのファイルかコードにまとめ、別の端末やブラウザで元に戻す。通信はしない
// 項目を選ばず、このゲームが localStorage に置いた文字列をそのまま入れる。セーブの項目が増えても、ここは直さなくてよい
// （新しい保存場所を作るときは、名前を「tasogare.」で始めれば控えに入る）
const Backup = {
  MARK: 'TASOGARE', V: 1, UNDO: 'tasogare.undo', MAX: 4e6, code: '', found: null,
  mine(k) { return /^(tasogare|dustfront)\./.test(k) && !/\.(bak|undo)$/.test(k); },

  // ---- まとめる ----
  // 保存できない設定のブラウザでも控えを取れるように、いま使っている2つは手元の中身を入れる
  collect() {
    if (Roam.on) Roam.keep(); else Hunter.save(); const d = {}; try { for (const k of Object.keys(localStorage)) if (this.mine(k)) d[k] = localStorage.getItem(k); } catch (e) {}
    Ammo.sync(); d[Hunter.KEY] = JSON.stringify(Hunter.s); d[SAVE] = JSON.stringify(G.opt); return { v: this.V, at: Date.now(), d };
  },
  async pack(o) {
    let b = new TextEncoder().encode(JSON.stringify(o)), z = 'p'; if (window.CompressionStream) { b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); z = 'z'; }
    let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return `${this.MARK}${this.V}.${z}.${btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}.`;
  },
  // 前後に別の文や改行が混ざっていても読む。最後の「.」がなければ、途中で切れている
  async unpack(t) {
    const no = m => { throw Object.assign(new Error(m), { say: m }); }; t = String(t); if (t.length > this.MAX) no('大きすぎて読めません。黄昏バレットの控えか確かめてください。');
    const h = new RegExp(this.MARK + '(\\d+)\\.([a-z])\\.([\\w\\-\\s]*)(\\.?)').exec(t); if (!h) no('黄昏バレットの控えが見つかりません。'); if (+h[1] > this.V) no('新しい版の控えです。ゲームを読み込み直してから、もう一度お試しください。'); if (!h[4]) no('控えが途中で切れています。全部をコピーし直してください。');
    if (h[2] === 'z' && !window.DecompressionStream) no('このブラウザでは読めません。ブラウザを新しくしてください。');
    let o; try { const b = Uint8Array.from(atob(h[3].replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); o = JSON.parse(await new Response(h[2] === 'z' ? new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')) : b).text()); o.sum = this.sum(o.d[Hunter.KEY]); for (const k in o.d) if (!this.mine(k) || typeof o.d[k] !== 'string') delete o.d[k]; } catch (e) { no('控えが壊れていて読めません。別の控えをお試しください。'); }
    return o;
  },
  // 本番と同じ読み方で試し読みし、見比べるための要点を取り出す。今のセーブには触らない
  sum(t) { const o = JSON.parse(t); if (!o || typeof o !== 'object' || !o.equip || !o.owned) throw new Error('保存データの形が違います'); const h = Object.create(Hunter); h.s = h.fresh(); h.read(o); return this.gist(h.s); },
  gist(s) { return { n: s.card.n || Card.NAME, lv: Life.level(s.life.xp), hof: s.life.hof.n, day: s.life.day, money: s.money, bank: s.bank.bal, guns: Object.keys(s.owned).length }; },

  // ---- 戻す ----
  undo() { try { const o = JSON.parse(localStorage.getItem(this.UNDO)); o.sum = this.sum(o.d[Hunter.KEY]); return o; } catch (e) { return null; } },
  // 今のセーブを「読み込む前」として残してから入れ替える。書けなかったら、すべて元のままにする
  put(o) {
    const L = localStorage, old = this.collect(), had = L.getItem(this.UNDO), wipe = () => { for (const k of Object.keys(L)) if (this.mine(k)) L.removeItem(k); }, fill = d => { for (const k in d) L.setItem(k, d[k]); }, d = { ...o.d };
    try { d[SAVE] = JSON.stringify({ ...JSON.parse(d[SAVE] || '{}'), gfx: G.opt.gfx, bkAt: o.at }); } catch (e) { delete d[SAVE]; } // 画質は、この端末のものを使い続ける
    try { if (Hunter.s.how) L.setItem(this.UNDO, JSON.stringify(old)); wipe(); fill(d); } catch (e) { try { wipe(); if (had === null) L.removeItem(this.UNDO); else L.setItem(this.UNDO, had); fill(old.d); } catch (x) {} return false; }
    Hunter.save = () => true; G.save = () => {}; return true; // 読み込み直すまでの間に、今の中身で上書きしない
  },

  // ---- 画面 ----
  init() {
    $('bkopen').onclick = $('bkhow').onclick = () => this.open(); $('bkclose').onclick = () => this.close(); $('bksave').onclick = () => this.save(); $('bkcopy').onclick = () => this.copy(); $('bkpick').onclick = () => $('bkfile').click(); $('bkread').onclick = () => this.paste();
    $('bkfile').onchange = async e => { const f = e.target.files[0]; if (!f) return; let t = ''; try { t = f.size > this.MAX ? 'x'.repeat(this.MAX + 1) : await f.text(); } catch (x) { return this.say('ファイルを開けませんでした。もう一度選んでください。', 1); } finally { e.target.value = ''; } this.check(t); };
    $('bktext').addEventListener('paste', () => setTimeout(() => this.check($('bktext').value))); $('bkundo').onclick = () => { const o = this.undo(); if (o) this.ask(o, '読み込む前のセーブ'); }; $('bkno').onclick = () => this.view(null); $('bkyes').onclick = () => this.go();
    addEventListener('keydown', e => { if ($('bk').hidden) return; e.stopImmediatePropagation(); if (e.isComposing) return; if (e.key === 'Escape') this.found ? this.view(null) : this.close(); if (e.key === 'Enter' && e.target.id === 'bktext') this.paste(); }, true);
  },
  async open() {
    this.code = ''; $('bktext').value = ''; $('bk').hidden = false; this.view(null); $('bksave').disabled = $('bkcopy').disabled = true;
    // 共有とコピーは、押した直後でないとブラウザに断られるので、先に作っておく
    try { this.code = await this.pack(this.collect()); $('bksave').disabled = $('bkcopy').disabled = false; } catch (e) { console.warn(e); this.say('控えを作れませんでした。ゲームを読み込み直してから、もう一度お試しください。', 1); }
  },
  close() { $('bk').hidden = true; document.activeElement?.blur?.(); },
  say(t, bad) { const p = $('bkmsg'); p.textContent = t; p.classList.toggle('bad', !!bad); if (bad) Sound.play('dry', { vol: .4 }); },
  when(t) { const d = new Date(Number.isFinite(t) ? t : NaN), n = v => String(v).padStart(2, '0'); return isNaN(d) ? '' : `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${n(d.getHours())}:${n(d.getMinutes())}`; },
  view(o) {
    this.found = o; $('bkmain').hidden = !!o; $('bkask').hidden = !o; this.say(''); const u = !o && this.undo(); $('bkundo').hidden = !u; if (u) $('bkundo').textContent = `読み込む前のセーブに戻す（${this.when(u.at)}）`; $('bklast').textContent = G.opt.bkAt ? `最後の控え ${this.when(G.opt.bkAt)}` : 'まだ控えはありません'; $('bk').scrollTop = 0;
  },
  done(t) { G.opt.bkAt = Date.now(); G.save(); $('bklast').textContent = `最後の控え ${this.when(G.opt.bkAt)}`; this.say(t); Sound.play('coin', { vol: .4 }); },
  async save() {
    const d = new Date(), n = v => String(v).padStart(2, '0'), name = `tasogare-${d.getFullYear()}${n(d.getMonth() + 1)}${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}.txt`, g = this.gist(Hunter.s), f = new File([`黄昏バレットのセーブの控え\n${this.when(+d)}　${g.n}　${g.hof ? `★${g.hof} ` : ''}Lv.${g.lv}　${g.day}日目　${g.money} G（口座 ${g.bank} G）\n設定の「セーブの引き継ぎ」で、このファイルを選ぶと戻せます。\n\n${this.code}\n`], name, { type: 'text/plain' });
    if (G.touch && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return this.done('控えを渡しました。保存先にファイルがあるか確かめてください。'); } catch (e) { if (e.name === 'AbortError') return this.say('控えの保存をやめました。'); } }
    const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); this.done(`「${name}」をダウンロードしました。`);
  },
  async copy() { try { await navigator.clipboard.writeText(this.code); this.done('コードをコピーしました。メモなどに貼り付けて残してください。'); } catch (e) { this.say('コピーできませんでした。ファイルのほうをお使いください。', 1); } },
  async paste() { const i = $('bktext'); if (!i.value.trim()) { try { i.value = await navigator.clipboard.readText(); } catch (e) { i.focus(); return this.say('欄を長押しして、コードを貼り付けてください。'); } } this.check(i.value); },
  async check(t) { document.activeElement?.blur?.(); $('bktext').value = ''; try { this.ask(await this.unpack(t), '読み込む控え'); } catch (e) { this.say(e.say || '控えを読めませんでした。', 1); } },
  ask(o, t) {
    const C = (h, w, g) => `<div><h3>${h}</h3><small>${w}</small><b>${g.n}</b><p>${Hof.star(g.hof)}Lv.${g.lv}　${g.day}日目</p><p>${g.money.toLocaleString()} G</p><p>口座 ${g.bank.toLocaleString()} G</p><p>武器と装備 ${g.guns}個</p></div>`; this.view(o);
    $('bkcmp').innerHTML = C('今のセーブ', 'この端末', this.gist(Hunter.s)) + '<i aria-hidden="true">→</i>' + C(t, this.when(o.at) || '日時なし', o.sum); $('bknote').textContent = Hunter.s.how ? '今のセーブと入れ替わります。今のセーブも1つ前としてこの端末に残るので、あとから戻せます。送金したお金は、戻しても増えません。' : 'この控えの続きから始めます。'; $('bkyes').focus({ preventScroll: true });
  },
  go() { if (!this.found) return; let ok = false; try { ok = this.put(this.found); } catch (e) { console.warn(e); } if (!ok) { this.view(null); return this.say('この端末に保存できませんでした。今のセーブは変わっていません。空き容量や、プライベートブラウズでないかを確かめてください。', 1); } $('bkyes').disabled = $('bkno').disabled = true; $('bknote').textContent = '読み込んでいます…'; location.reload(); },
};
Backup.init();
