'use strict';
// V10.10 — original pixel art library. The hand-composed silhouettes below are
// rasterized at world-pixel resolution. All anchors are the feet of an object.
const inkArt='#362d38';
const treeColors={
 cherry:['#4a3546','#784455','#a45b70','#cc8194','#eca8b2','#f9ccc3'],
 oak:['#293f39','#3d5943','#567344','#769153','#9ba760','#c7bb78'],
 birch:['#374849','#496c51','#6a8b59','#95aa68','#c3c37c','#eee0a9'],
 night:['#273348','#344958','#41646a','#608981','#88aaa0','#c3c9a1'],
 fir:['#263c40','#31564e','#42705b','#60866d','#96aa88','#d0ddd1']
};
const leafShapes=[
 [[-16,-4],[-14,-11],[-10,-13],[-8,-17],[-2,-17],[1,-20],[8,-17],[12,-15],[14,-10],[18,-6],[17,1],[14,5],[13,10],[6,11],[2,14],[-5,12],[-9,9],[-14,8],[-18,3]],
 [[-14,-9],[-9,-12],[-4,-15],[2,-15],[5,-13],[10,-12],[14,-7],[16,-3],[13,4],[8,8],[7,11],[0,10],[-5,12],[-11,8],[-16,3]],
 [[-12,-7],[-9,-12],[-4,-13],[-2,-15],[5,-12],[9,-13],[14,-8],[16,-3],[13,2],[14,6],[6,9],[0,11],[-6,8],[-12,5],[-15,0]]
];
function fancyLeaves(g,x,y,scale,colors,seed,kind){
 let r=rng(seed),pts=leafShapes[seed%3],poly=(a,b,dx=0,dy=0)=>pts.map(([px,py])=>[x+px*scale*a+dx,y+py*scale*b+dy]);
 pixelPoly(g,poly(1.08,1.08),colors[0]);pixelPoly(g,poly(1,.98,0,-1),colors[1]);
 pixelPoly(g,poly(.91,.84,-1,-3),colors[2]);pixelPoly(g,poly(.74,.64,-2,-5),colors[3]);
 // Broken illumination clusters follow the crown's sloping surface rather than random dots.
 for(let i=0;i<34;i++){let dx=Math.round((r()-.5)*27*scale),dy=Math.round((r()-.5)*22*scale)-3;if((dx/(14*scale))**2+((dy+4)/(12*scale))**2>.84)continue;
  let c=colors[dy<-6?4:i%6===0?1:3],len=2+Math.floor(r()*4);
  R(g,x+dx,y+dy,len,2,c);R(g,x+dx+1,y+dy-1,Math.max(1,len-2),1,c);
  if(i%5===0)R(g,x+dx,y+dy-1,2,1,colors[5]);
  if(kind==='cherry'&&i%8===0){R(g,x+dx,y+dy,3,1,colors[5]);R(g,x+dx+1,y+dy-1,1,3,colors[5]);R(g,x+dx+1,y+dy,1,1,'#f7e2b4')}
 }
}
function atelierTree(g,x,y,kind,seed=0,scale=1){
 let co=treeColors[kind],v=seed%4,sz=scale*(.93+v*.045),r=rng(seed+880);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(sz,sz);
 pixelEllipse(g,13,3,29,9,'#25343b45');pixelEllipse(g,4,1,21,6,'#26333a35');
 const bark=kind==='birch'?['#4d4949','#a4a08c','#e1c9a2','#6e6458']:['#45363b','#80543d','#b38457','#593e37'];
 pixelPoly(g,[[-12,2],[-6,-4],[-4,-18],[-6,-32],[-14,-43],[-9,-47],[0,-32],[4,-43],[15,-51],[17,-47],[7,-30],[5,-15],[7,-5],[14,1],[7,4],[0,1],[-4,4]],bark[0]);
 pixelPoly(g,[[-8,1],[-3,-5],[-2,-20],[-3,-32],[-10,-43],[-8,-44],[1,-29],[5,-37],[13,-47],[14,-47],[5,-27],[3,-14],[6,-3],[9,1],[4,1],[0,-1]],bark[1]);
 artLine(g,-2,-4,-1,-29,bark[2],2);artLine(g,3,-23,13,-46,bark[2],2);artLine(g,-2,-35,-10,-43,bark[2]);
 for(let i=0;i<8;i++){let yy=-4-i*4,xx=i%2?-3:2;R(g,xx,yy,2+(kind==='birch'?2:0),1,bark[3]);R(g,xx+1,yy+1,1,2,bark[3])}
 const forms=[
 [[-15,-33,.91],[16,-34,.85],[-15,-53,.85],[9,-55,1],[1,-43,1.13],[-6,-29,.99]],
 [[-19,-35,.72],[16,-37,.87],[-17,-49,.91],[7,-61,.92],[15,-52,.8],[-5,-37,1.13]],
 [[-12,-37,.75],[16,-37,.76],[-19,-48,.65],[1,-64,.9],[14,-54,.67],[-1,-43,1.1]],
 [[-12,-35,.9],[15,-38,.89],[-15,-51,.87],[8,-56,.93],[0,-40,1.16]]
 ];
 for(let [i,[dx,dy,s]] of forms[v].entries())fancyLeaves(g,dx,dy,s,co,seed*11+i*13+9,kind);
 if(kind==='oak'&&seed%3===0)for(let i=0;i<10;i++){let xx=Math.round((r()-.5)*42),yy=-30-Math.round(r()*22);pixelEllipse(g,xx,yy,2,2,'#783e3d');R(g,xx-1,yy-1,2,1,'#df8b55');R(g,xx,yy-2,1,1,'#e8b36e')}
 g.restore();
}
function atelierFir(g,x,y,t,snow,seed=0){
 g.save();g.translate(Math.round(x),Math.round(y));let scale=.90+(Math.abs(seed)%5)*.055;g.scale(scale,scale);
 pixelEllipse(g,11,3,24,8,'#34465355');pixelPoly(g,[[-6,-1],[-4,-22],[5,-22],[5,-3],[9,2]],'#493d3b');R(g,-2,-18,3,17,'#9a6b4e');
 const co=treeColors.fir,rand=rng(seed*113+15);
 for(let k=0;k<4;k++){
  let y0=-7-k*13,rad=25-k*4,h=32-k*2,peak=y0-h;
  let pts=[[-2,peak],[3,peak+6],[6,peak+13],[10,peak+17],[rad-8,y0-14],[rad-4,y0-9],[rad,y0-5],[rad-6,y0-2],[rad-2,y0+2],[rad-13,y0+2],[rad-12,y0+5],[0,y0+1],[-10,y0+5],[-rad+3,y0+1],[-rad,y0-3],[-rad+6,y0-6],[-rad+4,y0-9],[-rad+11,y0-18],[-6,peak+12]];
  pixelPoly(g,pts,co[0]);pixelPoly(g,pts.map(([a,b])=>[a*.88,y0+(b-y0)*.89-2]),co[1]);pixelPoly(g,[[-2,peak+4],[-rad+8,y0-8],[-rad+2,y0-5],[-9,y0-4],[-1,y0+1],[6,y0-7],[rad-12,y0-9]],co[2]);
  for(let i=0;i<24;i++){let dy=rand()*21,dx=(rand()-.5)*rad*2*(1-dy/35),yy=y0-8-dy;if(Math.abs(dx)>rad*(1-dy/30))continue;R(g,dx,yy,2+rand()*3,1,co[i%5===0?4:3])}
  if(snow){let sl=[[-1,peak+3],[-7,peak+14],[-rad+8,y0-12],[-rad+3,y0-8],[-rad+11,y0-9],[-rad+12,y0-5],[-7,y0-10],[-3,y0-8],[1,y0-15],[9,y0-12],[rad-9,y0-10],[rad-4,y0-7],[rad-6,y0-13],[7,peak+12],[3,peak+5]];
   pixelPoly(g,sl,'#afc8ce');pixelPoly(g,sl.map(([a,b])=>[a*.91,b-2]),'#e2ece5');for(let i=0;i<8;i++){let xx=-rad+8+i*(rad*2-16)/8,yy=y0-12-Math.abs(xx)*.12;R(g,xx,yy,4,1,'#f8f3e8')}
  }
 }
 g.restore();
}
broadTree=function(g,x,y,t,seed){atelierTree(g,x,y,world===2?'night':seed%5===1?'birch':seed%3===1?'oak':'cherry',seed)};
pine=function(g,x,y,t,snow){atelierFir(g,x,y,t,snow,Math.floor(x+y))};
// Original props designed for each material; used in both the village and new scenic areas.
function carvedPot(g,x,y,c='#b6774f'){
 pixelEllipse(g,x+3,y+2,11,4,'#3a343d45');pixelPoly(g,[[x-9,y-19],[x+9,y-19],[x+12,y-10],[x+9,y],[x-8,y],[x-11,y-9]],inkArt);
 pixelPoly(g,[[x-8,y-17],[x+8,y-17],[x+10,y-11],[x+7,y-2],[x-7,y-2],[x-9,y-11]],c);
 for(let yy=y-15;yy<y-2;yy+=4){R(g,x-8,yy,16,1,shade(c,-28));R(g,x-6,yy+1,8,1,shade(c,38))}
 pixelEllipse(g,x,y-20,9,4,inkArt);pixelEllipse(g,x,y-20,7,2,'#55403c');R(g,x-7,y-22,10,1,shade(c,44));R(g,x-5,y-17,4,2,shade(c,33));
}
function herbPlanter(g,x,y,kind=0){carvedPot(g,x,y,kind===1?'#8f8482':'#b97c52');let co=treeColors[kind===2?'night':'oak'];for(let j=0;j<7;j++){let dx=(j-3)*3,dy=9+(j*7)%9;artLine(g,x,y-19,x+dx,y-19-dy,co[1],2);artShape(g,x+dx,y-19-dy,[[-4,1],[-3,-3],[0,-5],[4,-3],[3,1],[0,3]],co[3]);R(g,x+dx-2,y-22-dy,2,2,co[4])}}
function woodenSign(g,x,y,label=''){pixelEllipse(g,x+3,y+1,11,4,'#282a3750');R(g,x-2,y-23,5,24,'#4b3438');R(g,x-1,y-23,2,22,'#ad7951');outline(g,x-23,y-38,46,17,'#946243',inkArt);R(g,x-21,y-36,42,2,'#dfb27d');R(g,x-20,y-22,40,1,'#573c37');for(let xx of [-19,18])R(g,x+xx,y-29,2,2,'#eac47c');if(label){g.fillStyle='#fff0c0';g.font='7px monospace';g.textAlign='center';g.fillText(label,x,y-27);g.textAlign='left'}}
function stoneWall(g,x,y,w,kind=0){let c=kind===1?['#4b5d68','#839aa0','#acc3c3','#e2e9e2']:kind===2?['#38394c','#6e7482','#9393a0','#c3adb0']:['#685950','#9c8b71','#c1b496','#e0c69f'];R(g,x,y-13,w,17,c[0]);for(let j=0;j<3;j++)for(let xx=x+(j%2)*7;xx<x+w-3;xx+=14){let n=Math.min(13,x+w-xx);R(g,xx,y-12+j*5,n,4,c[1]);R(g,xx+1,y-12+j*5,n-2,1,c[2]);if(j===0)R(g,xx,y-14,n,2,c[3])}R(g,x,y+4,w,2,c[0]);}
function cafeBalcony(g,x,y,t){pixelEllipse(g,x+34,y+65,45,11,'#302f3e60');let c=world===2?'#a48180':'#b67751';for(let i=0;i<8;i++){R(g,x-7+i*10,y+47,9,16,c);R(g,x-7+i*10,y+47,1,16,shade(c,-35));R(g,x-6+i*10,y+48,7,1,shade(c,32))}for(let xx of [x-8,x+70]){R(g,xx,y+30,4,35,'#60434a');R(g,xx+1,y+31,1,32,'#cb9464')}}
const originalVillageHouse=house;
house=function(g,x,y,t,i){
 const type=indoorTypes[world][i];
 if(['cafe','cafeNight','festival','market'].includes(type))cafeBalcony(g,x,y,t);
 originalVillageHouse(g,x,y,t,i);
 // Separate silhouettes: cafe sign, home dormer, workshop shed, festive tower.
 if(['home','homeNight','lodge'].includes(type)){
  let c=t.roof[1],cx=x+29,cy=y-9;
  artShape(g,cx,cy,[[-13,9],[0,-7],[13,9],[10,17],[-10,17]],inkArt);
  artShape(g,cx,cy,[[-10,8],[0,-4],[10,8]],shade(c,18));R(g,cx-9,cy+8,18,9,t.wall[1]);
  timberWindow(g,cx-5,cy+7,11,10,world!==0,t.wall[2]);
 }else if(type==='workshop'||type==='memoryRoom'){
  let cx=x+69,cy=y+39;artShape(g,cx,cy,[[-3,-18],[18,-8],[18,21],[-3,21]],'#452f3c');R(g,cx,cy-6,16,24,t.wall[0]);
  artShape(g,cx,cy,[[-5,-18],[21,-8],[21,-4],[-5,-13]],t.roof[0]);artLine(g,cx-4,cy-17,cx+20,cy-8,t.roof[2],2);
  timberWindow(g,cx+3,cy+1,11,12,world!==0,t.wall[2]);
 }else if(type==='fireplace'){R(g,x+45,y-32,13,28,'#684641');for(let j=0;j<5;j++){R(g,x+46,y-30+j*5,11,4,'#a16e58');R(g,x+46+(j%2)*4,y-30+j*5,1,4,'#644044');R(g,x+46,y-30+j*5,11,1,'#c79272')}R(g,x+43,y-34,17,3,'#dce5e1')}
 else if(type==='greenhouse'||type==='lanternShop'){for(let j=0;j<3;j++){let xx=x+8+j*23;R(g,xx,y+37,2,13,t.wall[2]);R(g,xx+1,y+38,7,1,'#d8e0ba')}}
 if(world===0){herbPlanter(g,x-6,y+60);herbPlanter(g,x+74,y+61)}
 if(world===1&&type!=='greenhouse'){for(let j=0;j<4;j++){R(g,x+8+j*16,y+12,6,2,'#f5e2ce');R(g,x+10+j*16,y+14,2,2,'#c3d6d5')}}
};
const previousVillage=makeWorld;
makeWorld=function(){
 previousVillage();let g=background.getContext('2d'),m=maps[world],p=artPalettes[world],r=rng(1120+world);
 // A composed border of stone retaining walls and low vegetation; never obstructs a quest.
 for(let [x,y] of [[24,108],[619,125],[30,454],[610,453]]){
  if(roadDistance(x,y,m)<14)continue;
  for(let i=0;i<20;i++){let xx=x+(r()-.5)*35,yy=y+(r()-.5)*20;leafyTuft(g,xx,yy,p.foliage,i+100);if(world===0&&i%3===0)craftedFlower(g,xx,yy,p.foliage,['#ebcf9a','#e2a0b3','#c5a6d8'][i%3],i+100)}
 }
 for(let [x,y,w] of [[13,118,21],[604,142,24],[12,458,46],[574,458,52]])if(roadDistance(x+w/2,y,m)>15)stoneWall(g,x,y,w,world);
 // Edge portal is an actual interaction, not merely decoration.
 let x=320,y=459;objects.push({y:y-3,draw:v=>{woodenSign(v,x-30,y-5,['PRAIA','PINHAL','PORTO'][world]);for(let xx of [x-35,x+35]){lantern(v,xx,y-7,true);if(world===0)herbPlanter(v,xx+7,y-2)}}});
};
function atelierIcon(cv,kind){
 let g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.scale(w/32,h/32);
 if(kind==='flower'){craftedFlower(g,0,2,treeColors.oak,'#db788a',6)}
 else if(kind==='key'){pixelEllipse(g,-5,-5,6,6,'#392f37');pixelEllipse(g,-5,-5,4,4,'#d9b267');pixelEllipse(g,-5,-5,2,2,'#7b6256');artLine(g,-2,-2,8,8,'#49383c',4);artLine(g,-2,-2,8,8,'#e0b970',2);R(g,5,5,5,2,'#e0b970')}
 else if(kind==='letter'){outline(g,-11,-7,22,15,'#f3d5a0','#5c3a45');artLine(g,-10,-6,0,1,'#ad795e');artLine(g,10,-6,0,1,'#ad795e');pixelEllipse(g,0,2,3,3,'#b14f64');R(g,-1,0,2,1,'#ec9391')}
 else if(kind==='photo'){outline(g,-10,-10,20,22,'#f4dfb2','#78554a');R(g,-8,-8,16,15,'#557c84');pixelEllipse(g,3,-4,3,3,'#eed791');artShape(g,0,6,[[-8,0],[-4,-8],[1,-4],[5,-7],[8,-2],[8,0]],'#60906d')}
 else if(kind==='gem'){artShape(g,0,0,[[0,-12],[9,-5],[7,5],[0,12],[-7,5],[-9,-5]],'#403447');artShape(g,0,0,[[0,-10],[7,-5],[5,4],[0,10],[-5,4],[-7,-5]],'#8cb8bc');artShape(g,0,0,[[0,-10],[-7,-5],[0,4]],'#d4eadd');artShape(g,0,0,[[0,4],[7,-5],[0,-10]],'#65949f')}
 else if(kind==='star'){star(g,-7,-7,'#8a633e');g.scale(1.2,1.2);star(g,-3,-3,'#ffda87')}
 else box(g,0,6,'#bc6a7b');
 g.restore();
}
function inventoryKind(n){n=n.toLowerCase();return /foto|retrato/.test(n)?'photo':/flor|buquê|rosa|semente/.test(n)?'flower':/carta|envelope|convite|cartão/.test(n)?'letter':/chave/.test(n)?'key':/cristal|gema|pérola/.test(n)?'gem':/estrela|medalha|constela/.test(n)?'star':'gift'}
// Compass only appears when all current targets are outside the camera viewport.
// It points toward the nearest objective rather than prescribing an exact route.
function drawQuestCompass(g,w,h){
 let targets=visibleTargets();if(!targets.length)return;let margin=23;
 if(targets.some(([x,y])=>x-camera.x>margin&&x-camera.x<w-margin&&y-camera.y>margin&&y-camera.y<h-margin))return;
 let [x,y]=targets.reduce((a,b)=>Math.hypot(a[0]-pos.x,a[1]-pos.y)<Math.hypot(b[0]-pos.x,b[1]-pos.y)?a:b);
 let a=Math.atan2(y-pos.y,x-pos.x),cx=w/2+Math.cos(a)*(w*.35),cy=h*.55+Math.sin(a)*(h*.31);
 g.save();g.translate(Math.round(cx),Math.round(cy));pixelEllipse(g,0,0,10,10,'#30263db5');pixelEllipse(g,0,0,9,9,'#674b5c');g.rotate(a);artShape(g,0,0,[[6,0],[-4,-5],[-2,0],[-4,5]],'#ffe2a2');g.restore()
}
// Small animated creatures with separate frames, each aligned with local landscape.
function pixelButterfly(g,x,y,color,phase){
 let k=phase%3;R(g,x,y-2,1,5,'#59413f');if(k===0){R(g,x-1,y-3,1,4,color);R(g,x+1,y-3,1,4,color)}else{artShape(g,x,y,[[-1,-1],[-5,-4],[-7,-2],[-5,1],[-3,2]],shade(color,-25));artShape(g,x,y,[[1,-1],[5,-4],[7,-2],[5,1],[3,2]],color);R(g,x-5,y-3,2,2,shade(color,30));R(g,x+3,y-3,2,2,shade(color,30));R(g,x-4,y+1,2,2,color);R(g,x+2,y+1,2,2,shade(color,-20))}
}
function pixelBird(g,x,y,phase,c='#7d574e'){
 pixelEllipse(g,x,y+1,5,2,'#292b3b40');artShape(g,x,y,[[ -6,-5],[-4,-8],[1,-7],[3,-10],[6,-10],[8,-7],[5,-4],[1,-2],[-4,-2]],'#493b42');artShape(g,x,y,[[-5,-5],[-3,-7],[1,-6],[4,-9],[6,-8],[6,-5],[1,-3],[-4,-3]],c);R(g,x+5,y-8,1,1,'#252432');R(g,x+7,y-7,3,1,'#dab478');R(g,x-1,y-6,4,1,shade(c,28));R(g,x-2,y-1+(phase%2),1,2,'#7a5545');R(g,x+1,y-1,1,2,'#7a5545')
}
function livingDetails(g,isRetreat=false){
 if(!settings.environment||settings.reducedMotion||settings.quality==='low')return;let t=clock;
 if(world===0){for(let i=0;i<5;i++){let x=(isRetreat?60:110)+i*88+Math.sin(t*.7+i*2)*13,y=(isRetreat?242:171)+(i*53)%139+Math.cos(t*.8+i)*10;pixelButterfly(g,x,y,['#edb1c0','#eed294','#aab8d8'][i%3],Math.floor(t*10+i))}for(let i=0;i<3;i++){let x=75+i*27+Math.sin(t*.23+i)*6,y=384+(i%2)*9;pixelBird(g,x,y,Math.floor(t*3+i))}}
 else if(world===1){for(let i=0;i<3;i++){let x=129+i*13+Math.sin(t*.2+i)*5,y=isRetreat?248+i*4:180+i*5;pixelBird(g,x,y,Math.floor(t*3+i),'#aa665f')}for(let i=0;i<6;i++){let x=52+i*91,y=83+Math.sin(t*.3+i)*13;R(g,x,y,1,2,'#dcebf0')}}
 else {for(let i=0;i<5;i++){let x=65+i*113+Math.sin(t*.3+i)*11,y=305+Math.cos(t*.6+i)*14;if(Math.sin(t*2+i)>.1){R(g,x,y,2,2,'#ffe2a5');R(g,x-1,y-1,4,4,'#e8cf8b40')}}if(isRetreat){let x=466+(t*8)%150,y=118+Math.sin(t*.36)*17;artLine(g,x,y,x-9,y+5,'#d9d4d080');R(g,x,y,2,2,'#fff0b4')}}
}
const priorFloatingScenery=floatingScenery;
floatingScenery=function(g,m){priorFloatingScenery(g,m);if(area==='overworld')livingDetails(g,false)};
// Distinct room surfaces and hand-composed small objects. This is decoration only;
// all collision and mission table coordinates remain unchanged.
const originalRoomSurfaces=roomFloor;
roomFloor=function(g,t,k){
 originalRoomSurfaces(g,t,k);let kind=indoorTypes[world][k],p=artPalettes[world];
 if(['cafe','cafeNight','market','festival'].includes(kind)){
  let a=world===2?'#8f7c95':'#c7a286',b=world===2?'#6e637d':'#a98170';
  for(let y=176;y<291;y+=10)for(let x=208;x<432;x+=10){let col=((x-208)/10+(y-176)/10)%2===0?a:b;R(g,x,y,Math.min(10,432-x),Math.min(10,291-y),col);R(g,x+1,y,Math.min(8,430-x),1,shade(col,20));R(g,x,y+9,Math.min(10,432-x),1,shade(col,-20))}
 }else if(['greenhouse','lanternShop','workshop'].includes(kind)){
  let a=world===2?'#7d8990':kind==='greenhouse'?'#a3b49a':'#ac8b73';
  for(let y=176;y<291;y+=12)for(let x=208+(Math.floor(y/12)%2)*6;x<432;x+=14){R(g,x,y,Math.min(13,432-x),Math.min(11,291-y),a);R(g,x,y,Math.min(13,432-x),1,shade(a,27));R(g,x,y+10,Math.min(13,432-x),1,shade(a,-22))}
 }
 // Baseboard, little framed room-specific décor and wall shelves.
 for(let xx=211;xx<430;xx+=19){R(g,xx,172,17,1,p.road[1]);R(g,xx+1,173,15,1,p.road[3])}
 for(let [j,xx] of [260,375].entries()){
  outline(g,xx-10,145,20,16,'#f3dbb4','#684958');R(g,xx-8,147,16,12,world===2?'#5d587d':'#93a695');
  if(kind==='greenhouse')craftedFlower(g,xx,154,treeColors.oak,'#f1b8bc',j);
  else if(kind==='workshop'||kind==='market')box(g,xx,157,'#b36973');
  else if(kind==='cafe'||kind==='cafeNight'){R(g,xx-5,150,9,6,'#e8d3b3');R(g,xx+4,151,3,3,'#e8d3b3');R(g,xx-6,156,13,1,'#af8067')}
  else if(world===2)star(g,xx-3,149,'#f9d58a');else if(world===1)artShape(g,xx,157,[[0,-9],[-7,0],[7,0]],'#426a55');else heart(g,xx-3,150,'#c37b8c')
 }
};
const originalRoomObject=fixture;
fixture=function(g,x,y,kind,t){
 originalRoomObject(g,x,y,kind,t);
 if(kind==='table'){
  // A ceramic pot, pastry, napkin and saucer painted in perspective.
  pixelEllipse(g,x-7,y-10,5,2,'#e0cfb3');pixelEllipse(g,x-7,y-11,3,2,'#a67451');R(g,x-8,y-12,2,1,'#e0b684');R(g,x+1,y-10,7,3,'#edc9b2');R(g,x+2,y-10,5,1,'#fff0d3')
 }else if(kind==='plant'){herbPlanter(g,x,y,world===2?2:0)}
 else if(kind==='piano'){R(g,x-16,y-19,32,2,'#d5b49d');R(g,x-3,y-25,7,7,'#ead8bb');R(g,x-2,y-23,5,1,'#8c747a');R(g,x-2,y-21,5,1,'#8c747a')}
 else if(kind==='shelf'){for(let j=0;j<4;j++){R(g,x-13+j*7,y-27,5,3,['#cfaa70','#b66f85','#779f89','#b2a3ba'][j]);R(g,x-12+j*7,y-27,3,1,'#f1d8a7')}}
};
