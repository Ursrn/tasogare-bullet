// 与えたダメージの数字。当てた所から斜めに跳ね上がり、武器の種類の色が付く。頭は金、とどめは大きく斬線つき、盾は水色
const Dmg = {
  N: 16, a: [], i: 0, v: new V3(),
  init() { for (let i = 0; i < this.N; i++) { const el = document.createElement('div'); el.innerHTML = '<u></u><b class="num"></b><i></i>'; $('dmg').append(el); this.a.push({ el, b: el.children[1], tag: el.children[2], t: 9, life: 0, p: new V3() }); } },
  clear() { for (const o of this.a) { o.t = 9; o.life = 0; o.el.style.visibility = 'hidden'; } },
  // kind: 武器の種類（爆発などは空）。同じ瞬間に同じ相手へ当たった散弾は、ひとつの数字に足す
  hit(e, n, { head, kill, guard, kind } = {}) {
    if (!G.opt.dmg || n < .5) return;
    let o = this.a.find(o => o.e === e && o.at === G.time && o.guard === !!guard && o.t < o.life); const add = !!o;
    if (!o) { o = this.a[this.i = (this.i + 1) % this.N]; Object.assign(o, { e, at: G.time, guard: !!guard, n: 0, head: false, kill: false, t: 0 }); e.dn = (e.dn || 0) + 1; o.el.style.zIndex = this.z = (this.z || 0) + 1; }
    o.n += n; o.head ||= !!head; o.kill ||= !!kill; o.life = o.kill ? 1.15 : o.head ? .95 : .7;
    if (!add) { const s = e.dn % 2 ? 1 : -1, k = e.dn % 3; o.p.copy(head ? e.headP : e.chestP); o.x = s * (30 + k * 13 + rand(8)); o.y = -14 - k * 17 - rand(8); o.vx = s * rand(16, 30); o.r = rand(-5, 3); }
    const t = String(Math.max(1, Math.round(o.n))); o.b.textContent = o.b.dataset.n = t; o.tag.textContent = o.kill ? 'FINISH' : o.head ? 'CRITICAL' : o.guard ? 'GUARD' : '';
    o.el.className = o.guard ? 'gd' : (o.head ? 'hd ' : '') + (o.kill ? 'ko' : ''); o.el.style.setProperty('--k', kind === 'ally' ? '#8ff4e0' : KLOOK[kind]?.[0] || '#ff9a2e');
    o.size = (kind === 'ally' && !o.kill ? .74 : 1) * (o.kill ? 1.5 : o.head ? 1.28 : 1) * clamp(.86 + o.n / 420, .86, 1.2);
  },
  tick(dt) {
    const c = G.camera; for (const o of this.a) {
      if (o.t >= o.life) continue; const S = o.el.style; o.t += dt; const k = o.t / o.life, v = this.v.copy(o.p).project(c); if (k >= 1 || v.z > 1 || !G.opt.dmg) { if (k >= 1) o.t = 9; S.visibility = 'hidden'; continue; }
      const out = 1 - Math.pow(1 - k, 3), far = clamp(1.12 - c.position.distanceTo(o.p) / 110, .74, 1.05), big = o.kill || o.head ? 2.3 : 1.7;
      const s = o.size * far * kf(o.t, [[0, big], [.07, .9], [.12, 1.06], [.17, 1], [o.life * .78, 1], [o.life, .82]]);
      S.visibility = 'visible'; S.opacity = Math.min(1, o.t / .03 + .3, (1 - k) / .24).toFixed(2); S.setProperty('--w', Math.min(1, o.t / .13).toFixed(2));
      S.transform = `translate(${((v.x + 1) / 2 * G.W + o.x + o.vx * out).toFixed(1)}px,${((1 - v.y) / 2 * G.H + o.y - 34 * out).toFixed(1)}px) rotate(${o.r.toFixed(1)}deg) scale(${s.toFixed(3)})`;
    }
  },
};
