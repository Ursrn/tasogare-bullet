// アニメ調の描画：段階的な影の材質、輪郭線、光のにじみ、集中線
const Toon = {
  ramp() { if (this.r) return this.r; const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 0, 150, 255, 255, 255, 255]), 10, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return this.r = t; },
  // o.flat: 模様をどれだけ平らに塗るか(0-1)、o.rim: 縁の光、o.extra: 色への追加処理、o.cool: 黒や灰色が夕日で茶色くならない強さ
  mat({ map, emissiveMap }, { flat = .5, rim = 0, spec = 0, cool = 0, extra = '', vary = '', uniforms = {}, key = '', ...o } = {}) {
    const m = new THREE.MeshToonMaterial({ vertexColors: true, map: map || null, emissiveMap: emissiveMap || null, gradientMap: this.ramp(), ...o });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#else\nvWp=(modelMatrix*vec4(position,1.)).xyz;\n#endif\nvWn=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;varying vec3 vWn;${vary}`)
        .replace('#include <map_fragment>', map ? `vec4 tx=mix(texture2D(map,vMapUv),textureLod(map,vMapUv,7.),${flat.toFixed(2)});diffuseColor*=tx;` : '')
        .replace('#include <color_fragment>', `#include <color_fragment>\n${extra}`)
        .replace('#include <opaque_fragment>', `{${cool ? `vec3 dc=diffuseColor.rgb;float st=max(dc.r,max(dc.g,dc.b))-min(dc.r,min(dc.g,dc.b));outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.3,.5,.2))*vec3(.92,.98,1.16),${cool.toFixed(2)}*(1.-smoothstep(.1,.3,st)));` : ''}vec3 vd=normalize(vViewPosition);float rm=1.-max(dot(normal,vd),0.);${rim ? `outgoingLight+=smoothstep(.66,.7,rm)*(diffuseColor.rgb*.8+vec3(.22,.12,.3))*${rim.toFixed(2)};` : ''}${spec ? `float sp=dot(normal,normalize(vd+normalize(vec3(-.5,.8,.35))));outgoingLight+=smoothstep(.955,.965,sp)*vec3(.9,.86,1.)*${spec.toFixed(2)};` : ''}}\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => ['toon', key, flat, rim, spec, cool, !!map].join(); return m;
  },
};
const Post = {
  speed: 0, hit: 0, last: -9,
  init(R) {
    const half = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float');
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    this.gl = R.getContext(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene();
    const m = this.mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { t: { value: this.rt.texture }, z: { value: this.rt.depthTexture }, px: { value: new THREE.Vector2() }, w: { value: 1 }, time: { value: 0 }, speed: { value: 0 }, hit: { value: 0 }, asp: { value: 1 }, cut: { value: 0 }, wet: { value: 0 }, iP: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, V: { value: new THREE.Matrix4() }, C: { value: new THREE.Matrix4() }, nz: { value: Tex.noise() } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;uniform sampler2D t,z;uniform vec2 px;uniform float w,time,speed,hit,asp,cut,wet;uniform mat4 iP,P,V,C;uniform sampler2D nz;
      float h(float n){return fract(sin(n*127.1)*43758.5453);}
      // 奥行きは画面上で平面なら直線的に変わるので、2階差分が出る所だけが輪郭になる
      float dz(vec2 p,bool g){float d=texture2D(z,p).r;return g?min(d,.02)*50.:max(d,.02);}
      float edge(vec2 o,float c,bool g){return abs(dz(u+o,g)+dz(u-o,g)-2.*c)/(1.0002-c);}
      // ぬれた路面：地面の画素から視線を折り返し、画面の中で当たった色を映す
      vec3 vp(vec2 p,float d){vec4 q=iP*vec4(vec3(p,d)*2.-1.,1.);return q.xyz/q.w;}
      vec3 mirror(vec3 c,float d){
        vec3 e=vp(u,d);vec3 o=(C*vec4(e,1.)).xyz;if(o.y>.11||o.y<-.3||-e.z>70.)return c;
        vec2 r=texture2D(nz,o.xz*.9+time*vec2(.05,.08)).rg-.5;float pud=smoothstep(.44,.56,texture2D(nz,o.xz*.045).r);
        vec3 N=normalize((V*vec4(r.x*mix(.11,.02,pud),1.,r.y*mix(.11,.02,pud),0.)).xyz),v=normalize(e),R=reflect(v,N);if(R.z>-.02)R.z=min(R.z,.3);float s=.35,hit2=0.;vec2 q=u;vec3 g=e;
        for(int i=0;i<13;i++){g=e+R*s;vec4 k=P*vec4(g,1.);if(k.w<.05)break;q=k.xy/k.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;float z2=texture2D(z,q).r;if(z2>.02&&z2<1.){float dz2=vp(q,z2).z-g.z;if(dz2>0.&&dz2<s*.55+.5){hit2=1.;break;}}else if(z2>=1.){hit2=.75;}s*=1.42;}
        vec2 b=min(q,1.-q);float ed=smoothstep(0.,.08,min(b.x,b.y));vec3 m=textureLod(t,q,mix(3.2,1.2,pud)).rgb;float f=mix(.34,.72,pud)*(.35+.65*pow(1.-max(dot(-v,N),0.),2.2));
        return mix(c,m*1.05+c*.18,clamp(f*wet*ed*hit2,0.,.85));}
      vec3 tone(vec3 c){c*=1.42;c=1.-exp(-c*1.18);float l=dot(c,vec3(.3,.55,.15));return clamp(mix(vec3(l),c,1.16),0.,1.);}
      void main(){
        vec4 s=texture2D(t,u);vec3 c=s.rgb;
        vec3 a=textureLod(t,u+px*vec2(.7,.35),0.).rgb+textureLod(t,u+px*vec2(-.35,.7),0.).rgb+textureLod(t,u+px*vec2(-.7,-.35),0.).rgb+textureLod(t,u+px*vec2(.35,-.7),0.).rgb;c=mix(c,a*.25,.6);
        vec3 b=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);b+=textureLod(t,u+o*px*7.,3.5).rgb+textureLod(t,u+o*px*22.,5.2).rgb;}b*=.125;
        c+=max(b-.42,0.)*.75;
        float d=texture2D(z,u).r;bool g=d<.02;if(wet>.02&&!g&&d<1.)c=mirror(c,d);float q=dz(u,g);
        float e=max(edge(vec2(px.x*w,0.),q,g),edge(vec2(0.,px.y*w),q,g));
        float far=g?1.:clamp((1.-d)*420.,0.,1.);float ln=smoothstep(g?.02:.035,g?.05:.09,e)*mix(.25,1.,far)*s.a;
        c=tone(c);c=mix(c,vec3(.055,.02,.11),ln*.92);
        vec2 p=(u-.5)*vec2(asp,1.);float r=length(p)/length(vec2(asp,1.)*.5),an=atan(p.y,p.x)*26.,k=floor(an),f=fract(an),n=h(k+floor(time*18.)*7.);
        float L=step(.52,n)*smoothstep(.5,.0,abs(f-.5))*smoothstep(1.08-n*.62*speed,1.12-n*.2*speed,r+.12)*step(.01,speed);c=mix(c,vec3(1.),L*min(1.,speed*1.1)*.85);
        if(hit>.01){float l=dot(c,vec3(.3,.55,.15));vec3 m=mix(vec3(.10,.02,.18),vec3(1.,.93,.9),smoothstep(.27,.33,l));c=mix(c,m,hit);}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        if(cut>.5){float k=max(step(d,.99999),ln);gl_FragColor=vec4(gl_FragColor.rgb*k,k);}
      }`.replace('c=tone(c);', 'c=pow(tone(c),vec3(1.12));'),
    });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; this.scene.add(q);
  },
  size(w, h, pr) { const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.rt.setSize(W, H); const u = this.mat.uniforms; u.px.value.set(1 / W, 1 / H); u.w.value = Math.max(1, H / 620); u.asp.value = w / h; },
  // 決めの一瞬だけ2色になる。明滅が続かないよう間隔を空ける
  impact() { if (!G.opt.fxs || G.time - this.last < 1.6) return; this.last = G.time; this.hit = 1; },
  burst(v) { if (G.opt.fxs) this.speed = Math.max(this.speed, v); },
  update(dt) { this.hit = this.hit > .55 ? this.hit - dt * 7 : damp(this.hit, 0, 22, dt); this.speed = damp(this.speed, G.opt.fxs && G.state === 'play' ? (G.player.slide ? .75 : G.player.sprint * .3) : 0, 6, dt); const u = this.mat.uniforms; u.time.value = G.time; u.speed.value = this.speed; u.hit.value = this.hit; },
  render(R, scene, cam, gun, gcam) {
    const gl = this.gl; R.setRenderTarget(this.rt); this.rt.texture.generateMipmaps = !gun; gl.depthRange(0, 1); R.clear(); R.render(scene, cam);
    if (gun) { this.rt.texture.generateMipmaps = true; const a = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; gl.depthRange(0, .02); R.render(gun, gcam); gl.depthRange(0, 1); R.shadowMap.autoUpdate = a; }
    const U = this.mat.uniforms; if (U.wet.value > .02) { U.P.value.copy(cam.projectionMatrix); U.iP.value.copy(cam.projectionMatrixInverse); U.V.value.copy(cam.matrixWorldInverse); U.C.value.copy(cam.matrixWorld); }
    R.setRenderTarget(null); R.render(this.scene, this.cam);
  },
};
// 漫画的な記号：星形の閃光、衝撃波の輪、擬音の文字
const POP = { star: 0, star2: 1, ring: 2, flare: 3, shard: 4, puffring: 5, zudon: 8, bang: 9, zaku: 10, dokan: 11, gan: 12, ko: 13, baki: 14, pshu: 15 };
class Pops {
  constructor(max) {
    this.max = max; this.a = []; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (n, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }; this.p = at('iPos', 4); this.c = at('iCol', 4); this.m = at('iMisc', 3);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: this.atlas() } },
      vertexShader: `attribute vec4 iPos,iCol;attribute vec3 iMisc;varying vec2 vU;varying vec4 vC;void main(){float c=cos(iMisc.x),s=sin(iMisc.x);vec2 q=mat2(c,s,-s,c)*position.xy*iPos.w;vec4 v;if(iMisc.z>.5){v=viewMatrix*vec4(iPos.xyz+vec3(q.x,.03,q.y),1.);}else{v=viewMatrix*vec4(iPos.xyz,1.);v.xy+=q;v.xyz*=max(.2,1.-.35/max(-v.z,.5));}
      vC=iCol;vU=(position.xy+.5+vec2(mod(iMisc.y,4.),3.-floor(iMisc.y/4.)))*.25;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform sampler2D map;varying vec2 vU;varying vec4 vC;void main(){vec4 t=texture2D(map,vU);float a=smoothstep(.35,.6,t.a)*vC.a;if(a<.01)discard;gl_FragColor=vec4(t.rgb*vC.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 9;
  }
  atlas() {
    return Tex.canvas(1024, g => {
      const r = seeded(21), cell = (i, f) => { g.save(); g.translate((i % 4) * 256 + 128, (i >> 2) * 256 + 128); g.beginPath(); g.rect(-127, -127, 254, 254); g.clip(); f(); g.restore(); };
      const star = (n, a, b, j) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const l = i & 1 ? b * (1 + (r() - .5) * j) : a * (1 - r() * j), t = i / n * Math.PI; g.lineTo(Math.cos(t) * l, Math.sin(t) * l); } g.closePath(); };
      cell(0, () => { g.fillStyle = '#ff9a3c'; star(11, 124, 58, .35); g.fill(); g.fillStyle = '#ffe36b'; star(11, 96, 44, .35); g.fill(); g.fillStyle = '#fff'; star(9, 66, 32, .3); g.fill(); });
      cell(1, () => { g.fillStyle = '#ff4f8b'; star(7, 125, 34, .4); g.fill(); g.fillStyle = '#ffd0e0'; star(7, 92, 26, .4); g.fill(); g.fillStyle = '#fff'; star(7, 58, 18, .3); g.fill(); });
      cell(2, () => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80 * 6.2832; g.lineTo(Math.cos(t) * 120, Math.sin(t) * 120); } for (let i = 80; i >= 0; i--) { const t = i / 80 * 6.2832, l = 108 + Math.sin(t * 9) * 4 + Math.sin(t * 5 + 1) * 4; g.lineTo(Math.cos(t) * l, Math.sin(t) * l); } g.fill(); });
      cell(3, () => { g.fillStyle = '#fff'; for (const [a, w, l] of [[0, 9, 124], [Math.PI / 2, 9, 124], [.785, 5, 70], [2.356, 5, 70]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, -w); g.lineTo(l, 0); g.lineTo(0, w); g.fill(); g.restore(); } });
      cell(4, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-20, 110); g.lineTo(34, -112); g.lineTo(26, 30); g.fill(); });
      cell(5, () => { g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const t = i / 16 * 6.2832; g.beginPath(); g.arc(Math.cos(t) * 98, Math.sin(t) * 98, 16 + r() * 10, 0, 7); g.fill(); } });
      const F = '"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif';
      ['ズドン!!', 'バンッ!', 'ザシュッ', 'ドカーン!!', 'ガンッ', 'K.O.!!', 'バキッ!', 'ズザァッ'].forEach((t, i) => cell(8 + i, () => { g.rotate(-.12); g.transform(1, 0, -.2, 1, 0, 0); let s = 96; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; do { s -= 2; g.font = `900 ${s}px ${F}`; } while (g.measureText(t).width > 200); g.strokeStyle = '#fff'; g.lineWidth = s * .42; g.strokeText(t, 0, 0); g.strokeStyle = '#1c0a30'; g.lineWidth = s * .26; g.strokeText(t, 0, 0); g.fillStyle = '#fff'; g.fillText(t, 0, 0); }));
    });
  }
  // o: cell,size,life,col,mode('pop'|'ring'),flat,vx..
  add(p, cell, size, life, col = [1, 1, 1], o = {}) { if (this.a.length >= this.max) this.a.shift(); this.a.push({ x: p.x, y: p.y, z: p.z, cell, size, life, col, t: 0, rot: o.rot ?? rand(6.28), vr: o.vr || 0, ring: o.ring, flat: o.flat ? 1 : 0, v: o.v, g: o.g || 0 }); }
  word(p, cell, size, col, life = .75) { if (!G.opt.words) return; const d = Math.hypot(p.x - G.camera.position.x, p.z - G.camera.position.z); this.add({ x: p.x + rand(-.25, .25), y: p.y + rand(.1, .35), z: p.z }, cell, size * Math.max(.7, d * .13), life, col, { rot: rand(-.18, .18), v: new V3(0, .7, 0) }); }
  update(dt) {
    const P = this.p.array, C = this.c.array, M = this.m.array; let n = 0; this.a.sort((a, b) => (a.cell > 7) - (b.cell > 7)); for (const o of this.a) { o.t += dt; const k = o.t / o.life; if (k >= 1) continue; if (o.v) { o.x += o.v.x * dt; o.y += o.v.y * dt; o.z += o.v.z * dt; o.v.y -= o.g * dt; } o.rot += o.vr * dt; const s = o.ring ? o.size * (1 - Math.pow(1 - k, 3)) : o.size * kf(k, [[0, .35], [.14, 1.22], [.3, 1], [.8, 1], [1, .6]]); P[n * 4] = o.x; P[n * 4 + 1] = o.y; P[n * 4 + 2] = o.z; P[n * 4 + 3] = s; C[n * 4] = o.col[0]; C[n * 4 + 1] = o.col[1]; C[n * 4 + 2] = o.col[2]; C[n * 4 + 3] = o.ring ? (1 - k) : k > .75 ? (1 - k) * 4 : 1; M[n * 3] = o.rot; M[n * 3 + 1] = o.cell; M[n * 3 + 2] = o.flat; this.a[n++] = o; }
    this.a.length = n; this.g.instanceCount = n; this.mesh.visible = n > 0; this.p.needsUpdate = this.c.needsUpdate = this.m.needsUpdate = true;
  }
}
