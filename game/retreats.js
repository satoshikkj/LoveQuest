'use strict';
// Hand-composed scenic regions: each is a separate walkable 640x480 map.
// Shared collision anchors preserve all existing mission positions and saves.
const retreats=[
 {name:'Costa das Rosas',subtitle:'O lugar onde o mar guarda nossas promessas',gate:[320,455],spawn:[320,418],exit:[320,456],
  finds:[{pos:[129,312],label:'Concha rosada',icon:'gem'},{pos:[312,200],label:'Rosa selvagem',icon:'flower'},{pos:[540,242],label:'Carta à deriva',icon:'letter'}],finish:[491,350],activity:'Pôr do sol a dois',choices:['Relembrar o primeiro encontro','Imaginar nossa próxima viagem','Apenas ficar aqui juntos'],reward:'Postal da Costa das Rosas'},
 {name:'Refúgio das Auroras',subtitle:'Uma pequena aldeia além das montanhas',gate:[320,455],spawn:[320,418],exit:[320,456],
  finds:[{pos:[137,295],label:'Cristal de gelo',icon:'gem'},{pos:[316,184],label:'Sino dourado',icon:'star'},{pos:[527,299],label:'Presente da montanha',icon:'gift'}],finish:[451,393],activity:'Luzes da aurora',choices:['Desejar paz','Desejar novas aventuras','Desejar outros Natais juntos'],reward:'Postal do Refúgio das Auroras'},
 {name:'Baía da Meia-Noite',subtitle:'Um horizonte inteiro de novos começos',gate:[320,455],spawn:[320,418],exit:[320,456],
  finds:[{pos:[132,300],label:'Estrela do cais',icon:'star'},{pos:[317,176],label:'Lanterna de papel',icon:'gift'},{pos:[528,332],label:'Mensagem em garrafa',icon:'letter'}],finish:[492,222],activity:'Um desejo sob as estrelas',choices:['Descobrir novos lugares','Construir nossos sonhos','Continuar escolhendo você'],reward:'Postal da Baía da Meia-Noite'}
];
const retreatCache=new Map();
function retreatFindCount(){return retreats[world].finds.filter((_,i)=>sideDone.includes('retreat-find'+i)).length}
function retreatCurrent(){return retreats[world]}
function retreatOpen(){return chapter>=2}
let retreatPathPlan=[];
function retreatRoad(g,points,p,width=30){retreatPathPlan.push({points,p,width})}
function paintRetreatRoads(g,w){
 let segments=retreatPathPlan.flatMap(a=>a.points.slice(1).map(([x,y],i)=>{let [ax,ay]=a.points[i],dx=x-ax,dy=y-ay;return {ax,ay,dx,dy,l:dx*dx+dy*dy,width:a.width,p:a.p}})),rand=rng(7113+w*17);
 for(let y=0;y<MH;y+=2)for(let x=0;x<MW;x+=2){let best=Infinity,p;
  for(let s of segments){let q=Math.max(0,Math.min(1,((x-s.ax)*s.dx+(y-s.ay)*s.dy)/s.l)),a=x-(s.ax+s.dx*q),b=(y-(s.ay+s.dy*q))*1.25,d=Math.sqrt(a*a+b*b)-s.width*.48;if(d<best){best=d;p=s.p}}
  best+=Math.sin(x*.09+y*.036)*1.6+Math.cos(y*.08-x*.023)*1.2;if(best>4)continue;let c=best>1?p[0]:best>-3?p[1]:p[2];if(best<-6&&rand()>.91)c=shade(c,rand()>.45?9:-12);R(g,x,y,2,2,c);
  if(best<-9&&w===2&&x%14===0&&y%10===0){R(g,x,y,9,1,shade(p[2],12));R(g,x,y+1,10,1,p[1])}
 }
 retreatPathPlan=[];
}
function cliffFace(g,points,colors){
 pixelPoly(g,points.map(([x,y])=>[x,y+23]),colors[0]);pixelPoly(g,points.map(([x,y])=>[x,y+15]),colors[1]);
 for(let i=0;i<points.length-1;i++){let [x,y]=points[i],[xx,yy]=points[i+1];if(yy<y-50)continue;let n=Math.ceil(Math.hypot(xx-x,yy-y)/12);for(let j=0;j<n;j++){let a=x+(xx-x)*j/n,b=y+(yy-y)*j/n;R(g,a,b+7,3,14,colors[0]);R(g,a+3,b+9,2,9,colors[2]);R(g,a+4,b+22,8,1,colors[0])}}
 pixelPoly(g,points,colors[2]);artLine(g,points[0][0],points[0][1],points[1][0],points[1][1],colors[3],2)
}
function retreatCottage(g,x,y,kind){
 let wall=kind===1?'#b88d63':kind===2?'#837d99':'#d7b391',wood=kind===2?'#4e425d':'#624139',roof=kind===1?'#995448':kind===2?'#595171':'#b7656e',edge=kind===2?'#ddbd8b':'#e8bc83';
 pixelEllipse(g,x+18,y+4,53,12,'#27303c66');artShape(g,x,y,[[-44,-61],[39,-61],[55,-48],[55,-7],[40,2],[-44,2]],wood);
 R(g,x-42,y-58,82,57,wall);R(g,x+40,y-48,13,42,shade(wall,-27));for(let xx=x-40;xx<x+42;xx+=8){R(g,xx,y-55,1,51,shade(wall,-28));R(g,xx+1,y-54,1,49,shade(wall,23))}
 let pts=[[-50,-57],[-31,-92],[25,-92],[49,-65],[58,-58],[39,-53],[-48,-53]];
 artShape(g,x,y,pts,'#44353f');artShape(g,x,y,[[-47,-57],[-27,-90],[24,-90],[46,-65],[36,-57]],roof);
 for(let yy=y-84;yy<y-58;yy+=6){let l=x-28-Math.floor((yy-(y-90))*.57),r=x+25+Math.floor((yy-(y-90))*.53);R(g,l,yy,r-l,1,shade(roof,-37));for(let xx=l+3;xx<r-4;xx+=9){R(g,xx,yy+1,5,1,shade(roof,35));R(g,xx+5,yy+2,1,3,shade(roof,-22))}}
 artLine(g,x-46,y-58,x-27,y-90,edge,2);R(g,x-47,y-58,87,4,wood);R(g,x-46,y-58,85,1,edge);
 if(kind===1){artShape(g,x,y,[[-48,-60],[-27,-92],[24,-92],[45,-65],[35,-62],[27,-69],[15,-67],[7,-72],[-3,-67],[-15,-71],[-25,-63],[-35,-65]],'#d2e3df');artLine(g,x-45,y-63,x-27,y-89,'#fff2df',2);R(g,x-27,y-91,49,2,'#f6f2e5')}
 for(let xx of [x-37,x+18])timberWindow(g,xx,y-47,19,23,true,edge);
 trimDoor(g,x-7,y-32,themes[kind],'home');R(g,x-42,y-5,81,4,'#8e7770');R(g,x-43,y-6,86,1,edge);
 R(g,x+13,y-99,14,24,wood);for(let yy=y-97;yy<y-79;yy+=5){R(g,x+15,yy,10,4,shade(wall,-19));R(g,x+15,yy,9,1,edge)}R(g,x+10,y-100,20,4,kind===1?'#e9eae1':edge);
 for(let xx of [x-47,x+48]){if(kind===1)carvedPot(g,xx,y+2,'#9c6d4d');else herbPlanter(g,xx,y+1,kind)}
 if(kind===1)wreath(g,x,y-20);else if(kind===2)for(let j=0;j<9;j++)R(g,x-36+j*9,y-59+(j%2),2,2,'#ffd894');
}
function retreatDeck(g,x,y,w,h,kind=0){let c=kind===2?'#927d84':'#ba885b';R(g,x-3,y-3,w+6,h+9,'#40343c');R(g,x,y,w,h,c);for(let yy=y;yy<y+h;yy+=7){R(g,x,yy,w,1,shade(c,-35));R(g,x+2,yy+1,w-4,1,shade(c,34));for(let xx=x+(Math.floor(yy/7)%2)*17;xx<x+w-3;xx+=34)R(g,xx,yy+2,1,4,shade(c,-24))}R(g,x,y+h,w,5,shade(c,-35));for(let xx=x+4;xx<x+w;xx+=17){R(g,xx,y+h,3,12,'#543b3b');R(g,xx,y+h,1,10,shade(c,15))}}
function retreatWaterline(x,w){return w===0?480-(x-335)*.44+Math.sin(x*.020)*9+Math.cos(x*.043)*4:w===1?75+Math.sin(x*.027)*13:w===2?230+Math.sin(x*.017)*18+Math.cos(x*.037)*9:400}
function retreatTerrain(g,w){
 retreatPathPlan=[];const p=artPalettes[w],r=rng(202612+w*991);
 const land=w===0?['#506f52','#638b59','#7aa268','#9bb779','#b5c38a']:w===1?['#91aebb','#b7cdd0','#d4e1db','#e9eee5','#f7f2de']:['#2b354b','#37465e','#485a72','#627289','#7a8995'];
 const water=w===0?['#214f62','#377f85','#58aaa0','#8cc7ae','#d5d7ad']:w===1?['#426b82','#6f9fac','#a9ced2','#dce6e1','#eef2e5']:['#172c4c','#244364','#356280','#60849a','#b3b2b6'];
 for(let y=0;y<MH;y+=2)for(let x=0;x<MW;x+=2){let n=Math.sin(x*.028+Math.cos(y*.018)*2)*.52+Math.cos(y*.045+x*.012)*.29+(r()-.5)*.25,idx=Math.max(0,Math.min(4,Math.floor((n+1)*2.5))),c=land[idx],shore=retreatWaterline(x,w);
  if(w===0){let d=y-shore;if(x>335){if(d<14&&d>-10)c=d>0?'#d7bb83':'#b5a36f';if(d>=14)c=water[d<21?4:d<31?3:d<46?2:idx<2?0:1]}else if(y<102){let d2=102-y;c=d2<12?'#a0a477':land[Math.max(0,idx-1)]}}
  if(w===1){let dx=(x-126)/102,dy=(y-177)/65,d=Math.hypot(dx,dy);if(d<1.12)c=d>.99?land[0]:d>.91?water[4]:water[idx<2?1:2];if(y<shore)c=land[Math.max(0,idx-1)]}
  if(w===2&&x>406){let d=shore-x+420; // right-hand harbor water, rocky shoreline at x~455
   let line=437+Math.sin(y*.023)*15+Math.cos(y*.041)*7,dist=x-line;if(dist>-8)c=dist<5?'#a59a8c':dist<13?water[4]:dist<25?water[2]:water[idx<2?0:1]}
  R(g,x,y,2,2,c)
 }
 for(let i=0;i<5700;i++){let x=r()*MW,y=r()*MH;
  if(w===0&&x>335&&y>retreatWaterline(x,w)+14||w===2&&x>450+Math.sin(y*.023)*15){if(i%2===0)R(g,x,y,3+r()*10,1,water[2]);if(i%9===0)R(g,x+3,y-1,5,1,water[3])}
  else if(i%3===0){R(g,x,y,2+r()*3,1,land[i%2?1:3]);if(i%9===0)R(g,x+1,y+1,1,2,land[0])}
 }
 if(w===0){
  cliffFace(g,[[0,36],[68,20],[160,32],[240,18],[315,42],[399,24],[458,38],[482,78],[411,95],[318,84],[261,106],[167,85],[76,103],[0,89]],['#594b50','#8a7563','#7c9a60','#b9bc7b']);
  // Waterfall spilling through the old terrace into a stone basin.
  pixelPoly(g,[[186,24],[218,25],[224,78],[216,118],[207,152],[181,145],[189,111],[182,80]],'#3b7983');
  for(let j=0;j<8;j++){artLine(g,188+j*4,29,189+j*3,139,j%2?'#95d3cc':'#d7e9d4',2)}
  pixelEllipse(g,203,150,35,13,'#3e777c');pixelEllipse(g,201,148,27,10,'#90c7b5');pixelEllipse(g,201,148,20,5,'#d3dfbc');
  retreatRoad(g,[[320,480],[315,414],[261,375],[255,300],[308,258],[312,198],[346,141]],['#967e5d','#c1a276','#e3c28b'],42);
  retreatRoad(g,[[265,306],[190,320],[129,313],[77,274]],['#967e5d','#c1a276','#e3c28b'],33);
  retreatRoad(g,[[307,257],[408,263],[474,241],[540,241]],['#967e5d','#c1a276','#e3c28b'],30);
  retreatRoad(g,[[315,413],[415,409],[490,350]],['#967e5d','#c1a276','#e3c28b'],37);
  paintRetreatRoads(g,w);
  // Flower rows, picnic terrace, boardwalk and shell-strewn sand.
  for(let i=0;i<70;i++){let x=18+(i%10)*13+Math.sin(i)*3,y=338+Math.floor(i/10)*15;craftedFlower(g,x,y,treeColors.oak,['#f0d098','#e4acb1','#b29bc6','#f3e0af'][i%4],i)}
  retreatDeck(g,463,318,96,23);for(let xx=469;xx<556;xx+=15){R(g,xx,309,3,13,'#624638');R(g,xx,309,1,11,'#dab57c')}R(g,468,311,88,2,'#a87b51');
  for(let [x,y] of [[490,368],[530,358],[600,337]]){R(g,x,y,5,2,'#eed9aa');R(g,x+1,y-2,3,3,'#f1e0c1')}
 }else if(w===1){
  // Overlapping alpine ridge planes with fractured rock and snow-covered edges.
  for(let i=0;i<9;i++){let x=25+i*79,y=60+(i%3)*13;artShape(g,x,y,[[-67,32],[-41,-5],[-16,-36],[0,-55],[20,-27],[39,-14],[71,30]],'#738a9a');artShape(g,x,y,[[-55,25],[-16,-36],[0,-55],[16,-32],[-5,-23],[-18,-4],[-25,1]],'#d4e2df');artShape(g,x,y,[[0,-55],[19,-27],[39,-14],[59,20],[11,-7],[12,-17]],'#a9c2cd')}
  pixelEllipse(g,126,177,105,67,'#aecbd0');pixelEllipse(g,126,176,98,61,'#7eafba');pixelEllipse(g,126,174,88,50,'#bbd5d5');
  for(let i=0;i<25;i++){let x=70+r()*115,y=140+r()*72;artLine(g,x,y,x+8,y+4,'#e9eeea');artLine(g,x+8,y+4,x+4,y+8,'#97c2c7')}
  retreatRoad(g,[[320,480],[320,418],[283,349],[298,260],[316,184],[361,134]],['#9a9b97','#c7b99e','#ead5b0'],42);
  retreatRoad(g,[[287,349],[212,334],[137,295]],['#9a9b97','#c7b99e','#ead5b0'],34);
  retreatRoad(g,[[299,260],[414,247],[527,299]],['#9a9b97','#c7b99e','#ead5b0'],35);
  retreatRoad(g,[[320,418],[405,424],[451,393]],['#9a9b97','#c7b99e','#ead5b0'],33);
  paintRetreatRoads(g,w);
  for(let i=0;i<32;i++){let x=25+r()*590,y=112+r()*323;pixelEllipse(g,x,y,8+r()*7,3,'#acc0c3');pixelEllipse(g,x-1,y-1,6,2,'#f5f3e4')}
  retreatDeck(g,84,236,82,20,1);for(let j=0;j<6;j++)stoneCluster(g,216+j*18,105+j%2*5,.9,['#6c8188','#a4b4b6','#cbd1c7','#eae9db']);
 }else{
  retreatRoad(g,[[320,480],[320,418],[275,350],[281,264],[316,176],[315,95]],['#343d53','#6b6a7f','#93909c'],48);
  retreatRoad(g,[[282,264],[210,255],[132,300]],['#343d53','#6b6a7f','#93909c'],39);
  retreatRoad(g,[[281,264],[397,252],[490,222]],['#343d53','#6b6a7f','#93909c'],40);
  retreatRoad(g,[[320,418],[408,394],[528,332]],['#343d53','#6b6a7f','#93909c'],36);
  paintRetreatRoads(g,w);
  // Skyline above the quay, with staggered silhouettes and lit windows.
  for(let i=0;i<13;i++){let x=i*34+12,h=30+(i*31)%52,y=106;R(g,x,y-h,29,h,'#252940');R(g,x+2,y-h+2,25,4,'#4b455d');for(let yy=y-h+12;yy<y-7;yy+=9)for(let xx=x+5;xx<x+25;xx+=8)if((xx+yy)%5!==0)R(g,xx,yy,3,4,(xx+yy)%3?'#edc88c':'#b29b98')}
  for(let i=0;i<22;i++){let x=36+i*17,y=108;R(g,x,y,14,2,'#b6a597');R(g,x,y+2,14,3,'#514960')}
  retreatDeck(g,406,192,150,49,2);retreatDeck(g,412,320,150,44,2);for(let [y,w0] of [[190,150],[318,150]]){for(let xx=408;xx<408+w0;xx+=18){R(g,xx,y-10,3,13,'#5d4a61');R(g,xx+1,y-9,1,11,'#c9ae94')}R(g,408,y-8,w0,2,'#ac918c')}
  for(let j=0;j<14;j++){let x=459+r()*145,y=120+r()*300;if(y>188&&y<244||y>317&&y<369)continue;R(g,x,y,6+r()*10,1,'#a1adc044')}
 }
}
function retreatLandscapeDetails(g,w){
 let r=rng(9001+w*770),palette=artPalettes[w],flora=treeColors[w===0?'oak':w===1?'fir':'night'];
 function grove(cx,cy,rx,ry,n){for(let i=0;i<n;i++){let a=r()*Math.PI*2,d=Math.sqrt(r()),x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;if(x<5||x>MW-5||y<10||y>MH-5)continue;if(w===0&&x>335&&y>retreatWaterline(x,w)+10||w===2&&x>429+Math.sin(y*.023)*15)continue;
   if(i%5===0)stoneCluster(g,x,y,.55,palette.bank);
   else if(w===1){pixelEllipse(g,x,y,4+i%3,2,'#b5c8cb');leafyTuft(g,x,y,flora,i+70);R(g,x-3,y-1,7,1,'#e8ece5')}
   else if(w===0&&i%2===0)craftedFlower(g,x,y,flora,['#f4d19b','#e6a3b6','#b9a3d5','#f8e3ad'][i%4],i+70);
   else leafyTuft(g,x,y,flora,i+80);
 }}
 if(w===0){
  for(let [x,y,rx,ry,n] of [[65,118,46,16,34],[119,245,46,26,49],[220,166,42,20,30],[412,122,53,26,40],[577,168,53,72,90],[191,402,39,35,48],[390,366,50,30,54],[583,299,43,25,30],[32,458,40,16,21]])grove(x,y,rx,ry,n);
  // strata and darker fractured edges on the elevated terrace.
  for(let i=0;i<100;i++){let x=9+r()*460,y=34+r()*49;if(x>178&&x<225)continue;R(g,x,y,3+r()*7,1,i%3?'#a2aa71':'#688754');if(i%7===0)leafyTuft(g,x,y,flora,i)}
  for(let x=7;x<467;x+=11){let y=80+Math.sin(x*.017)*9;R(g,x,y+8,7,2,'#77644f');R(g,x+2,y+10,3,3,'#a58a6d')}
  for(let i=0;i<18;i++){let x=182+r()*40,y=128+r()*31;R(g,x,y,3+r()*6,1,'#e2e9d7');if(i%3===0)R(g,x+2,y+1,3,1,'#86bab2')}
  for(let x=450;x<630;x+=8){let y=retreatWaterline(x,0);R(g,x,y+14,6,1,'#f2e1b9');if(x%3===0)R(g,x+2,y+6,3,2,'#b8a16d')}
 }else if(w===1){
  for(let [x,y,rx,ry,n] of [[51,113,43,18,16],[225,94,52,16,25],[259,208,18,29,12],[493,141,75,26,45],[575,244,66,25,26],[54,329,46,40,31],[211,390,35,33,29],[570,410,63,30,30],[377,344,35,22,16]])grove(x,y,rx,ry,n);
  // Individual stone bands and shaded ribs break up the mountain silhouette.
  for(let i=0;i<220;i++){let x=r()*MW,y=58+r()*49;if(y<101&&i%3)R(g,x,y,2+r()*5,1,['#91a8b2','#c1d2d4','#e5ece2'][i%3]);if(i%17===0)R(g,x,y+1,3,2,'#6d8796')}
  for(let i=0;i<24;i++){let x=47+r()*150,y=132+r()*87;if(((x-126)/90)**2+((y-176)/54)**2<1)R(g,x,y,4+r()*8,1,i%3?'#d9e9e4':'#7eaab7')}
 }else{
  for(let [x,y,rx,ry,n] of [[54,130,38,20,25],[236,135,28,22,29],[394,156,18,28,18],[65,253,39,25,31],[166,219,24,21,24],[59,372,44,43,46],[239,420,31,24,28],[382,345,23,29,27]])grove(x,y,rx,ry,n);
  // Waterfront embankment, bollards and wet cobblestone clusters.
  for(let y=115;y<465;y+=11){let x=426+Math.sin(y*.023)*15+Math.cos(y*.041)*7;if((y>=188&&y<=250)||(y>=316&&y<=373))continue;stoneCluster(g,x,y,.53,['#424559','#676b79','#898b94','#c0b0a1'])}
  for(let i=0;i<40;i++){let x=266+(i%5)*9,y=288+Math.floor(i/5)*7;R(g,x,y,7,4,'#79798c');R(g,x+1,y,5,1,'#aa9ca0');R(g,x,y+3,7,1,'#484c65')}
  for(let i=0;i<16;i++){let x=470+i*8,y=106+(i%3)*5;R(g,x,y,4,1,'#d8bb8c55')}
 }
}
function retreatStatic(w){
 let cv=document.createElement('canvas');cv.width=MW;cv.height=MH;let g=cv.getContext('2d');retreatTerrain(g,w);retreatLandscapeDetails(g,w);
 let obj=[],solid=[];const put=(x,y,render,collision=null)=>{obj.push({y,draw:v=>render(v,x,y)});if(collision)solid.push({rect:[x+collision[0],y+collision[1],collision[2],collision[3]]})};
 if(w===0){
  for(let [i,[x,y]] of [[48,145],[102,198],[61,272],[179,229],[221,208],[372,189],[432,161],[418,315],[380,456],[235,448],[37,444],[598,278]].entries())put(x,y,(v,x0,y0)=>atelierTree(v,x0,y0,i%3?'cherry':'birch',i+30),[-7,-8,14,11]);
  put(552,153,(v,x,y)=>atelierTree(v,x,y,'oak',103,1.04),[-7,-8,14,11]);put(608,195,(v,x,y)=>atelierTree(v,x,y,'cherry',104,.85),[-7,-8,14,11]);put(43,365,(v,x,y)=>atelierTree(v,x,y,'birch',105,.84),[-7,-8,14,11]);put(390,143,(v,x,y)=>retreatCottage(v,x,y,w),[-43,-56,92,58]);
  for(let x of [88,186,365,420])put(x,348+(x%3)*8,(v,x,y)=>herbPlanter(v,x,y),[-8,-10,16,12]);
  for(let x of [272,384,458])put(x,420,(v,x,y)=>lantern(v,x,y,true),[-3,-4,6,6]);
  put(491,350,(v,x,y)=>{artShape(v,x,y,[[-22,-12],[22,-12],[24,5],[-24,5]],'#aa736b');for(let xx=-20;xx<24;xx+=7)R(v,x+xx,y-10,3,14,'#f1c7a5');carvedPot(v,x-18,y, '#b98252');box(v,x+15,y,'#ad7762')});
 }else if(w===1){
  for(let [i,[x,y]] of [[38,124],[102,111],[224,166],[262,141],[369,172],[469,157],[571,167],[57,279],[74,369],[187,406],[242,448],[588,419],[521,449]].entries())put(x,y,(v,x,y)=>atelierFir(v,x,y,themes[w],true,i+40),[-7,-8,14,11]);
  put(530,116,(v,x,y)=>atelierFir(v,x,y,themes[w],true,77),[-7,-8,14,11]);put(612,362,(v,x,y)=>atelierFir(v,x,y,themes[w],true,91),[-7,-8,14,11]);put(430,224,(v,x,y)=>retreatCottage(v,x,y,w),[-43,-56,96,58]);
  put(137,295,snowFigure,[-12,-9,24,12]);put(527,299,(g,x,y)=>giftStack(g,x,y));
  for(let [x,y] of [[267,285],[371,263],[364,422],[502,387]])put(x,y,(g,x,y)=>lantern(g,x,y,true),[-3,-4,6,6]);
  put(451,393,(v,x,y)=>{for(let j=0;j<4;j++)carvedPot(v,x-21+j*14,y-8,'#946c53');paperLamps(v,x,y)});
 }else{
  for(let [i,[x,y]] of [[49,143],[108,207],[192,137],[242,189],[373,154],[384,306],[90,405],[239,440],[383,456]].entries())put(x,y,(v,x,y)=>atelierTree(v,x,y,'night',i+71),[-7,-8,14,11]);
  put(47,342,(v,x,y)=>atelierTree(v,x,y,'night',102,.9),[-7,-8,14,11]);put(134,207,(v,x,y)=>retreatCottage(v,x,y,w),[-43,-56,96,58]);
  for(let [x,y] of [[273,197],[255,306],[366,251],[359,396],[440,228],[548,226],[442,358],[549,352]])put(x,y,(v,x,y)=>lantern(v,x,y,true),[-3,-4,6,6]);
  put(492,222,telescope,[-10,-7,20,10]);put(528,332,(v,x,y)=>paperLamps(v,x,y));
  for(let [x,y] of [[180,367],[210,369],[182,405]])put(x,y,(v,x,y)=>herbPlanter(v,x,y,2),[-9,-8,18,11]);
 }
 put(287,449,(g,x,y)=>woodenSign(g,x,y,'VILA'));put(353,449,(g,x,y)=>lantern(g,x,y,true),[-4,-4,8,8]);
 return {background:cv,objects:obj,solids:solid}
}
function loadRetreat(entry){
 area='retreat';let c=retreatCache.get(world);if(!c){c=retreatStatic(world);objects=c.objects;cacheStaticArt();c.objects=objects;retreatCache.set(world,c);if(retreatCache.size>2)retreatCache.delete(retreatCache.keys().next().value)}
 background=c.background;objects=c.objects;solids=c.solids;pos=entry?{x:entry[0],y:entry[1]}:{x:retreatCurrent().spawn[0],y:retreatCurrent().spawn[1]};
 let name=retreatCurrent().name;if(!visited.includes(name)){visited.push(name);achievement('Além da vila')}trail=[];$('areaLabel').textContent=name;setTransition();updateHUD();draw();
}
function blockedRetreat(x,y){
 if(x<12||x>MW-12||y<116||y>MH-12)return true;
 if(world===0&&(x>335&&y>retreatWaterline(x,0)+12&&!(x>459&&x<562&&y>=312&&y<347)||x>165&&x<239&&y<159))return true;
 if(world===1&&((x-126)/98)**2+((y-176)/61)**2<1)return true;
 if(world===2&&x>429+Math.sin(y*.023)*15+Math.cos(y*.041)*7&&!((y>195&&y<241||y>323&&y<364)&&x<557))return true;
 return solids.some(o=>o.rect&&x>o.rect[0]-4&&x<o.rect[0]+o.rect[2]+4&&y>o.rect[1]-3&&y<o.rect[1]+o.rect[3]+3)
}
function retreatPortal(){return retreatCurrent().gate}
function visitRetreat(){if(!retreatOpen()){notifyGame('Este caminho abre após a segunda lembrança.');return}loadArea('retreat');saveProgress(false)}
function returnFromRetreat(){loadArea('overworld',[320,427]);saveProgress(false)}
function retreatTargets(){let a=retreatCurrent();if(retreatFindCount()<3)return a.finds.filter((_,i)=>!sideDone.includes('retreat-find'+i)).map(x=>x.pos);return sideDone.includes('retreat-finish')?[]:[a.finish]}
function retreatInteract(){
 const a=retreatCurrent();if(pointNear(a.exit,27)){returnFromRetreat();return}
 let index=a.finds.findIndex((f,i)=>pointNear(f.pos,29)&&!sideDone.includes('retreat-find'+i));
 if(index>=0){let f=a.finds[index];sideDone.push('retreat-find'+index);addItem(f.label);pose('carry');soundNotes([587,740,880]);updateHUD();saveProgress(false);return}
 if(pointNear(a.finish,38)){if(retreatFindCount()<3){notifyGame('Encontre os três tesouros para preparar este encontro.');return}
  if(sideDone.includes('retreat-finish')){retreatPostcard();return}
  let root=panel(a.activity);paragraph(root,'O mundo desacelera por um instante. '+gift.from+' preparou este cantinho para '+gift.to+'. O que você gostaria de fazer?');
  for(let choice of a.choices)root.append(button(choice,()=>retreatMiniGame(choice)));return
 }
 notifyGame('Aproxime-se de um tesouro ou do mirante.')
}
function retreatPostcard(){
 let a=retreatCurrent(),root=panel(a.activity),cv=el('canvas');cv.width=320;cv.height=180;cv.className='retreat-postcard';let g=cv.getContext('2d'),c=retreatCache.get(world)||retreatStatic(world);
 g.drawImage(c.background,210,130,430,290,0,0,320,180);g.save();g.scale(320/430,180/290);g.translate(-210,-130);for(let o of c.objects.slice().sort((a,b)=>a.y-b.y))o.draw(g);g.restore();
 characterSprite(g,150,158,gift.avatar,'right',false,false,0,'handhold');characterSprite(g,173,158,gift.partner,'left',false,false,0,'handhold');heart(g,158,105,'#f4b1bb');root.append(cv);paragraph(root,decisions.retreat||a.subtitle);paragraph(root,'Um novo lugar para lembrar de vocês. Seu postal foi guardado na mochila.');root.append(button('Voltar ao mundo',closePanel,'gold'));
}
function retreatAnimated(g){
 if(!settings.environment)return;let t=settings.reducedMotion?0:clock;
 if(world===0){for(let j=0;j<12;j++){let x=190+(j%7)*4,y=32+(j*17+t*55)%110;R(g,x,y,1,5,'#d0eee1a0')}for(let i=0;i<6;i++){let x=480+i*25,y=retreatWaterline(x,0)+18+Math.sin(t+i)*2;R(g,x,y,13+Math.sin(t+i)*3,1,'#e8dfb6a0')}}
 if(world===1){for(let i=0;i<26;i++){let x=22+(i*79+Math.sin(t*.5+i)*8)%596,y=(i*41+t*13)%MH;R(g,x,y,i%3===0?2:1,1,'#f9f5eac0')}for(let i=0;i<15;i++){let x=24+i*39,y=106+Math.sin(i*.5+t*.2)*8;R(g,x,y,32,2,'#95d8bf45')}}
 if(world===2){for(let i=0;i<18;i++){let x=462+i*7,y=140+(i*31)%302;if(y>189&&y<246||y>317&&y<369)continue;R(g,x+Math.sin(t+i)*3,y,6+Math.sin(t+i)*4,1,'#d7c89755')}for(let i=0;i<6;i++){let x=460+i*29,y=60+Math.sin(i*1.2+t*.08)*17;R(g,x,y,2,2,'#f5ddb9');R(g,x,y+1,8,1,'#e8bb9950')}}
}
function retreatRewardSprite(g,x,y,kind){
 pixelEllipse(g,x,y,8,3,'#32283c55');let yy=y-10+(settings.reducedMotion?0:Math.sin(clock*3)*2);
 if(kind==='letter'){outline(g,x-7,yy-5,14,9,'#f0cea2','#744858');artLine(g,x-6,yy-4,x,yy+1,'#bc8d71');artLine(g,x+6,yy-4,x,yy+1,'#bc8d71');heart(g,x-3,yy-1,'#a9546e')}
 else if(kind==='gem'){artShape(g,x,yy,[[0,-9],[6,-4],[4,4],[0,8],[-5,3],[-6,-4]],'#476b79');artShape(g,x,yy,[[0,-7],[4,-3],[2,4],[-4,-2]],'#b6d6d2')}
 else if(kind==='flower')craftedFlower(g,x,yy+6,treeColors.oak,'#edacb9',9);else if(kind==='star')star(g,x-3,yy-5,'#ffe1a5');else box(g,x,yy+6,'#b97a81');
 marker(g,x,y);
}
function drawRetreat(){
 let a=retreatCurrent(),w=canvas.width,h=canvas.height;let tx=Math.max(0,Math.min(MW-w,pos.x-w/2)),ty=Math.max(0,Math.min(MH-h,pos.y-h*.55));if(cameraSnap||settings.reducedMotion){camera.x=Math.round(tx);camera.y=Math.round(ty);cameraSnap=false}else{camera.x=Math.round(camera.x+(tx-camera.x)*.36);camera.y=Math.round(camera.y+(ty-camera.y)*.36);if(Math.abs(camera.x-tx)<2)camera.x=Math.round(tx);if(Math.abs(camera.y-ty)<2)camera.y=Math.round(ty)}ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(-camera.x,-camera.y);ctx.drawImage(background,0,0);retreatAnimated(ctx);let layer=objects.slice();
 for(let [i,f] of a.finds.entries())if(!sideDone.includes('retreat-find'+i)){let [x,y]=f.pos;layer.push({y:y+1,draw:g=>retreatRewardSprite(g,x,y,f.icon)})}
 if(retreatFindCount()===3&&!sideDone.includes('retreat-finish'))layer.push({y:a.finish[1]+1,draw:g=>marker(g,...a.finish)});
 if(sideDone.includes('retreat-finish')){let [x,y]=a.finish;layer.push({y:y+18,draw:g=>characterSprite(g,x+17,y+18,gift.partner,'down',false,false,clock,'happy')})}
 layer.push({y:pos.y,draw:g=>renderPerson(g,pos.x,pos.y,gift.avatar,face,moving)});
 layer.filter(o=>withinView(o,w,h)).sort((a,b)=>a.y-b.y).forEach(o=>o.draw(ctx));livingDetails(ctx,true);ctx.restore();
 if(settings.shadows){let tone=world===0?'#f6b57c':world===1?'#a9c6e7':'#2b3264';R(ctx,0,0,w,h,world===2?'#181e4b35':world===1?'#50607812':'#e8b07c0c');if(settings.quality!=='low'){ctx.save();ctx.globalCompositeOperation='screen';let lights=world===0?[[390,122],[272,394],[384,394],[458,394]]:world===1?[[430,205],[267,257],[371,235],[364,394],[502,359]]:[[273,169],[255,278],[366,223],[440,200],[548,198],[442,330],[549,324]];for(let [x,y] of lights)artGlow(ctx,x-camera.x,y-camera.y,42,world===2?'#ffcb83':world===1?'#f0d1a2':tone,.24);ctx.restore()}}
 if(active&&!cinematic&&!menu){drawMini();drawQuestCompass(ctx,w,h)}
}
function retreatObjective(){let a=retreatCurrent();return sideDone.includes('retreat-finish')?'Postal guardado · explore ou retorne à vila.':retreatFindCount()<3?'Encontre os três tesouros · '+retreatFindCount()+'/3':'Vá ao mirante para preparar o encontro.'}
function retreatMap(root){let a=retreatCurrent(),mapCanvas=el('canvas');mapCanvas.width=320;mapCanvas.height=240;mapCanvas.className='retreat-postcard';let g=mapCanvas.getContext('2d');g.drawImage(background,0,0,320,240);for(let f of a.finds)R(g,f.pos[0]/2-2,f.pos[1]/2-2,5,5,'#f9d28b');R(g,a.exit[0]/2-3,a.exit[1]/2-3,7,7,'#a9e1c3');R(g,pos.x/2-2,pos.y/2-2,5,5,'#fc728d');root.append(mapCanvas);paragraph(root,a.name+' · '+retreatObjective());paragraph(root,'Rosa: você · dourado: tesouros · verde: retorno à vila.');root.append(button('Retornar à vila',()=>{closePanel();returnFromRetreat()},'gold'))}

