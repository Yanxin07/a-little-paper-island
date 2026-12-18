/* PAPER SPEC — 溪边微风
BRIEF: spring creek meadow; calm, natural, no architecture or story tasks.
SUBJECT: an S-shaped stream embraced by layered grassy banks, an open oval paper island.
STOCK: matte cardstock, 0.08-unit edges, quiet fibre 0.55; no gloss.
PALETTE: background #e7e9df; meadow #c6d6b1; crest #d6dfb4; leaf #648b70,
        dark leaf #3f6f60; young leaf #a8b982; water #8ebfc5 / #6a9fae;
        flowers #f1d087 / #d9ada1; ink #635644; shadow #657551.
LIGHT: warm-white key at azimuth -55 / elevation 49; fill 0.28; olive shadows.
LENS: 28deg, pitch 48, focus band .55, blur 9px, island takes priority over macro crop.
FORMAT: responsive desktop 1440x900 and mobile 390x844.
GROUND: printed oval meadow, scalloped paper shore, S creek; low sails for rolling hills.
LAYOUT: central stream; tall botanical groups behind, loose flowers and reeds at banks.
MOTION: hinge rise 1sec stagger .05; idle sway <1deg; orbit -55..55deg; no scaling popups.
LIFE: butterflies, drifting leaves, stream dashes, subtle tree sway.
TYPES: crossed trees; nested hill cards; rock facets; fan grass; flowers on upright cards.
SOUND: no background audio; harness soft fold sounds only on requested unfold.
BANNED: buildings, stations, lamps, glossy water, thick sculpted terrain, identical stamped rows.
QA: test-card, midrise, settled, rotated, sunset, narrow viewport and functional controls.
*/
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import {makeCard,paperMaterial} from 'papercraft/lib/paperkit-3d.js';
import {createHarness} from './harness.js';
import {SEASONS,SEASON_ORDER,AUTUMN_TONES} from './seasons/config.js';
const standardShadowChunk=THREE.ShaderChunk.shadowmap_pars_fragment;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=P2.rng(62411), TAU=Math.PI*2;
// 四季共用一套参数名;初始值 = 春季(基线一致)
const S=SEASONS.spring;
const C={ground:S.ground,grass:S.grass,crest:S.crest,leaf:S.leaf,dark:S.dark,light:S.light,water:S.water,deep:S.deep,cream:'#f1ebd6',ink:S.ink};
const H=createHarness({ground:C.ground,stock:'#f6f7ed',bounds:{x0:-55,x1:55,z0:-48,z1:42},view:{dist:102,pitch:48,fov:28,target:[-10,1,0],closer:1},testView:{dist:40,target:[0,2,0]},autoOpen:false,roam:true,crossTurn:40,
 light:{key:'#fff1d7',keyIntensity:2.8,fill:'#dce8df',fillIntensity:.8,sky:'#eef2db',ground:'#7d917a',skyIntensity:.4,leak:'#657551',mapSize:2048,shadowExtent:40,distance:105,maxPenumbra:1.1},
 lens:{focusBand:.55,ramp:.38,maxBlur:9,nearGain:1.1,farGain:.7,taps:20,exposure:.9,contrast:1.1,tint:[1,1,1],greenDesat:.04,saturation:.9,hazeAmount:0,vignette:.025,grain:.006,ao:.7,aoTint:'#66744a',shadowTint:'#506645',shadowLift:.05,chroma:0},
 moods:{sunset:{key:'#ffcd9c',ki:3.1,dir:[-.9,.48,.48],fill:'#bbc8df',fi:.85,sky:'#eed8c0',skyG:'#889279',si:.45,leak:'#87664e',post:{exposure:.88,tint:[1.01,1,.99],saturation:.94,hazeAmount:0,shadowTint:'#686349'}}}});
