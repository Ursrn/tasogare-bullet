// 相棒（ジン、ナギ、リツ、クロエ）の新しい体と銃。体、顔、服は街の人の表（town.js の TOWN）と同じ物を着せる
// 戦い方は mate.js のまま。姿勢は fwar.js の pose2 が、銃を両手で構える形にする。ミナトは minato.js、超軽量では今までの体
FGUN.rifle = function (z, g, c) {
  const M = 0x1c1c22, S = 0x4a4c56; z(.0110, .30, .012, -.44, S); z(.0165, .060, .012, -.60, 0x26262c); g(prof([[-.12, -.036], [.17, -.036], [.17, .040], [-.12, .040]], .046, .008), null, c); g(prof([[.17, -.030], [.40, -.022], [.40, .034], [.17, .038]], .042, .008), null, M); for (let i = 0; i < 4; i++) g(Box(.044, .008, .030), xf(0, .008, -.21 - i * .048), S); g(Box(.018, .010, .46), xf(0, .045, -.14), S);
  g(prof([[.045, -.03], [.100, -.03], [.128, -.120], [.140, -.196], [.092, -.204], [.076, -.124]], .027, .004), null, M); g(prof([[-.05, -.03], [-.012, -.03], [-.045, -.128], [-.088, -.118]], .032, .006), null, M); g(prof([[-.11, .032], [-.20, .028], [-.34, .024], [-.352, -.092], [-.316, -.096], [-.240, -.036], [-.11, -.020]], .036, .008), null, c); g(Box(.038, .118, .012), xf(0, -.034, .350), M); g(rbox(.030, .036, .082, .006), xf(0, .070, -.05), M); z(.0100, .006, .072, -.093, 0x50d8ff); g(Box(.010, .030, .010), xf(0, .058, -.375), M);
};
const MBod = {
  K: [new V3(-.020, .060, .165), new V3(.070, .015, .190)],
  gun(k, c) {
    const G = this.G ||= {}; if (G[k]) return G[k]; const b = new Builder(), Y = new THREE.Matrix4().makeRotationY(Math.PI), on = k !== 'rifle'; let one = on; const g = (q, m, col) => { if (one && (col === 0x1c1c22 || col === 0xa4a8b6)) { one = false; col = c; } b.add('m', q, Y.clone().multiply(m || new THREE.Matrix4()), col, 0, KD.metal); };
    FGUN[k]((r, l, y, p, col, s = 12) => g(CylZ(r, r, l, s), xf(0, y, p), col), g, c); return G[k] = b.geometry('m', 1.6);
  },
  C: { jin: 0x3a66c0, nagi: 0x2a86a8, ritsu: 0xb84a28, kuroe: 0xd8dce8 },
  // 相棒に、街の本人と同じ体を着せる
  dress(p) {
    if (!p || p.nb || !TOWN[p.id] || !Town.on) return; if (!Town.ready) return void Town.want(); Town.dress(p); if (!p.nb) return; FBod.puff(p.look.n, p.lods); p.gunM.geometry = this.gun(p.M.gun, this.C[p.id]); const pose = p.pose;
    p.pose = function () { const a = this.arm > .25 && !this.fell; if (a !== this.armed) { this.armed = a; this.swT = G.time; this.swR = this.lastR?.clone(); this.swL = this.lastL?.clone(); } if (a) this.cl = 0; if (!(this.sit > 0) || this.sitH !== .3) return pose.call(this);
      const s = this.sit, c = this.crouch, n = this.nod, q = this.post; this.dn = s; this.sit = 0; this.crouch = s; this.nod = n + .30 * s; this.post = 'idle'; pose.call(this); this.sit = s; this.crouch = c; this.nod = n; this.post = q; this.dn = 0; }; // 倒れているときは、片ひざをついて腹を押さえる
    const seen = p.seen; p.seen = function (s, d) { const t = this.sit; if (this.sitH === .3) this.sit = 0; seen.call(this, s, d); this.sit = t; };
    // 銃を出し入れするとき、手をなめらかに移す
    p.ease = function (rh, lh) { if (this.dn) { rh.lerp(MBod.K[0], this.dn); lh.lerp(MBod.K[1], this.dn); } const t = this.swR ? smooth(0, .35, G.time - this.swT) : 1; if (t < 1) { rh.lerpVectors(this.swR, rh, t); lh.lerpVectors(this.swL, lh, t); } (this.lastR ||= new V3()).copy(rh); (this.lastL ||= new V3()).copy(lh); };
  },
};
{ const body = Buddy.body; Buddy.body = function () { const p = body.call(this); MBod.dress(p); return p; }; }
