// 主人公のスキン。形はそのままに、服、仮面、マントの色と飾りを替える。性能は変わらない
// ramp: 服の [いちばん暗い所, 暗い布, 中間, 明るい所] の色、glow: 光る線、acc: 差し色、mark: 仮面の模様、add: 飾りの部品、pose: 待機モーションの説明（動きは idle.js）
const SKINS = [
  { id: 'k_base', star: 0, name: 'いつもの一着', note: '黒い上着に水色の光。フードを脱ぎ、素顔を出した。街でいちばん見慣れた姿。' },
  { id: 'k_snow', pose: '右肩の汚れを払い、朝の空気を深く吸いこむ。', star: 4, name: '夜明けの白', note: '夜勤明けの空の色。汚れが目立つので、撃たれないことが前提。', ramp: [0x3c4658, 0xb9c4d6, 0xe2e8f2, 0xffffff], glow: 0xffb84a, acc: 0xffb84a, mark: 0x2a3a5c, plate: 0xf4f7fc },
  { id: 'k_guren', pose: '手のひらに火を灯し、見つめて、握りつぶす。', star: 4, name: '紅蓮', note: '火事場から出てきた、と噂されている。火元は本人だとも。', ramp: [0x1c0808, 0x7a1420, 0xb83020, 0xffc890], glow: 0xff8a1a, acc: 0xffd040, mark: 0xffd84a, plate: 0x3a0c12, add: 'horn' },
  { id: 'k_sakura', pose: '落ちてきた花びらを受け、風に乗せて送り出す。', star: 4, name: '花筏', note: '川を流れる桜の帯。背中の一枚だけ、いつも散らない。', ramp: [0x4a2a44, 0xd87a9e, 0xf4b4c8, 0xfff4f6], glow: 0xff5a9a, acc: 0x7ac08a, mark: 0xe03a74, plate: 0xfff0f4, add: 'flower' },
  { id: 'k_neko', pose: '手で顔を洗い、両腕を上げて背すじを伸ばす。', star: 4, name: '夜の黒猫', note: '足音がしない。ただし、鈴の音はする。', ramp: [0x08060e, 0x1c1628, 0x3a2c54, 0xb89af0], glow: 0xb45aff, acc: 0xffd040, mark: 0xb88aff, plate: 0x120e1c, add: 'cat' },
  { id: 'k_kikou', pose: '時計のように、きざみながら腕と首を回す。', star: 5, name: '機巧・零式', note: '黄昏製作所の試作品。歯車は飾りだと、工場長は目をそらした。', ramp: [0x10181c, 0x2c5a58, 0xb0843a, 0xffe2a0], glow: 0x4affd0, acc: 0xffb020, mark: 0x4affd0, plate: 0x8a6424, add: 'gear' },
  { id: 'k_ou', pose: '外套をひるがえし、夕日の光を胸に集める。', star: 5, name: '黄昏の王', note: '日が沈むあいだだけ、この街には王がいる。', ramp: [0x140820, 0x3a1a5c, 0xc08a24, 0xffe9b0], glow: 0xffb020, acc: 0xff3f68, mark: 0xffc840, plate: 0x24103c, add: 'crown' },
];
for (const k of SKINS) { k.slot = 'skin'; ITEM[k.id] = k; }
// frag: かぶったときにもらえる欠片
const SKINPULL = { cost: 5000, rate: { 4: .795, 5: .195, 6: .01 }, frag: { 4: 3, 5: 10, 6: 50 } };
const Skin = {
  now: SKINS[0],
  // 元の色を、明るさを手がかりにスキンの色へ置きかえる
  c(h) {
    const k = this.now; if (!k.ramp || typeof h !== 'number') return h; if (h === 0x25d3f5) return k.glow; if (h === 0xf27a2e) return k.acc; const v = Math.max(h >> 16, h >> 8 & 255, h & 255) / 255, S = [.04, .28, .58, .97], R = k.ramp; let i = 0; while (i < 2 && v > S[i + 1]) i++; const t = clamp((v - S[i]) / (S[i + 1] - S[i]), 0, 1); return new THREE.Color(R[i]).lerp(new THREE.Color(R[i + 1]), t).getHex();
  },
  css(s) { return this.now.ramp && /^#[0-9a-f]{6}$/.test(s) ? '#' + this.c(parseInt(s.slice(1), 16)).toString(16).padStart(6, '0') : s; },
  // 絵に使う色も同じ決まりで置きかえる
  paint(g) { const S = this; return new Proxy(g, { get: (t, k) => typeof t[k] === 'function' ? t[k].bind(t) : t[k], set: (t, k, v) => { t[k] = typeof v === 'string' && (k === 'fillStyle' || k === 'strokeStyle') ? S.css(v) : v; return true; } }); },
  get id() { return this.face(Hunter.s.skin || 'k_base'); }, has(id) { return this.plain(id) || !!Hunter.s.skins?.[this.root(id)]; },
  // 「いつもの一着」の仮面。素顔は k_base、仮面は k_basem。一覧の先頭には、いま選んでいるほうを置く。着ている服の記録はどちらも k_base で、仮面は s.mask に残す
  plain(id) { return id === 'k_base' || id === 'k_basem'; }, face(id) { const r = this.root(id); return this.plain(id) ? SKINS[0].id : BARE[r] ? Hunter.s.bare?.[r] ? r + (this.meg(r) ? '_g' : '_f') : r : id; }, meg(r) { return r in MEGANE && !!(Hunter.s.meg?.[r] ?? MEGANE[r]); },
  // BLACK DOSSIER の6人（色違いも）は、仮面の姿が元の番号、素顔が番号の後ろに _f、めがねを掛けると _g。着ている服と持ち物の記録は元の番号のままで、素顔は s.bare、めがねは s.meg に残す
  root(id) { return typeof id === 'string' && /_[fg]$/.test(id) ? id.slice(0, -2) : id; }, is(k) { return !!k && (this.plain(k.id) ? this.plain(this.now.id) : this.root(k.id) === this.root(this.now.id)); },
  masks() { ITEM.k_basem ||= { ...ITEM.k_base, id: 'k_basem', note: '黒いフードに水色の光。仮面を付けた、街でいちばん見慣れた姿。' }; SKINS[0] = Hunter.s.mask ? ITEM.k_basem : ITEM.k_base; for (const r in BARE) for (const id of [r + '_f', r + '_g']) if (ITEM[r] && DOSS[id] && !ITEM[id]) { ITEM[id] = { ...ITEM[r], id }; IDLES[id] = IDLES[r]; } },
  maskBtn(k, a, b) { const r = this.root(k.id); if (BARE[r]) { if (!this.has(r) || !Mdl.has(ITEM[BARE[r]])) return ''; const h = `<button ${a}>${Hunter.s.bare?.[r] ? '仮面を付ける' : '仮面を外す'}</button>`; return b && r in MEGANE && Hunter.s.bare?.[r] ? `<div class="mkb">${h}<button ${b}>${this.meg(r) ? 'めがねを外す' : 'めがねを掛ける'}</button></div>` : h; } return this.plain(k.id) && Mdl.has(k) ? `<button ${a}>${Hunter.s.mask ? '仮面を外す' : '仮面を付ける'}</button>` : ''; },
  // 付け外し。新しい姿を読み終えてから替える
  async mask(id = 'k_base', meg = 0) {
    const s = Hunter.s, r = this.root(id), B = BARE[r]; if (meg && !(r in MEGANE && s.bare?.[r])) return; const to = B ? meg ? r + (this.meg(r) ? '_f' : '_g') : s.bare?.[r] ? r : r + (this.meg(r) ? '_g' : '_f') : s.mask ? 'k_base' : 'k_basem'; if (this.wait || (B && !this.has(r))) return; this.wait = 1; try { if (!Mdl.D[to]) await Promise.race([Mdl.want(to), new Promise(r => setTimeout(r, 8000))]); } finally { this.wait = 0; } if (B) { const on = this.root(this.now.id) === r; s.bare ||= {}; if (meg) (s.meg ||= {})[r] = this.meg(r) ? 0 : 1; else if (to !== r) s.bare[r] = 1; else delete s.bare[r]; Hunter.save(); if (on) { this.now = ITEM[to]; this.rebuild(); } LinkSkin.who = ''; return void Sound.play('bolt', { vol: .5 }); } const on = this.plain(this.now.id); s.mask = to === 'k_basem' ? 1 : 0; Hunter.save(); this.masks(); if (on) { this.now = SKINS[0]; this.rebuild(); } Sound.play('bolt', { vol: .5 });
  },
  // 頭と体の飾り
  head(H) {
    const a = this.now.add, c = this.now; if (a === 'cat') for (const s of [-1, 1]) { H(new THREE.ConeGeometry(.052, .12, 4), xf(s * .088, .205, -.02, -.12, s * .5, s * -.38), c.ramp[1]); H(new THREE.ConeGeometry(.03, .08, 4), xf(s * .088, .197, .004, -.12, s * .5, s * -.38), c.glow); }
    if (a === 'horn') for (const s of [-1, 1]) { H(limb([s * .075, .16, .06], [s * .125, .235, .07], .024, .017, 8), null, c.ramp[3]); H(limb([s * .125, .235, .07], [s * .125, .33, .035], .017, .003, 8), null, c.acc); }
    if (a === 'crown') { H(new THREE.CylinderGeometry(.118, .108, .035, 12, 1, true), xf(0, .205, -.02, -.1, 0, 0, 1, 1, 1.05), c.ramp[2]); for (let i = 0; i < 7; i++) { const t = (i / 7) * 6.283; H(new THREE.ConeGeometry(.02, i ? .075 : .12, 4), xf(Math.sin(t) * .114, i ? .25 : .272, Math.cos(t) * .12 - .02, 0, t), i ? c.ramp[2] : c.acc); } }
    if (a === 'gear') { for (const s of [-1, 1]) { H(new THREE.CylinderGeometry(.05, .05, .03, 14), xf(s * .142, .03, -.02, 0, 0, 1.5708), c.ramp[2]); H(new THREE.CylinderGeometry(.022, .022, .04, 10), xf(s * .15, .03, -.02, 0, 0, 1.5708), c.glow); } H(limb([.142, .06, -.03], [.175, .3, -.09], .006, .004, 6), null, c.ramp[2]); H(new THREE.SphereGeometry(.014, 8, 6), xf(.175, .305, -.09), c.glow); }
    if (a === 'flower') for (const [x, y, z, r] of [[.105, .13, .075, 1], [.13, .075, .06, .7]]) { for (let i = 0; i < 5; i++) { const t = i / 5 * 6.283; H(new THREE.SphereGeometry(.02 * r, 8, 6), xf(x + Math.sin(t) * .022 * r, y + Math.cos(t) * .022 * r, z, 0, .5, 0, 1, 1, .5), 0xff9ac0); } H(new THREE.SphereGeometry(.011 * r, 8, 6), xf(x + .003, y, z + .008), 0xffe04a); }
  },
  body(A, L) {
    const a = this.now.add, c = this.now, B = BONE; if (a === 'cat') { A(B.chest, new THREE.SphereGeometry(.03, 12, 9), xf(0, .4, .215), c.acc); A(B.chest, Box(.004, .02, .01), xf(0, .388, .243), 0x181018); const T = [[0, .02, -.13], [.03, -.12, -.26], [.12, -.2, -.36], [.24, -.12, -.42], [.3, .04, -.42]]; for (let i = 0; i < 4; i++) A(B.hips, limb(T[i], T[i + 1], .026 - i * .003, .023 - i * .003, 8), null, i > 2 ? c.ramp[2] : c.ramp[1]); }
    if (a === 'crown') for (const s of [-1, 1]) { A(B.chest, new THREE.ConeGeometry(.07, .16, 5), xf(s * .265, .45, 0, 0, 0, s * -.85), c.ramp[2]); A(B.chest, new THREE.SphereGeometry(.028, 10, 8), xf(s * .2, .44, .09), c.acc); }
    if (a === 'gear') for (const s of [-1, 1]) { const m = xf(s * .245, .425, 0, 0, 0, s * -.7); A(B.chest, Cyl(.1, .1, .03, 16), m, c.ramp[2]); for (let i = 0; i < 8; i++) A(B.chest, Box(.028, .028, .235), m.clone().multiply(xf(0, 0, 0, 0, i * .7854 / 2)), c.ramp[2]); L(B.chest, Cyl(.034, .034, .045, 12), m, c.glow); }
    if (a === 'horn') for (const s of [-1, 1]) A(B.chest, new THREE.ConeGeometry(.05, .13, 6), xf(s * .285, .43, 0, 0, 0, s * -1), c.acc);
  },
  init() { const s = Hunter.s; s.skins ||= {}; this.masks(); if (!ITEM[s.skin] || !this.has(s.skin) || this.plain(s.skin)) s.skin = 'k_base'; this.now = ITEM[this.id]; },
  // 着替える。ホームの立ち姿と街の体を作り直す
  wear(id, quiet) {
    id = this.face(id); if (!this.has(id) || id === this.id) return; const s = Hunter.s; s.skin = this.plain(id) ? 'k_base' : this.root(id); s.seen[this.root(id)] = 1; s.skinSaw = {}; s.skinCh = (s.skinCh || 0) + 1; Hunter.save(); this.now = ITEM[id]; this.rebuild(); if (!quiet) Sound.play('bolt', { vol: .5 });
  },
  // 使い終わった形と絵を片づける。共用のものは、次に描くときに自動で送り直される
  // 主人公の材質は1着ごとに作るので、材質と元の絵（1枚4MB）まで手放す。残すと、着替えや絵を描くたびにメモリが減って落ちる
  free(r) {
    const C = Hero.capes || {}, drop = t => { t.dispose(); const c = t.image; if (c?.getContext) c.width = c.height = 0; }; for (const k in C) if ((k !== this.now.id || Mdl.D[k]) && !Coop.skins().includes(k) && k !== Fitting.k?.id && k !== DOS.id && k !== Photo.k?.id && !Iro.live.has(k)) { C[k].forEach(drop); delete C[k]; } const keep = new Set(Object.values(C).flat());
    r.traverse(o => { if (!o.isMesh) return; if (o.isInstancedMesh) o.dispose(); if (o.isSkinnedMesh) o.skeleton.dispose(); o.geometry?.dispose(); for (const m of [o.material].flat()) { if (!m) continue; const own = m.userData.hero; for (const k of ['map', 'emissiveMap', 'alphaMap']) if (m[k]) own && !keep.has(m[k]) ? drop(m[k]) : m[k].dispose(); if (own) m.dispose(); } });
  },
  rebuild() {
    const S = G.scene, o = Hero.root, b = G.body, p = o.position.clone(), y = o.rotation.y, v = o.visible, it = Hero.item; S.remove(o, b.root); Hero.item = null; const n = Hero.build(); n.root.position.copy(p); n.root.rotation.y = y; n.root.visible = v; S.add(n.root); if (it) n.hold(Hunter.hero()); G.hunter = n; const w = b.byaw; G.body = new Walker(); S.add(G.body.root); G.body.reset(w); this.free(o); b.guns = {}; b.hold.clear(); this.free(b.root);
  },
  // 着た姿の絵
  img(k) {
    const id = 'sk_' + k.id; if (Thumb.img[id]) return Thumb.img[id]; if (Mdl.has(k)) return Thumb.img[id] = Mdl.url('th/' + k.id + '.webp'); const was = this.now, S = Thumb.stage(); let h; this.now = k; h = Object.create(Hero); h.build(); h.root.rotation.y = .32; h.root.position.set(0, 0, 0); S.add(h.root); h.update(1); this.now = was;
    const url = Thumb.img[id] = Thumb.shoot(300, 400, a => { const c = new THREE.PerspectiveCamera(24, a, .05, 600); c.position.set(0, 1.42, 4); c.lookAt(0, 1.34, 0); Post.render(G.R, S, c); }); this.free(h.root); return url;
  },
  // 重い絵なので、画面を出してから1枚ずつ描く
  lazy(k) { if (Thumb.img['sk_' + k.id]) return `<img src="${this.img(k)}" alt="">`; clearTimeout(this.lt); this.lt = setTimeout(() => this.fill(), 60); return `<img data-skin="${k.id}" alt="">`; },
  fill() { if (!G.menu()) return; const e = document.querySelector('[data-skin]'); if (!e) return; const id = e.dataset.skin, u = this.img(ITEM[id]); for (const q of document.querySelectorAll(`[data-skin="${id}"]`)) { q.src = u; q.removeAttribute('data-skin'); } this.lt = setTimeout(() => this.fill(), Gfx.lite ? 220 : 30); },
  // ---- 専用ガチャ。持っているものも出る。かぶったら欠片を少しもらえる。全部そろっても回せる（Home.pull が先に警告を出す） ----
  // T: 調達の札（skin 仕立屋の夜、skup ピックアップ、sklim 期間限定）。品ぞろえと確率は skinlim.js の SkLim が決める
  left(T = 'skin') { return SkLim.list(T).filter(k => !this.has(k.id)); },
  // 仕立屋の夜の品ぞろえ。店で買う服と、期間限定の衣装は入らない
  all() { return SKINS.filter(k => k.star && !k.shop && !k.lim && !k.roji); },
  // 1着の値段。路地裏連合だけ別
  fee(T) { return T === 'roji' ? ROJIPULL.cost : SKINPULL.cost; },
  // n 着ぶんをまとめて抽選する。10着でも、1着ごとの確率は同じ
  pull(n = 1, T = 'skin', rnd = Math.random) {
    const s = Hunter.s; const cost = this.fee(T) * n; if (s.money < cost) return null; s.money -= cost; const o = SkLim.odds(T), out = []; for (let i = 0; i < n; i++) { let q = rnd(); const it = SkLim.pick(o.find(g => (q -= g.p) < 0) || o[o.length - 1], rnd), had = this.has(it.id), frag = had ? SKINPULL.frag[it.star] : 0; s.frag = Math.min(FRAG.max, s.frag + frag); s.skins[it.id] = 1; out.push({ it, isNew: !had, lv: 1, back: 0, frag }); }
    GLog.add(T, out); Hunter.save(); return out;
  },
  // ---- 装備画面の「見た目」 ----
  gear() {
    const sel = ITEM[Home.sel]?.slot === 'skin' ? ITEM[this.face(Home.sel)] : this.now, own = this.has(sel.id), on = sel === this.now; $('items').innerHTML = [...SKINS, ...Dye.own()].map(k => { const o = this.has(k.id); return `<button class="it sk s${k.star} ${o ? '' : 'none'}" data-i="${k.id}" aria-pressed="${this.root(k.id) === this.root(sel.id)}"><span class="art">${this.lazy(k)}</span><b>${o ? k.name : '未入手'}</b><small>${k.star ? stars(k.star) : '最初の姿'}</small>${this.is(k) ? '<em>着用中</em>' : o && k.star && !Hunter.s.seen[k.id] ? '<em class="new">新着</em>' : ''}</button>`; }).join('');
    $('detail').innerHTML = `<div class="big tallart s${sel.star} ${own ? '' : 'none'}">${this.lazy(sel)}</div><div class="spec"><h3>${own ? sel.name : '未入手'} <small class="s${sel.star}">${sel.star ? stars(sel.star) : ''}</small></h3>${this.maskBtn(sel, 'class="maskb" data-skm', 'class="maskb" data-skm="meg"')}<p>${own ? sel.note : sel.lim ? this.lately(sel) : sel.roji ? 'スキンの調達「路地裏連合」で手に入ります。' : 'スキンの調達で手に入ります。'}</p><p class="hint">見た目だけが変わります。強さは変わりません。</p>${own ? on ? '<button disabled>着用中</button>' : `<button class="go" data-skw="${sel.id}">この姿に着替える</button>` : `<button class="go" data-skg="${sel.ny && NY.on ? 'skny' : sel.lim ? 'sklim' : sel.roji ? 'roji' : 'skin'}">スキンの調達へ</button>`}<button class="dosb" data-dos="gear">BLACK DOSSIER の名簿</button></div>`;
  },
  // 期間限定の衣装が、いつ手に入るか
  lately(k) { const u = SkLim.when(k.id); return `${k.ny ? '正月限定' : '期間限定'}スキン「${u.t}」で手に入ります。${u.on ? `いま開催中で、${Market.date(u.end)}までです。` : `次は ${Market.date(u.from)}からです。`}`; },
  // ---- 街の人の反応。着替えたあと、最初に会ったときだけ ----
  greet(p) {
    const s = Hunter.s; if (!s.skinCh || !p) return null; const k = p.id, saw = s.skinSaw ||= {}; if (k) { if (saw[k]) return null; saw[k] = 1; } else if (Math.random() > .22) return null; const base = this.plain(this.id), L = base ? SKINTALK.back : SKINTALK[k]; return pick(L || (k ? SKINTALK.any : SKINTALK.street));
  },
  radio() { const s = Hunter.s; if (!s.skinCh || s.skinSaw?.radio) return; (s.skinSaw ||= {}).radio = 1; Radio.push('minato', this.plain(this.id) ? 'smile|あ、いつもの格好に戻ってます。……やっぱり、しっくりきますね。' : pick(['smile|カメラ越しですけど……ちょっと、変わりました？　歩き方でわかりましたよ。', 'surprise|一瞬、別の人かと。……あ、いつもの足音だ。おかえりなさい。']), 2); },
};
const SKINTALK = {
  minato: ['smile|あれ、ちょっと変わりました？　……髪、じゃないですよね。', 'smile|どこか違う気がします。言わないでください、当てますから。……靴ひも？'], gonzo: ['お前、少し痩せたか？　……気のせいか。', '何か変わったな。まあ、弾が当たるなら何でもいい。'], ritsu: ['ん、雰囲気変わった？　銃の持ち方は、相変わらずだけど。'], shion: ['少し、装いを変えられましたね。お客さまはお客さまです。いつもの席へどうぞ。'], nemu: ['……ん。足音は同じ。目で見ると、ちょっと違う。ふああ。'], bakuto: ['ほう、仕立て直したか？　うちで扱った布じゃねえな。'],
  jin: ['smile|おっ、イメチェンか？　おれのほうが、まだ目立ってるけどな！'], tome: ['smile|あら、ちょっと変わった？　丼の持ち方でわかるんだよ、あんただって。'], aoi: ['smile|いらっしゃいませー。……あ、ちょっと変わりました？　ポイントカードは同じですね。'], sakaki: ['服装の変化を確認。所要時間、三秒で本人と判明しました。'], yuzu: ['surprise|わ、ちょっと変わりました？　一枚、いや十枚いいですか！'], doujima: ['おう！　何か変わったか？　でかい声で呼べば、だいたいお前だ！'], nagi: ['smile|装い、変えた？　潮風で色が落ちないといいけど。'], okina: ['ふむ、駒を裏返したかの。動きは同じじゃ。'],
  any: ['smile|ちょっと変わりました？　……でも、賞金稼ぎさんですよね。', 'あれ、雰囲気が。……ああ、やっぱりあなただ。', 'smile|何か違うと思ったら。似合ってますよ。'], street: ['あれ、賞金稼ぎの人……ですよね？　ちょっと変わりました？', 'smile|仮面が変わっても、歩き方でわかりますよ。'], back: ['smile|あ、戻しました？　見慣れたほうが、落ち着きますね。', 'いつもの格好だ。……うん、いつもの。'],
};
