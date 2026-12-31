// 敵の新しい体と顔。服は mdl/wy.*（防弾着、かぶと、面、背負い物。作る道具は tools/mdl/npc/foe.py）と、街の人の wu、wx（town.py）
// 動きの決め方と当たり判定は enemies.js のまま。形、姿勢、銃の持ち方だけを替える。読めるまでと超軽量では、今までの体（suitGeo）
// 上着の色と持ち物で種類を見分けるので、色は suitGeo と SUIT2 の表に合わせる
// ---- 敵の表（tools/mdl/npc/people/foes.py で作った物） ----
const FBODY = {
0:[
 {b:'u',on:'js lp jk vf tie stand',w:.98,h:1.02,tint:{1:'#34345c',2:'#2a2a4a',3:'#f0f0f4',4:'#1b1a22',5:'#26264a',7:'#d82850'},skin:0xe9c0a4,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'spikyw',hair:'#cfd6ea',tip:'#f4f7ff',bc:'#9aa0b6',iris:'#6a90d8',eye:[.06,.0092,.0042,.94],brow:[.9,0,.004,.9],calm:[-.35,0,.6,.16],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:0,cw:-.02,ch:-.002,nz:.002,ew:.08,mw:.02}}},
 {b:'u',on:'js lp jk vf tie stand',w:1.08,h:1.03,tint:{1:'#34345c',2:'#2a2a4a',3:'#f0f0f4',4:'#1b1a22',5:'#26264a',7:'#d82850'},skin:0xcf9d78,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'back2',hair:'#bcc4da',tip:'#eef2ff',bc:'#868da2',iris:'#8a7a5a',eye:[-.02,.0082,.005,.9],brow:[1.4,-.002,-.002,1.2],calm:[-.4,0,.5,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:3,g:{cz:.002,jw:.13,cw:.22,ch:0,nw:.2,nz:.003,ck:.05,mw:.1,br:.003}},meg:'tkuro'},
 {b:'u',on:'js lp jk tie stand',w:.94,h:.99,tint:{1:'#34345c',2:'#2a2a4a',3:'#f0f0f4',4:'#1b1a22',5:'#26264a',7:'#d82850'},skin:0xf0ccb4,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'mop',hair:'#dfe4f2',tip:'#aab8e0',bc:'#a8aec2',iris:'#9a6ad0',eye:[0,.0104,.0052,1.02],brow:[.8,.001,.001,1],calm:[-.1,0,.3,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:-.06,cw:-.12,ch:-.004,nw:-.05,ew:.12}}},
],
1:[
 {b:'x',on:'bl bc tie jk js lp pt',w:.91,h:1,tint:{1:'#a01c44',2:'#2a2238',3:'#241c34',4:'#1b1820',7:'#e8b03c'},skin:0xffd8c2,gun:'smg',f:{s:'w',kx:1.05,ky:.95,cut:'bunf_b',hair:'#e8502c',tip:'#ff9a5c',bc:'#e8502c',iris:'#e8a030',eye:[.05,.013,.0052,1.2],brow:[.7,0,.005,.8],calm:[-.2,0,.4,.14],lash:[1.1,1.05,0,0],skin:[.4,.1,0,0],t:{cut:'bun_b',hair:'#e8502c',iris:'#e8a030',eye:[-.001,.92,.74,.003],brow:[-.0008,-.001,.85],k:1.08,n:{r:.1},g:{jw:-.02,ch:.005},sh:[3,0,.006],tip:'#ff9a5c'},g:{jw:-.02}}},
 {b:'x',on:'bl bc tie jk js lp pt',w:.93,h:1.02,tint:{1:'#a01c44',2:'#2a2238',3:'#241c34',4:'#1b1820',7:'#e8b03c'},skin:0xd9a582,gun:'smg',f:{s:'w',kx:1.05,ky:.95,cut:'ponyf2_c',hair:'#d8442a',tip:'#ff8a4a',bc:'#d8442a',iris:'#7ac070',eye:[.05,.013,.0052,1.2],brow:[.7,0,.005,.8],calm:[-.2,0,.4,.14],lash:[1.1,1.05,0,0],skin:[.4,.1,0,0],t:{cut:'pony_c',hair:'#d8442a',iris:'#7ac070',eye:[-.0012,.94,.8,.002],brow:[-.0008,-.001,.85],k:1.07,n:{r:.1},g:{jw:.03,ck:-.02,ch:.003,cw:.05},sh:[3,0,.006],tip:'#ff8a4a',tie:0xe8b03c},g:{jw:-.02}}},
 {b:'u',on:'js lp jk vf tie stand',w:1.01,h:1.02,tint:{1:'#a01c44',2:'#2a2238',3:'#241c34',4:'#1b1820',7:'#e8b03c',5:'#3a1428'},skin:0xe6b592,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'pomp',hair:'#e24a2a',tip:'#ff8c50',bc:'#9a3420',iris:'#c8502a',eye:[.06,.0092,.0042,.94],brow:[1.2,-.001,.003,1.1],calm:[-.2,0,.7,.16],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.06,cw:.06,ch:.001,nz:.003,ck:.05,mw:.08}}},
],
2:[
 {b:'u',on:'js lp jk vf tie stand',w:1.05,h:1.03,tint:{1:'#ece8f2',2:'#ded8ea',3:'#2c2444',4:'#e4e0ea',5:'#d4cee2',7:'#1fb8c8'},skin:0xa8704e,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'slickb',hair:'#1f8fa8',tip:'#58c8d8',bc:'#17687a',iris:'#40d0d8',eye:[-.02,.0082,.005,.9],brow:[1.3,-.001,0,1.1],calm:[-.3,0,.3,.24],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:3,g:{cz:.002,jw:.08,cw:.16,nw:.22,nz:.003,mw:.1,ck:.04}}},
 {b:'u',on:'js lp jk tie stand',w:.96,h:1.04,tint:{1:'#ece8f2',2:'#ded8ea',3:'#2c2444',4:'#e4e0ea',5:'#d4cee2',7:'#1fb8c8'},skin:0xb87c58,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'longr',hair:'#2098b0',tip:'#7adce8',bc:'#1a7086',iris:'#e0b040',eye:[.03,.0086,.0044,.94],brow:[.9,0,.002,1],calm:[0,0,.2,.28],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.02,cw:0,ch:-.001,nz:.004,ck:.05,ew:.08}},meg:'tmaru'},
],
3:[
 {b:'u',on:'js lp co open sco',w:.98,h:1.05,tint:{1:'#c81634',2:'#1c1420',3:'#18121e',4:'#17131a',7:'#1a141f'},skin:0xf2cdb8,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'longr',hair:'#17121d',tip:'#7a1a2c',bc:'#17121d',iris:'#e04858',eye:[.06,.0092,.0042,.94],brow:[.85,-.001,.004,.8],calm:[-.15,0,.45,.24],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:-.04,cw:-.08,ch:.001,nz:.004,ew:.1,et:.04,ck:.04}}},
],
4:[
 {b:'y',on:'iron vest plt pad hipp brace',w:1.13,h:1.05,tint:{1:'#5a6478',2:'#2c3240',3:'#323846',4:'#20242c',5:'#b4bccc',7:'#ee7a1c'},skin:0xb08a70,gun:'lmg',f:{s:'b',kx:1.04,ky:.95,cut:'none',hair:'#2c3240',tip:'#2c3240',bc:'#2c3240',iris:'#ff8a30',eye:[-.02,.0082,.005,.9],brow:[1.5,0,0,1],calm:[-.5,0,1,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.1,nz:-.0045,nw:-.3}},gc:0xee7a1c},
],
5:[
 {b:'u',on:'js lp co open sco',w:1.03,h:1.06,tint:{1:'#efeaf4',2:'#2c1c48',3:'#2c1c48',4:'#1c1626',7:'#e8a41c'},skin:0xecc6ae,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'under_l',hair:'#6a38b8',tip:'#b890f0',bc:'#452678',iris:'#ffb820',eye:[.03,.0086,.0044,.94],brow:[1,0,.002,1.1],calm:[.15,0,.2,.26],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.02,cw:.02,ch:0,nz:.004,ck:.06,ew:.06,mw:.06}},head:b=>FGear.fedora(b,0xe9e4ee,0xe8a41c)},
],
7:[
 {b:'y',on:'hipp hol brace',w:.99,h:1,tint:{1:'#f0681c',2:'#2a2430',3:'#4a3024',4:'#231c22',5:'#33292c',7:'#f0c838'},skin:0xe8b48c,gun:'shot',f:{s:'b',kx:1.04,ky:.95,cut:'spikyw',hair:'#f0cf48',tip:'#fff0a0',bc:'#a8862a',iris:'#e07a2a',eye:[0,.0104,.0052,1.02],brow:[1.1,-.001,.003,1.1],calm:[-.1,0,.9,.08],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.02,cw:.04,ch:-.004,nz:.001,ew:.12,mw:.12,ft:.03}},gc:0xd83a2a,head:b=>FGear.hachi(b,0xf4f0e6)},
 {b:'y',on:'hipp hol brace',w:1.08,h:1.02,tint:{1:'#e8601a',2:'#2a2430',3:'#4a3024',4:'#231c22',5:'#33292c',7:'#f0c838'},skin:0xc08a62,gun:'shot',f:{s:'b',kx:1.04,ky:.95,cut:'hawk',hair:'#e8c43c',tip:'#fff0a0',bc:'#8a6c22',iris:'#6a4a2a',eye:[-.02,.0082,.005,.9],brow:[1.7,-.003,-.001,1.2],calm:[-.4,0,1,.14],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:2,g:{cz:.002,jw:.16,cw:.26,nw:.34,nz:.002,mw:.18,br:.003}},gc:0xd83a2a},
],
8:[
 {b:'y',on:'vest hipp helm vis brace',w:1.08,h:1.03,tint:{1:'#2f5590',2:'#1c2434',3:'#1c2c48',4:'#171c28',5:'#3f6aa8',7:'#2f78c0'},skin:0xf0c4a0,gun:'pistol',f:{s:'b',kx:1.04,ky:.95,cut:'under',hair:'#1c2434',tip:'#2a3448',bc:'#1c2434',iris:'#5a8ac0',eye:[-.02,.0082,.005,.9],brow:[1.3,-.001,0,1.2],calm:[-.35,0,.5,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.12,cw:.22,nw:.16,nz:.002,mw:.08}}},
 {b:'y',on:'vest hipp helm vis brace',w:1.05,h:1.02,tint:{1:'#2f5590',2:'#1c2434',3:'#1c2c48',4:'#171c28',5:'#3f6aa8',7:'#2f78c0'},skin:0xb8845e,gun:'pistol',f:{s:'b',kx:1.04,ky:.95,cut:'under_b',hair:'#1a1a20',tip:'#2a2a32',bc:'#1a1a20',iris:'#5a4a3a',eye:[-.02,.0082,.005,.9],brow:[1.6,-.002,-.001,1.2],calm:[-.4,0,.7,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:2,g:{cz:.002,jw:.05,cw:.1,nw:.3,nz:.003,mw:.12,ck:.05}}},
],
9:[
 {b:'u',on:'js lp co stand sco',w:.98,h:1.04,tint:{1:'#44663c',2:'#2a3226',3:'#1c241a',4:'#1e211a',7:'#7ab444'},skin:0xe0b48c,gun:'long',f:{s:'b',kx:1.04,ky:.95,cut:'under_l',hair:'#4a3220',tip:'#5a4632',bc:'#4a3220',iris:'#a8d860',eye:[.03,.0086,.0044,.94],brow:[1,-.001,.001,1],calm:[-.3,0,.2,.3],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:3,g:{cz:.002,jw:-.02,cw:-.02,ch:.002,nz:.004,ck:.07,hl:.06}},gc:0xa8ef6a,head:b=>FGear.fedora(b,0x324a2c,0x9ad860)},
 {b:'u',on:'js lp co stand sco',w:.94,h:1.03,tint:{1:'#44663c',2:'#2a3226',3:'#1c241a',4:'#1e211a',7:'#7ab444'},skin:0xf0d0b8,gun:'long',f:{s:'b',kx:1.04,ky:.95,cut:'under',hair:'#8a7a5a',tip:'#c0ac80',bc:'#8a7a5a',iris:'#6ab0a0',eye:[.06,.0092,.0042,.94],brow:[.7,0,.003,.8],calm:[-.2,0,.1,.26],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:-.06,cw:-.1,ch:.001,nz:-.003,ew:.1}},gc:0xa8ef6a,head:b=>{FGear.fedora(b,0x324a2c,0x9ad860);FGear.veil(b,0x6a9c3c);}},
],
10:[
 {b:'y',on:'vest bomb gren vis',w:1.05,h:1,tint:{1:'#d8ac38',2:'#3a3020',3:'#5a4a24',4:'#2c2418',5:'#4a3c20',7:'#f05a24'},skin:0xb87c58,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'spikyw',hair:'#4a281a',tip:'#8a5030',bc:'#4a281a',iris:'#e0902a',eye:[0,.0104,.0052,1.02],brow:[1.4,.001,.002,1.2],calm:[.5,0,.4,.1],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:3,g:{cz:.002,jw:.06,cw:.1,nw:.24,nz:.001,mw:.18,ft:.04}}},
 {b:'y',on:'vest bomb gren vis',w:1,h:.98,tint:{1:'#d8ac38',2:'#3a3020',3:'#5a4a24',4:'#2c2418',5:'#4a3c20',7:'#f05a24'},skin:0xe2b48e,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'afro',hair:'#6a3620',tip:'#8a4a24',bc:'#6a3620',iris:'#6a9a4a',eye:[0,.0104,.0052,1.02],brow:[1.2,.002,.002,1],calm:[.4,0,.3,.08],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.02,cw:-.02,ch:-.005,ft:.06,nw:.12,mw:.16,ew:.1}}},
],
11:[
 {b:'y',on:'vest plt helm vis jaw pad thp brace hipp',w:1.16,h:1.02,tint:{1:'#55555e',2:'#2a2a30',3:'#34343c',4:'#1e1e24',5:'#74747e',7:'#e8302c'},skin:0xc8a890,gun:'lmg',f:{s:'b',kx:1.04,ky:.95,cut:'under',hair:'#2a2a30',tip:'#3a3a42',bc:'#2a2a30',iris:'#a04030',eye:[-.02,.0082,.005,.9],brow:[1.7,-.003,-.001,1.2],calm:[-.5,0,1,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.1,nz:-.0045,mw:-.1}},gc:0xe8302c},
],
12:[
 {b:'u',on:'js lp jk stand sco',w:.95,h:1.02,tint:{1:'#1c1828',2:'#14101c',3:'#14101c',4:'#121018',7:'#d81838'},skin:0xe8d2ca,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'spikyw',hair:'#e4e0f0',tip:'#ffffff',bc:'#9a96a8',iris:'#e02848',eye:[.06,.0092,.0042,.94],brow:[.7,-.001,.004,.7],calm:[-.2,0,.5,.24],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:-.06,cw:-.12,nz:-.0045,ew:.12,et:.04}},head:b=>FGear.veil(b,0x1d1828)},
 {b:'x',on:'bl bc jk js lp pt sco',w:.9,h:.99,tint:{1:'#1c1828',2:'#14101c',3:'#14101c',4:'#121018',7:'#d81838'},skin:0xf4dcd4,gun:'smg',f:{s:'w',kx:1.05,ky:.95,cut:'ponyf2_a',hair:'#e8e4f4',tip:'#ff9ab0',bc:'#e8e4f4',iris:'#f03a58',eye:[.05,.013,.0052,1.2],brow:[.7,0,.005,.8],calm:[-.2,0,.4,.14],lash:[1.1,1.05,0,0],skin:[.4,.1,0,0],t:{cut:'pony_a',hair:'#e8e4f4',iris:'#f03a58',eye:[-.0008,.95,.78,.003],brow:[-.0008,-.001,.85],k:1.08,n:{r:.1},g:{jw:-.03,ch:.003},sh:[3,0,.006],tip:'#ff9ab0',tie:0xd81838},g:{jw:-.02}},head:b=>FGear.veil(b,0x1d1828)},
],
13:[
 {b:'u',on:'js lp co stand sco',w:.99,h:1.06,tint:{1:'#ece8f0',2:'#1a1018',3:'#1a1018',4:'#141016',7:'#b81030'},skin:0xffdcc8,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'back2',hair:'#1d141c',tip:'#3a2430',bc:'#1d141c',iris:'#e02848',eye:[.03,.0086,.0044,.94],brow:[.8,0,.002,.8],calm:[-.2,0,.5,.3],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:-.04,nz:-.006,nw:-.4}},head:(b,g)=>FGear.men(b,g)},
],
14:[
 {b:'u',on:'js lp co stand sco',w:.97,h:1.07,tint:{1:'#241d38',2:'#120e1c',3:'#120e1c',4:'#100d16',7:'#7a42e8'},skin:0xe0cad6,gun:'smg',f:{s:'b',kx:1.04,ky:.95,cut:'under_l',hair:'#16121f',tip:'#5a34a8',bc:'#16121f',iris:'#b07aff',eye:[.06,.0092,.0042,.94],brow:[.7,-.001,.004,.6],calm:[-.3,0,.5,.3],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:-.08,cw:-.14,nz:-.004,hl:.06,ck:.06,ew:.1,et:.05}},head:b=>{FGear.fedora(b,0x241d38,0x8a52f0);FGear.veil(b,0x181326);}},
],
15:[
 {b:'y',on:'vest plt helm vis pad brace thp hipp',w:1.17,h:1.04,tint:{1:'#6a1a28',2:'#241418',3:'#2c161c',4:'#1a1014',5:'#d0a040',7:'#f0b840'},skin:0xb07c60,gun:'lmg',f:{s:'b',kx:1.04,ky:.95,cut:'under_b',hair:'#1c1014',tip:'#3a2226',bc:'#1c1014',iris:'#c08030',eye:[-.02,.0082,.005,.9],brow:[1.8,-.003,-.001,1.3],calm:[-.4,0,.9,.18],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:2,g:{cz:.002,jw:.24,cw:.36,nw:.5,nz:.002,mw:.2}},gc:0xf0b840},
],
16:[
 {b:'x',on:'bl bc jk js lp pt sco',w:.88,h:.97,tint:{1:'#d82a80',2:'#241a30',3:'#f4e6ee',4:'#1c1624',7:'#f0c43c'},skin:0xffdcc8,gun:'pistol',f:{s:'w',kx:1.05,ky:.95,cut:'twin',hair:'#4a2a5e',tip:'#ff7ab8',bc:'#4a2a5e',iris:'#f0509a',eye:[.05,.013,.0052,1.2],brow:[.7,0,.005,.8],calm:[-.2,0,.4,.14],lash:[1.1,1.05,0,0],skin:[.4,.1,0,0],t:{cut:'twinl_d',hair:'#4a2a5e',iris:'#f0509a',eye:[.0004,1.03,.98,.001],brow:[.0006,.001,.9],k:1.12,n:{r:.4},g:{jw:-.01,ck:.03,ch:-.005,cw:-.06},sh:[3,0,.006],tip:'#ff7ab8',tie:0xf0c43c},g:{jw:-.02}},twin:1},
 {b:'u',on:'js lp jk open sco',w:.96,h:1.01,tint:{1:'#d82a80',2:'#241a30',3:'#f4e6ee',4:'#1c1624',7:'#f0c43c'},skin:0xe2b494,gun:'pistol',f:{s:'b',kx:1.04,ky:.95,cut:'spikyw',hair:'#5a2470',tip:'#e85aa0',bc:'#5a2470',iris:'#e85aa0',eye:[.06,.0092,.0042,.94],brow:[.8,.001,.004,.9],calm:[.3,0,.3,.14],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:-.02,cw:-.06,ew:.12,mw:.1}},twin:1},
],
17:[
 {b:'x',on:'bl bc tie co js lp pt',w:.9,h:.98,tint:{1:'#eef0ec',2:'#3a5a54',3:'#2f8a78',4:'#e0e2de',7:'#2fc89a',5:'#d8dcd8'},skin:0xf8d6c2,gun:'pistol',f:{s:'w',kx:1.05,ky:.95,cut:'bobf_a',hair:'#6a4632',tip:'#9a6a4a',bc:'#6a4632',iris:'#3ab890',eye:[.05,.013,.0052,1.2],brow:[.7,0,.005,.8],calm:[-.2,0,.4,.14],lash:[1.1,1.05,0,0],skin:[.4,.1,0,0],t:{cut:'bob_a',hair:'#6a4632',iris:'#3ab890',eye:[.0003,1.02,.96,-.001],brow:[.001,.002,.9],k:1.12,n:{r:.3},g:{ck:.03,ch:-.004},sh:[3,0,.006],tip:'#9a6a4a'},g:{jw:-.02}},head:b=>FGear.nurse(b,0xf6f8f4,0x2fc89a),body:(A,B)=>FGear.med(A,B)},
 {b:'u',on:'js lp co tie stand',w:.99,h:1.02,tint:{1:'#eef0ec',2:'#3a5a54',3:'#2f8a78',4:'#e0e2de',7:'#2fc89a',5:'#d8dcd8'},skin:0xe4bb9c,gun:'pistol',f:{s:'b',kx:1.04,ky:.95,cut:'part',hair:'#6a4028',tip:'#96643c',bc:'#6a4028',iris:'#3a9a7a',eye:[.03,.0086,.0044,.94],brow:[.9,.001,-.002,1],calm:[.1,0,-.1,.18],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:0,cw:0,nz:.003,ck:.03}},meg:'tgin',body:(A,B)=>FGear.med(A,B)},
],
18:[
 {b:'y',on:'vest tank gas helm pad brace hipp',w:1.12,h:1.02,tint:{1:'#8a3018',2:'#2c2420',3:'#3a2a22',4:'#1c1614',5:'#5a4034',7:'#eca020'},skin:0xc89878,gun:'shot',f:{s:'b',kx:1.04,ky:.95,cut:'under',hair:'#1c1614',tip:'#2c2420',bc:'#1c1614',iris:'#c08040',eye:[-.02,.0082,.005,.9],brow:[1.5,-.002,0,1],calm:[-.4,0,.8,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.1,nz:-.0045}},gc:0xeca020},
],
19:[
 {b:'u',on:'js lp co vf tie stand',w:1.04,h:1.05,tint:{1:'#5a2a9a',2:'#1e1630',3:'#f0e6cc',4:'#17131f',5:'#2c1a50',7:'#e8b23c'},skin:0xf0c8b0,gun:'pistol',f:{s:'b',kx:1.04,ky:.95,cut:'under_b',hair:'#d8d0e4',tip:'#ffffff',bc:'#a39cb0',iris:'#a070f0',eye:[.03,.0086,.0044,.94],brow:[1.1,0,-.001,1.1],calm:[.2,0,.1,.22],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:2,old:.7,g:{cz:.002,jw:.04,cw:.1,nz:.004,nw:.08,mw:.1,ck:.05}},head:b=>FGear.fedora(b,0x3a1a70,0xe8b23c),body:(A,B)=>FGear.flag(A,B)},
],
20:[
 {b:'x',on:'bl bc co js lp pt sco',w:.9,h:1,tint:{1:'#8ab4b8',2:'#4a6a74',3:'#e0f0f2',4:'#36505a',7:'#cfeef2'},skin:0xf6e2da,gun:'smg',f:{s:'w',kx:1.05,ky:.95,cut:'longf_b',hair:'#dceef2',tip:'#8ad0dc',bc:'#dceef2',iris:'#58d0e0',eye:[.05,.013,.0052,1.2],brow:[.7,0,.005,.8],calm:[-.2,0,.4,.14],lash:[1.1,1.05,0,0],skin:[.4,.1,0,0],t:{cut:'long_b',hair:'#dceef2',iris:'#58d0e0',eye:[-.0006,.96,.74,.001],brow:[0,.001,.7],k:1.09,n:{r:.1},g:{jw:-.03,ch:.003,cw:-.05},sh:[3,0,.006],tip:'#8ad0dc'},g:{jw:-.02}},head:b=>FGear.veil(b,0x7fb0b8)},
 {b:'x',on:'bl bc co js lp pt sco',w:.92,h:1.02,tint:{1:'#8ab4b8',2:'#4a6a74',3:'#e0f0f2',4:'#36505a',7:'#cfeef2'},skin:0xe8cabc,gun:'smg',f:{s:'w',kx:1.05,ky:.95,cut:'shortf_d',hair:'#c8e4ea',tip:'#f4ffff',bc:'#c8e4ea',iris:'#a090f0',eye:[.05,.013,.0052,1.2],brow:[.7,0,.005,.8],calm:[-.2,0,.4,.14],lash:[1.1,1.05,0,0],skin:[.4,.1,0,0],t:{cut:'short_d',hair:'#c8e4ea',iris:'#a090f0',eye:[-.001,.93,.7,.003],brow:[-.0008,-.001,.85],k:1.08,n:{r:.1},g:{jw:-.01,ch:.002},sh:[3,0,.006],tip:'#f4ffff'},g:{jw:-.02}},head:b=>FGear.veil(b,0x7fb0b8)},
],
21:[
 {b:'y',on:'vest helm tube gren brace hipp',w:1.09,h:.99,tint:{1:'#6a5a34',2:'#34301e',3:'#3a3c32',4:'#221e14',5:'#4a4426',7:'#e8d440'},skin:0xc89070,gun:'pistol',f:{s:'b',kx:1.04,ky:.95,cut:'under_b',hair:'#3a2a18',tip:'#5a4428',bc:'#3a2a18',iris:'#8a9a4a',eye:[-.02,.0082,.005,.9],brow:[1.5,-.001,-.003,1.3],calm:[-.1,0,.2,.24],lash:[.7,1,0,0],skin:[.1,.1,.1,0],beard:2,g:{cz:.002,jw:.12,cw:.2,nw:.34,nz:.002,mw:.1,ft:.05}}},
],
22:[
 {b:'y',on:'vest plt helm kab pad thp brace hipp',w:1.18,h:1.04,tint:{1:'#1c2c50',2:'#141a2c',3:'#2c4478',4:'#10141f',5:'#e8b030',7:'#e8b030'},skin:0xc8a890,gun:'shot',f:{s:'b',kx:1.04,ky:.95,cut:'under',hair:'#141a2c',tip:'#141a2c',bc:'#141a2c',iris:'#9ad8ff',eye:[-.02,.0082,.005,.9],brow:[1.5,-.002,0,1],calm:[-.4,0,.8,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.1,nz:-.0045}},gc:0xe8b030},
],
23:[
 {b:'u',on:'js lp co open sco',w:1,h:1.05,tint:{1:'#20242e',2:'#dcd8d0',3:'#ece8de',4:'#17181e',7:'#b81c34'},skin:0xf0ccb2,gun:'sword',f:{s:'b',kx:1.04,ky:.95,cut:'ponyf2_c',hair:'#15151b',tip:'#3a3a4a',bc:'#15151b',iris:'#c83a4a',eye:[.06,.0092,.0042,.94],brow:[1.1,-.002,.003,1],calm:[-.3,0,.3,.24],lash:[.7,1,0,0],skin:[.1,.1,.1,0],scar:1,g:{cz:.002,jw:0,cw:0,ch:.002,nz:.004,ck:.06,ew:.06,et:.03}},body:(A,B)=>FGear.saya(A,B)},
],
24:[
 {b:'y',on:'vest plt oni pad thp brace hipp',w:1.18,h:1.07,tint:{1:'#7a1420',2:'#1a1216',3:'#2a181a',4:'#140e10',5:'#c81824',7:'#f0b838'},skin:0x9a5a48,gun:'lmg',f:{s:'b',kx:1.04,ky:.95,cut:'back2',hair:'#ece4d8',tip:'#ffffff',bc:'#a8a096',iris:'#ffd040',eye:[-.02,.0082,.005,.9],brow:[1.5,0,0,1],calm:[-.4,0,.8,.2],lash:[.7,1,0,0],skin:[.1,.1,.1,0],g:{cz:.002,jw:.1,nz:-.006,nw:-.4}},gc:0xf0b838},
],
};
// ---- ここまで ----
const FGear = {
  // 頭の面の上の点。t 横の角度、y 高さ、o 浮き
  on: (t, y, o) => Kao.at(t, y, new V3(), o, 1),
  // つばの広い帽子。c 色、band 帯
  fedora(b, c, band) {
    const P = (t, r, y) => new V3(Math.sin(t) * r * .95, y - .013 + .017 * Math.cos(t), -.008 + Math.cos(t) * r * 1.09), T = u => u * 6.2832 - 3.1416, dk = new THREE.Color(c).multiplyScalar(.7).getHex(), bend = (t, v) => .010 * Math.cos(2 * t) * -v - .012 * v * v * Math.max(0, Math.cos(t)) + .008 * v * v;
    for (const [o, f, k] of [[0, 0, c], [-.004, 1, dk]]) b(THAT.grid((u, v) => { const t = T(u), r = lerp(.091, .176, v); return P(t, r, .166 + o + bend(t, v) * 1.4); }, 40, 5), k, null, f);
    b(THAT.grid((u, v) => { const t = T(u); return P(t, .176 + .003 * Math.sin(v * 3.14), .166 + bend(t, 1) * 1.4 - .004 * v); }, 40, 2), dk);
    b(THAT.grid((u, v) => { const t = T(u), q = Math.min(1, v / .72), r = v < .72 ? lerp(.0935 + .0075 * Math.max(0, Math.cos(t)) ** .5, .078 - .006 * Math.max(0, Math.cos(t)), q) : lerp(.078, 0, (v - .72) / .28), y = v < .72 ? lerp(.164, .262, q) : .262 - .018 * smooth(.72, 1, v) * (1 - .3 * Math.abs(Math.sin(t))); return P(t, r, y + .010 * Math.cos(t) * q); }, 40, 11), c);
    b(THAT.grid((u, v) => { const t = T(u); return P(t, lerp(.0955, .0932, v) + .0075 * Math.max(0, Math.cos(t)) ** .5, lerp(.166, .196, v)); }, 40, 1), band);
  },
  // 鼻から下をおおう布と、首の後ろの結び目
  veil(b, c) { const dk = new THREE.Color(c).multiplyScalar(.7).getHex(); b(THAT.grid((u, v) => { const t = lerp(-2.2, 2.2, u), a = Math.abs(t), hi = .079 - .012 * smooth(.5, 1.8, a) + .008 * Math.exp(-((t / .28) ** 2)), y = lerp(-.020, hi, v), p = this.on(t, Math.max(y, .002), .0065 + .006 * Math.exp(-(((y - .03) / .04) ** 2)) * Math.exp(-((t / .7) ** 2)) + .010 * Math.exp(-(((y - .062) / .02) ** 2)) * Math.exp(-((t / .22) ** 2)) + .0014 * Math.sin(y * 330 + a * 3)); p.y = y; return p; }, 44, 14), c, null, 0); b(THAT.grid((u, v) => { const t = lerp(2.1, 4.183, u), p = this.on(t, lerp(.050, .066, v), .0050); return p; }, 16, 1), dk); },
  // 白い面。切れ長の目の穴と、赤い線
  men(b, g) {
    const at = (t, y, o) => { const p = this.on(t, clamp(y, .002, .19), .0085 + o + .015 * Math.exp(-((t / .15) ** 2) - (((y - .070) / .015) ** 2)) + .006 * Math.exp(-((t / .10) ** 2) - (((y - .092) / .022) ** 2)) + .003 * Math.exp(-((t / .30) ** 2) - (((y - .038) / .009) ** 2))); p.y = y; return p; }, patch = (f, n, m) => THAT.grid((u, v) => { const [t, y] = f(u, v); return at(t, y, .0012); }, n, m);
    g(THAT.grid((u, v) => { const t = lerp(-1.32, 1.32, u), a = Math.abs(t), y = lerp(-.014 + .030 * smooth(.45, 1.32, a), .182 - .014 * smooth(.6, 1.32, a), v); return at(t, y, 0); }, 48, 32), 0xf4f0f4);
    for (const s of [1, -1]) {
      const K = u => s > 0 ? u : 1 - u; b(patch((u, v) => { const k = K(u); return [s * lerp(.17, .62, k), .0985 + .010 * k + (v - .5) * .0085 * Math.sin(Math.PI * Math.min(1, k * .92 + .06)) ** .7]; }, 12, 2), 0x120a10); b(patch((u, v) => { const k = K(u); return [s * lerp(.16, .66, k), .122 + .012 * Math.sin(k * 2.4) + (v - .5) * .0045 * (1 - k * .7)]; }, 12, 1), 0x2a1a22);
      b(patch((u, v) => { const k = K(u); return [s * (.42 + (k - .5) * .055 * v + .05 * (1 - v)), lerp(.030, .084, v)]; }, 2, 12), 0xc81434);
    }
    b(patch((u, v) => { const t = lerp(-.24, .24, u); return [t, .0385 + (v - .5) * .0032 * (1 - (t / .24) ** 2)]; }, 14, 1), 0xb01430); b(patch((u, v) => [(u - .5) * .05 * v, lerp(.136, .172, v)], 2, 8), 0xc81434);
  },
  // 衛生兵の箱型の背負い袋
  med(A, B) { A(B.chest, rbox(.27, .33, .125, .035), xf(0, .235, -.205), 0x2f8a78); A(B.chest, rbox(.20, .12, .035, .014), xf(0, .150, -.275), 0x277464); A(B.chest, Box(.110, .032, .006), xf(0, .305, -.270), 0xf6f8f4); A(B.chest, Box(.032, .110, .006), xf(0, .305, -.271), 0xf6f8f4); for (const s of [1, -1]) A(B.chest, Cyl(.030, .030, .20, 12), xf(s * .158, .19, -.20), 0xe8ecea, KD.gloss); A(B.hips, rbox(.05, .11, .10, .014), xf(.185, -.02, .03, 0, .1), 0x2f8a78, KD.leather); },
  // 号令役の旗。背中に差す
  flag(A, B) {
    A(B.chest, Cyl(.0105, .0125, 1.30, 10), xf(-.115, .62, -.165, 0, 0, .035), 0xd8b25c, KD.metal); A(B.chest, new THREE.ConeGeometry(.022, .085, 8), xf(-.139, 1.31, -.165), 0xe8c468, KD.metal); A(B.chest, limb([-.134, 1.215, -.165], [.335, 1.215, -.165], .0065, .0065, 7), null, 0xd8b25c, KD.metal);
    const both = (g, c) => { const I = [...g.index.array]; for (let i = 0; i < g.index.count; i += 3) I.push(I[i + 1], I[i], I[i + 2]); g.setIndex(I); A(B.chest, g, null, c); }, z = (x, y, o) => { const U = (x + .128) / .448, V = (1.21 - y) / .61; return -.165 + .016 * Math.sin(U * 7 + V * 4) * Math.min(1, V * 2 + .2) + o; }, P = (x, y, o) => new V3(x, y, z(x, y, o)), f = (y0, y1, x0, x1, c, o) => both(THAT.grid((u, v) => P(lerp(x0, x1, u), lerp(y0, y1, v), o), 22, y0 - y1 > .2 ? 14 : 1), c);
    f(1.21, .60, -.128, .320, 0xe8b23c, 0); for (const o of [.004, -.004]) { f(1.17, 1.145, -.105, .297, 0x5a2a9a, o); f(.70, .675, -.105, .297, 0x5a2a9a, o); both(THAT.grid((u, v) => { const a = u * 6.2832, r = lerp(.062, .098, v); return P(.096 + Math.sin(a) * r, .92 + Math.cos(a) * r, o); }, 30, 1), 0x5a2a9a); }
  },
  // 腰に差した鞘
  saya(A, B) { const a = [.185, .055, .165], b = [.225, -.105, -.560], q = k => a.map((v, i) => lerp(v, b[i], k)); A(B.hips, limb(a, b, .0185, .0140, 12), null, 0x15151b, KD.gloss); A(B.hips, limb(a, q(.035), .0205, .0204, 12), null, 0xd8a838, KD.metal); A(B.hips, limb(q(.94), b, .0165, .0150, 12), null, 0xd8a838, KD.metal); for (const k of [.18, .22]) A(B.hips, limb(q(k), q(k + .02), .0205, .0204, 10), null, 0xb81c34); },
  // はちまき、ひたいの布
  hachi(b, c) { b(THAT.grid((u, v) => { const t = u * 6.2832 - 3.1416, y = lerp(.146, .172, v) - .016 * smooth(1, 3, Math.abs(t)); const p = THAT.P(t, 0, .0145 + .0015 * Math.sin(v * 3.14)); p.y = y; return p; }, 44, 2), c); },
  // 看護の帽子
  nurse(b, c, m) {
    const at = (t, v) => { const e = lerp(.50, .30, smooth(.5, 1.25, Math.abs(t))), p = THAT.P(t, e, lerp(.021, .008, smooth(.6, 1.25, Math.abs(t)))), h = .046 * Math.cos(t * .85); p.x *= 1 + .05 * v; p.z = p.z * (1 + .02 * v); p.y += h * v; return p; }, G = (f, n, k) => b(THAT.grid(f, n, k), c, null, 2), T = u => lerp(-1.25, 1.25, u);
    G((u, v) => at(T(u), v), 28, 3); G((u, v) => { const a = at(T(u), 1), q = new V3(a.x * .86, .237 - .9 * a.x * a.x / .1, -.030 - .02 * Math.cos(T(u))); return a.lerp(q, v).add(new V3(0, .006 * Math.sin(v * 3.1416), 0)); }, 28, 5);
    b(THAT.grid((u, v) => { const p = at(T(u), lerp(.80, .92, v)); p.x *= 1.012; p.z += .0012; return p; }, 28, 1), m, null, 2); const o = at(0, .42); for (const [w, h] of [[.024, .0078], [.0078, .024]]) b(new THREE.BoxGeometry(w, h, .003), m, xf(0, o.y, o.z + .0012, -.03));
  },
};
// 銃。前が +Z
const FGUN = {
  smg(z, g) { const M = 0x1c1c22, S = 0x4a4c56; z(.0115, .10, .008, -.34, S); z(.0215, .15, .008, -.44, 0x26262c); g(prof([[-.13, -.034], [.20, -.034], [.255, -.018], [.255, .032], [.05, .040], [-.13, .036]], .044, .006), null, M); g(Box(.020, .010, .30), xf(0, .045, -.10), S); g(prof([[.055, -.03], [.102, -.03], [.112, -.215], [.070, -.222]], .027, .004), null, S); g(prof([[-.05, -.03], [-.012, -.03], [-.045, -.128], [-.088, -.118]], .030, .006), null, M); g(prof([[-.12, .028], [-.31, .020], [-.325, -.082], [-.300, -.082], [-.278, .000], [-.12, .006]], .022, .004), null, S); g(prof([[.15, -.034], [.182, -.034], [.176, -.112], [.146, -.112]], .028, .006), null, M); g(rbox(.026, .032, .070, .006), xf(0, .064, -.06), M); z(.0095, .006, .066, -.098, 0xff5040); },
  long(z, g, c) { const M = 0x1c1d22, S = 0x474a54; z(.0115, .60, .012, -.62, S); z(.0190, .085, .012, -.94, 0x26262c); g(prof([[-.10, -.036], [.17, -.036], [.36, -.020], [.36, .026], [-.10, .036]], .046, .006), null, 0x3a4632); g(prof([[-.08, .026], [-.37, .012], [-.385, -.100], [-.335, -.100], [-.200, -.040], [-.08, -.032]], .038, .006), null, 0x3a4632); g(prof([[-.05, -.03], [-.012, -.03], [-.045, -.128], [-.088, -.118]], .030, .006), null, M); g(Box(.030, .062, .072), xf(0, -.058, -.10), M); z(.0205, .24, .084, -.07, M, 16); z(.0275, .070, .084, -.215, M, 16); z(.0240, .004, .084, -.252, c, 16); z(.0235, .040, .084, .055, M, 16); for (const y of [-.02, -.12]) g(Box(.016, .034, .024), xf(0, .054, y), S); g(new THREE.CylinderGeometry(.0085, .0085, .028, 8), xf(0, .110, -.07), S); for (const s of [1, -1]) g(limb([s * .006, -.012, -.44], [s * .030, -.115, -.50], .0052, .0040, 6), null, S); },
  shot(z, g, c) { const M = 0x1c1c22, S = 0x4c4e58, W = 0x7a4326; z(.0165, .44, .016, -.38, S); z(.0145, .36, -.016, -.34, M); z(.0290, .150, -.014, -.33, W); for (let i = 0; i < 4; i++) z(.0300, .008, -.014, -.28 - i * .032, 0x4e2a18); g(prof([[-.13, -.038], [.15, -.038], [.17, -.02], [.17, .038], [-.10, .038]], .052, .008), null, M); g(prof([[-.05, -.03], [-.012, -.03], [-.045, -.128], [-.088, -.118]], .032, .006), null, W); g(prof([[-.10, .026], [-.35, .004], [-.362, -.104], [-.320, -.104], [-.10, -.032]], .038, .006), null, W); for (let i = 0; i < 4; i++) g(new THREE.CylinderGeometry(.0095, .0095, .052, 8), xf(.034, .004, .035 - i * .025), c); },
  lmg(z, g, c) { const M = 0x1e1e24, S = 0x4a4c56; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; g(CylZ(.0095, .0095, .46, 8), xf(Math.cos(a) * .017, .014 + Math.sin(a) * .017, -.46), S); } for (const p of [-.30, -.46, -.62]) z(.0345, .018, .014, p, M, 14); z(.0325, .05, .014, -.69, 0x26262c, 14); g(prof([[-.14, -.046], [.22, -.046], [.24, -.02], [.24, .050], [-.14, .050]], .072, .010), null, M); g(rbox(.105, .125, .125, .018), xf(-.028, -.100, -.075), c); g(Box(.110, .012, .130), xf(-.028, -.048, -.075), M); g(prof([[-.05, -.03], [-.012, -.03], [-.045, -.128], [-.088, -.118]], .034, .006), null, M); g(prof([[-.13, .034], [-.33, .018], [-.345, -.095], [-.300, -.095], [-.13, -.036]], .044, .008), null, M); g(limb([0, .052, -.02], [0, .105, -.05], .008, .008, 7), null, S); g(limb([0, .105, -.05], [0, .105, -.18], .010, .010, 8), null, M); g(limb([0, .105, -.18], [0, .052, -.21], .008, .008, 7), null, S); g(prof([[.15, -.034], [.182, -.034], [.176, -.112], [.146, -.112]], .030, .006), null, M); },
  pistol(z, g) { const M = 0x1c1c22, S = 0xa4a8b6; g(prof([[-.035, -.010], [.185, -.010], [.190, .030], [-.030, .034]], .030, .005), null, S); g(prof([[-.030, -.026], [.165, -.026], [.165, -.010], [-.030, -.010]], .026, .004), null, M); g(prof([[-.030, -.022], [.020, -.022], [-.010, -.118], [-.056, -.112]], .028, .006), null, M); z(.0075, .03, .012, -.200, M); g(Box(.006, .010, .008), xf(0, .038, -.172), M); g(limb([0, -.028, -.030], [0, -.052, -.052], .0035, .0035, 5), null, M); g(limb([0, -.052, -.052], [0, -.028, -.075], .0035, .0035, 5), null, M); },
  sword(z, g) { g(CylZ(.0135, .0150, .25, 12), xf(0, 0, .03), 0x1a1a20); for (let i = 0; i < 6; i++) g(CylZ(.0160, .0160, .008, 8), xf(0, 0, .13 - i * .036), i % 2 ? 0xc8203a : 0xe8e0d0); g(CylZ(.0440, .0440, .010, 20), xf(0, 0, -.105), 0xd8a838); g(CylZ(.0165, .0165, .024, 12), xf(0, 0, -.120), 0xe8c060); g(prof([[.13, -.016], [.70, -.004], [1.00, .012], [1.10, .042], [.98, .040], [.70, .028], [.13, .018]], .0085, .0030), null, 0xeef2fc); g(prof([[.13, -.017], [.70, -.006], [1.00, .010], [1.06, .022], [.98, .016], [.70, .003], [.13, -.008]], .0050, .0015), null, 0xffffff); },
};
const FBod = {
  T: FBODY, ready: false, bad: false,
  get on() { return !this.bad && WBody.on && Town.on; },
  want() { return this.w ||= Town.want().then(() => WBody.load('wy')).then(() => { this.ready = Town.ready; }).catch(e => { console.warn('foe', e); this.bad = true; }); },
  // 種類 v の、i 番目の人の見た目
  look(v, i) { const L = this.T[v]; if (!L) return null; const n = L[i % L.length]; return n.L ||= { gun: n.gun, h: n.h || 1, n }; },
  get gT() { return this._gT ||= WBody.grip(-.10, -.34, .93, 1, 0, 0); }, // 左手で握る向き
  // 盾、二丁、刀の、左手の位置（下ろしたとき、構えたとき）
  SH: { lh: [[.095, .165, .235], [.095, .165, .235]] }, TW: { lh: [[.150, .075, .175], [.065, .345, .385]] }, SW: { rel: [.006, -.1505, -.1515], tilt: -.42, own: 1 },
  has(v) { return this.on && this.ready && !!this.T[v]; },
  // 遠くの髪形。近くの髪の形に近い、かたまりを選ぶ
  FC: [[/^twin/, 'twin2'], [/^(bobf|shortf)/, 'bobx'], [/^(longf|longr|under_l)/, 'long'], [/^pony/, 'pony'], [/^bun/, 'bun'], [/^spiky/, 'spiky']],
  // 頭の飾り、体の飾り、銃を1つの形にまとめる。骨ごとに自分の座標で置くので、骨の初めの位置は要らない
  gear(L) {
    if (L.G) return L.G; const n = L.n, b = new Builder(), k = BONE, H = n.f.t ? [1.40, 1.13, 1.24] : [1, 1, 1], hm = new THREE.Matrix4().makeTranslation(0, .034 + (n.f.t ? -.002 : 0), .012).multiply(new THREE.Matrix4().makeScale(1.14 * H[0], 1.14 * H[1], 1.14 * H[2]));
    const put = (bone, M, kd = KD.cloth) => (g, c, m, side) => { if (side) { const I = [...g.index.array]; if (side === 2) for (let i = 0; i < g.index.count; i += 3) I.push(I[i + 1], I[i], I[i + 2]); else for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); if (side === 1) g.computeVertexNormals(); } const q = m ? m.clone() : new THREE.Matrix4(); b.add('m', g, M ? q.premultiply(M) : q, c, bone, kd); };
    if (n.head || n.body) Kao.init(); n.head?.(put(k.head, hm), put(k.head, hm, KD.gloss)); n.body?.((bn, g, m, c, kd = KD.cloth) => b.add('m', g, m, c, bn, kd), k);
    const gun = (bone, M) => { const add = (g, m, c) => b.add('m', g, (M ? M.clone() : n.gun === 'sword' ? new THREE.Matrix4().makeTranslation(0, -.109, -.031).multiply(new THREE.Matrix4().makeRotationX(-1.19)) : new THREE.Matrix4()).multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(m || new THREE.Matrix4()), c, bone, KD.metal); FGUN[n.gun]((r, l, y, p, c, s = 12) => add(CylZ(r, r, l, s), xf(0, y, p), c), add, n.gc || 0xffc84a); }; gun(k.gun); if (n.twin) gun(14, new THREE.Matrix4().makeRotationFromQuaternion(this.gT.clone().invert()).multiply(new THREE.Matrix4().makeTranslation(-.012, .062, .118)));
    return L.G = b.geometry('m', 1.6, true);
  },
  // 遠くの頭と飾りを1つにする
  far(L) {
    if (L.FG) return L.FG; const n = L.n, f = { ...n.f, cut: this.FC.find(q => q[0].test(n.f.cut))?.[1] || n.f.cut }, I = new THREE.Matrix4(), a = WKao.far({ skin: n.skin, f }, I, I).toNonIndexed(), b = this.gear(L), o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color', 'uv', 'kd', 'skinIndex', 'skinWeight']) { const p = a.attributes[k], q = b.attributes[k], z = q.itemSize, A = new Float32Array((p.count + q.count) * z), nm = k === 'skinWeight'; for (let i = 0; i < p.count; i++) for (let j = 0; j < z; j++) A[i * z + j] = nm ? p.array[i * z + j] / 255 : p.array[i * p.itemSize + j]; for (let i = 0, c = p.count * z; i < q.count * z; i++) A[c + i] = q.normalized && nm ? q.array[i] / 255 : q.array[i]; const u8 = k[0] === 's'; o.setAttribute(k, u8 ? new THREE.BufferAttribute(Uint8Array.from(A, v => nm ? Math.round(v * 255) : v), z, nm) : new THREE.BufferAttribute(A, z)); } o.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2); return L.FG = o;
  },
  // コートの腰まわりを、少しふくらませる。走るときに、太ももが布を抜けないように
  puff(n, lods) {
    if (n.b !== 'x' && n.b !== 'u' || !n.on.split(' ').includes('co')) return; for (const L of lods) L.forEach((g, f) => { if (!g.userData.puff) { g.userData.puff = 1; const D = WBody.D['w' + n.b].lod[f], P = g.attributes.position, N = g.attributes.normal, V = new Set(); for (const [q, a, c] of D.rng) if (q === 'co') for (let i = a; i < a + c; i++) V.add(D.ix[i]); for (const i of V) { const y = P.getY(i), k = (n.b === 'x' ? .036 : .014) * smooth(.45, .74, y) * (1 - smooth(.94, 1.10, y)); if (k > 0) P.setXYZ(i, P.getX(i) + N.getX(i) * k, y, P.getZ(i) + N.getZ(i) * k); } P.needsUpdate = true; } });
  },
  // 敵 e のための体。骨は e の物を使い、手首の2本だけ足す
  make(e, v, i) {
    const id = v + '_' + i, C = e.fb ||= {}; if (C[id]) return C[id]; const old = Object.keys(C); if (old.length > 5) { const q = old.find(x => C[x] !== e.nb), z = C[q]; for (const m of [z.mesh, z.gm, z.fm, z.line]) m?.skeleton.dispose(); delete C[q]; } const L = this.look(v, i), n = L.n, k = BONE, B0 = e.bones.slice(0, 14), hs = B0[k.head].scale.clone(), hp = B0[k.head].position.clone(), root = new THREE.Group(), no = { removeFromParent() {} }, u = { look: { ...L, gun: null }, bones: B0, root, mesh: no, face: no, seen() {} };
    u.look = Object.assign(Object.create(L), { gun: null }); WBody.wear(u); L.mat ||= u.look.mat; L.farG ||= u.look.farG; const h = B0[k.head]; h.remove(u.head); root.remove(u.fhead); const wr = [B0[14], B0[15]]; wr.forEach(q => q.removeFromParent());
    const ws = h.scale.clone(); ws.x *= n.f.kx || 1; ws.y *= n.f.ky || 1; h.scale.copy(hs); h.position.copy(hp);
    if (n.meg) { const g = Kao.glass(n.meg); g.scale.set(1.05, 1, 1); g.position.z = .0015; u.head.add(g); }
    this.puff(n, u.lods); const id16 = B0.map(() => new THREE.Matrix4()), mk = g => { const m = new THREE.SkinnedMesh(g, WBody.dim); m.bind(new THREE.Skeleton(B0, id16), new THREE.Matrix4()); m.frustumCulled = false; m.boundingSphere = u.mesh.boundingSphere; m.receiveShadow = m.castShadow = true; return m; };
    const b = C[id] = { v, L, mz: { smg: .53, long: .98, shot: .61, lmg: .72, pistol: .22 }[n.gun], bones: B0, wr, mesh: u.mesh, lods: u.lods, head: u.head, U: u.U, hs: ws, rig: { ...u.rig, hd: [0, n.b === 'x' ? .430 : .444, 0] }, sc: u.scl, w: root.scale.clone(), ax: n.b === 'x' ? .206 : .222, gm: mk(this.gear(L)), fm: mk(this.far(L)), tk: !!n.f.t };
    if (b.tk) { const q = { head: u.head, fhead: { visible: false }, look: L, U: u.U, rig: b.rig, bones: B0 }; TKao.on(q, n); b.U = q.U; b.head = q.head; b.mU = q.mU; b.tkp = q; b.rig.st = .072; } else if (b.U.hS) b.U.hS.value.copy(b.U.hA.value).multiplyScalar(.45).addScalar(.012); // 髪のつやは、髪と同じ色みにする
    b.fm.castShadow = false; b.mesh.add(b.gm, b.fm); Aim.dress(b); return b;
  },
  // 体を取り替える。b が null なら、今までの体に戻す
  use(e, b) {
    const k = BONE, O = e.fb0 ||= { mesh: e.mesh, line: e.line, bones: e.bones, hs: e.bones[k.head].scale.clone(), hp: e.bones[k.head].position.clone() }, was = e.nb; if (was === b) return; const B = O.bones;
    if (was) { was.wr.forEach(q => q.removeFromParent()); was.head.removeFromParent(); } const N = b || O; e.mesh.removeFromParent(); e.root.add(N.mesh); for (const i of [0, 1, k.thl, k.thr]) N.mesh.add(B[i]); e.mesh = N.mesh; e.line = N.line; e.bones = N.bones; e.nb = b; B[k.head].scale.copy(N.hs); B[k.head].position.copy(O.hp);
    for (const f of ['pose', 'pose2']) delete e[f]; if (!b) { e.root.scale.set(1, 1, 1); return; }
    B[k.fal].add(b.wr[0]); B[k.far].add(b.wr[1]); B[k.head].add(b.head); Object.assign(e, { rig: b.rig, look: b.L, ax: b.ax, own: 1, armed: true, nod: 0, turn: 0, reach: 0, hl: 0, sit: 0, y0: 0, post: 'idle', toe: b.tk ? -.02 : .17, mU: b.mU, U: b.U, pose: this.pose, pose2: Fighter.prototype.pose2, nbk: rand(1, 4), kb: 1, fno: rand(20) });
  },
  // 種類と大きさを決めたあとに呼ぶ
  dress(e, v) {
    if (!this.has(v)) return; const L = this.T[v], b = this.make(e, v, e.boss ? 0 : ((e.gen || 0) + G.enemies.indexOf(e) + 1) % L.length), s = e.root.scale.x; this.use(e, b); e.root.scale.set(b.w.x * s, b.w.y * s, b.w.z * s);
  },
  // 絵にするために立たせる
  stand(e, v, i) {
    if (!e.line) Aim.dress(e); Object.assign(e, { alive: true, phase: 0, walk: 0, crouch: 0, aim: 0, aimP: 0, hurt: 0, kick: 0, shp: 0, gen: 0, boss: null, T: GUNNER, lodF: 1 }); this.use(e, null); const b = this.make(e, v, i); this.use(e, b); e.root.scale.copy(b.w); e.p.set(0, 0, 0); e.root.visible = b.mesh.visible = true; b.mesh.geometry = b.lods[1][0]; b.head.visible = b.gm.visible = true; b.fm.visible = b.line.visible = false; this.look2(e);
  },
  pose() {
    const n = this.nb.L.n; this.fo = this.shp > 0 ? FBod.SH : n.twin ? FBod.TW : n.gun === 'sword' ? FBod.SW : null; this.ws = 0; const t = this.hurt; if (this.boss) this.hurt *= .3; this.pose2(); this.hurt = t; FBod.show(this);
  },
  // 近さで形を替える。まばたきと表情も、近くだけ
  show(e) {
    const b = e.nb, P = G.camera.position, z = G.scoped ? .35 : 1, d = Math.hypot(P.x - e.p.x, P.z - e.p.z) * z + (Gfx.q ? 0 : 7), n = e.hn = d < (e.hn ? 13.5 : 12); if (e.lodF) return; b.mesh.geometry = b.lods[1][n && d < 9 ? 0 : 1]; b.head.visible = b.gm.visible = n; b.fm.visible = !n; if (b.tk) { b.tkp.look = b.L; TKao.lod(b.tkp, !n); }
    if (n) this.look2(e);
  },
  // まばたきと表情
  look2(e) {
    const b = e.nb, U = b.U, t = G.time, dt = Math.min(.1, t - (e.ft0 ?? t)); e.ft0 = t; if ((e.nbk -= dt) < 0) { e.nbk = rand(2, 5); e.kb = 0; } e.kb = Math.min(1, e.kb + dt / .2); const bl = e.kb < 1 ? Math.sin(Math.min(1, e.kb * 1.25) * Math.PI) : 0; if (b.tk) { const q = b.tkp; q.mood = e.alive ? e.hurt > .1 ? 'surprise' : 'angry' : 'sad'; q.eb = 1; q.say = 0; TKao.mood(q, 9, 0); if (bl || !e.alive) q.mU.mA.value.multiplyScalar(1 - (e.alive ? bl : .9)); q.mU.hT.value = t; return; } const m = !e.alive ? [-.3, .25, .2, 1] : e.hurt > .1 ? [-.6, .6, 1, .5] : b.L.n.f.calm || [-.4, 0, .8, .2]; U.kS.value = m[0]; U.kM.value = m[1]; U.kW.value = m[2]; U.kB.value = Math.max(m[3], bl); U.kG.value.set(0, 0); U.hL.value.set(0, 0, -Math.min(e.walk, 4) * .004); U.hT.value = t;
  },
};
{
  const dress = Foes.dress, geo = Foes.geo, warm = Foes.warm, off = Foes.off;
  // 新しい体がある種類は、今までの形を作らない
  Foes.geo = function (n) { return FBod.skip && FBod.has(n) ? Enemy.geo.none0 ||= (() => { const b = new Builder(); b.add('m', new THREE.BoxGeometry(.01, .01, .01), null, 0, 0); return b.geometry('m', 1, true); })() : geo.call(this, n); };
  Foes.dress = function (e, wave) { if (e.nb) FBod.use(e, null); FBod.skip = 1; try { dress.call(this, e, wave); } finally { FBod.skip = 0; } if (e.constructor === Enemy) FBod.dress(e, e.boss ? e.boss.geo : e.T.geo ?? e.base ?? 0); };
  // 遊ぶ前に、見た目を1つずつ作っておく
  Foes.warm = function () {
    if (!FBod.on) return warm.call(this); if (!FBod.ready) { FBod.want(); return true; } const e = FBod.wm ||= new Enemy(0, G.bossE.mesh.material), lv = Life.level(), Q = FBod.q ||= Object.keys(FBODY).flatMap(v => FBODY[v].map((_, i) => [+v, i]));
    while (Q.length) { const [v, i] = Q.shift(), T = Object.values(FOES).find(t => t.geo === v); if (T?.req > lv) continue; FBod.make(e, v, i); return true; } FBod.wm = null; return false;
  };
  // 友達の画面の敵も、同じ見た目にする
  const put = Duo.put; Duo.put = function (e, q) { if (!((q[3] | 0) & 1) || e.alive && e.gen === (q[1] | 0)) return put.call(this, e, q); if (e.nb) FBod.use(e, null); FBod.skip = 1; try { put.call(this, e, q); } finally { FBod.skip = 0; } FBod.dress(e, e.boss ? e.boss.geo === 6 ? 0 : e.boss.geo : e.T.geo ?? clamp(q[12] | 0, 0, 2)); if (e.nb) e.pose(0); };
  // 手配書などの顔の絵
  const face = Thumb.face; Thumb.face = function (n) {
    if (!FBod.has(n)) { if (FBod.on) FBod.want(); return face.call(this, n); } const k = 'foe' + n; if (this.img[k]) return this.img[k]; const S = this.stage(), e = this.model2 ||= new Enemy(0, G.bossE.mesh.material); FBod.stand(e, n, 0); e.yaw = n % 2 ? .45 : -.4; e.pose(); S.add(e.root); const y = e.headP.y;
    return this.img[k] = this.shoot(320, 300, a => { const c = new THREE.PerspectiveCamera(27, a, .05, 600); c.position.set(0, y - .02, 1.95); c.lookAt(0, y - .11, 0); Post.render(G.R, S, c); });
  };
}