const canvas=H.renderer.domElement;canvas.setAttribute('aria-label','可旋转的三维纸艺自然小岛');canvas.tabIndex=0;
const creek=z=>1.6+3.8*Math.sin(z*.19)+1.2*Math.sin(z*.36);
const outline=Array.from({length:120},(_,i)=>{const a=i/120*TAU,k=1+.025*Math.sin(a*7)+.018*Math.cos(a*11);return [27*Math.cos(a)*k,18*Math.sin(a)*k];});
const ellipse=(cx,cy,rx,ry,n=32)=>Array.from({length:n},(_,i)=>[cx+rx*Math.cos(i/n*TAU),cy+ry*Math.sin(i/n*TAU)]);
const stockContext=H.paper.sheet.getContext('2d');stockContext.fillStyle='rgba(250,251,242,.65)';stockContext.fillRect(0,0,H.paper.sheet.width,H.paper.sheet.height);
const groundSheet=H.printGround(t=>{const {g,X,Z,ppu,torn,water,band,rnd:r}=t;
 torn(outline.map(([x,z])=>[x*1.025,z*1.025+.28]),'#cbd0be','#d8dccd');
 torn(outline,C.grass,'#e3e8d3');
 for(let i=0;i<14;i++){const x=(r()-.5)*45,z=(r()-.5)*28;if(Math.abs(x-creek(z))<4)continue;torn(ellipse(x,z,2+r()*4,1+r()*2),'rgba(166,190,140,0.25)','rgba(210,223,185,0.25)');}
 const stream=band(creek,z=>1.65+.3*Math.cos(z*.3),-17.7,17.7);water(stream,{rimPts:band(creek,()=>2.2,-17.8,17.8),deepPts:band(creek,()=>.7,-17.7,17.7),colors:[C.water,C.deep],rim:'#e1dfbc',flow:Math.PI/2,density:.5,markColor:'rgba(237,245,225,.65)'});
 for(let i=0;i<1900;i++){const x=(r()-.5)*52,z=(r()-.5)*34;if(x*x/660+z*z/280>.94||Math.abs(x-creek(z))<2.7)continue;g.fillStyle=i%5===0?'#e4e7bd':'#abc294';g.beginPath();g.ellipse(X(x),Z(z),(.03+r()*.08)*ppu,(.03+r()*.12)*ppu,r()*3,0,TAU);g.fill();}
},{ppu:18});
groundSheet.material.normalScale.set(.10,.10);
/* 四季地面:一次性生成 4 张 ground canvas(材质 map 缓存),切换时换 map,对象数量恒定。 */
const groundCanvases={};
function paintGroundCanvas(sk){
  const S=SEASONS[sk],ppu=18,G=H.bounds,gw=G.x1-G.x0,gd=G.z1-G.z0,W=Math.round(gw*ppu),HH=Math.round(gd*ppu);
  const c=document.createElement('canvas');c.width=W;c.height=HH;
  const g=c.getContext('2d');g.fillStyle=S.ground;g.fillRect(0,0,W,HH);
  const X=x=>(x-G.x0)*ppu,Z=z=>(z-G.z0)*ppu;
  const r=P2.rng(20);
  const torn=(pts,fill,fringe='rgba(255,248,230,0.7)')=>{
    const out=[];
    for(let i=0;i<pts.length;i++){
      const [x0,z0]=pts[i],[x1,z1]=pts[(i+1)%pts.length],L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/.18));
      for(let k=0;k<n;k++){const t=k/n,j=(r()-.5)*.12+Math.sin((x0+z0+t*L)*1.7)*.05;out.push([x0+(x1-x0)*t+j,z0+(z1-z0)*t+j]);}
    }
    g.beginPath();out.forEach(([x,z],i)=>(i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z))));g.closePath();
    g.fillStyle=fill;g.fill();g.strokeStyle=fringe;g.lineWidth=.15*ppu;g.stroke();
  };
  const band=(fx,half,z0=G.z0,z1=G.z1)=>{const L=[],R=[];for(let z=z0;z<=z1;z+=.4){const w=half(z),dx=fx(z+.2)-fx(z-.2),n=Math.hypot(dx,.4);L.push([fx(z)-w*.4/n,z+w*dx/n]);R.push([fx(z)+w*.4/n,z-w*dx/n]);}return [...L,...R.reverse()];};
  torn(outline.map(([x,z])=>[x*1.025,z*1.025+.28]),S.ground,'#d8dccd');
  torn(outline,S.grass,S.crest);
  for(let i=0;i<14;i++){const x=(r()-.5)*45,z=(r()-.5)*28;if(Math.abs(x-creek(z))<4)continue;torn(ellipse(x,z,2+r()*4,1+r()*2),P2.rgba(S.grass,.25),P2.rgba(S.crest,.25));}
  // 冬季:断续雪面(大块浅白雪片,露出部分地面),不是整岛刷白
  if(S.snow){for(let i=0;i<26;i++){const x=(r()-.5)*46,z=(r()-.5)*30;if(x*x/640+z*z/260>.92||Math.abs(x-creek(z))<2.6)continue;torn(ellipse(x,z,2.5+r()*5,1.2+r()*2.4),'rgba(238,242,238,0.9)','rgba(246,248,244,0.7)');}}
  const stream=band(creek,z=>1.65+.3*Math.cos(z*.3),-17.7,17.7);
  // 溪水:春季有纸片波纹,冬季加薄冰
  g.save();torn(stream,S.water,'rgba(225,223,188,0.9)');g.restore();
  for(let i=0;i<1900;i++){const x=(r()-.5)*52,z=(r()-.5)*34;if(x*x/660+z*z/280>.94||Math.abs(x-creek(z))<2.7)continue;g.fillStyle=i%5===0?P2.shade(S.grass,.14):P2.shade(S.grass,-.06);g.beginPath();g.ellipse(X(x),Z(z),(.03+r()*.08)*ppu,(.03+r()*.12)*ppu,r()*3,0,TAU);g.fill();}
  if(S.ice){for(let k=0;k<40;k++){const z=(r()-.5)*30,x=creek(z)+(r()-.5)*1.5;g.fillStyle='rgba(200,225,232,.45)';g.beginPath();g.ellipse(X(x),Z(z),ppu*.35,ppu*.18,r()*TAU,0,TAU);g.fill();}}
  return c;
}
function groundTexture(sk){
  if(groundCanvases[sk])return groundCanvases[sk];
  const c=paintGroundCanvas(sk);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=H.renderer.capabilities.getMaxAnisotropy();
  groundCanvases[sk]=tex;return tex;
}
function base(P,col){P.fill(col);P.felt(.55);}
function finish(P){P.rim({width:.045});}
function leaf(ctx,x,y,len,a,w=.32){P2.fillLeaf(ctx,x,y,len,a,w);}
function tree(seed,w=5,h=8,seasonKey='spring'){const r=P2.rng(seed);const crown=P2.shape.cloud(r,{w,h:h*.69,puffs:5,n:80}).map(([x,y])=>[x,y+h*.28]);
 // Cloud contours start at the crown base; let the cut keep a wide trunk to avoid thin spikes.
 const shape=new THREE.Shape();shape.moveTo(-.28,0);shape.lineTo(.28,0);shape.lineTo(.3,h*.27);shape.bezierCurveTo(w*.47,h*.25,w*.6,h*.52,w*.43,h*.64);shape.bezierCurveTo(w*.6,h*.84,w*.2,h*.96,w*.1,h*.9);shape.bezierCurveTo(-w*.08,h*1.05,-w*.43,h*.9,-w*.4,h*.75);shape.bezierCurveTo(-w*.68,h*.68,-w*.5,h*.35,-.3,h*.29);shape.lineTo(-.28,0);
 const cut=shape.getPoints(12).map(p=>[p.x,p.y]);
 const tone=seed%4;
 const paint=(P,sk)=>{const S=SEASONS[sk??seasonKey];
  // 秋季在固定树木之间分配金黄/赭橙/亮黄/暖赭四类;其余季节统一用季节叶色
  const lc=sk==='autumn'?AUTUMN_TONES[tone]:S.leaf;
  const ld=S.light,dk=S.dark;
  base(P,lc);P.layer(ellipse(-w*.07,h*.63,w*.36,h*.28),P2.shade(lc,.17),{depth:.7});P.layer(g=>{g.beginPath();g.moveTo(-.26,0);g.lineTo(.26,0);g.lineTo(.13,h*.78);g.lineTo(-.09,h*.78);g.closePath();g.fill();for(let k=0;k<7;k++){const y=h*(.28+k*.075),sign=k%2?1:-1;g.beginPath();g.moveTo(0,y);g.lineTo(sign*w*.34,y+h*.19);g.lineTo(sign*w*.29,y+h*.20);g.lineTo(0,y+.22);g.fill();}},S.trunk,{depth:.7});
  // 叶冠:三层叶;夏季叶量加倍最饱满
  const N=8*S.leafDensity*(sk==='summer'?2:1);
  for(let tt=0;tt<3;tt++)P.layer(g=>{const r2=P2.rng(seed*41+tt);for(let k=0;k<N;k++){const a=r2()*TAU,rr=Math.sqrt(r2()),x=Math.cos(a)*w*.36*rr,y=h*.62+Math.sin(a)*h*.28*rr;leaf(g,x,y,w*(.13+r2()*.07),r2()*TAU,.38);}},[ld,'#cbd3a0',dk][tt],{depth:.55,shadow:.6});
  // 夏季果实:树冠上点缀暖色小果
  if(S.fruit)P.layer(g=>{const r3=P2.rng(seed*77);for(let k=0;k<6;k++){const a=r3()*TAU,rr=Math.sqrt(r3()),x=Math.cos(a)*w*.30*rr,y=h*.58+Math.sin(a)*h*.24*rr;g.beginPath();g.ellipse(x,y,.075,.075,0,0,TAU);g.fill();}},'#e0956a',{depth:.6,shadow:.5});
  // 冬季厚雪:大团白雪压在树冠上沿,盖住大半个叶冠
  if(S.snow){
    P.layer(ellipse(-w*.05,h*.74,w*.42,h*.20),'#eef2ee',{depth:.8,shadow:.7});
    P.layer(ellipse(-w*.22,h*.60,w*.22,h*.10),'#f4f6f1',{depth:.7,shadow:.6});
    P.layer(ellipse(w*.16,h*.64,w*.20,h*.09),'#f4f6f1',{depth:.7,shadow:.6});
    P.layer(g=>{const r3=P2.rng(seed*57);for(let k=0;k<7;k++){const a=r3()*TAU,rr=Math.sqrt(r3()),x=Math.cos(a)*w*.28*rr,y=h*.55+Math.sin(a)*h*.20*rr;leaf(g,x,y,w*.12,r3()*TAU,.42);}},'#eef2ee',{depth:.6,shadow:.5});
  }
  finish(P);};
 return {pts:cut,paint};}