function retreatMiniGame(choice){
 const a=retreatCurrent(),root=panel(a.activity),kind=world;
 let labels=kind===0?['Rosa','Concha','Sol','Mar']:kind===1?['Sino','Estrela','Vela','Pinheiro']:['Lua','Estrela','Cometa','Lanterna'];
 const icons=kind===0?['flower','gem','star','photo']:kind===1?['gift','star','letter','flower']:['gem','star','photo','gift'];
 const sequence=kind===0?[0,1,2,3,0]:kind===1?[2,0,1,3,1]:[1,0,2,3,1],status=el('p'),guide=el('div',undefined,'retreat-sequence'),grid=el('div',undefined,'retreat-games');
 paragraph(root,kind===0?'Monte a pequena coleção do piquenique seguindo a sequência.':kind===1?'Acenda as luzes do refúgio na ordem indicada.':'Conecte as cinco luzes da constelação na ordem indicada.');
 let index=0,done=false;root.append(status,guide,grid);const reset=()=>{index=0;paint();soundNotes([392])};
 function paint(){status.textContent=done?'Encontro preparado!':index+' / '+sequence.length+' · '+labels[sequence[index]];guide.replaceChildren();for(let [i,k] of sequence.entries()){let b=el('span',labels[k]);if(i<index)b.className='lit';if(i===index)b.className='next';guide.append(b)}}
 function step(k){if(done)return;if(k!==sequence[index]){status.textContent='Tente '+labels[sequence[index]]+' · sem perder progresso.';soundNotes([330]);return}index++;soundNotes([440+index*72]);if(index===sequence.length){done=true;paint();sideDone.push('retreat-finish');decisions.retreat=choice;addItem(a.reward);achievement(a.activity);updateHUD();saveProgress(false);soundNotes([523,659,784,1047]);retreatPostcard()}else paint()}
 labels.forEach((name,k)=>{let b=button(name,()=>step(k)),cv=el('canvas');cv.width=cv.height=32;cv.setAttribute('aria-hidden','true');atelierIcon(cv,icons[k]);b.replaceChildren(cv,el('span',name));grid.append(b)});root.append(button('Recomeçar sequência',reset));paint();
}
