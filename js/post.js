// アニメ調の描画：段階的な影の材質、輪郭線、光のにじみ、集中線
const KD = { cloth: 0, leather: 1, metal: 2, skin: 3, hair: 4, gloss: 5 }; // 材質の種類。Builder.add の最後に渡すと頂点に入る
// 色と材質の対応表を作る。[色, 種類] の並び。同じ色は先に書いたほうを使う
const kindOf = L => { const m = new Map(); for (const [c, k] of L) if (c !== undefined && !m.has(c)) m.set(c, k); return c => m.get(c) || 0; };
const Toon = {
  all: new Set(),
  ramp() { if (this.r) return this.r; const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 0, 150, 255, 255, 255, 255]), 10, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return this.r = t; },
  // 種類ごとの質感。wN: 世界の向き、sh: 明るい所1、影0
  KIND: `
    if(kd<.5){float f=pow(rm,3.);outgoingLight+=(diffuseColor.rgb*.5+gRim*.1)*f*.55;}
    else if(kd<1.5){outgoingLight+=smoothstep(.86,.97,sp0)*(gRim*.22+diffuseColor.rgb*.35);}
    else if(kd<2.5){vec3 r=gSky(reflect(-wV,wN));float b=smoothstep(.32,.36,wN.y*.5+rm*.35+.2)-smoothstep(.62,.66,wN.y*.5+rm*.35+.2)*.6;outgoingLight=mix(outgoingLight,r*(diffuseColor.rgb*1.5+.05),.34)+diffuseColor.rgb*b*.22*(.4+sh)+smoothstep(.95,.965,sp0)*(gRim+.25)*.8;}
    else if(kd<3.5){float t=smoothstep(.18,.5,sh)*(1.-smoothstep(.5,.95,sh));outgoingLight+=diffuseColor.rgb*vec3(.3,.05,.02)*(t+.35*(1.-sh))+diffuseColor.rgb*vec3(.4,.16,.12)*pow(rm,2.5);}
    else if(kd<4.5){float y=normal.y+sin(vWn.x*21.+vWn.z*17.)*.045;outgoingLight+=(diffuseColor.rgb*1.1+.07)*(smoothstep(.36,.4,y)-smoothstep(.5,.54,y))*(.2+.6*sh);}
    else{outgoingLight+=smoothstep(.93,.95,sp0)*(gRim*.6+.12)+gSky(reflect(-wV,wN))*.1*pow(rm,2.);}`,
  // 窓：壁の厚みぶん奥まったガラス、部屋の奥行き、映りこむ空。cw は窓ひとつの幅
  WIN: cw => `bool wf=abs(vWn.y)<.5;vec3 wd=normalize(vWp-cameraPosition);float wn=max(-dot(wd,vWn),.08),gl=0.,room=1.;vec2 wt=vec2(abs(vWn.x)>.5?wd.z:wd.x,wd.y),wu=vMapUv+(wf?wt/wn*.011:vec2(0.));vec4 tx=texture2D(map,vMapUv),t2=texture2D(map,wu);
    if(wf&&tx.a<.5){if(t2.a>.5)tx.rgb=t2.rgb*.42;else{gl=1.;tx=t2;float wz=length(vWp-cameraPosition);vec2 cs=vec2(${cw.toFixed(2)},3.2),wp=vMapUv*16./cs,id=floor(wp);float h1=fract(sin(dot(id+floor(vWn.xz*3.+.5),vec2(12.99,78.23)))*43758.5);room=step(.2,fract(h1*7.+floor(gTime/(50.+h1*70.)+h1*9.)*.37));
      if(wz<75.){vec2 f=fract(wp)*cs;vec3 q=vec3((step(0.,wt.x)*cs.x-f.x)/(abs(wt.x)<1e-3?(wt.x<0.?-1e-3:1e-3):wt.x),(step(0.,wt.y)*cs.y-f.y)/(abs(wt.y)<1e-3?(wt.y<0.?-1e-3:1e-3):wt.y),3.6/wn);float m=min(q.x,min(q.y,q.z));vec3 e=vec3(f+wt*m,wn*m);float s=m==q.y?(wt.y>0.?1.25+.9*step(abs(fract(e.z*.8)-.5),.14):.45):m==q.z?(.82-.4*step(e.y,.7+fract(h1*13.)*1.3)*step(fract(h1*5.),abs(fract(e.x*.7+h1)-.5)*2.)):.62;s*=mix(1.2,.7,e.z/3.6);if(h1>.72)s=.72+.08*sin(f.x*26.);room*=mix(s,1.,smoothstep(45.,75.,wz));}}}diffuseColor*=vec4(tx.rgb,1.);`,
  // o.flat: 模様をどれだけ平らに塗るか(0-1)、o.rim: 縁の光、o.extra: 色への追加処理、o.cool: 黒や灰色が夕日で茶色くならない強さ
  // o.soft: つやの照り返しを小さく、ふちをぼかす（新しい体の丸い兜で、白い丸に見えないように）
  // o.web: 脚を開いたときに伸びた面（股の内側）が、縁の光で灰色に光らないようにする
  // o.kd: 材質の種類（'v' なら頂点ごと）、o.refl: 空の映り込み、o.win: 窓の幅、o.lamp: 近くの灯りを受ける強さ
  mat({ map, emissiveMap }, { flat = .5, rim = 0, spec = 0, cool = 0, extra = '', vary = '', uniforms = {}, key = '', kd = -1, refl = 0, win = 0, lamp = 1, last = '', soft = false, web = false, vs, ...o } = {}) {
    const m = new THREE.MeshToonMaterial({ vertexColors: true, map: map || null, emissiveMap: emissiveMap || null, gradientMap: this.ramp(), ...o }), v = kd === 'v', chr = v || kd >= 0; this.all.add(m); m.addEventListener('dispose', () => this.all.delete(m));
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, Gfx.U, uniforms); const lo = Gfx.q < 1;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;varying vec3 vWn;${v ? 'attribute float kd;varying float vKd;' : ''}${vs?.[0] || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${v ? 'vKd=kd;' : ''}${vs?.[1] || ''}\nvWp=position;vWn=normal;`).replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n#define LO ${lo ? 1 : 0}\nvarying vec3 vWp;varying vec3 vWn;${v ? 'varying float vKd;' : ''}${vary}\n${Gfx.glsl()}`)
        .replace('#include <map_fragment>', map ? (win && !lo ? this.WIN(win) : `vec4 tx=mix(texture2D(map,vMapUv),textureLod(map,vMapUv,7.),${flat.toFixed(2)});${win ? 'tx.a=1.;' : ''}diffuseColor*=tx;`) : '')
        .replace('#include <color_fragment>', `#include <color_fragment>\n${extra}`)
        .replace('#include <emissivemap_fragment>', win && !lo ? 'totalEmissiveRadiance*=texture2D(emissiveMap,wu).rgb*room*gl;' : '#include <emissivemap_fragment>')
        .replace('#include <opaque_fragment>', `{${cool ? `vec3 dc=diffuseColor.rgb;float st=max(dc.r,max(dc.g,dc.b))-min(dc.r,min(dc.g,dc.b));outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.3,.5,.2))*vec3(.92,.98,1.16),${cool.toFixed(2)}*(1.-smoothstep(.1,.3,st)));` : ''}
          vec3 vd=normalize(vViewPosition),wN=normalize((vec4(normal,0.)*viewMatrix).xyz),wV=normalize(cameraPosition-vWp);float rm=1.-max(dot(normal,vd),0.);${web ? 'rm=min(rm,1.12-abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),vd)));' : ''}
          ${lo ? '' : `vec3 lp=gLamp(vWp,wN)*${lamp.toFixed(2)};outgoingLight+=diffuseColor.rgb*lp;`}
          ${chr ? `float kd=${v ? 'vKd' : kd.toFixed(1)},sh=clamp(dot(reflectedLight.directDiffuse,vec3(.4))/max(dot(diffuseColor.rgb,vec3(.4)),.01)*.9,0.,1.),sp0=dot(wN,normalize(wV+gSun));${lo ? '' : soft ? this.KIND.replace('smoothstep(.93,.95,sp0)', 'smoothstep(.968,.997,sp0)*.7').replace('smoothstep(.95,.965,sp0)', 'smoothstep(.972,.997,sp0)*.7') : this.KIND}` : ''}
          ${rim ? `outgoingLight+=smoothstep(.66,.7,rm)*(diffuseColor.rgb*.8+${chr ? `gRim*(.12+.5*smoothstep(-.1,.7,dot(wN,gSun)))${lo ? '' : '+lp*.35'}` : 'vec3(.22,.12,.3)'})*${rim.toFixed(2)};` : ''}
          ${spec ? `outgoingLight+=smoothstep(.955,.965,dot(wN,normalize(wV+gSun)))*(gRim+.3)*${spec.toFixed(2)};` : ''}
          ${refl && !lo ? `{float F=${refl.toFixed(2)}*(.1+.9*pow(rm,3.));outgoingLight=mix(outgoingLight,gSky(reflect(-wV,wN)),F);}` : ''}
          ${win && !lo ? `if(gl>.5){float F=.16+.84*pow(1.-wn,3.);outgoingLight+=gSky(reflect(wd,vWn))*F*(1.-.6*min(1.,dot(totalEmissiveRadiance,vec3(.4))));}` : ''}${last}}\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => ['toon', key, flat, rim, spec, cool, kd, refl, win, lamp, !!map, !!m.bumpMap, Gfx.q, web].join(); return m;
  },
};
const Post = {
  speed: 0, hit: 0, last: -9, shocks: [], q: 1,
  VS: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  init(R) {
    const half = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'), type = this.type = half ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o }); this.B = [T(), T(), T(), T()]; this.U2 = [T(), T(), T()]; this.ao = T({ type: THREE.UnsignedByteType });
    this.gl = R.getContext(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); const E = this.E = { t: { value: this.rt.texture }, z: { value: this.rt.depthTexture }, iP: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, V: { value: new THREE.Matrix4() }, C: { value: new THREE.Matrix4() } }, M = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: this.VS, fragmentShader: 'varying vec2 u;\n' + fragmentShader });
    // 明るい所を取り出し、小さな画像へ順に縮めてから、広げながら足し戻す
    this.mB = M({ t: E.t, z: E.z, px: { value: new THREE.Vector2() }, k: { value: .8 } }, `uniform sampler2D t,z;uniform vec2 px;uniform float k;vec3 g(vec2 o){vec3 c=min(textureLod(t,u+o*px,1.).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));return c*max(0.,l-k)/max(l,.001)/(1.+l*.16);}void main(){float s=step(.99999,texture2D(z,u).r);vec3 c=(g(vec2(-.5,-.5))+g(vec2(.5,-.5))+g(vec2(-.5,.5))+g(vec2(.5,.5)))*.25;gl_FragColor=vec4(c*(1.-s*.8),s);}`);
    this.mD = M({ t: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t;uniform vec2 px;void main(){gl_FragColor=texture2D(t,u)*.36+(texture2D(t,u+px)+texture2D(t,u-px)+texture2D(t,u+vec2(px.x,-px.y))+texture2D(t,u+vec2(-px.x,px.y)))*.16;}`);
    this.mU = M({ t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, `uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec2 d=px;vec3 c=texture2D(t,u).rgb*.25+(texture2D(t,u+vec2(d.x,0.)).rgb+texture2D(t,u-vec2(d.x,0.)).rgb+texture2D(t,u+vec2(0.,d.y)).rgb+texture2D(t,u-vec2(0.,d.y)).rgb)*.125+(texture2D(t,u+d).rgb+texture2D(t,u-d).rgb+texture2D(t,u+vec2(d.x,-d.y)).rgb+texture2D(t,u+vec2(-d.x,d.y)).rgb)*.0625;vec4 q=texture2D(b,u);gl_FragColor=vec4(q.rgb+c*k,q.a);}`);
    // 物と物が接する所、くぼみの陰
    this.mA = M({ z: E.z, iP: E.iP, P: E.P, asp: { value: 1 } }, `uniform sampler2D z;uniform mat4 iP,P;uniform float asp;vec3 vp(vec2 p,float d){vec4 q=iP*vec4(vec3(p,d)*2.-1.,1.);return q.xyz/q.w;}
      void main(){float d=texture2D(z,u).r;if(d<.02||d>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(u,d),n=normalize(cross(dFdx(p),dFdy(p)));float dd=-p.z,R=mix(.5,1.6,smoothstep(8.,60.,dd)),rs=min(R*P[1][1]*.5/dd,.16),a0=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))*6.283,s=0.;
      for(int i=0;i<AN;i++){float f=float(i),l=(f+.6)/float(AN),a=a0+f*2.4;vec2 q=u+vec2(cos(a)/asp,sin(a))*l*rs;float e=texture2D(z,q).r;if(e<.02)continue;vec3 v=vp(q,e)-p;float m=dot(v,v);s+=max(0.,dot(v,n)-.015-dd*.0016)/(m+.03)*(1.-smoothstep(R*R*.6,R*R*2.2,m))*R;}
      gl_FragColor=vec4(vec3(clamp(1.-s*1.5/float(AN),0.,1.)),1.);}`); this.mA.defines = { AN: 7 };
    const V2 = () => new THREE.Vector2(), V4 = () => new THREE.Vector4(), C1 = (r, g, b) => ({ value: new THREE.Color(r, g, b) }), m = this.mat = M({ ...E, bl: { value: this.U2[0].texture }, ao: { value: this.ao.texture }, px: { value: V2() }, ap: { value: V2() }, w: { value: 1 }, time: { value: 0 }, speed: { value: 0 }, vig: { value: 0 }, hit: { value: 0 }, asp: { value: 1 }, cut: { value: 0 }, wet: { value: 0 }, pol: { value: 0 }, flo: { value: 0 }, pw: { value: 1 }, nz: { value: Tex.noise() }, H0: Gfx.U.gH0, H1: Gfx.U.gH1, SC: Gfx.U.gSC, sun: Gfx.U.gSun, aer: { value: 0 }, expo: { value: 1 }, blm: { value: .8 }, lift: C1(0, 0, 0), gain: C1(1, 1, 1), sat: { value: 1.16 }, dof: { value: V2() }, sh: { value: [V4(), V4()] }, sp: { value: new V3() } },
      `uniform sampler2D t,z,bl,ao;uniform vec2 px,ap,dof;uniform float w,time,speed,vig,hit,asp,cut,wet,pol,flo,pw,aer,expo,blm,sat;uniform mat4 iP,P,V,C;uniform sampler2D nz;uniform vec3 H0,H1,SC,sun,lift,gain,sp;uniform vec4 sh[2];
      float h(float n){return fract(sin(n*127.1)*43758.5453);}
      ${Gfx.PUD}
      // 奥行きは画面上で平面なら直線的に変わるので、2階差分が出る所だけが輪郭になる
      float dz(vec2 p,bool g){float d=texture2D(z,p).r;return g?min(d,.02)*50.:max(d,.02);}
      float edge(vec2 u,vec2 o,float c,bool g){return abs(dz(u+o,g)+dz(u-o,g)-2.*c)/(1.0002-c);}
      vec3 vp(vec2 p,float d){vec4 q=iP*vec4(vec3(p,d)*2.-1.,1.);return q.xyz/q.w;}
      float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
      #if Q>0
      // ぬれた路面、水たまり、磨かれた床：視線を折り返し、画面の中で当たった色を映す
      vec3 mirror(vec2 u,vec3 c,vec3 e,vec3 o){
        float gr=step(o.y,.017),pud=gPud(nz,o.xz,wet)*gr*(1.-pol*4.),k=max(max(mix(.34,.72,pud)*wet,pud*.62*pw),pol);if(k<.02)return c;
        vec2 r=texture2D(nz,o.xz*.9+time*vec2(.05,.08)).rg-.5;float ro=mix(.11,.02,max(pud,step(.01,pol)))*(.25+.75*wet);vec3 N=normalize((V*vec4(r.x*ro,1.,r.y*ro,0.)).xyz),v=normalize(e),R=reflect(v,N);if(R.z>-.02)R.z=min(R.z,.3);float s=.35,hit2=0.;vec2 q=u,p;vec3 g=e;
        for(int i=0;i<SN;i++){g=e+R*s;vec4 k=P*vec4(g,1.);if(k.w<.05)break;p=k.xy/k.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)break;q=p;float z2=texture2D(z,q).r;if(z2>.02&&z2<1.){float d2=vp(q,z2).z-g.z;if(d2>0.&&d2<s*SR+.5){hit2=1.;break;}hit2=0.;}else if(z2>=1.)hit2=.75;s*=SG;}
        vec2 b=min(q,1.-q);float ed=smoothstep(0.,.08,min(b.x,b.y));vec3 m=textureLod(t,q,mix(3.2,1.,pud)).rgb;float f=k*(.3+.7*pow(1.-max(dot(-v,N),0.),2.2));
        vec3 w3=normalize(mat3(C)*R),sk=mix(H0,H1,dot(normalize(w3.xz+1e-4),normalize(sun.xz))*.5+.5)*(.34+.4*smoothstep(.1,.5,w3.y));return mix(c,mix(sk,m*1.05,ed*hit2)+c*.18,clamp(f,0.,.88));}
      // ギザギザをならす
      vec3 aa(vec2 u){vec3 m=textureLod(t,u,0.).rgb;vec3 a=textureLod(t,u+vec2(-px.x,-px.y),0.).rgb,b=textureLod(t,u+vec2(px.x,-px.y),0.).rgb,c=textureLod(t,u+vec2(-px.x,px.y),0.).rgb,d=textureLod(t,u+px,0.).rgb;
        #define L1(x) (lum(x)/(1.+lum(x)))
        float M=L1(m),A=L1(a),B=L1(b),X=L1(c),D=L1(d),lo=min(M,min(min(A,B),min(X,D))),hi=max(M,max(max(A,B),max(X,D)));if(hi-lo<max(.02,hi*.09))return m;vec2 r=vec2(-((A+B)-(X+D)),(A+X)-(B+D));float rd=max((A+B+X+D)*.03,.008);r=clamp(r/(min(abs(r.x),abs(r.y))+rd),-6.,6.)*px;
        vec3 p=.5*(textureLod(t,u-r*.166,0.).rgb+textureLod(t,u+r*.166,0.).rgb),q=p*.5+.25*(textureLod(t,u-r*.5,0.).rgb+textureLod(t,u+r*.5,0.).rgb);float l=L1(q);return l<lo||l>hi?p:q;}
      #endif
      vec3 tone(vec3 c){c*=1.42*expo;c/=1.+.22*max(0.,lum(c)-1.1);c=1.-exp(-c*1.18);float l=lum(c);c=clamp(mix(vec3(l),c,sat),0.,1.);return clamp(c*gain+lift*(1.-c)*(1.-c),0.,1.);}
      void main(){vec2 u=u;float fringe=0.;
        #if Q>0
        // 衝撃波で空気がゆがむ
        for(int i=0;i<2;i++)if(sh[i].w>.001){vec2 d=(u-sh[i].xy)*vec2(asp,1.);float l=length(d),a=(l-sh[i].z)/(.05+sh[i].z*.25);a=exp(-a*a*3.)*sh[i].w;u-=d/max(l,.001)*a*.035/vec2(asp,1.);fringe+=a;}
        #endif
        vec4 s=textureLod(t,u,0.);vec3 c=s.rgb;float d=texture2D(z,u).r;bool g=d<.02,sky=d>=.99999;vec3 e=vp(u,g?.5:d),o=(C*vec4(e,1.)).xyz;float D=length(e);vec3 vw=normalize(o-C[3].xyz);
        #if Q>0
        c=aa(u);if(fringe>.02){vec2 k=(u-.5)*fringe*.012;c.r=textureLod(t,u+k,0.).r;c.b=textureLod(t,u-k,0.).b;}
        float A=(texture2D(ao,u+ap*vec2(.5,1.5)).r+texture2D(ao,u+ap*vec2(-1.5,.5)).r+texture2D(ao,u+ap*vec2(-.5,-1.5)).r+texture2D(ao,u+ap*vec2(1.5,-.5)).r)*.25;if(!g&&!sky&&cut<.5)c*=mix(mix(vec3(.4,.34,.52),vec3(1.),A),vec3(1.),smoothstep(.9,2.,lum(c))+smoothstep(50.,110.,D)*.7);
        if(!g&&!sky&&cut<.5&&abs(o.y-flo-.02)<.1&&D<70.)c=mirror(u,c,e,o);
        if(dof.y>.01&&!g&&cut<.5){float k=clamp((D-dof.x*1.25)/(dof.x*1.6+1.),0.,1.)*dof.y;if(sky)k=dof.y;if(k>.02){vec3 q=c;float n=1.,a0=h(dot(gl_FragCoord.xy,vec2(.071,.113)))*.6;for(int i=0;i<9;i++){float a=a0+float(i)*2.4,l=sqrt((float(i)+.7)/9.);vec2 p=u+vec2(cos(a),sin(a))*l*k*px*w*9.;float z2=texture2D(z,p).r,m=step(d-(1.-d)*.45,z2)*step(.02,z2);vec3 b=textureLod(t,p,1.6*k+.3).rgb;m*=1.+min(3.,lum(b))*.8;q+=b*m;n+=m;}c=mix(c,q/n,smoothstep(.02,.18,k));}}
        #elif LT<1
        vec3 a4=textureLod(t,u+px*vec2(.7,.35),0.).rgb+textureLod(t,u+px*vec2(-.35,.7),0.).rgb+textureLod(t,u+px*vec2(-.7,-.35),0.).rgb+textureLod(t,u+px*vec2(.35,-.7),0.).rgb;c=mix(c,a4*.25,.5);
        #endif
        // 遠くの物ほど、空と太陽の色に溶ける
        if(!g&&!sky&&aer>.001&&cut<.5){float a=(1.-exp(-max(D-32.,0.)*.0052*aer))*exp(-max(o.y,0.)*.012);vec3 hz=mix(H0,H1,dot(normalize(vw.xz+1e-4),normalize(sun.xz))*.5+.5)*.86+SC*pow(max(dot(vw,sun),0.),9.)*.3;c=mix(c,hz,a*.62);}
        #if Q>0
        vec3 bg=texture2D(bl,u).rgb;c+=bg*blm/(1.+max(bg.r,max(bg.g,bg.b))*.55);
        #elif LT<1
        vec3 b=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);b+=textureLod(t,u+o*px*7.,3.5).rgb+textureLod(t,u+o*px*22.,5.2).rgb;}b*=.125;c+=max(b-.5,0.)*.6*blm;
        #endif
        #if Q>1
        if(sp.z>.01&&cut<.5){vec2 k=(sp.xy-u)*.07;float a=0.,j=h(dot(gl_FragCoord.xy,vec2(.0671,.0583)));for(int i=0;i<12;i++)a+=texture2D(bl,u+k*(float(i)+j)).a*(1.-float(i)/13.);c+=(SC*.6+H1*.4)*a/12.*sp.z*.6*(sky?.7:smoothstep(1.,16.,D)*.85+.15)*exp(-length((sp.xy-u)*vec2(asp,1.))*1.5);}
        #endif
        float q=dz(u,g),ed=max(edge(u,vec2(px.x*w,0.),q,g),edge(u,vec2(0.,px.y*w),q,g)),far=g?1.:clamp((1.-d)*420.,0.,1.);float ln=smoothstep(g?.02:.035,g?.05:.09,ed)*mix(.12,1.,far)*s.a;
        c=tone(c);c=mix(c,c*c*(3.-2.*c),.42);c=mix(c,mix(vec3(.055,.02,.11),c*.3,.5),ln*.92);
        vec2 p=(u-.5)*vec2(asp,1.);float r=length(p)/length(vec2(asp,1.)*.5),an=atan(p.y,p.x)*26.,k=floor(an),f=fract(an),n=h(k+floor(time*18.)*7.);
        // 画面のふちを、まるく暗く落とす。ふちほど色も抜ける
        if(vig>.001){float v=smoothstep(.24,1.02,r+.02*sin(time*1.7));v*=v*(3.-2.*v);c=mix(c,vec3(lum(c))*vec3(1.05,.92,.92),v*vig*.55);c*=1.-min(.94,v*vig);}
        float L=step(.52,n)*smoothstep(.5,.0,abs(f-.5))*smoothstep(1.08-n*.62*speed,1.12-n*.2*speed,r+.12)*step(.01,speed);c=mix(c,vec3(1.),L*min(1.,speed*1.1)*.85);
        if(hit>.01){float l=lum(c);vec3 m=mix(vec3(.10,.02,.18),vec3(1.,.93,.9),smoothstep(.27,.33,l));c=mix(c,m,hit);}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(h(dot(gl_FragCoord.xy,vec2(.0173,.0291)))-.5)/255.;
        if(cut>.5){float k=max(step(d,.99999),ln);gl_FragColor=vec4(gl_FragColor.rgb*k,k);}
      }`); this.level(1);
    const q = this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; this.scene.add(q);
  },
  // 画質ごとに、映り込みの細かさと使う処理を替える
  level(q) {
    const l = this.lite = Gfx.lite, f = l ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; if (this.rt.texture.minFilter !== f) { this.rt.texture.minFilter = f; this.rt.dispose(); } if (!q) for (const t of [...this.B, ...this.U2, this.ao]) t.setSize(4, 4); // 使わない下絵は片づける
    this.q = q; this.mat.defines = { Q: q, LT: l ? 1 : 0, SN: q > 1 ? 15 : 9, SG: q > 1 ? '1.36' : '1.62', SR: q > 1 ? '.5' : '.75' }; this.mat.needsUpdate = true; this.mA.defines.AN = q > 1 ? 10 : 6; this.mA.needsUpdate = true; },
  size(w, h, pr) { const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.rt.setSize(W, H); const u = this.mat.uniforms; u.px.value.set(1 / W, 1 / H); u.w.value = Math.max(1, H / 620); u.asp.value = w / h; this.W = W; this.H = H; },
  // 決めの一瞬だけ2色になる。明滅が続かないよう間隔を空ける
  impact() { if (!G.opt.fxs || G.time - this.last < 1.6) return; this.last = G.time; this.hit = 1; },
  burst(v) { if (G.opt.fxs) this.speed = Math.max(this.speed, v); },
  // 空気のゆがみ。p: 中心、r: 広がる大きさ（m）、k: 強さ
  shock(p, r, k = 1, life = .4) { if (!G.opt.fxs || this.q < 1) return; if (this.shocks.length > 1) this.shocks.shift(); this.shocks.push({ p: p.clone(), r, k, t: 0, life }); },
  update(dt) {
    this.hit = this.hit > .55 ? this.hit - dt * 7 : damp(this.hit, 0, 22, dt); this.speed = damp(this.speed, G.opt.fxs && G.state === 'play' ? (G.player.dodge ? 1 : G.player.slide ? .75 : G.player.sprint * .3) : 0, 6, dt); const u = this.mat.uniforms; u.time.value = G.time; u.speed.value = this.speed; this.vig = damp(this.vig || 0, G.state === 'play' || G.state === 'dying' ? this.dark?.() || 0 : 0, 3, dt); u.vig.value = this.vig; u.hit.value = this.hit;
    this.shocks = this.shocks.filter(s => (s.t += dt) < s.life); const inn = City.here?.light ? 1 : 0, K = this.q > 0; this.inn = damp(this.inn || 0, inn, 5, dt); u.pol.value = K ? this.inn * .16 : 0; u.flo.value = Term.fl && G.player.p.y > 2 ? G.player.p.y - (G.player.air ? 9 : 0) : 0; if (u.flo.value > 2) u.pol.value = .2; u.pw.value = this.dry ? 0 : 1 - this.inn; u.aer.value = (Env.cur?.aer ?? 1) * (1 - this.inn); u.expo.value = Gfx.expo; u.dof.value.set(Gfx.focus, Gfx.far);
  },
  pass(R, m, rt, W, H) { if (rt.width !== W || rt.height !== H) rt.setSize(W, H); this.quad.material = m; R.setRenderTarget(rt); R.render(this.scene, this.cam); },
  // にじみと陰を、小さな画像で先に計算する
  extra(R) {
    const S = (n, k) => Math.max(2, n >> k), W = this.W, H = this.H, B = this.B, A = this.U2, u = this.mat.uniforms; this.mA.uniforms.asp.value = u.asp.value; this.pass(R, this.mA, this.ao, S(W, 1), S(H, 1)); u.ap.value.set(1 / this.ao.width, 1 / this.ao.height);
    this.mB.uniforms.px.value.set(4 / W, 4 / H); this.pass(R, this.mB, B[0], S(W, 2), S(H, 2)); for (let i = 1; i < 4; i++) { this.mD.uniforms.t.value = B[i - 1].texture; this.mD.uniforms.px.value.set(1.2 / B[i - 1].width, 1.2 / B[i - 1].height); this.pass(R, this.mD, B[i], S(W, 2 + i), S(H, 2 + i)); }
    for (let i = 2; i >= 0; i--) { const f = i === 2 ? B[3] : A[i + 1], q = this.mU.uniforms; q.t.value = f.texture; q.b.value = B[i].texture; q.px.value.set(1 / f.width, 1 / f.height); q.k.value = .95; this.pass(R, this.mU, A[i], B[i].width, B[i].height); } this.quad.material = this.mat;
  },
  render(R, scene, cam, gun, gcam) {
    const gl = this.gl, U = this.mat.uniforms, E = this.E, cut = U.cut.value > .5; R.setRenderTarget(this.rt); this.rt.texture.generateMipmaps = !gun && !this.lite; gl.depthRange(0, 1); R.clear(); R.render(scene, cam);
    const a = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; if (gun) { this.rt.texture.generateMipmaps = !this.lite; gl.depthRange(0, .02); R.render(gun, gcam); gl.depthRange(0, 1); }
    E.P.value.copy(cam.projectionMatrix); E.iP.value.copy(cam.projectionMatrixInverse); E.V.value.copy(cam.matrixWorldInverse); E.C.value.copy(cam.matrixWorld); if (this.q > 0) { if (!cut) { this.view(cam); this.extra(R); } } const b = U.blm.value; if (cut) U.blm.value = 0;
    R.setRenderTarget(null); R.render(this.scene, this.cam); R.shadowMap.autoUpdate = a; U.blm.value = b;
  },
  // 画面の上での、衝撃波と太陽の位置
  view(cam) {
    const v = this._v ||= new V3(), U = this.mat.uniforms, f = 1 / Math.tan(cam.fov * Math.PI / 360); for (let i = 0; i < 2; i++) { const s = this.shocks[i], q = U.sh.value[i]; if (!s) { q.w = 0; continue; } v.copy(s.p).applyMatrix4(cam.matrixWorldInverse); const d = -v.z; if (d < .3) { q.w = 0; continue; } const k = s.t / s.life; v.applyMatrix4(cam.projectionMatrix); q.set(v.x * .5 + .5, v.y * .5 + .5, s.r * (1 - (1 - k) ** 2.4) * f * .5 / d, s.k * (1 - k) * (1 - k)); }
    if (this.q > 1) { v.copy(G.sunDir).multiplyScalar(300).add(cam.position); const w = v.clone().applyMatrix4(cam.matrixWorldInverse).z; v.applyMatrix4(cam.projectionMatrix); const e = Math.max(Math.abs(v.x), Math.abs(v.y)); U.sp.value.set(v.x * .5 + .5, v.y * .5 + .5, w < 0 ? (1 - smooth(1.1, 2.1, e)) * (Env.cur?.shaft ?? 0) * (1 - (this.inn || 0)) : 0); }
  },
};
// 漫画的な記号：星形の閃光、衝撃波の輪
const POP = { star: 0, star2: 1, ring: 2, flare: 3, shard: 4, puffring: 5, spear: 6 };
class Pops {
  constructor(max) {
    this.max = max; this.a = []; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(HULL.P, 3)); g.setIndex(HULL.I); const map = this.atlas(), cv = map.image, n = cv.width / 4, px = cv.getContext('2d').getImageData(0, 0, cv.width, cv.width).data, hull = hulls((c, x, y) => px[(((c >> 2) * n + n - 1 - y) * cv.width + (c & 3) * n + x) * 4 + 3], n, 7, [.33]); // 絵のある所だけを塗る（fx.js の hulls）
    const at = (n, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }; this.p = at('iPos', 4); this.c = at('iCol', 4); this.m = at('iMisc', 3);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: map }, hull: { value: hull } },
      vertexShader: `attribute vec4 iPos,iCol;attribute vec3 iMisc;varying vec2 vU;varying vec4 vC;${HULL.glsl}void main(){float c=cos(iMisc.x),s=sin(iMisc.x);vec2 p=iMisc.z>.5?position.xy:hullP(iMisc.y,iPos.w*projectionMatrix[1][1]/max(.1,-(viewMatrix*vec4(iPos.xyz,1.)).z)*300.);vec2 q=mat2(c,s,-s,c)*p*iPos.w;vec4 v;if(iMisc.z>.5){v=viewMatrix*vec4(iPos.xyz+vec3(q.x,.03,q.y),1.);}else{v=viewMatrix*vec4(iPos.xyz,1.);v.xy+=q;v.xyz*=max(.2,1.-.35/max(-v.z,.5));}
      vC=iCol;vU=(p+.5+vec2(mod(iMisc.y,4.),3.-floor(iMisc.y/4.)))*.25;gl_Position=projectionMatrix*v;}`,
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
      cell(6, () => { g.fillStyle = 'rgba(255,255,255,.95)'; for (const [l, w] of [[125, 10], [60, 20]]) { g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, -w); g.lineTo(l, 0); g.lineTo(0, w); g.fill(); } });
    });
  }
  // o: cell,size,life,col,mode('pop'|'ring'),flat,vx..
  add(p, cell, size, life, col = [1, 1, 1], o = {}) { if (this.a.length >= this.max) this.a.shift(); this.a.push({ x: p.x, y: p.y, z: p.z, cell, size, life, col, t: 0, rot: o.rot ?? rand(6.28), vr: o.vr || 0, ring: o.ring, flat: o.flat ? 1 : 0, v: o.v, g: o.g || 0 }); }
  update(dt) {
    const P = this.p.array, C = this.c.array, M = this.m.array; let n = 0; for (const o of this.a) { o.t += dt; const k = o.t / o.life; if (k >= 1) continue; if (o.v) { o.x += o.v.x * dt; o.y += o.v.y * dt; o.z += o.v.z * dt; o.v.y -= o.g * dt; } o.rot += o.vr * dt; const s = o.ring ? o.size * (1 - Math.pow(1 - k, 3)) : o.size * kf(k, [[0, .35], [.14, 1.22], [.3, 1], [.8, 1], [1, .6]]); P[n * 4] = o.x; P[n * 4 + 1] = o.y; P[n * 4 + 2] = o.z; P[n * 4 + 3] = s; C[n * 4] = o.col[0]; C[n * 4 + 1] = o.col[1]; C[n * 4 + 2] = o.col[2]; C[n * 4 + 3] = o.ring ? (1 - k) : k > .75 ? (1 - k) * 4 : 1; M[n * 3] = o.rot; M[n * 3 + 1] = o.cell; M[n * 3 + 2] = o.flat; this.a[n++] = o; }
    this.a.length = n; this.g.instanceCount = n; this.mesh.visible = n > 0; this.p.needsUpdate = this.c.needsUpdate = this.m.needsUpdate = true;
  }
}
