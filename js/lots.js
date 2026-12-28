// 闇オークションの品：ほかのどこにも出ない一点物。落とすと、もう出品されない。競りの進み方と画面は auction.js
// 品を足すときは、下の LOTS に1行足す。v: 相場（落札はこの0.6〜1.3倍くらい）、big: 1 は目玉の枠に出る品
// 銃と装備は lim と auc、スキンは auc、バイクは bike.js の auc: 1。柄、ホイール、トレイル、吸気筒は tune.js の LOTP。ファンネルは bits.js
const AUCGUN = [
  { id: 'au_r', slot: 'rifle', star: 6, name: '競り上げ', note: '一度上がった値は、もう下がらない。', trait: ['高騰', '当て続けるほど連射が速くなる。弾倉の最後の1発は、威力が5倍になって敵を貫く。'], d: { cal: '競り上がりフルオート', dmg: 52, head: 4.2, rpm: 720, mag: 54, res: 324, hip: .016, ads: .001, kick: .0076, side: .003, reload: 1.9, reloadE: 2.3, speed: 1.05, flash: .3, rush: .8, last: 5, arm: { ...ARMS.rifle, c: [6, 4.4, 1], c2: [7, 5.6, 2.4] } }, pal: { tan: 0x141219, blk: 0x0f0d14, gm: 0xb8842c, st: 0xf2e2b8, dk: 0x08070b }, opt: { long: 1, glow: 0xffc040 }, orn: 'seri' },
  { id: 'au_s', slot: 'shotgun', star: 6, name: '木槌', note: '三度鳴ったら、もう取り消せない。', trait: ['落札', '3回当てるたびに木槌が鳴り、まわり8mへ衝撃が走る。近くで倒すと、衝撃波が広がる。'], d: { cal: '打ち鳴らしポンプ式', dmg: 30, pellets: 12, rpm: 104, mag: 9, res: 63, hip: .028, ads: .018, kick: .044, flash: .6, reload: .4, speed: 1.02, wave: 240, toll: { n: 3, dmg: 420, r: 8 }, arm: { ...ARMS.shotgun, c: [6.4, 2.6, .8], c2: [7, 5, 2] } }, pal: { wd: 0x5a2414, gm: 0x3a1c14, blk: 0x1a100e, st: 0xf0d8a0, dk: 0x0e0808, shell: 0xffc040 }, opt: { shroud: 0x6a2c18, glow: 0xffa030 }, orn: 'kizuchi' },
  { id: 'au_n', slot: 'sniper', star: 6, name: '鑑定書', note: '本物かどうかは、撃てばわかる。', trait: ['真贋', 'まだ傷のない敵には、最初の1発が2倍。頭で倒すと弾倉が満タンになり、体力が15回復する。'], d: { cal: '鑑定ボルトアクション', dmg: 330, head: 3.8, rpm: 70, mag: 6, res: 48, flash: .6, hip: .05, reload: 2.1, reloadE: 2.5, speed: 1.02, frost: 6, encore: 1, sip: 15, arm: { ...ARMS.sniper, c: [1, 5.6, 4.4], c2: [6, 6, 4] } }, pal: { tan: 0xe8e0d0, blk: 0x1a1820, gm: 0xc89a3c, st: 0xf8f4ea, dk: 0x0e0c12 }, opt: { heavy: 1, glow: 0x4affd8 }, orn: 'kantei' },
];
const AUCGEAR = [
  { id: 'au_a', slot: 'armor', star: 5, name: '競り人の燕尾', note: '袖に、千回ぶんの木槌の粉がしみている。', fx: { hp: 70, dr: .1, reload: .06 }, col: '#1c1824', art: 'autail' },
  { id: 'au_b', slot: 'boots', star: 5, name: '夜会の革靴', note: '踊るためにも、逃げるためにも仕立てられている。', fx: { speed: .1, hp: 40 }, col: '#3a1420', art: 'aushoe' },
  { id: 'au_g', slot: 'gadget', star: 5, name: '鑑定士の片眼鏡', note: '値札より先に、弱点が見える。', fx: { head: .19, ammo: .16 }, col: '#e0ac48', art: 'aulens' },
];
for (const i of [...AUCGUN, ...AUCGEAR]) { i.lim = i.auc = 1; ITEMS.push(i); ITEM[i.id] = i; }
Object.assign(CUTS, { au_r: { ...CUTS.x_r, c: ['#0e0b14', '#b8842c', '#fff0b8'], en: 'SKY HIGH BID' }, au_s: { ...CUTS.x_s, c: ['#1c0a06', '#a8481c', '#ffe0a0'], en: 'THE GAVEL' }, au_n: { ...CUTS.x_c, c: ['#06201e', '#b8903c', '#f8f4ea'], en: 'CERTIFIED' } });
Object.assign(Lim.ART, {
  autail: (c, w, K) => `<path d="M36 12L16 22l-6 36 11 3 5-14v22l-6 27 17-3 7-24h12l7 24 17 3-6-27V47l5 14 11-3-6-36-20-10-14 8z" fill="${c}"/><path d="M38 14l12 40 12-40-12 7z" fill="${w}"/><path d="M36 12l-7 20 8 4-3 6 16 20 16-20-3-6 8-4-7-20" fill="none" stroke="#e0ac48" stroke-width="4"/><path d="M42 23l8 5 8-5v11l-8-4-8 4z" fill="#a01c30"/><circle cx="50" cy="47" r="2.500" fill="#e0ac48"/><circle cx="50" cy="56" r="2.500" fill="#e0ac48"/><path d="M68 36l8-3 1 6-8 2z" fill="#a01c30"/>`,
  aushoe: (c, w, K) => `<path d="M12 52q18 2 26-14l10 4q10 20 34 24 10 3 10 14v4H12z" fill="${c}"/><path d="M12 84h80v7H40v-3l-4 3H12z" fill="${K}"/><path d="M12 52q18 2 26-14l5 2q-8 20-31 20z" fill="${w}"/><path d="M46 52l10-5M51 59l10-6M58 65l9-6" stroke="#e0ac48" stroke-width="4"/><path d="M70 66q-4 8 0 18" stroke="#e0ac48" stroke-width="3"/><path d="M20 66h22" stroke="#e0ac48" stroke-width="3" stroke-dasharray="2 5"/>`,
  aulens: (c, w, K) => `<circle cx="42" cy="42" r="30" fill="${c}"/><circle cx="42" cy="42" r="22" fill="#b8fff0"/><path d="M28 48l18-20M34 54l20-22" stroke="#fff" stroke-width="5"/><path d="M42 12V6M12 42H6" /><path d="M66 60q14 8 8 18t4 18" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="1 8"/><circle cx="80" cy="96" r="5" fill="${c}"/><path d="M66 58l6 5" stroke="${K}" stroke-width="6"/>`,
});
Object.assign(Star.ORN, {
  // 競り上げ：黒漆に金の唐草。銃身へ向かって、値の札が一段ずつ高くなる
  seri(b, g) {
    const G9 = 0xe0ac48, K0 = 0x141219; for (let i = 0; i < 6; i++) { const z = -.12 - i * .052, h = .02 + i * .0062; b.add('metal', rbox(.0075, h, .03, .0015), xf(0, .024 + h / 2, z), i % 2 ? K0 : G9); b.add('glow', Box(.0082, .0024, .022), xf(0, .024 + h, z), g); }
    for (const s of [-1, 1]) { b.add('metal', profZ([[.08, .02], [.08, .026], [-.2, .026], [-.34, .012], [-.34, .006], [-.2, .02]], .003, .0006).translate(s * .0285, 0, 0), null, G9); for (let i = 0; i < 4; i++) { const z = .05 - i * .05; b.add('metal', new THREE.TorusGeometry(.0085, .0014, 5, 16, 4.6), xf(s * .0252, -.006, z, i * 1.3, Math.PI / 2, 0), G9); b.add('metal', new THREE.TorusGeometry(.0045, .0012, 5, 12, 4), xf(s * .0254, .004, z - .013, 2 + i, Math.PI / 2, 0), G9); } b.add('metal', prof([[0, 0], [.05, .012], [.078, .046], [.046, .034], [.016, .02]], .004, .001), xf(s * .02, .01, -.4, 0, 0, s * -.9 + (s < 0 ? Math.PI : 0)), G9); }
    for (const z of [-.42, -.5, -.58]) b.add('metal', new THREE.TorusGeometry(.0165, .0032, 6, 22), xf(0, .003, z), G9); b.add('glow', new THREE.TorusGeometry(.0165, .0018, 6, 22), xf(0, .003, -.46), g);
  },
  // 木槌：銃身の下に、大きな木槌の頭と、金の帯
  kizuchi(b, g) {
    const W = 0x7a3018, G9 = 0xe0ac48, H = (r, z, l, c, m = 'metal') => b.add(m, CylZ(r, r, l, 28), xf(0, -.062, z), c); H(.044, -.42, .17, W); for (const z of [-.51, -.33]) { H(.05, z, .026, W); H(.0505, z, .008, G9); } for (const z of [-.5245, -.3155]) { H(.043, z, .004, 0x9a4a24); b.add('glow', new THREE.TorusGeometry(.03, .0016, 6, 28), xf(0, -.062, z + Math.sign(z + .42) * .003), g); } for (const z of [-.455, -.385]) H(.0455, z, .007, G9);
    b.add('metal', CylZ(.0465, .0465, .022, 28), xf(0, -.062, -.42), G9); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; b.add('glow', new THREE.OctahedronGeometry(.0042), xf(Math.sin(a) * .0475, -.062 + Math.cos(a) * .0475, -.42), g); } b.add('metal', limb([0, -.02, -.42], [0, -.05, -.42], .013, .016, 12), null, G9);
    for (const s of [-1, 1]) { b.add('metal', profZ([[.07, -.02], [.07, .012], [-.05, .012], [-.07, -.004], [-.05, -.02]], .003, .0006).translate(s * .0262, 0, 0), null, G9); b.add('metal', profZ([[.062, -.014], [.062, .006], [-.045, .006], [-.058, -.004], [-.045, -.014]], .003, .0006).translate(s * .0278, 0, 0), null, 0x2a100a); for (let i = 0; i < 3; i++) b.add('glow', Box(.0014, .012, .003), xf(s * .0296, -.004, .035 - i * .028), g); }
  },
  // 鑑定書：機関部に巻物の銘板、照準の先に片眼鏡、銃身に鎖
  kantei(b, g) {
    const G9 = 0xe0ac48, P = 0xf6eed8; for (const s of [-1, 1]) { b.add('cloth', rbox(.004, .036, .12, .001), xf(s * .0262, -.004, -.02), P); for (const z of [.044, -.084]) b.add('metal', limb([s * .027, -.026, z], [s * .027, .018, z], .0055, .0056, 10), null, G9); for (let i = 0; i < 4; i++) b.add('metal', Box(.0012, .0018, .08 - i * .014), xf(s * .0288, .008 - i * .0065, -.016), 0x3a2a24); b.add('glow', CylZ(.0075, .0075, .002, 16), xf(s * .029, -.013, -.058, 0, Math.PI / 2, 0), g); }
    b.add('metal', new THREE.TorusGeometry(.034, .0045, 8, 36), xf(.052, .05, -.24, 0, .25, 0), G9); b.add('glow', new THREE.TorusGeometry(.0285, .0014, 6, 32), xf(.052, .05, -.24, 0, .25, 0), g); b.add('metal', limb([.012, .014, -.24], [.03, .026, -.24], .0035, .003, 8), null, G9); let q = [.052, .016, -.24]; for (let i = 1; i <= 9; i++) { const t = i / 9, p = [.052 - .03 * t, .016 - Math.sin(t * Math.PI) * .05 - .02 * t, -.24 + t * .16]; b.add('metal', new THREE.TorusGeometry(.0042, .0011, 5, 10), xf((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, i % 2 ? .4 : 1.4, i % 2 ? 0 : 1.4, 0), G9); q = p; }
    for (const z of [-.42, -.5, -.58, -.66]) b.add('metal', new THREE.TorusGeometry(.0185, .003, 6, 24), xf(0, .003, z), G9);
  },
});
const AUCDYES = [
  { of: 'bd_god', id: 'c_kokuyo', name: 'GODFATHER 黒曜の夜会', tint: '黒曜 × 緋 × 金', note: '襟の裏に、落札札が縫いこんである。値段のところだけ、焼いて消してある。', ramp: [0x050407, 0x120f18, 0x241d2c, 0xf0c25a], glow: 0x2a0408, acc: 0xb01428, mark: 0xe0ac48, plate: 0x1c1620, x: [[0x26040f, 0x2a0408], [0x460a1b, 0x5c0a16], [0x570f23, 0x7a0e1e], [0x5a1026, 0x8a1022], [0xa4abb8, 0xf0c25a], [0x8f959f, 0xd8a040]] },
  { of: 'k_shinku', id: 'c_kinran', name: '金襴の残響', tint: '濃紫 × 金 × 翡翠', note: '織り手は七人、着た人は一人。二人目の寸法は、まだ誰も測っていない。', ramp: [0x120820, 0x2e1650, 0x5a3490, 0xf4cc6a], glow: 0x3affc0, acc: 0xe0ac48, mark: 0x3affc0, plate: 0x24123c, x: [[0x8e0f20, 0x0e7a5c], [0x7c0c1e, 0x0a6a50], [0xb4162c, 0x18a880], [0xe0283c, 0x3ae0b0], [0x1a070c, 0x0c0618], [0x4a0c18, 0x083c30], [0x8a1426, 0x107a5e], [0x14101a, 0xf4cc6a], [0x4a0612, 0x083828], [0xff2a40, 0x4affc8], [0xffd0c8, 0xe0fff4]] },
  { of: 'k_kikou', id: 'c_makie', name: '機巧・蒔絵', tint: '黒漆 × 金粉 × 朱', note: '歯車の一枚ずつに、鶴が描いてある。回っているあいだだけ、飛んで見える。', ramp: [0x0a070a, 0x1c1318, 0xc8902c, 0xffe8a8], glow: 0xff5030, acc: 0xc82a1c, mark: 0xffc84a, plate: 0x8a1a14 },
];
AUCDYES.forEach(d => addDye(d, 1)); for (const d of AUCDYES) d.auc = 1;
// 称号は、落とした印（Life の flag）だけで付く
const AUCNAME = [['au_t1', '値を付けられない人', '札を上げる手が、一度も迷わなかった人へ。', 900000], ['au_t2', '夜の大旦那', 'この街の夜を、まるごと買いかけた人へ。', 1600000], ['au_t3', '黒札の主', '名前を書かない札を持つ、ただ一人へ。', 2600000]];
for (const [id, name] of AUCNAME) FEATS.push({ id, g: 'town', r: 4, name, text: '闇オークションでこの称号を落とす', f: () => Life.flag('ow_' + id) ? 1 : 0, n: 1 });

