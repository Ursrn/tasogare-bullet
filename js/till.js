// ガチャの会計：引いた結果の画面に所持金の残額とATMのボタンを出し、その場で口座から引き出せるようにする
// ATMの中身は街やLINK≡と同じ Bank のもの。ここは置き場所（#gatm）と、閉じたあとの元の画面の直しだけを受け持つ
// 新しいガチャの画面を足すときは、ボタンの並びに Till.tag() を入れ、お金が足りないときに Till.lack(値段) を呼ぶ
const Till = {
  on: false, need: 0,
  tag(c = '') { return `<div class="till ${c}"><span>所持金<b class="num tln">${yen(Hunter.s.money)}</b></span><button type="button" data-till>ATM</button></div>`; },
  // 口座から足せば引けるなら、ATMを開いて true を返す。足しても届かないときは、いつもの知らせに任せる
  lack(cost) { const n = cost - Hunter.s.money; if (n <= 0 || !Bank.s.on || Bank.room('out') < n) return false; this.open(n); return true; },
  open(need = 0) {
    if (this.on) return; this.on = true; this.need = need; this.had = Hunter.s.money; Bank.reset(); Bank.tab = 'out'; if (need) { Bank.amt = need; Bank.say(`あと ${yen(need)} 足りません。口座から引き出せます`); } this.e.hidden = false; Bank.draw(); Home.purse(); this.e.querySelector('#gatx').focus({ preventScroll: true });
  },
  // お金が動いたら、下の画面の「足りない」の表示も直す
  close() {
    if (!this.on) return; this.on = false; this.e.hidden = true; $('gatmbox').innerHTML = ''; document.activeElement?.blur?.(); Bank.reset(); Sound.ui('uiBack'); Home.purse(); if (this.had === Hunter.s.money) return;
    if (!$('reveal').hidden) { if (this.more) $('rvagain').textContent = this.more; Home.sure = false; } else if (!VA.on && !DOS.on && G.state === 'gacha') Market.draw();
  },
  init() {
    const e = this.e = Object.assign(document.createElement('div'), { id: 'gatm', className: 'panel', hidden: true, innerHTML: '<header><h2>ATM</h2><p>所持金<b class="num tln"></b></p><button id="gatx" type="button">戻る</button></header><div id="gatmbox"></div>' }); e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'ATM'); $('bk').after(e);
    e.addEventListener('click', q => { const b = q.target.closest('button'); if (!b) return; q.stopPropagation(); if (b.id === 'gatx') return this.close(); if (b.dataset.bk && !b.disabled) Bank.act(b.dataset.bk); });
    $('rvbtn').insertAdjacentHTML('afterbegin', this.tag()); $('gacha').querySelector('.purse').insertAdjacentHTML('afterend', '<button type="button" class="tlatm" data-till>ATM</button>');
  },
};
// ほかの画面の指やキーの受け取りより先に見る
addEventListener('click', e => { const b = e.target.closest?.('[data-till]'); if (!b) return; e.stopPropagation(); Sound.ui('uiTap'); Till.open(); }, true);
addEventListener('keydown', e => { if (!Till.on || e.code !== 'Escape') return; e.stopImmediatePropagation(); Till.close(); }, true);
{ const p = Home.purse; Home.purse = function () { p.call(this); for (const e of document.querySelectorAll('.tln')) e.textContent = yen(Hunter.s.money); }; }
{ const i = Market.init; Market.init = function () { Till.init(); i.call(this); }; }