const foliage=[];
function put(piece,x,z,opts={}){const h=H.popup(piece.pts,piece.paint,{x,z,res:.8,...opts});if(opts.sway)foliage.push(h);
  // 把 seasonPaint 挂到每个 mesh(主卡 + 侧鳍),让四季切换真正作用于整棵树
  h.pivot.traverse(o=>{if(o.userData&&o.userData.card)o.userData.seasonPaint=piece.paint;});
  return h;}
function hill(x,z,w,h,seed,seasonKey='spring'){for(let i=0;i<3;i++){const pts=P2.shape.hill(P2.rng(seed+i),{w:w-i*.9,h:h-i*.65,bumps:2,n:65});put({pts,paint:(P,sk)=>{const s=SEASONS[sk??seasonKey];const sh=[P2.shade(s.grass,-.14),s.grass,P2.shade(s.grass,.10)];base(P,sh[i]);P.layer(pts.map(([x,y])=>[x,y*.80]),P2.shade(sh[i],-.08),{depth:.7});P.layer(pts.map(([x,y])=>[x*.96,y*.66]),P2.shade(sh[i],.14),{depth:.6});if(s.snow)P.layer(pts.map(([x,y])=>[x*.97,y*.94]),'#eef2ee',{depth:.7,shadow:.6});finish(P);}},x,z+i*.9,{yaw:0,edge:.045,order:8+i*.2});}}
function tuft(seed,flower=false,seasonKey='spring'){const r=P2.rng(seed),w=flower?2.1:1.7,h=flower?1.6:1;const pts=P2.shape.cloud(r,{w,h,puffs:4,n:40});return {pts,paint:(P,sk)=>{const s=SEASONS[sk??seasonKey];base(P,s.snow?'#b5aa8c':(flower?P2.shade(s.grass,.10):s.grass));P.layer(g=>{for(let i=0;i<7;i++)leaf(g,(i/6-.5)*w*.7,.03,h*(.5+r()*.5),Math.PI/2+(r()-.5)*1.3,.23);},s.snow?'#c9bd91':s.light,{depth:.65});if(flower&&s.flowerPalette.length){const pal=s.flowerPalette;for(let tone=0;tone<2;tone++)P.layer(g=>{const rr=P2.rng(seed+tone*45);for(let i=0;i<3;i++){const x=(rr()-.5)*w*.72,y=.45+rr()*.65;for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+Math.cos(k/5*TAU)*.14,y+Math.sin(k/5*TAU)*.14,.14,.12,0,0,TAU);g.fill();}}},pal[tone%pal.length],{depth:.6});}finish(P);}};}
function rock(seed,seasonKey='spring'){const r=P2.rng(seed),w=1.4+r()*1.3,h=.8+r()*.7;const pts=[[-w/2,0],[-w*.5,h*.5],[-w*.2,h],[w*.15,h*.92],[w*.46,h*.55],[w/2,0]];return {pts,paint:(P,sk)=>{const s=SEASONS[sk??seasonKey];base(P,s.snow?'#b7bfb8':'#a2aca1');P.layer([[-w*.45,h*.42],[-w*.2,h*.94],[w*.15,h*.86],[w*.1,h*.32]],s.snow?'#d4d9cf':'#c6cbb6',{depth:.6});P.layer([[0,0],[w*.12,h*.8],[w*.45,h*.52],[w/2,0]],s.snow?'#7f8f9a':'#7f9589',{depth:.5});if(s.snow)P.layer(ellipse(-w*.14,h*.9,w*.35,h*.12),'#e8ece6',{depth:.6});else P.layer(ellipse(-w*.14,h*.66,w*.17,h*.1),'#a5b783',{depth:.6});finish(P);}};}
if(H.flags.TEST){put(tree(3,5,8,'spring'),0,0,{cross:true,sway:.3});put(rock(22,'spring'),4,1);put(tuft(12,true,'spring'),-3,2);}
else {
 hill(-11,-10,18,4.7,13,'spring');hill(11,-12,18,5.5,34,'spring');hill(-16,2,12,2.6,55,'spring');hill(18,1,11,2.4,66,'spring');
 const treePositions=[[-17,-7,7],[-13,-11,9],[-7,-10,8],[-21,-2,6.5],[-16,3,7],[-11,0,6],[-8,6,8],[10,-10,9],[17,-7,8],[21,-2,6.5],[13,-3,7],[18,7,6.5],[-16,10,5.5],[12,11,5.7]];
 treePositions.forEach(([x,z,h],i)=>put(tree(10+i,3.8+(i%4)*.55,h,'spring'),x,z,{cross:true,sway:.35,order:(18-z)*.11}));
 for(let i=0;i<92;i++){let x=(rnd()-.5)*48,z=(rnd()-.5)*31;if(x*x/590+z*z/235>.90||Math.abs(x-creek(z))<3)continue;put(tuft(600+i,i%3===0,'spring'),x,z,{scale:.65+rnd()*.5,sway:.65,order:(18-z)*.11});}
 for(let i=0;i<24;i++){const z=-14+i*1.2,x=creek(z)+(i%2?1:-1)*(2.45+rnd()*.6);put(i%3===0?rock(700+i,'spring'):tuft(700+i,true,'spring'),x,z,{scale:.65+rnd()*.4,sway:i%3===0?0:.5,order:(18-z)*.11});}
 for(let i=0;i<11;i++){const x=(rnd()-.5)*42,z=(rnd()-.5)*24;if(Math.abs(x-creek(z))>3.5)put(rock(800+i,'spring'),x,z,{scale:.7+rnd()*.7,order:(18-z)*.11});}
}
// Individually cut meadow flowers and reeds carry silhouettes, not rectangular patches.
if(!H.flags.TEST){
 for(let i=0;i<18;i++){
  const z=-9+i*1.25,x=creek(z)+(i%2?1:-1)*(3.3+(i%3)*.55),group=new THREE.Group();
  const stem=makeCard([[-.055,0],[.055,0],[.10,1.55],[-.04,1.55]],{paper:H.paper,paint:P=>{base(P,'#74986b');finish(P);},thickness:.04,pxPerUnit:45});group.add(stem);
  const petals=Array.from({length:70},(_,k)=>{const a=k/70*TAU,r=.32+.10*Math.cos(a*5);return [Math.cos(a)*r,1.5+Math.sin(a)*r];});
  const blossom=makeCard(petals,{paper:H.paper,thickness:.04,paint:(P,sk)=>{const s=SEASONS[sk??'spring'];base(P,s.flowerPalette[i%3]||'#f2e8ce');P.layer(ellipse(0,1.5,.13,.13),'#d7b666',{depth:.5});finish(P);},pxPerUnit:60});blossom.position.z=.05;group.add(blossom);
  for(const side of [-1,1]){const l=makeCard([[0,.5],[side*.45,.8],[side*.5,1],[side*.2,.92]],{paper:H.paper,thickness:.035,paint:P=>{base(P,'#99b47d');finish(P);},pxPerUnit:45});l.position.z=.08;group.add(l);}
  put({pts:null,paint:null},x,z,{node:group,height:1.95,scale:.7+(i%4)*.11,sway:.8,order:(18-z)*.11});
  stem.userData.seasonPaint=(P,sk)=>{base(P,'#74986b');finish(P);};
  blossom.userData.seasonPaint=(P,sk)=>{const s=SEASONS[sk??'spring'];base(P,s.flowerPalette[i%3]||'#f2e8ce');P.layer(ellipse(0,1.5,.13,.13),'#d7b666',{depth:.5});finish(P);};
  for(const l of group.children.slice(2)){l.userData.seasonPaint=(P,sk)=>{const s=SEASONS[sk??'spring'];base(P,s.snow?'#8d9e8a':'#99b47d');finish(P);};}
 }
 for(let i=0;i<12;i++){
  const z=-13+i*2.3,x=creek(z)+(i%2?1:-1)*2.3;
  const pts=[[-.65,0],[-.8,1.2],[-.4,1],[-.22,.3],[-.1,1.85],[.08,1.6],[.18,.4],[.65,1.35],[.72,1],[.45,0]];
  put({pts,paint:P=>{base(P,'#7f9f70');P.layer([[-.1,0],[-.06,1.65],[.04,1.6],[.15,0]],'#c0cf97',{depth:.5});finish(P);}},x,z,{sway:.75,scale:.7,order:(18-z)*.11});
 }
}
// Tiny folded-wing butterflies: geometry has real card thickness, and hinges flap rather than stretch.
// 四季生命体:蝴蝶(春)、蜻蜓(夏)、落叶(秋)、雪花(冬)——各成一组,按季节显示/隐藏,不销毁重建。
const butterflies=[];
for(let i=0;i<(H.flags.TEST?0:6);i++){const group=new THREE.Group(),wings=[];for(const sign of [-1,1]){const wing=makeCard([[0,0],[sign*.35,.5],[sign*.72,.42],[sign*.65,.05],[sign*.38,-.18],[0,0]],{paper:H.paper,thickness:.035,paint:P=>{base(P,i%2?'#edd9a0':'#e9c5b2');P.layer(ellipse(sign*.38,.2,.16,.12),i%2?'#ba9e61':'#bc8f81',{depth:.4});finish(P);},pxPerUnit:45});group.add(wing);wings.push(wing);}H.scene.add(group);butterflies.push({group,wings,x:(i%2?1:-1)*(6+i*1.5),z:-6+i*3,phase:i*1.7});}
const floating=[];for(let i=0;i<(H.flags.TEST?0:8);i++){const mesh=makeCard(ellipse(0,0,.16,.34,14),{paper:H.paper,thickness:.025,paint:P=>{base(P,'#d1c17e');finish(P);},pxPerUnit:50});mesh.castShadow=false;H.scene.add(mesh);floating.push({mesh,x:(rnd()-.5)*34,z:(rnd()-.5)*22,phase:rnd()*TAU});}
// 蜻蜓(夏):细长身+前后薄翼,贴水面滑行
const dragonflies=[];
for(let i=0;i<(H.flags.TEST?0:4);i++){const group=new THREE.Group(),wings=[];for(const sign of [-1,1]){const wing=makeCard([[0,0],[sign*.30,.42],[sign*.58,.38],[sign*.5,.06],[sign*.3,-.12],[0,0]],{paper:H.paper,thickness:.03,paint:P=>{base(P,i%2?'#c8dcbb':'#bcd0d8');P.layer(ellipse(sign*.3,.18,.13,.1),i%2?'#93b093':'#7f9aa8',{depth:.4});finish(P);},pxPerUnit:45});group.add(wing);wings.push(wing);}H.scene.add(group);dragonflies.push({group,wings,x:(i%2?1:-1)*(5+i*1.4),z:-5+i*2.6,phase:i*2.1});}
// 秋季落叶:翻转飘落的纸片
const leafLitter=[];
for(let i=0;i<(H.flags.TEST?0:9);i++){const mesh=makeCard(ellipse(0,0,.19,.3,14),{paper:H.paper,thickness:.025,paint:P=>{base(P,i%3?'#d1a35e':'#c2874f');P.layer(ellipse(0,0,.08,.12),'#8a5a3f',{depth:.5});finish(P);},pxPerUnit:50});mesh.castShadow=false;H.scene.add(mesh);leafLitter.push({mesh,x:(rnd()-.5)*36,z:(rnd()-.5)*26,phase:rnd()*TAU});}
// 冬季雪花:薄纸六角片,缓慢飘落
const snowflakes=[];
for(let i=0;i<(H.flags.TEST?0:10);i++){const mesh=makeCard(ellipse(0,0,.12,.2,10),{paper:H.paper,thickness:.02,paint:P=>{base(P,'#e8ece6');finish(P);},pxPerUnit:60});mesh.castShadow=false;H.scene.add(mesh);snowflakes.push({mesh,x:(rnd()-.5)*38,z:(rnd()-.5)*28,phase:rnd()*TAU});}
/* ======== 季节控制器:所有卡片按 seasonKey 重绘 front 材质,对象数量恒定 ======== */
let season='spring', seasonBusy=false;
function repaintCard(card, seasonKey){
  if(!card||!card.userData.card)return;
  const paintFn=card.userData.seasonPaint;
  if(!paintFn)return;
  const pts=card.userData.card.outline;
  if(!pts)return;
  const prints=card.userData.seasonPrints||(card.userData.seasonPrints={});
  let tex=prints[seasonKey];
  if(!tex){
    const scale=card.scale.x||1;
    const print=P2.printCard(pts,{pxPerUnit:(card.userData.card.pxPerUnit||40)/scale,scale,sheet:H.paper.sheet,seed:card.userData.card.seed||1,paint:P=>paintFn(P,seasonKey),bleed:'#d9c8a8',effects:1});
    tex=new THREE.CanvasTexture(print.canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=H.paper.map.anisotropy;
    const {x0,y0,w,h}=print.box;
    tex.repeat.set(1/w,1/h);tex.offset.set(-x0/w,-y0/h);
    prints[seasonKey]=tex;
  }
  const m=card.material[0];const old=m.map;m.map=tex;m.needsUpdate=true;
  // back 面(mirror)用同一张新 print 的镜像版本,保证四季换色时背面不残留春季
  if(card.material.length>2){
    let backTex=prints[seasonKey+'-back'];
    if(!backTex){
      backTex=tex.clone();backTex.repeat.x=-tex.repeat.x;backTex.offset.x=-tex.offset.x;backTex.needsUpdate=true;
      prints[seasonKey+'-back']=backTex;
    }
    const backM=card.material[2];const oldBack=backM.map;backM.map=backTex;backM.needsUpdate=true;
  }
}

const pointer=new THREE.Vector2(), ray=new THREE.Raycaster(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
let angle=0,pitch=48,zoom=102,ta=0,tp=48,tz=102,drag=null,pinch=0,gustAt=-100,sun=0,sunTarget=0,clock=0;
const touches=new Map();
const rippleMat=new THREE.MeshBasicMaterial({color:'#eaf2df',transparent:true,opacity:.65,side:THREE.DoubleSide,depthWrite:false});const ripples=[];
const lines=[];const lineMat=new THREE.MeshBasicMaterial({color:'#d5e8dc',side:THREE.DoubleSide});for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.08,.6+(.3*(i%3))),lineMat);m.rotation.x=-Math.PI/2;m.position.y=.035;H.scene.add(m);lines.push(m);}

