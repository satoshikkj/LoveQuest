'use strict';
// V10.5 — original pixel art direction. No external artwork or runtime asset dependency.
// All new shapes use integer scanlines. World coordinates and collision geometry stay compatible.
const artPalettes=[
 {base:['#587e58','#618857','#6e955e','#7d9b64','#8bab6f'],road:['#997c59','#ba9369','#d8b27a','#e5c48e','#edd1a0'],bank:['#516e49','#92a267','#aeb179','#c6bc88'],water:['#255d62','#397e7b','#56a09a','#83bfb0','#b4d4bb'],foliage:['#3b5143','#53694a','#688256','#8da16a','#b9be77'],sky:'#f3b695'},
 {base:['#a4b9c0','#bfd0ce','#d4e2dd','#e7ede5','#f6f3e8'],road:['#918b80','#b2a692','#cdb99b','#e1cba7','#eddebf'],bank:['#809ca7','#b5cbce','#d6e2dd','#f4f2e6'],water:['#4f798b','#79a6b5','#a3cbd2','#c2dfe1','#e1ece6'],foliage:['#233f3d','#315b4d','#447352','#739575','#cfded4'],sky:'#c6deea'},
 {base:['#333c55','#424b64','#4c5870','#5c6580','#6b728b'],road:['#3b3c52','#56536a','#747085','#929095','#b1a4a2'],bank:['#2c435a','#56677c','#7b8794','#a3a0a3'],water:['#1b3453','#274b6c','#386b87','#628ca1','#9ab4b8'],foliage:['#263b4c','#34535b','#466e68','#699181','#9caf91'],sky:'#746c9b'}
];
function pixelPoly(g,points,color){
 const ys=points.map(p=>p[1]),lo=Math.floor(Math.min(...ys)),hi=Math.ceil(Math.max(...ys));
 for(let y=lo;y<hi;y++){let cuts=[];for(let i=0,j=points.length-1;i<points.length;j=i++){
  let [ax,ay]=points[j],[bx,by]=points[i];if((ay<=y+.5&&by>y+.5)||(by<=y+.5&&ay>y+.5))cuts.push(ax+(y+.5-ay)*(bx-ax)/(by-ay));
 }cuts.sort((a,b)=>a-b);for(let i=0;i+1<cuts.length;i+=2){let x=Math.ceil(cuts[i]-.5),end=Math.ceil(cuts[i+1]-.5);if(end>x)R(g,x,y,end-x,1,color)}}
}
function artLine(g,x0,y0,x1,y1,color,thick=1){
 if(![x0,y0,x1,y1].every(Number.isFinite))return;
 x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
 let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;
 while(true){R(g,x0,y0,thick,thick,color);if(x0===x1&&y0===y1)break;let e=err*2;if(e>=dy){err+=dy;x0+=sx}if(e<=dx){err+=dx;y0+=sy}}
}
function artShape(g,x,y,points,color){pixelPoly(g,points.map(([a,b])=>[x+a,y+b]),color)}
function stoneCluster(g,x,y,scale=1,palette=artPalettes[world].bank){
 let p=(a,b)=>[x+a*scale,y+b*scale];pixelPoly(g,[p(-8,0),p(-6,-4),p(-1,-6),p(6,-4),p(9,0),p(7,3),p(-5,3)],palette[0]);
 pixelPoly(g,[p(-7,-1),p(-5,-4),p(0,-5),p(5,-3),p(6,0),p(-3,1)],palette[2]);artLine(g,x-5*scale,y-3*scale,x+1*scale,y-4*scale,palette[3]);R(g,x+1*scale,y+1*scale,5*scale,1,palette[1])
}
function leafyTuft(g,x,y,p,seed){
 let r=rng(seed);R(g,x-1,y-1,2,3,p[0]);for(let i=0;i<5;i++){let dx=Math.round((r()-.5)*7),dy=3+Math.round(r()*4);artLine(g,x,y,x+dx,y-dy,p[1],1);R(g,x+dx,y-dy,2,2,p[2]);if(i%2===0)R(g,x+dx,y-dy,1,1,p[3])}
}
function craftedFlower(g,x,y,p,c,seed=0){
 const r=rng(seed+89);artLine(g,x,y+4,x,y-4,p[0]);artLine(g,x,y+1,x-4,y-1,p[1],2);artLine(g,x,y+2,x+4,y,p[2],2);
 let s=seed%3===0?3:2;for(let [dx,dy] of [[-s,0],[0,-s],[s,0],[0,s]]){R(g,x+dx-1,y-4+dy-1,3,3,shade(c,-34));R(g,x+dx-1,y-5+dy-1,3,2,c);R(g,x+dx-1,y-5+dy-1,1,1,shade(c,23))}
 R(g,x-1,y-5,3,3,'#e6b65f');R(g,x-1,y-5,1,1,'#fff1b0');
}
function signedRect(x,y,r){let [rx,ry,w,h]=r,cx=rx+w/2,cy=ry+h/2,dx=Math.abs(x-cx)-w/2,dy=Math.abs(y-cy)-h/2;return Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0)}
function roadDistance(x,y,m){let wx=x+Math.sin(y*.031)*7+Math.cos(y*.017)*4,wy=y+Math.sin(x*.027)*8+Math.cos(x*.025)*4;let d=Infinity;for(let r of m.paths)d=Math.min(d,signedRect(wx,wy,r));return Math.min(d,Math.hypot((wx-320)*.83,(wy-243)*1.3)-43)}
function pondDistance(x,y,m){let [px,py,pw,ph]=m.pond,a=(x-px-pw/2)/(pw/2),b=(y-py-ph/2)/(ph/2),th=Math.atan2(b,a);return (Math.hypot(a,b)-1)*Math.min(pw,ph)/2+Math.sin(th*7)*2+Math.cos(th*11)*1.2}
function paintTerrain(g,w){
 let m=maps[w],pal=artPalettes[w],random=rng(9137+w*675),base=pal.base,road=pal.road,wat=pal.water,bank=pal.bank;
 R(g,0,0,MW,MH,base[2]);
 // Broad patches, clustered texture and edge transitions instead of a checkerboard.
 for(let y=0;y<MH;y+=2)for(let x=0;x<MW;x+=2){
  let n=Math.sin(x*.031+Math.sin(y*.024)*2)*.6+Math.cos(y*.05+x*.014)*.35+Math.sin((x+y)*.081)*.17+(random()-.5)*.22;
  let k=n<-.66?0:n<-.24?1:n<.27?2:n<.70?3:4;
  let d=roadDistance(x,y,m),pd=pondDistance(x,y,m),c=base[k];
  if(d<5){let edge=d>1?0:d>-2?1:d>-5?2:Math.abs(n)>.7?4:3;c=road[edge]}
  if(pd<8){if(pd>4)c=bank[1];else if(pd>0)c=bank[2];else if(pd>-4)c=bank[0];else{let idx=pd>-10?3:pd>-20?2:n<-.15?0:1;c=wat[idx]}}
  R(g,x,y,2,2,c)
 }
 // Deliberate surface marks and irregular flagstones. The winter road is worn snow, not brick.
 for(let j=0;j<4000;j++){
  let x=Math.floor(random()*MW),y=Math.floor(random()*MH),d=roadDistance(x,y,m),pd=pondDistance(x,y,m);
  if(pd<5)continue;
  if(d<-6){if(j%4===0){R(g,x,y,2+Math.floor(random()*5),1,road[w===2?4:2]);if(j%7===0)R(g,x+2,y+1,2,1,road[4])}}
  else if(d>7){if(w===1){if(j%5===0){R(g,x,y,3,1,base[4]);R(g,x+1,y+1,4,1,base[2])}}else if(j%3===0){R(g,x,y,2,1,base[1]);R(g,x+1,y-1,1,1,base[3])}}
 }
 if(w===2)for(let y=6;y<MH;y+=10)for(let x=4+(Math.floor(y/10)%2)*6;x<MW;x+=12)if(roadDistance(x+5,y+4,m)<-8&&pondDistance(x,y,m)>8){
  let c=road[2+(x+y)%3%2];R(g,x,y,10,7,c);R(g,x+1,y,8,1,road[4]);R(g,x,y+6,10,1,road[1]);R(g,x+9,y+1,1,5,road[0])
 }
 // Plaza inset mosaic with ring pavers, distinctive motif per world.
 for(let i=0;i<70;i++){let a=i*Math.PI/35,x=320+Math.cos(a)*42,y=243+Math.sin(a)*27;R(g,x-2,y-1,5,3,road[1]);R(g,x-1,y-1,3,1,road[4])}
 for(let i=0;i<18;i++){let a=i*Math.PI/9,x=320+Math.cos(a)*16,y=243+Math.sin(a)*10;R(g,x,y,2,2,w===0?'#b76777':w===1?'#f1efe2':'#d5aa73')}
 if(w===0){heart(g,316,238,'#b16775');heart(g,321,242,'#b16775')}else star(g,317,238,w===1?'#eee8d2':'#efcb85');
 // Shoreline: irregular banks, reed beds and highlights, low vegetation along safe margins.
 let [px,py,pw,ph]=m.pond;
 for(let i=0;i<100;i++){let a=i*Math.PI/50,x=px+pw/2+Math.cos(a)*(pw/2+5),y=py+ph/2+Math.sin(a)*(ph/2+5);
  if(i%5===0)stoneCluster(g,x,y,.55,bank);else{R(g,x,y,3,1,bank[3]);if(i%3===0&&w!==1)leafyTuft(g,x,y,pal.foliage,i+81)}
 }
 for(let i=0;i<135;i++){let x=px+random()*pw,y=py+random()*ph;if(pondDistance(x,y,m)>-8)continue;let n=3+Math.round(random()*10);R(g,x,y,n,1,wat[2]);if(i%7===0){R(g,x+2,y-1,Math.max(2,n-4),1,wat[3]);if(w===0&&i%14===0){pixelEllipse(g,x,y,5,2,'#456e59');R(g,x-3,y-1,4,1,'#83a36d');craftedFlower(g,x+1,y-2,pal.foliage,'#e9b6ad',i)}}}
 if(w===1)for(let i=0;i<26;i++){let x=px+random()*pw,y=py+random()*ph;if(pondDistance(x,y,m)>-14)continue;artLine(g,x,y,x+8,y+3,wat[3]);artLine(g,x+8,y+3,x+12,y,wat[2])}
 // Plant in groups, never scatter evenly across roads or house entrances.
 for(let i=0;i<150;i++){let x=18+random()*(MW-36),y=28+random()*(MH-40);if(roadDistance(x,y,m)<10||pondDistance(x,y,m)<12||m.homes.some(([a,b])=>x>a-10&&x<a+80&&y>b-25&&y<b+76))continue;
  for(let j=0;j<4;j++){let xx=x+(random()-.5)*14,yy=y+(random()-.5)*8;if(w===1){pixelEllipse(g,xx,yy,5,2,base[1]);pixelEllipse(g,xx-1,yy-1,4,2,base[4]);if(j===0&&i%3===0)leafyTuft(g,xx,yy,pal.foliage,i*3+j)}else{leafyTuft(g,xx,yy,pal.foliage,i*7+j);if(w===0&&i%3===0)craftedFlower(g,xx,yy,pal.foliage,['#ee9fa8','#f4d98c','#b79bc8','#f2c7aa'][i%4],i*4+j)}}
 }
 // Small composed flower field; decorative plants do not add hard collisions.
 if(w===0)for(let i=0;i<8;i++)for(let j=0;j<4;j++){let x=29+i*11+(j%2)*3,y=320+j*10;craftedFlower(g,x,y,pal.foliage,['#eab2b5','#f5ce89','#e8999e','#b9a1cf'][j],i*4+j)}
}
function foliageLobe(g,x,y,rx,ry,colors,r){
 const pts=[[-1,-.25],[-.82,-.68],[-.47,-.92],[.04,-1],[.43,-.88],[.84,-.6],[1,-.1],[.91,.44],[.59,.79],[.07,1],[-.42,.88],[-.8,.53]].map(([a,b])=>[x+a*rx+(r()-.5)*2,y+b*ry+(r()-.5)*2]);
 pixelPoly(g,pts,colors[0]);pixelPoly(g,pts.map(([a,b])=>[x+(a-x)*.91,y+(b-y)*.87-1]),colors[1]);
 pixelPoly(g,pts.slice(0,7).concat([[x+rx*.54,y+ry*.25],[x-rx*.16,y+ry*.45],[x-rx*.64,y+ry*.12]]).map(([a,b])=>[x+(a-x)*.78,y+(b-y)*.71-2]),colors[2]);
 for(let i=0;i<14;i++){let xx=x+(r()-.5)*rx*1.55,yy=y+(r()-.65)*ry*1.3;if(((xx-x)/rx)**2+((yy-y)/ry)**2<.75){let n=2+Math.floor(r()*4);R(g,xx,yy,n,2,colors[2+(i%4===0?2:1)]);if(i%3===0)R(g,xx-1,yy-1,2,1,colors[4])}}
}
function treeTrunk(g,x,y,h=35){
 const ink='#3c3836',dark='#674a3b',mid='#946749',light='#c39767';
 artShape(g,x,y,[[-11,1],[-6,-3],[-4,-13],[-6,-h],[-1,-h-5],[5,-h],[4,-14],[7,-4],[12,1],[5,3],[-1,1],[-7,4]],ink);
 artShape(g,x,y,[[-7,1],[-3,-4],[-1,-25],[-2,-h],[3,-h],[3,-12],[6,-1],[3,1],[-1,0]],mid);
 artLine(g,x-2,y-5,x-2,y-h+5,light,2);artLine(g,x+3,y-10,x+4,y-32,dark,2);
 artLine(g,x,y-22,x-14,y-40,dark,4);artLine(g,x+1,y-25,x+13,y-45,dark,3);
 R(g,x-5,y-3,4,2,light);R(g,x+3,y-2,3,1,light);R(g,x-1,y-18,3,5,dark)
}
broadTree=function(g,x,y,t,seed){
 const r=rng(seed*113+97),p=artPalettes[world],flowering=world===0&&seed%4!==1;
 let cols=flowering?['#533a49','#905066','#bc6b82','#e7a2ae','#f8d0bd']:p.foliage;
 let scale=.85+(seed%5)*.083,tx=x,ty=y;
 pixelEllipse(g,x+12,y+3,26,9,'#293a3d45');pixelEllipse(g,x+6,y+1,19,6,'#28353838');treeTrunk(g,x,y,34);
 const lobes=[[-13,-31,17,15],[16,-34,16,14],[0,-49,19,14],[-15,-48,14,13],[13,-52,13,12],[-3,-34,22,16]];
 for(let [dx,dy,rx,ry] of lobes)foliageLobe(g,tx+dx*scale,ty+dy*scale,rx*scale,ry*scale,cols,r);
 if(flowering){for(let i=0;i<20;i++){let xx=x+(r()-.5)*32,yy=y-29-r()*26;R(g,xx,yy,2,2,cols[4]);if(i%3===0){R(g,xx-1,yy+1,4,1,'#f3b6b8');R(g,xx+1,yy-1,1,4,'#f3b6b8');R(g,xx+1,yy+1,1,1,'#ffe1a3')}}}
 if(!flowering&&world===0)for(let i=0;i<7;i++){let xx=x+Math.sin(i*2.6)*19,yy=y-32-Math.cos(i)*12;R(g,xx,yy,3,3,'#c98358');R(g,xx,yy,1,1,'#f5d08b')}
};
pine=function(g,x,y,t,snow){
 let p=artPalettes[world].foliage,seed=Math.round(x*73+y*19),r=rng(seed),s=.9+seed%7*.035;
 pixelEllipse(g,x+9,y+2,24,7,'#3448544a');treeTrunk(g,x,y,26);
 for(let k=0;k<4;k++){
  let cy=y-16-k*11*s,rx=(23-k*4)*s,h=24*s;
  let pts=[[0,-h],[-rx*.25,-h*.65],[-rx*.43,-h*.48],[-rx*.33,-h*.45],[-rx*.75,-h*.18],[-rx*.63,-h*.14],[-rx,2],[-rx*.62,0],[-rx*.36,4],[-rx*.16,1],[0,5],[rx*.3,1],[rx*.59,3],[rx,1],[rx*.6,-h*.16],[rx*.75,-h*.25],[rx*.41,-h*.5],[rx*.25,-h*.53]];
  artShape(g,x,cy,pts,p[0]);artShape(g,x,cy,pts.map(([a,b])=>[a*.87,b*.88-1]),p[1]);
  artShape(g,x,cy,[[0,-h+3],[-rx*.17,-h*.6],[-rx*.46,-h*.36],[-rx*.28,-h*.31],[-rx*.72,-2],[-rx*.25,-4],[0,-1],[rx*.18,-7]],p[2]);
  for(let j=0;j<11;j++){let xx=x+(r()-.5)*rx*1.3,yy=cy-1-r()*h*.35;R(g,xx,yy,3+Math.floor(r()*3),1,p[j%3===0?3:2])}
  if(snow){let c=['#86a9ac','#b8d0d0','#edf1e8','#fff8e6'];artShape(g,x,cy,[[0,-h+3],[-rx*.29,-h*.51],[-rx*.48,-h*.38],[-rx*.37,-h*.33],[-rx*.72,-h*.12],[-rx*.39,-h*.15],[-rx*.15,-h*.2],[rx*.13,-h*.13],[rx*.36,-h*.28],[rx*.58,-h*.13],[rx*.44,-h*.37],[rx*.21,-h*.59]],c[1]);artShape(g,x-1,cy-1,[[0,-h+3],[-rx*.32,-h*.47],[-rx*.56,-h*.25],[-rx*.24,-h*.27],[-rx*.08,-h*.35],[rx*.25,-h*.26],[rx*.42,-h*.33],[rx*.18,-h*.68]],c[2]);
   R(g,x-rx*.32,cy-h*.43,rx*.35,2,c[3])
  }
 }
};
function roofArt(g,x,y,kind,t,w=68){
 const ink='#472f3c',dark=t.roof[0],mid=t.roof[1],hi=t.roof[2],snow=world===1,peak=kind==='greenhouse'||kind==='lanternShop'?-19:kind==='home'||kind==='lodge'||kind==='homeNight'?-28:-18;
 // Roof left and right planes, tile seams and overhanging trim with real stepped gable silhouette.
 const top=y+peak,edge=y+13,left=x-8,right=x+w+8,cx=x+w/2;
 pixelPoly(g,[[left,edge],[cx,top-3],[right,edge],[right,edge+4],[left,edge+4]],ink);
 pixelPoly(g,[[left+2,edge],[cx,top],[cx+1,edge]],mid);
 pixelPoly(g,[[cx,top],[right-2,edge],[cx,edge]],dark);
 for(let yy=top+4;yy<edge;yy+=5){
  const q=(yy-top)/(edge-top),lo=Math.ceil(cx-(cx-left-2)*q),ri=Math.floor(cx+(right-cx-2)*q);
  R(g,lo,yy,Math.max(0,ri-lo),1,ink);
  for(let xx=lo+(Math.floor(yy/5)%2)*3;xx<ri-3;xx+=8){R(g,xx,yy+1,Math.min(6,ri-xx),1,xx<cx?hi:mid);if(xx+6<ri)R(g,xx+6,yy+1,1,3,dark)}
 }
 artLine(g,left+1,edge,cx,top,hi,2);artLine(g,cx,top,right-2,edge,hi,1);R(g,left-1,edge,w+18,4,ink);R(g,left,edge,w+16,2,hi);R(g,left+2,edge+3,w+12,1,dark);
 if(kind==='greenhouse'||kind==='lanternShop'){
  const glass=world===2?'#536f89':'#5b9991',glassHi=world===2?'#9fb4c2':'#b9d4ae',frame=world===2?'#d4beab':'#f0d5a2';
  artShape(g,cx,edge,[[left-cx+1,0],[0,top-edge],[right-cx-1,0]],'#57494b');artShape(g,cx,edge,[[left-cx+4,-1],[0,top-edge+3],[right-cx-4,-1]],glass);
  for(let j=1;j<5;j++){let q=j/5,yy=top+(edge-top)*q,lo=cx-(cx-left-3)*q,ri=cx+(right-cx-3)*q;R(g,lo,yy,ri-lo,2,frame);R(g,lo+3,yy+3,Math.max(0,ri-lo-6),1,glassHi)}
  for(let j=-3;j<=3;j++)artLine(g,cx,top+1,cx+j*11,edge-1,frame,1);
  R(g,left,edge,w+16,3,frame);R(g,left,edge+3,w+16,1,'#57434a');
 }
 if(snow){let pts=[[left+2,edge-3],[cx,top-2],[right-2,edge-3],[right-9,edge-3],[right-15,edge-8],[cx+12,top+8],[cx+3,top+5],[cx-6,top+8],[left+10,edge-5]].map(p=>p);pixelPoly(g,pts,'#d8e6e4');artLine(g,left+6,edge-5,cx,top,'#f5f3e8',2);artLine(g,cx,top,right-5,edge-5,'#c4d5da',2)}
 // Brick chimney, offset near side.
 if(!['greenhouse','lanternShop'].includes(kind)){
  outline(g,x+51,y-23,11,19,'#a17661',ink);for(let j=0;j<3;j++){R(g,x+52,y-20+j*5,9,1,'#6c4844');R(g,x+54+j%2*3,y-19+j*5,1,4,'#80564b')}R(g,x+49,y-25,15,3,snow?'#e9eee5':'#6d4d47');R(g,x+51,y-24,11,1,snow?'#fff4e1':'#d19b79')
 }
}
function timberWindow(g,x,y,w,h,lit,frame){
 const dark='#443c41',glass=lit?'#d69e60':'#3e6d72';outline(g,x,y,w,h,dark,'#302f37');R(g,x+2,y+2,w-4,h-4,glass);
 if(lit){R(g,x+3,y+3,w-6,h-6,'#f1cd86');R(g,x+3,y+3,w-6,3,'#ffe5a9');R(g,x+w-5,y+4,2,h-8,'#b87558')}else{R(g,x+3,y+3,w-6,2,'#8bb5ad');artLine(g,x+3,y+h-5,x+w-4,y+4,'#6b9895');R(g,x+4,y+3,1,h-5,'#a1c9b5')}
 R(g,x+w/2-1,y+1,2,h-2,frame);R(g,x+1,y+Math.floor(h*.54),w-2,2,frame);R(g,x-2,y-2,w+4,3,frame);R(g,x-3,y+h,w+6,3,'#65483e');R(g,x-2,y+h,w+4,1,frame)
}
function trimDoor(g,x,y,t,kind){
 const dark='#51383b',wood=world===2?'#796278':'#9f6241',light=world===2?'#bea195':'#e5ac6c';
 outline(g,x-2,y-2,18,28,dark,'#3b303a');R(g,x,y,14,25,wood);
 for(let i=0;i<4;i++){R(g,x+i*4,y+1,1,23,'#694438');R(g,x+i*4+1,y+2,1,21,light)}
 if(['greenhouse','lanternShop','cafe','cafeNight','market','festival'].includes(kind))timberWindow(g,x+2,y+3,10,11,world!==0,'#d4ad80');
 R(g,x-2,y-2,18,3,light);R(g,x-2,y,2,26,light);R(g,x+14,y,2,26,'#704b44');R(g,x+11,y+15,2,2,'#ffe2a0');R(g,x-5,y+26,24,3,'#5b4843');R(g,x-7,y+29,28,3,'#bca080');R(g,x-6,y+29,26,1,'#dfc397')
}
house=function(g,x,y,t,i){
 let kind=indoorTypes[world][i]||'home',glass=['greenhouse','lanternShop'].includes(kind),shop=['cafe','cafeNight','market','festival','workshop'].includes(kind),night=world===2;
 const ink='#41333a',frame=night?'#b99b85':'#dfb580',wood=t.wall[0],wall=t.wall[1],stoneCol=night?'#8d8291':'#a58c75';
 pixelEllipse(g,x+39,y+67,44,11,'#28333a4f');pixelPoly(g,[[x+65,y+20],[x+77,y+25],[x+77,y+58],[x+68,y+65]],'#74594e');
 outline(g,x,y+10,68,49,wall,ink);R(g,x+2,y+12,64,44,wall);R(g,x+2,y+48,64,8,wood);
 if(glass){R(g,x+3,y+16,62,35,night?'#456a76':'#47776d');for(let k=0;k<6;k++){let xx=x+4+k*10;R(g,xx,y+18,8,32,night?'#496b78':'#5b877a');R(g,xx+1,y+18,2,30,'#93b6aa');artLine(g,xx+1,y+45,xx+7,y+25,'#7da69d');R(g,xx+8,y+15,2,38,frame);for(let j=0;j<3;j++){let yy=y+29+j*10;if(night){outline(g,xx+2,yy-3,5,6,'#e0b76f');R(g,xx+3,yy-2,2,4,'#ffeeb1')}else{R(g,xx+3,yy-1,4,5,'#a97a4f');leafyTuft(g,xx+5,yy-1,artPalettes[0].foliage,k*17+j)}}}R(g,x+3,y+32,62,3,frame);R(g,x+2,y+50,64,3,frame)}
 else if(shop){for(let yy=y+17;yy<y+52;yy+=6){R(g,x+2,yy,64,1,shade(wall,-17));for(let xx=x+4+((yy-y)%12)*2;xx<x+62;xx+=16)R(g,xx,yy+1,1,4,shade(wall,-12))}}
 else{for(let xx=x+4;xx<x+65;xx+=6){R(g,xx,y+15,1,38,shade(wood,-8));R(g,xx+1,y+15,1,38,t.wall[2]);if((xx-x)%4===0)for(let j=0;j<3;j++)R(g,xx+3,y+22+j*10,1,3,shade(wall,-15))}}
 for(let xx=x+2;xx<x+67;xx+=7){R(g,xx,y+55,6,4,stoneCol);R(g,xx,y+55,6,1,shade(stoneCol,24))}
 for(let xx of [x+1,x+64]){R(g,xx,y+10,3,47,wood);R(g,xx+1,y+12,1,44,frame)}
 roofArt(g,x,y,kind,t);
 if(!glass){timberWindow(g,x+7,y+27,16,16,night||world===1,frame);timberWindow(g,x+46,y+27,16,16,night||world===1,frame);
  if(world===0){for(let xx of [x+5,x+44]){outline(g,xx,y+43,20,5,'#8b5c46');for(let k=0;k<4;k++)craftedFlower(g,xx+2+k*5,y+42,artPalettes[0].foliage,k%2?'#e9a7b3':'#f7cf86',k+i)}}}
 trimDoor(g,x+27,y+32,t,kind);
 if(shop){let cols=world===0?['#b85d72','#f4d0b4']:world===1?['#8f4c4a','#dfbd89']:['#76608e','#d8b68f'];for(let j=0;j<10;j++){R(g,x-2+j*7,y+18,7,8,cols[j%2]);R(g,x-2+j*7,y+18,7,1,shade(cols[j%2],29));R(g,x-2+j*7,y+25,7,2,shade(cols[j%2],-25))}R(g,x-3,y+17,72,2,ink);R(g,x-3,y+27,72,1,ink);outline(g,x+20,y+11,28,7,'#8b684e',ink);for(let j=0;j<5;j++)R(g,x+24+j*4,y+13,2,2,'#ffdf9b')}
 if(world===1){wreath(g,x+34,y+41);for(let j=0;j<10;j++){let xx=x+3+j*7;R(g,xx,y+15+j%2,6,3,'#456449');R(g,xx+2,y+16+j%2,2,2,j%3?'#f1cb72':'#cc5554')}}
 if(night){for(let j=0;j<8;j++){let xx=x+5+j*8;R(g,xx,y+16+j%2,3,2,'#e7b071');R(g,xx+1,y+17+j%2,1,1,'#fff0b5')}}
 if(world===0){pot(g,x-3,y+57,t);pot(g,x+71,y+57,t)}else if(world===1){giftStack(g,x+69,y+61)}else{paperLamps(g,x+75,y+57)}
 // Identifying facade ornament per building: not a repeated anonymous house.
 if(kind==='home'||kind==='homeNight'||kind==='lodge'){R(g,x+26,y+17,16,3,frame);outline(g,x+27,y+19,14,8,'#9a725f',ink);heart(g,x+31,y+20,'#edc2a1')}
 if(kind==='workshop'){outline(g,x+9,y+16,50,7,'#795044',ink);box(g,x+21,y+20,'#aa5764');box(g,x+47,y+20,'#648e78')}
 if(kind==='festival'){for(let j=0;j<7;j++)star(g,x+3+j*9,y+10+(j%2),'#ffe1a2')}
 if(kind==='fireplace'){R(g,x+7,y+17,54,3,'#67473f');for(let j=0;j<6;j++)R(g,x+9+j*9,y+18,6,2,'#cfa173')}

};
function refinedBench(g,x,y){pixelEllipse(g,x+5,y+2,23,6,'#282e3540');for(let xx of [-16,12]){artShape(g,x+xx,y,[[-2,-14],[3,-14],[4,5],[-1,5]],'#45363c');R(g,x+xx,y-13,2,17,'#be9469')}
 for(let k=0;k<3;k++){outline(g,x-17,y-15+k*4,34,3,'#b67a50','#5f443c');R(g,x-16,y-15+k*4,32,1,'#e5b981')}
 artShape(g,x,y,[[-17,-4],[17,-4],[21,1],[-21,1]],'#654538');artShape(g,x,y,[[-16,-3],[16,-3],[19,0],[-19,0]],'#c39465');R(g,x-18,y,36,1,'#edc08b');R(g,x-16,y+1,4,5,'#59403b');R(g,x+12,y+1,4,5,'#59403b')}
