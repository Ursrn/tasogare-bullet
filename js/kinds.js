// 武器の種類ごとの色と形。戦闘中の表示、装備、調達で同じ色を使う
const KLOOK = {
  rifle: ['#ff5a6e', 'M2 8h7l2-2h15v-2h3v2h15v2H33l-1 2h-4l2 7h-5l-2-7h-6l-2 5h-4l1-5H9l-7 3z'],
  smg: ['#35d0dc', 'M9 6h24v2h8v2h-8v1h-6l1 8h-5l-1-8h-5l-2 5h-4l1-5H9V9H3v5H1V7h8z'],
  shotgun: ['#ff9a2e', 'M1 9l9-2h34v2H30v3H19l-2-1h-3l-3 3H8l1-3-8 4zM21 11h8'],
  sniper: ['#6fdc78', 'M1 9h8l2-1h3V6h-1V3h12v3h-2v2h24v2H26l-1 2h-6l-1 4h-4l1-4h-5l-9 3z'],
  lmg: ['#ffd84a', 'M1 7h9V5h18V3h3v2h16v3H37l3 9h-2l-4-9h-4v2h-3v7H17v-7h-2l-2 5H9l1-5-9 2z'],
  launcher: ['#b48cff', 'M2 8h8V5h28v-1h7v9h-7v-1H26l-1 0v1h2l-1 5h-9l-1-5h-3l-1 5H8l1-6H2z'],
  pistol: ['#f4f1ea', 'M12 4h25v6H25l-2 3h-4l-2 6h-7l3-9h-1z'],
  throw: ['#8fb4ff', 'M46 10L34 5H18v-2h-4v4H6a4 4 0 1 0 0 6h8v4h4v-2h16z'],
};
const KSAY = { rifle: '中距離の万能型', smg: '近くで連射', shotgun: '近くで一撃', sniper: '遠くを一発', lmg: '弾が多い', launcher: 'まとめて爆破', pistol: '軽くて速い', throw: '音を立てない' };
const kindIcon = k => `<svg viewBox="0 0 48 20" aria-hidden="true"><path d="${KLOOK[k][1]}"/></svg>`;
const kindTag = k => `<i class="kd" style="--k:${KLOOK[k][0]}">${kindIcon(k)}${KINDS[k]}</i>`;
// 画面下の3つの武器。いま持っているものだけ、色と種類の名前を大きく出す
const Wbar = {
  id: '', draw(g) {
    const c = g.swapTo || g.cur.id, k = c + g.order.map(o => g.w[o].kind).join(); if (k === this.id) return; const L = g.order.map(o => g.w[o].kind); this.id = k;
    $('wbar').innerHTML = g.order.map((o, i) => `<span class="${o === c ? 'on' : ''}" style="--k:${KLOOK[L[i]][0]}"><b class="num">${i + 1}</b>${kindIcon(L[i])}${o === c ? `<em>${KINDS[L[i]]}</em>` : ''}</span>`).join('');
    const i = g.order.indexOf(c); $('arm').style.setProperty('--k', KLOOK[L[i]][0]); $('bs').style.setProperty('--k', KLOOK[L[(i + 1) % 3]][0]);
  },
};