const LOTCAT = { gun: '武器', gear: '装備', bike: 'バイク', skin: 'スキン', title: '称号', way: '柄', trail: 'トレイル', wheel: 'ホイール', fun: '吸気筒', bit: 'ファンネル' };
const LOTPART = { way: ['s', 2, 'way', '塗り方'], wheel: ['w', 4, 'wheel', 'ホイール'], trail: ['t', 8, 'trail', 'トレイル'], fun: ['n', 10, 'fun', '吸気筒'] }; // [持ち物の印, 合言葉の何文字目か, BTUNE の一覧, 改造の画面での場所]
const LOTWAY = { 3: '虎の縞を、差し色で走らせる。暗い車体なら、縞は琥珀に光る。', 4: 'ちぎれ雲を、差し色でたなびかせる。二台と同じ形にはならない。', 5: 'ひび割れを金で継ぐ。傷のあるほうが、高い。' };
const LOTS = [
  ...AUCGUN.map((k, i) => ({ id: k.id, cat: 'gun', big: 1, k, name: k.name, sub: `★6 ${KINDS[k.slot]}`, text: `${k.trait[0]}：${k.trait[1]}`, v: [3000000, 3400000, 3800000][i], got: '装備で持ち替えられます。', own: () => !!Hunter.s.owned[k.id], give: () => { Hunter.s.owned[k.id] = 1; } })),
  ...BITS.map((k, i) => ({ id: k.id, cat: 'bit', big: 1, k, name: k.name, sub: '★6 ファンネル', text: `${k.note}見た目だけの飾りです。`, v: [2400000, 2000000, 2200000][i], got: '装備の「ファンネル」で付けられます。', own: () => !!Hunter.s.owned[k.id], give: () => { Hunter.s.owned[k.id] = 1; if (!Hunter.s.equip.bit) Hunter.s.equip.bit = k.id; } })),
  { id: 'v_yasou', cat: 'bike', big: 1, k: ITEM.v_yasou, name: ITEM.v_yasou.name, sub: '★6 バイク', text: `最高 152 km/h。${ITEM.v_yasou.note}`, v: 5000000, got: 'ガレージで選べます。', own: () => Bike.has('v_yasou'), give: () => { Life.s.bikes.v_yasou = 1; } },
  ...AUCDYES.map(k => ({ id: k.id, cat: 'skin', big: 1, k, name: k.name, sub: `★${k.star} スキン`, text: `${k.tint}。${k.note}`, v: k.star === 6 ? 3000000 : 1800000, got: 'キャラクターで着替えられます。', own: () => Skin.has(k.id), give: () => { Hunter.s.skins[k.id] = 1; } })),
  ...AUCGEAR.map((k, i) => ({ id: k.id, cat: 'gear', k, name: k.name, sub: `★5 ${{ armor: '上着', boots: '靴', gadget: '道具' }[k.slot]}`, text: `${Object.keys(k.fx).map(f => `${FX_TEXT[f][0]} ${FX_TEXT[f][1](k.fx[f])}`).join('、')}。${k.note}`, v: [1400000, 1100000, 1600000][i], got: '装備で身につけられます。', own: () => !!Hunter.s.owned[k.id], give: () => { Hunter.s.owned[k.id] = 1; } })),
  ...AUCNAME.map(([id, name, text, v]) => ({ id, cat: 'title', name, sub: '極の称号', text, v, got: 'マイページの名札で選べます。', own: () => !!Life.flag('ow_' + id), give: () => Life.set('ow_' + id) })),
  ...Object.keys(LOTPART).flatMap(c => { const [m, at, t, tab] = LOTPART[c]; return BTUNE[t].flatMap((q, n) => q.auc ? [{ id: m + n, cat: c, part: [at, n], name: q[0], sub: `バイクの${LOTCAT[c]}`, text: q[2] || LOTWAY[n], v: q[1], got: `ガレージの改造の「${tab}」で、どのバイクにも使えます。`, own: () => !!Life.s.bown[m + n], give: () => { Life.s.bown[m + n] = 1; } }] : []); }),
];
const LOT = Object.fromEntries(LOTS.map(l => [l.id, l]));