bench=refinedBench;
bush=function(g,x,y,t,flowers){let r=rng(Math.floor(x*37+y*11)),p=artPalettes[world].foliage;pixelEllipse(g,x+3,y+1,14,4,'#30443645');foliageLobe(g,x-4,y-4,9,6,p,r);foliageLobe(g,x+4,y-6,10,7,p,r);if(flowers)for(let j=0;j<3;j++)craftedFlower(g,x-7+j*6,y-6,p,j%2?'#e8b9bb':'#f1d69b',j+Math.floor(x))};
stone=function(g,x,y){stoneCluster(g,x,y,.7)};
const renaissanceWorld=makeWorld,terrainCache=new Map();
makeWorld=function(){
 renaissanceWorld();let g=background.getContext('2d'),cached=terrainCache.get(world);if(!cached){cached=document.createElement('canvas');cached.width=MW;cached.height=MH;paintTerrain(cached.getContext('2d'),world);terrainCache.set(world,cached)}g.drawImage(cached,0,0);
 // Frame the outskirts and open up the center with garden borders and seasonal landmarks.
 const m=maps[world],p=artPalettes[world],r=rng(1111+world*71);
 for(let i=0;i<22;i++){let x=22+i*28,y=MH-7+(i%2)*2;if(roadDistance(x,y,m)>8)leafyTuft(g,x,y,p.foliage,i+99)}
 for(let j=0;j<26;j++){let x=27+Math.floor(r()*586),y=45+Math.floor(r()*380);if(roadDistance(x,y,m)<15||pondDistance(x,y,m)<15||m.homes.some(([a,b])=>x>a-12&&x<a+83&&y>b-30&&y<b+80))continue;stoneCluster(g,x,y,.65,p.bank)}
 if(world===0){
  for(let j=0;j<5;j++){let x=166+j*12,y=394+(j%2)*4;craftedFlower(g,x,y,p.foliage,'#f3b5b3',j)}
  for(let [cx,cy] of [[121,179],[211,190],[456,204],[495,130],[171,271],[398,304],[111,384],[370,370],[548,228]]){
   pixelEllipse(g,cx,cy,16,7,p.base[0]);pixelEllipse(g,cx-1,cy-1,14,6,p.base[1]);
   for(let i=0;i<9;i++){let x=cx+Math.sin(i*2.4)*12,y=cy+Math.cos(i*1.8)*4;craftedFlower(g,x,y,p.foliage,['#efadb8','#f3cd84','#d9b8d2'][i%3],i+cx)}
  }
 }
 if(world===1){for(let [x,y] of [[90,260],[443,248],[347,405],[145,174],[516,202],[365,178],[203,325],[587,382]]){pixelEllipse(g,x,y+2,19,5,p.base[1]);pixelEllipse(g,x-2,y,16,4,p.base[4]);R(g,x-9,y-2,13,1,p.base[3]);leafyTuft(g,x-6,y+1,p.foliage,x+y);leafyTuft(g,x+7,y,p.foliage,x-y+700)}
  for(let i=0;i<6;i++){let x=28+i*15,y=184+Math.sin(i)*3;stoneCluster(g,x,y,.55,p.bank)}
 }
 if(world===2){for(let [cx,cy] of [[169,180],[456,200],[228,288],[414,310],[523,228],[168,365]]){for(let j=0;j<9;j++){let a=j*2.4,x=cx+Math.cos(a)*8,y=cy+Math.sin(a)*4;leafyTuft(g,x,y,p.foliage,j+cx);if(j%3===0)R(g,x,y-6,2,2,'#e4bd91')}}for(let i=0;i<8;i++){let x=75+i*64;if(roadDistance(x,211,m)<-3){R(g,x-14,216,28,2,'#aa926d');R(g,x-11,214,2,4,'#d2b07d');R(g,x+8,214,2,4,'#d2b07d')}}}
};
// Interior decoration: patterned rugs, window curtains, skirting, framed pictures and wood grain.
const renaissanceRoomFloor=roomFloor;
roomFloor=function(g,t,k){
 renaissanceRoomFloor(g,t,k);const key=indoorTypes[world][k],wood=world===2?'#866775':'#a16d49',hi=world===2?'#bc9c95':'#e4b781';
 for(let y=175;y<291;y+=8)for(let x=211+(y%16?0:13);x<428;x+=27){R(g,x,y+2,Math.min(23,432-x),1,hi);R(g,x+2,y+5,Math.min(10,430-x),1,wood);R(g,x,y+5,1,1,'#60433f')}
 R(g,208,170,224,5,'#715044');R(g,208,171,224,1,hi);for(let x of [224,398]){R(g,x-4,145,30,2,'#573947');for(let xx of [x-5,x+23]){R(g,xx,147,5,23,world===2?'#82678b':'#ae6c73');R(g,xx+1,148,2,22,world===2?'#b393b1':'#e6a1a1')}R(g,x-3,167,28,2,'#c79b73')}
 let cx=320;outline(g,cx-15,143,30,20,'#966747','#533c42');R(g,cx-13,145,26,16,'#e8c99b');
 R(g,cx-11,147,22,12,world===2?'#4d587c':world===1?'#abc9c9':'#8ca580');
 if(world===2)star(g,cx-3,149,'#ffe0a3');else if(world===1){artShape(g,cx,158,[[0,-10],[-8,0],[8,0]],'#426b61');R(g,cx-1,158,2,2,'#7a5444');R(g,cx-3,152,6,1,'#f0f4e9')}else heart(g,cx-3,150,'#c77185');
 // Small floor motifs and threshold.
 for(let xx=213;xx<428;xx+=13){R(g,xx,286,5,1,hi);R(g,xx+2,285,1,3,hi)}
 if(key==='greenhouse'){R(g,cx-20,142,40,24,'#4e807b');R(g,cx-19,144,38,2,'#b9cfb4');for(let i=0;i<4;i++){R(g,cx-20+i*10,142,2,24,hi);leafyTuft(g,cx-17+i*10,163,artPalettes[0].foliage,i+30)}}
};
const renaissanceFixture=fixture;
fixture=function(g,x,y,kind,t){
 renaissanceFixture(g,x,y,kind,t);
 if(kind==='bed'){R(g,x-15,y-17,30,1,'#f0c6b6');for(let j=0;j<3;j++){let yy=y-14+j*5;for(let i=0;i<5;i++){R(g,x-12+i*6,yy,3,1,'#eac4ad');R(g,x-11+i*6,yy-1,1,3,'#eac4ad')}}R(g,x-14,y-28,12,1,'#faf0d2');R(g,x+2,y-28,12,1,'#faf0d2')}
 if(kind==='sofa'){R(g,x-12,y-9,10,5,'#e0b39a');R(g,x+2,y-9,10,5,'#d5aa88');R(g,x-12,y-9,10,1,'#f0cfb1');R(g,x+2,y-9,10,1,'#ebc5a0')}
 if(kind==='shelf'){for(let yy=y-22;yy<y-4;yy+=9){R(g,x-16,yy,32,1,'#e9bd84');R(g,x-14,yy+2,28,1,'#77523e')}}
 if(kind==='table'){R(g,x-10,y-8,20,2,'#c39260');R(g,x-8,y-7,15,1,'#daba83');R(g,x-7,y-15,4,1,'#fff2d3')}
 if(kind==='fire'){R(g,x-9,y-4,18,2,'#f6d494');for(let i=0;i<5;i++)R(g,x-7+i*3,y-9-(i%3)*2,2,3,'#ffcf7d')}
};
// Bounded runtime atlas: each normalized appearance/direction/action/frame is rasterized
// once and reused. A compact cache prevents Studio edits from accumulating unbounded canvases.
const rawCharacterSprite=characterSprite, spriteFrames=new Map(),MAX_SPRITE_FRAMES=192;
function framePhase(time,walk,action){
 if(action==='run'||action==='dance'||action==='walk'||walk){const rate=action==='run'?16:action==='dance'?8:12,frame=Math.floor(Math.max(0,time)*rate)%8;return {frame,time:(frame+.01)/rate}}
 if(action==='wave'||action==='water'||action==='laugh'){const frame=Math.floor(Math.max(0,time)*12)%12;return {frame,time:(frame+.01)/12}}
 if(['hug','kiss','handhold','lean','sleep','sit'].includes(action)){let frame=Math.floor(Math.max(0,time)*4)%4;return {frame,time:(frame+.01)/4}}
 if(action==='idle'){let blink=time%4>3.83;return {frame:blink?1:0,time:blink?3.9:0}}
 return {frame:0,time:0};
}
characterSprite=function(g,x,y,profile,direction='down',walk=false,npc=false,time=clock,action='idle'){
 let a=normalizeAvatar(profile),phase=framePhase(time,walk,action);
 if(typeof g.drawImage!=='function'||!g.canvas?.width){rawCharacterSprite(g,x,y,a,direction,walk,npc,time,action);return}
 const key=JSON.stringify([a,direction,walk,npc,action,phase.frame]);let cv=spriteFrames.get(key);
 if(!cv){cv=document.createElement('canvas');cv.width=96;cv.height=80;let cg=cv.getContext('2d');cg.imageSmoothingEnabled=false;rawCharacterSprite(cg,48,60,a,direction,walk,npc,phase.time,action);spriteFrames.set(key,cv);
  if(spriteFrames.size>MAX_SPRITE_FRAMES)spriteFrames.delete(spriteFrames.keys().next().value);
 }else{spriteFrames.delete(key);spriteFrames.set(key,cv)}
 g.drawImage(cv,Math.round(x)-48,Math.round(y)-60)
};
function portraitArt(cv,profile,npc=false,expression='idle'){
 const g=cv.getContext('2d'),w=cv.width,h=cv.height,p=artPalettes[world];
 R(g,0,0,w,h,p.base[1]);for(let i=0;i<16;i++)R(g,(i*37+3)%w,(i*23+5)%h,2,2,p.base[3]);
 pixelEllipse(g,w/2,h*.6,w*.42,h*.44,p.road[3]);R(g,1,1,w-2,2,p.road[4]);R(g,1,h-3,w-2,2,p.road[1]);g.save();g.translate(w/2,h+15);g.scale(1.75,1.75);rawCharacterSprite(g,0,0,profile,'down',false,npc,0,expression);g.restore();
}
function artGlow(g,x,y,r,color,alpha){
 // Soft light is sampled at the low-resolution canvas, preserving the crisp sprites.
 if(!settings.shadows||!g.createRadialGradient)return;let grad=g.createRadialGradient(x,y,0,x,y,r);if(!grad||!grad.addColorStop)return;
 grad.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));grad.addColorStop(.35,color+Math.round(alpha*112).toString(16).padStart(2,'0'));grad.addColorStop(1,color+'00');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
}
function visualLighting(g,w,h){
 if(!settings.shadows)return;
 const night=world===2?0.18:world===1?.065:.025+.15*Math.max(0,Math.sin(dayTime/85)),quality=settings.quality;
 R(g,0,0,w,h,world===2?'rgba(22,24,62,'+night+')':'rgba(52,32,66,'+night+')');
 if(quality==='low')return;
 const c=world===2?'#ffd293':world===1?'#f8b96e':'#ffe0a6';
 let points=area==='overworld'?[[255,181],[382,181],[255,266],[382,266],[280,64],[360,64],...maps[world].homes.flatMap(([x,y])=>[[x+15,y+32],[x+54,y+32]])]:[[236,158],[410,158],[266,151],[320,193],[371,151]];
 g.save();g.globalCompositeOperation='screen';
 for(let [x,y] of points){if(area!=='overworld'||world!==0||night>.09){let xx=x-camera.x,yy=y-camera.y;if(xx>-45&&xx<w+45&&yy>-45&&yy<h+45)artGlow(g,xx,yy,world===2?40:28,c,world===2?.30:world===1?.24:.13)}}
 if(area==='overworld'&&world===0)artGlow(g,w*.25,0,w*.75,'#ffd7a0',.14);
 g.restore();if(quality==='high'&&g.createRadialGradient){let grad=g.createRadialGradient(w/2,h*.55,Math.min(w,h)*.18,w/2,h*.55,Math.max(w,h)*.69);if(grad?.addColorStop){grad.addColorStop(0,'#23172b00');grad.addColorStop(1,'#23172b50');g.fillStyle=grad;g.fillRect(0,0,w,h)}}
}
function animatedGround(g,m){
 if(area!=='overworld'||!settings.environment)return;
 const p=artPalettes[world],r=settings.reducedMotion?0:clock, [px,py,pw,ph]=m.pond;
 // Reflections are clipped mathematically to the pool and avoid the bridge.
 for(let i=0;i<13;i++){let yy=py+14+(i*23)%(ph-28),xx=px+pw/2+Math.sin(i*2.21+r*.35)*pw*.31;if(Math.abs(yy-py-ph/2)<13||pondDistance(xx,yy,m)>-12)continue;
  for(let j=0;j<3;j++){let n=3+j*4+Math.round(Math.sin(r*1.5+i+j)*2);R(g,xx-n/2+Math.sin(j+r)*2,yy+j*2,n,1,world===2?'#e7b88460':world===1?'#e5f2e591':'#b4d9c770')}
 }
 if(settings.reducedMotion)return;
 // Blades and flower stalks move in coherent wind gusts.
 for(let i=0;i<28;i++){let x=18+(i*119+world*39)%604,y=35+(i*83)%419;if(roadDistance(x,y,m)<13||pondDistance(x,y,m)<12)continue;let wind=Math.round(Math.sin(r*1.5+x*.036)*2);artLine(g,x,y,x+wind,y-4,p.foliage[2]);R(g,x+wind,y-5,2,2,p.foliage[3]);if(world===0&&i%5===0)R(g,x+wind-1,y-7,3,2,'#e9abb3')}
}
function floatingScenery(g,m){
 if(area!=='overworld'||!settings.environment||settings.reducedMotion)return;
 let r=clock;for(let i=0;i<m.trees.length;i++){let [x,y]=m.trees[i];if(x<camera.x-35||x>camera.x+canvas.width+35||y<camera.y-8||y>camera.y+canvas.height+70)continue;
  let v=Math.sin(r*1.9+x*.031);if(world===0&&i%4!==2&&v>.1){R(g,x+Math.round(v*15),y-50+(i%4)*5,2,2,'#ffe0bd');R(g,x-11,y-42+Math.round(v*2),2,1,'#efb9b3')}else if(world===1&&v>.5)R(g,x-8+Math.round(v*5),y-35,2,1,'#f8f7ec');else if(world===2&&v>.55)R(g,x+9,y-32,2,1,'#9caf91')
 }
 if(world===2){for(let i=0;i<9;i++){let x=88+i*58+Math.sin(r*.65+i)*4,y=209-Math.sin((i+1)*.35)*15;R(g,x,y,2,2,i%2?'#ffdd9a':'#e8ad83')}}
}
function drawFireworks(g,cx,cy,t,scale=1){
 const colors=['#f4bd83','#ef8caa','#badcdb','#d6b5f3','#fff1b4'];
 for(let i=0;i<4;i++){let phase=((t*.4+i*.24)%1+1)%1,x=cx+(i-1.5)*43*scale,y=cy+(i%2)*12*scale,rad=3+phase*37*scale;
  for(let j=0;j<20;j++){let ang=j*Math.PI/10+i*.3,dx=Math.cos(ang),dy=Math.sin(ang),cl=colors[i];let xx=x+dx*rad,yy=y+dy*rad+phase*phase*7;R(g,xx,yy,phase<.62?2:1,phase<.62?2:1,cl);if(phase<.7)R(g,xx-dx*4,yy-dy*4,1,1,colors[4])}
 }
}
function envelopeSealArt(cv,progress=0){
 let g=cv.getContext('2d'),w=cv.width,h=cv.height;g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);
 const ink='#513341',cream='#f5dfb0',edge='#c69668',rose='#b84c69',gold='#ffe7a7',x=w/2,y=h/2+7;
 pixelEllipse(g,x,y+20,44,7,'#281a3560');outline(g,x-40,y-25,80,46,cream,ink);R(g,x-38,y-23,76,42,'#f0cb93');R(g,x-38,y-22,76,3,'#fff0c7');
 artLine(g,x-39,y+19,x,y-2,edge,2);artLine(g,x+38,y+19,x,y-2,edge,2);
 let flap=Math.round(progress*34);artShape(g,x,y,[[ -39,-24],[0,4-flap],[39,-24]],ink);artShape(g,x,y,[[-37,-23],[0,2-flap],[37,-23]],'#ffe9bd');artLine(g,x-36,y-23,x,y+1-flap,'#f7d9a5');artLine(g,x,y+1-flap,x+36,y-23,'#c69668');
 if(progress<.75){pixelEllipse(g,x,y-1,9,8,'#71384f');pixelEllipse(g,x-1,y-2,7,6,rose);pixelEllipse(g,x-2,y-3,5,4,'#d37c83');heart(g,x-4,y-5,gold)}
 for(let i=0;i<12;i++){let a=i*2.4,rad=40+progress*13+(i%3)*6,xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad*.8;if(i%3===0)star(g,xx-3,yy-3,gold);else R(g,xx,yy,2,2,i%2?'#f2adc0':'#ffe0a3')}
}
const ambientResidents=[
 [{route:[[204,222],[268,222],[268,270],[204,270]],avatar:{style:'bob',clothes:'#a96880',clothesHi:'#dca7ad',outfit:'dress',hair:'#744b40',hairHi:'#a77854'}},{route:[[349,275],[418,275],[418,223],[349,223]],avatar:{style:'wavy',clothes:'#5f8170',clothesHi:'#a7bc88',outfit:'overalls',hair:'#4c3740',hairHi:'#7d5150'}}],
 [{route:[[204,230],[271,230],[271,267],[204,267]],avatar:{style:'bun',outfit:'winter',clothes:'#835e7c',clothesHi:'#bc95a6',headwear:'beanie',accessoryColor:'#ae5362'}},{route:[[350,275],[415,275],[415,226],[350,226]],avatar:{style:'short',outfit:'overcoat',clothes:'#45736d',clothesHi:'#79ac9b',headwear:'hat',accessory:'scarf',accessoryColor:'#d9b17a'}}],
 [{route:[[200,224],[270,224],[270,269],[200,269]],avatar:{style:'braids',outfit:'party',clothes:'#8a658e',clothesHi:'#c099ad',skin:'#a36b51',hair:'#342d3b',hairHi:'#71505d'}},{route:[[350,278],[419,278],[419,225],[350,225]],avatar:{style:'fade',outfit:'formal',clothes:'#526a91',clothesHi:'#99b7c2',hair:'#4a3940',hairHi:'#816057'}}]
];
function residentsLayer(layer){
 if(area!=='overworld'||!settings.environment)return;
 ambientResidents[world].forEach((a,i)=>{
  const phase=settings.reducedMotion?i*1.5:clock*.055+i*1.5,segment=Math.floor(phase)%4,f=phase%1,[x1,y1]=a.route[segment],[x2,y2]=a.route[(segment+1)%4];
  let x=x1+(x2-x1)*f,y=y1+(y2-y1)*f,d=Math.abs(x2-x1)>Math.abs(y2-y1)?x2>x1?'right':'left':y2>y1?'down':'up';
  if(blocked(x,y))return;layer.push({y,draw:g=>characterSprite(g,x,y,{...baseAvatar(),...a.avatar},d,!settings.reducedMotion,false,clock*.7,'idle')})
 })
}
function firelightInterior(g){
 if(area==='overworld'||!settings.environment)return;
 let type=indoorTypes[world][Number(area.slice(4))];if(!['fireplace','lodge'].includes(type))return;
 let slot=roomLayouts[type].find(p=>p[2]==='fire');if(!slot)return;let [x,y]=slot,phase=settings.reducedMotion?0:Math.floor(clock*8)%4;
 for(let j=0;j<5;j++){let h=3+(j+phase)%4;R(g,x-8+j*4,y-4-h,2,h,'#f6b36b');R(g,x-7+j*4,y-3-h,1,h-1,'#fff1a2')}
}
// The central market and collection props are a visual focus in each campaign.
box=function(g,x,y,c){
 const ink='#48343d',gold='#e6bb76',hi=shade(c,35),dark=shade(c,-36);
 pixelEllipse(g,x+3,y+1,9,3,'#2d2c3b45');artShape(g,x,y,[[-9,-12],[4,-15],[10,-10],[10,0],[-9,0]],ink);
 artShape(g,x,y,[[-8,-11],[5,-13],[9,-10],[-4,-8]],hi);R(g,x-8,y-10,15,10,c);R(g,x+7,y-9,2,9,dark);R(g,x-7,y-9,1,8,hi);R(g,x-8,y-2,15,1,dark);
 artLine(g,x-1,y-12,x+1,y-9,gold,2);R(g,x,y-9,3,9,gold);R(g,x+1,y-8,1,7,'#fff0ac');R(g,x-8,y-6,15,2,gold);R(g,x-6,y-6,5,1,'#ffe4a0');
 artShape(g,x,y,[[-1,-13],[-8,-18],[-6,-20],[-3,-19],[1,-14],[5,-20],[9,-19],[9,-16],[2,-13]],'#b27b4d');artShape(g,x,y,[[-1,-14],[-6,-18],[-4,-18],[0,-15],[5,-18],[8,-18],[5,-15],[1,-13]],gold);R(g,x-1,y-15,4,3,'#f5ce89');
};
lantern=function(g,x,y,on){
 let ink='#443640',brass=world===2?'#a88a74':'#916c48';pixelEllipse(g,x+4,y+2,8,3,'#2932404a');
 R(g,x-3,y-1,7,3,ink);R(g,x-2,y-3,5,3,brass);R(g,x-2,y-29,4,27,ink);R(g,x-1,y-28,2,24,brass);R(g,x-1,y-27,1,23,'#e2b47b');
 artShape(g,x,y,[[-8,-28],[-5,-36],[5,-36],[8,-28],[6,-21],[-6,-21]],ink);
 R(g,x-6,y-32,12,9,on?'#e1a962':'#806957');R(g,x-4,y-31,8,6,on?'#ffdfa0':'#ad9076');R(g,x-2,y-30,4,4,on?'#fff2bc':'#b49b81');R(g,x-6,y-32,1,9,brass);R(g,x+5,y-32,1,9,brass);R(g,x,y-33,1,11,ink);R(g,x-7,y-23,14,2,brass);
 artShape(g,x,y,[[-9,-34],[-5,-38],[-1,-40],[2,-40],[6,-37],[9,-34]],ink);R(g,x-5,y-36,10,2,brass);R(g,x-2,y-39,5,2,'#d7a87a');R(g,x-1,y-42,2,3,ink)
};
pot=function(g,x,y,t){const p=artPalettes[world].foliage;pixelEllipse(g,x+4,y+2,11,4,'#2c353846');
 artShape(g,x,y,[[-9,-10],[-7,-1],[-4,2],[5,2],[8,-2],[9,-10]],'#69473c');artShape(g,x,y,[[-7,-9],[-6,-1],[-3,1],[3,1],[6,-2],[7,-9]],'#bd784c');R(g,x-5,y-8,3,7,'#e6a36c');R(g,x+4,y-8,2,7,'#925b42');R(g,x-6,y-1,11,1,'#d19762');
 outline(g,x-10,y-12,20,4,'#c28554','#6e473d');R(g,x-8,y-12,16,1,'#f0be84');R(g,x-6,y-10,12,2,'#654b3e');for(let i=0;i<6;i++){let xx=x-6+i*2,yy=y-12-Math.abs(2-i)*2;leafyTuft(g,xx,yy,p,Math.floor(x*3+y+i*13));if(world===0&&i%2===0)craftedFlower(g,xx,yy-4,p,i%3?'#efa5b0':'#f6d58a',i)}
};
stall=function(g,x,y,t){
 let p=artPalettes[world],a=world===0?'#b7657b':world===1?'#a5484d':'#6d608d',b=world===0?'#f4c8ac':world===1?'#e7cda0':'#cfae98',ink='#51363e',wood='#ae7d50',light='#e3b784';
 pixelEllipse(g,x+6,y+4,34,9,'#26323a55');
 // Timber structure and countertop with visibly different stock.
 for(let xx of [-28,23]){outline(g,x+xx,y-39,5,40,wood,ink);R(g,x+xx+1,y-38,2,36,light);R(g,x+xx-1,y-2,7,3,'#66463e')}
 outline(g,x-26,y-17,52,17,'#895740',ink);for(let j=0;j<9;j++){let xx=x-25+j*6;R(g,xx,y-15,5,13,j%2?'#ba8858':'#c89562');R(g,xx,y-15,1,13,'#e2b17c');R(g,xx+4,y-13,1,10,'#9e704b')}
 artShape(g,x,y,[[-30,-21],[24,-21],[30,-17],[-30,-17]],ink);R(g,x-29,y-21,56,3,'#d3a06f');R(g,x-29,y-21,56,1,'#f1ca8d');R(g,x-28,y-16,56,2,wood);
 for(let j=0;j<5;j++){let xx=x-22+j*11;if(world===0){pot(g,xx,y-24,t);craftedFlower(g,xx,y-43,p.foliage,j%2?'#f3c787':'#e9a0ad',j)}else if(world===1)box(g,xx,y-23,j%2?'#5e8870':'#b85b5c');else{outline(g,xx-4,y-32,8,10,'#dba86e');R(g,xx-2,y-30,4,7,'#ffdf95');R(g,xx-3,y-34,6,2,'#705063')}}
 // Sloping canvas, pleats and scalloped valance. Pixel grid follows perspective.
 artShape(g,x,y,[[-35,-42],[-25,-61],[25,-61],[35,-42],[35,-34],[-35,-34]],ink);
 for(let j=0;j<10;j++){let x0=-25+j*5,x1=-34+j*7,cl=j%2?a:b;artShape(g,x,y,[[x0,-59],[x0+5,-59],[x1+7,-42],[x1,-42]],cl);artLine(g,x+x0,y-59,x+x1,y-43,shade(cl,25));R(g,x+x1,y-42,7,7,shade(cl,-19));R(g,x+x1+1,y-35,5,2,shade(cl,-31))}
 R(g,x-32,y-44,64,1,'#eac68c');R(g,x-25,y-61,50,2,'#5e4146');R(g,x-32,y-34,64,1,ink);
 // Hand-lettered sign with an original heart/star motif.
 outline(g,x-12,y-15,24,7,'#835547','#5b3c42');R(g,x-11,y-14,22,1,'#dfb37e');if(world===0)heart(g,x-3,y-14,'#f3c4b1');else star(g,x-3,y-15,'#ffe0a0');
 if(world===1){wreath(g,x,y-45);for(let j=0;j<8;j++)R(g,x-28+j*8,y-34+(j%2),2,2,j%2?'#f4c970':'#d96c66')}
 if(world===2){for(let j=0;j<8;j++)R(g,x-28+j*8,y-34+j%2,2,2,'#ffe5a0')}
 if(world===0){pot(g,x-32,y,t);pot(g,x+33,y,t);for(let i=0;i<4;i++)craftedFlower(g,x-26+i*4,y-46,p.foliage,'#f3d2a6',i)}
};
const oldActArt=drawAct;
drawAct=function(g,x,y,i){
 if(world!==0){oldActArt(g,x,y,i);return}
 const p=artPalettes[0].foliage,on=lit.includes(i);
 pixelEllipse(g,x+5,y+3,23,6,'#2b423b44');artShape(g,x,y,[[-20,-15],[20,-15],[18,4],[-18,4]],'#5e423e');artShape(g,x,y,[[-18,-13],[18,-13],[16,2],[-16,2]],'#b67c53');
 R(g,x-17,y-12,34,8,'#73503e');R(g,x-17,y-12,34,2,'#4d4436');R(g,x-20,y-15,40,3,'#d4a16a');R(g,x-19,y-15,38,1,'#e9c48b');
 for(let j=0;j<6;j++){let xx=x-14+j*6;R(g,xx,y-3,1,5,'#d3a069');if(on)craftedFlower(g,xx,y-16,p,j%2?'#f5bdc0':'#f2d28b',i*6+j);else leafyTuft(g,xx,y-8,p,i*6+j)}R(g,x-16,y+2,32,1,'#e3b17a');
 if(typeof missionId==='function'&&typeof gift!=='undefined'&&missionId()===1&&!on)goalIcon(g,x,y-25,'action')
};
worldLandmark=function(g,x,y){
 let p=artPalettes[world],t=themes[world];pixelEllipse(g,x+8,y+3,44,12,'#27303b55');
 if(world===0){
  // A garden pavilion with a curved arch, climbing roses and a lantern-lit bench.
  for(let xx of [-28,22]){outline(g,x+xx,y-42,7,43,'#a77955','#513e3d');R(g,x+xx+1,y-40,3,38,'#e4bd85');R(g,x+xx-2,y-4,11,4,'#947050');R(g,x+xx-2,y-4,11,1,'#ebce98')}
  for(let i=0;i<18;i++){let a=Math.PI+i*Math.PI/17,xx=x+Math.cos(a)*27,yy=y-40+Math.sin(a)*19;R(g,xx-4,yy-3,8,7,'#654451');R(g,xx-3,yy-3,6,4,'#c28b73');R(g,xx-2,yy-4,5,1,'#e7bc90');leafyTuft(g,xx,yy,p.foliage,i);craftedFlower(g,xx,yy-4,p.foliage,i%2?'#f0b7b6':'#f5d497',i)}
  for(let i=0;i<9;i++)for(let sign of [-1,1]){let xx=x+sign*(25+Math.sin(i)*2),yy=y-37+i*4;leafyTuft(g,xx,yy,p.foliage,i*7);if(i%2===0)craftedFlower(g,xx,yy,p.foliage,'#e99eb1',i)}
  bench(g,x,y-2);for(let xx of [-37,37])pot(g,x+xx,y,t);heart(g,x-3,y-62,'#ffcabd');
 }else if(world===1){
  pine(g,x,y,t,true);pine(g,x,y-12,t,true);for(let i=0;i<16;i++){let yy=y-14-i*4.1,xx=x+Math.sin(i*2.4)*(19-i*.8),c=i%3===0?'#e17874':i%3===1?'#e7bf69':'#b4cfd2';pixelEllipse(g,xx,yy,2,2,shade(c,-24));R(g,xx-1,yy-1,3,3,c);R(g,xx-1,yy-1,1,1,'#fff2bd')}
  for(let j=0;j<3;j++){let yy=y-22-j*16;for(let i=0;i<9;i++){let xx=x-18+i*4;if(Math.abs(xx-x)<18-j*3)R(g,xx,yy+Math.abs(i-4)*.7,2,1,'#f3c878')}}
  star(g,x-3,y-84,'#ffe4a1');star(g,x-2,y-83,'#fff6d1');giftStack(g,x-22,y+1);giftStack(g,x+21,y+3);
 }else{
  // Brass clock tower with masonry, inset clock face, balcony and lantern roof.
  outline(g,x-22,y-59,44,59,'#73687e','#44394f');R(g,x-19,y-56,38,54,'#988492');for(let yy=y-54;yy<y-4;yy+=7){R(g,x-19,yy,38,1,'#6d5f74');for(let xx=x-17+((yy-y)%2)*6;xx<x+19;xx+=12){R(g,xx,yy+1,10,1,'#b49c9f');R(g,xx,yy+1,1,5,'#756376')}}
  for(let xx of [-22,18]){R(g,x+xx,y-57,4,57,'#b9a095');R(g,x+xx,y-55,1,54,'#d6bdab')}
  artShape(g,x,y,[[-28,-59],[0,-84],[28,-59],[28,-55],[-28,-55]],'#41354c');artShape(g,x,y,[[-24,-59],[0,-78],[24,-59]],'#9d8191');artLine(g,x-25,y-59,x,y-80,'#d8b29a',2);R(g,x-27,y-59,54,3,'#d4af8f');R(g,x-1,y-88,2,8,'#d6ad76');star(g,x-3,y-92,'#ffe4a0');
  pixelEllipse(g,x,y-40,15,15,'#514054');pixelEllipse(g,x,y-40,13,13,'#c49c72');pixelEllipse(g,x,y-40,11,11,'#f2d2a0');for(let i=0;i<12;i++){let a=i*Math.PI/6;R(g,x+Math.sin(a)*9,y-40+Math.cos(a)*9,1,1,'#74535e')}artLine(g,x,y-40,x,y-48,'#54394d',2);artLine(g,x,y-40,x+5,y-42,'#54394d',1);R(g,x-1,y-41,3,3,'#8c5c62');
  trimDoor(g,x-7,y-27,t,'homeNight');for(let xx of [-31,31])lantern(g,x+xx,y,true);paperLamps(g,x+37,y-5);
 }
};