function toast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2400);}
function wind(){gustAt=clock;toast(SEASONS[season].windLine||'风起了，听树叶轻轻翻页。');}
function ripple(x,z){for(let i=0;i<3;i++){const mesh=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),rippleMat.clone());mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.05+i*.003,z);mesh.scale.setScalar(.01);H.scene.add(mesh);ripples.push({mesh,birth:clock+i*.2});}}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:0};if(touches.size===2){const p=[...touches.values()];pinch=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);}});
canvas.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId)||!drag)return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const p=[...touches.values()],d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);tz=THREE.MathUtils.clamp(tz+(pinch-d)*.14,74,135);pinch=d;drag.moved=100;return;}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;ta=THREE.MathUtils.clamp(ta-dx*.18,-55,55);tp=THREE.MathUtils.clamp(tp+dy*.12,36,62);drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);});
function release(e){if(drag&&drag.moved<7&&e.type==='pointerup'){pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,H.camera);if(ray.ray.intersectPlane(groundPlane,hit)&&Math.abs(hit.z)<17.5&&Math.abs(hit.x-creek(hit.z))<1.7){
  // 冬季薄冰区域(溪流边缘 ±0.8)不产生水波
  const frozen=SEASONS[season].ice&&Math.abs(hit.x-creek(hit.z))>0.85;
  if(!frozen){ripple(hit.x,hit.z);toast('一点涟漪，慢慢散开。');}else wind();
}else wind();}touches.delete(e.pointerId);drag=null;}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
canvas.addEventListener('wheel',e=>{e.preventDefault();tz=THREE.MathUtils.clamp(tz+e.deltaY*.035,74,135);},{passive:false});
canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')ta=Math.max(-55,ta-8);if(e.key==='ArrowRight')ta=Math.min(55,ta+8);if(e.key==='ArrowUp')tp=Math.min(62,tp+4);if(e.key==='ArrowDown')tp=Math.max(36,tp-4);if(e.key==='+')tz=Math.max(74,tz-5);if(e.key==='-')tz=Math.min(135,tz+5);}});
H.setCameraController((time,dt,ctx)=>{const mobile=innerWidth<600;const blend=1-Math.exp(-dt*6);angle+=(ta-angle)*blend;pitch+=(tp-pitch)*blend;zoom+=(tz-zoom)*blend;const target=H.flags.TEST?new THREE.Vector3(0,2,0):new THREE.Vector3(mobile?0:-10,mobile?2.5:1,mobile?-1:0);ctx.target.copy(target);const d=H.flags.TEST?40:zoom*(mobile?1.06:1),a=angle*Math.PI/180,p=pitch*Math.PI/180;ctx.camera.position.set(target.x+Math.sin(a)*Math.cos(p)*d,target.y+Math.sin(p)*d,target.z+Math.cos(a)*Math.cos(p)*d);ctx.camera.lookAt(target);ctx.setFocus(new THREE.Vector3(0,2,0));});
H.onStep((t,dt)=>{clock=t;sun+=(sunTarget-sun)*(1-Math.exp(-dt*3));
 // 季节色偏:每季不同的天空/地面色,与清晨/夕阳独立
 const S=SEASONS[season];H.scene.background.set(S.sky);
 H.mixMood('day','sunset',sun);const lifeTime=reduced?0:t;const gust=Math.max(0,1-(t-gustAt)/4);for(const h of foliage){h.swayAmp=reduced?0:.35+gust*2;}
 butterflies.forEach(({group,wings,x,z,phase},i)=>{group.position.set(x+Math.sin(lifeTime*.35+phase)*2.2,2.8+Math.sin(lifeTime*.8+phase)*.5,z+Math.cos(lifeTime*.28+phase)*1.5);group.rotation.y=lifeTime*.25+phase;wings.forEach((w,j)=>w.rotation.y=(j?1:-1)*(.4+Math.sin(lifeTime*7+phase)*.5));});
 floating.forEach(({mesh,x,z,phase})=>{mesh.position.set(x+Math.sin(lifeTime*.24+phase)*2,3.4+Math.sin(lifeTime*.4+phase)*2,z+Math.cos(lifeTime*.2+phase));mesh.rotation.set(.4+Math.sin(lifeTime+phase)*.3,lifeTime*.3+phase,.3);});
 dragonflies.forEach(({group,wings,x,z,phase},i)=>{group.position.set(x+Math.sin(lifeTime*.5+phase)*3.2,.35+Math.sin(lifeTime*.9+phase)*.12,z+Math.cos(lifeTime*.38+phase)*2.1);group.rotation.y=lifeTime*.5+phase;wings.forEach((w,j)=>w.rotation.y=(j?1:-1)*(.35+Math.sin(lifeTime*9+phase)*.35));});
 leafLitter.forEach(({mesh,x,z,phase},i)=>{const fall=((lifeTime*.28+phase)%6)/6;mesh.position.set(x+Math.sin(lifeTime*.4+phase)*2.2,5.4*(1-fall)+.12,z+Math.cos(lifeTime*.3+phase)*1.6);mesh.rotation.set(.3+lifeTime*.5+phase,lifeTime*.35,lifeTime*.2);});
 snowflakes.forEach(({mesh,x,z,phase},i)=>{const fall=((lifeTime*.14+phase)%7)/7;mesh.position.set(x+Math.sin(lifeTime*.3+phase)*2,5.2*(1-fall)+.08,z+Math.cos(lifeTime*.22+phase)*1.4);mesh.rotation.set(lifeTime*.3+phase,lifeTime*.25,lifeTime*.4);});
 lines.forEach((m,i)=>{const z=((i*1.61+lifeTime*.42+18)%34)-17;m.position.set(creek(z)+Math.sin(i*4.3)*1.1,.045,z);m.rotation.z=-(Math.atan((creek(z+.1)-creek(z-.1))/.2));});
 for(let i=ripples.length-1;i>=0;i--){const r=ripples[i],age=t-r.birth;r.mesh.visible=age>=0;if(age>1.8){H.scene.remove(r.mesh);r.mesh.geometry.dispose();r.mesh.material.dispose();ripples.splice(i,1);continue;}r.mesh.scale.setScalar(Math.max(.01,age*.7));r.mesh.material.opacity=Math.max(0,.6-age*.33);}
});
H.onRestart(()=>{gustAt=-100;clock=0;sun=0;sunTarget=0;angle=ta=0;pitch=tp=48;zoom=tz=102;for(const r of ripples){H.scene.remove(r.mesh);r.mesh.geometry.dispose();r.mesh.material.dispose();}ripples.length=0;});
H.cue(.05,()=>H.setOpen(true));H.start();
// Disable multisampled depth resolve: some Windows D3D11 drivers lose the context on this path.
window.__papercraft.post.rtScene.samples=0;
// Standard PCF avoids the heavy per-material PCSS shader on integrated Windows GPUs.
THREE.ShaderChunk.shadowmap_pars_fragment=standardShadowChunk;
H.renderer.shadowMap.type=THREE.PCFShadowMap;
function fitQuality(){H.renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));window.__papercraft.post.setSize(innerWidth,innerHeight);}
fitQuality();addEventListener('resize',fitQuality);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.getElementById('error').hidden=false;});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
/* ======== 季节切换核心 ======== */
function applySeason(key){
  const S=SEASONS[key];
  // 先换地面与生命体,再重绘卡片;repaint 异常不阻塞其它季节变化
  try{groundSheet.material.map=groundTexture(key);groundSheet.material.needsUpdate=true;}catch(e){console.warn('season ground:',e.message);}
  const life=S.life;
  for(const b of butterflies)applyLife(b.group,life==='butterfly');
  for(const d of dragonflies)applyLife(d.group,life==='dragonfly');
  for(const l of leafLitter)applyLife(l.mesh,life==='leaffall');
  for(const s of snowflakes)applyLife(s.mesh,life==='snow');
  for(const h of H.hinges){h.pivot&&h.pivot.traverse(o=>{if(o.userData&&o.userData.seasonPaint){try{repaintCard(o,key);}catch(e){console.warn('season repaint:',e.message);}}});}
}
function applyLife(obj,show){obj.visible=show;}
function setSeason(key,{instant=false}={}){
  if(!SEASONS[key])return;
  season=key;                       // 快速连点:以最后一次为准
  applySeason(key);syncSeasonText(key);seasonBusy=false;
}

/* ======== UI:四季按钮与操作 ======== */
const seasonBtns={};
for(const key of SEASON_ORDER){
  const b=document.getElementById('season-'+key);
  if(b){seasonBtns[key]=b;b.onclick=()=>{if(season===key)return;setSeason(key);for(const k of SEASON_ORDER){const on=k===key;seasonBtns[k].classList.toggle('selected',on);seasonBtns[k].setAttribute('aria-pressed',String(on));}};}
}
function syncSeasonText(key){const S=SEASONS[key];const ch=document.getElementById('chapter-num');if(ch)ch.textContent=S.label;const title=document.getElementById('chapter-title');if(title){title.childNodes[0].nodeValue=`${S.label} · ${S.cn}`;const en=title.querySelector('small');if(en&&S.enLine)en.textContent=S.enLine;}const lab=document.querySelector('.scene-label');if(lab)lab.childNodes[1].nodeValue=` ${S.label}日溪谷 `;const ln=document.querySelector('.intro p');if(ln)ln.childNodes[0].nodeValue=S.line;}
function lighting(value){sunTarget=value;for(const [id,on] of [['morning',!value],['sunset',!!value]]){const b=document.getElementById(id);b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));}}
document.getElementById('morning').onclick=()=>lighting(0);document.getElementById('sunset').onclick=()=>lighting(1);document.getElementById('wind').onclick=wind;
document.getElementById('reset').onclick=()=>{window.__papercraft.restart();window.__papercraft.resume();lighting(0);toast('把这一方自然，再展开一次。');};
document.getElementById('save').onclick=()=>{window.__papercraft.step(0);canvas.toBlob(blob=>{if(!blob){toast('保存失败，请再试一次。');window.__papercraft.resume();return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`纸间-${SEASONS[season].label}-${sunTarget?'夕阳':'清晨'}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('这一刻，已折进你的相册。');window.__papercraft.resume();},'image/png');};
if(reduced){window.__papercraft.step(4);window.__papercraft.resume();}
document.getElementById('loading').hidden=true;
window.island={ready:true,get state(){return {angle,pitch,zoom,sun,sunTarget,gustAt,ripples:ripples.length,pieces:H.hinges.length,time:clock,season,groundMap:groundSheet.material.map?groundSheet.material.map.uuid:'none',groundKeys:Object.keys(groundCanvases),seasonPaintCount:H.hinges.filter(h=>{let c=0;h.pivot&&h.pivot.traverse(o=>{if(o.userData&&o.userData.seasonPaint)c++;});return c>0;}).length};},ripple,wind,setSeason,groundTexture};
