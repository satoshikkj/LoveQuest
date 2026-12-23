'use strict';
// Original location-specific pixel assets. Ground is cached; furniture is depth sorted by feet.
const districtArt=[
 {paths:[[55,170,24,142],[112,365,166,22],[350,393,93,22]],props:[[118,255,'fountain'],[246,104,'arch'],[182,400,'garden'],[382,369,'picnic'],[548,184,'gazebo']]},
 {paths:[[32,175,78,24],[236,295,64,25],[425,160,135,20],[430,390,125,21]],props:[[115,240,'snowman'],[455,180,'sleigh'],[248,388,'gifts'],[500,230,'market'],[365,404,'snowman']]},
 {paths:[[38,205,30,154],[360,310,65,24],[180,385,105,23],[465,110,130,20]],props:[[119,250,'stage'],[248,178,'clock'],[365,395,'lanterns'],[481,236,'festival'],[178,382,'telescope']]}
];
for(let i=0;i<3;i++)maps[i].paths.push(...districtArt[i].paths);
const indoorTypes=[['cafe','home','greenhouse'],['fireplace','workshop','market','lodge'],['cafeNight','homeNight','lanternShop','festival','memoryRoom']];
const indoorLabels=[['Café florido','Cantinho de casa','Estufa de cristal'],['Chalé com lareira','Oficina de presentes','Mercado natalino','Refúgio de inverno'],['Café da virada','Casa dos sonhos','Oficina de lanternas','Pavilhão do festival','Quarto das memórias']];
function groundTexture(g,x,y,w,h,seed,colors){let rand=rng(seed);R(g,x,y,w,h,colors[0]);for(let i=0;i<w*h/17;i++){let xx=x+rand()*w,yy=y+rand()*h;R(g,xx,yy,Math.min(3,x+w-xx),1,colors[1+Math.floor(rand()*(colors.length-1))])}}
function plaque(g,x,y,c='#6f4c49'){outline(g,x-13,y-11,26,8,'#e5c08a',c);R(g,x-11,y-9,22,1,'#fff0bf');for(let j=0;j<5;j++)R(g,x-9+j*4,y-6,2,1,c);R(g,x-2,y-2,4,6,c)}
function wreath(g,x,y){pixelEllipse(g,x,y,7,7,'#25473d');pixelEllipse(g,x,y,5,5,'#52734d');pixelEllipse(g,x,y,3,3,'#9e6246');for(let i=0;i<6;i++){let a=i*1.047;R(g,x+Math.cos(a)*5-1,y+Math.sin(a)*5-1,2,2,i%2?'#f3d77e':'#d94f55')}R(g,x-4,y+5,8,3,'#a93f53');R(g,x-1,y+6,2,5,'#c45f66')}
const oldHouse=house;
house=function(g,x,y,t,i){
 oldHouse(g,x,y,t,i);let key=indoorTypes[world][i]||'home';
 // Roof tiles, varied silhouettes, wooden trim, detailed doors and seasonal signs.
 for(let k=0;k<8;k++){let xx=x+8+k*7;R(g,xx,y+12,2,2,'#523c46')}
 if(key==='greenhouse'||key==='lanternShop'){
  const glass=world===2?'#4d6e79':'#638d7f',frame=world===2?'#bda897':'#eed3a6';
  outline(g,x+4,y+15,60,37,glass,'#463d45');for(let j=0;j<5;j++){let xx=x+5+j*12;R(g,xx,y+17,11,32,glass);R(g,xx+1,y+19,1,28,'#bbdbca');R(g,xx+5,y+22,1,22,'#98b9ac');R(g,xx+10,y+15,2,37,frame);for(let k=0;k<3;k++){if(world===2){R(g,xx+3,y+22+k*10,5,5,'#e2bb78');R(g,xx+4,y+21+k*10,3,1,'#fff3b0')}else{R(g,xx+3,y+42-k*8,5,4,'#56734c');R(g,xx+4,y+45-k*8,3,2,'#986345')}}}R(g,x+4,y+31,60,2,frame);outline(g,x+28,y+31,13,26,'#8c6452');R(g,x+30,y+34,9,13,'#8ac0ae');R(g,x+35,y+34,1,13,frame);R(g,x+37,y+49,2,2,'#ffe7a0');R(g,x+4,y+52,60,3,frame)
 }else if(key==='cafe'||key==='cafeNight'||key==='market'||key==='festival'){
  let colors=world===0?['#b95e72','#f4b6a9']:world===1?['#9d4449','#e6c58d']:['#6b5990','#e6bda0'];
  for(let j=0;j<10;j++){let xx=x-1+j*7;R(g,xx,y+21,7,8,colors[j%2]);R(g,xx,y+21,7,1,'#ffe5b6');R(g,xx,y+29,7,2,shade(colors[j%2],-33))}
  R(g,x,y+20,68,1,'#553c45');R(g,x,y+31,68,1,'#503743');outline(g,x+9,y+15,50,6,'#634b4d');for(let j=0;j<8;j++)R(g,x+12+j*6,y+17,3,2,'#edd393');
  for(let xx of [x+4,x+64]){R(g,xx,y+34,2,22,'#6b4b40');R(g,xx+1,y+35,1,20,'#e0ab6c')}
 }else{for(let j=0;j<3;j++){let xx=x+9+j*23;R(g,xx,y+15,3,10,'#865e49');R(g,xx+1,y+16,1,8,'#e6bc8c')}R(g,x+2,y+52,64,3,'#79594d')}
 if(world===1){wreath(g,x+34,y+40);for(let j=0;j<7;j++){let xx=x+5+j*9;R(g,xx,y+13+j%2,7,3,'#426b4c');R(g,xx+2,y+14+j%2,2,2,j%2?'#ffc86e':'#d56761')}for(let xx of [x+1,x+58])R(g,xx,y+8,9,3,'#f7f5e6')}
 if(world===2){for(let j=0;j<6;j++){let xx=x+3+j*12;R(g,xx,y+11,8,2,'#ddb27c');R(g,xx+3,y+13,2,2,'#fff2b5')}R(g,x+29,y+35,9,11,'#c7a3a2')}
 if(world===0){for(let xx of [x-3,x+72]){pot(g,xx,y+58,t);flower(g,xx,y+39,'#ffc7b2')}}
};
function fountain(g,x,y,t){pixelEllipse(g,x+7,y+2,26,12,'#473d4258');pixelEllipse(g,x,y,27,13,'#66565a');pixelEllipse(g,x,y-2,25,12,'#c0b4a1');pixelEllipse(g,x,y-3,21,9,'#5c9594');pixelEllipse(g,x,y-4,17,7,'#83beba');for(let i=0;i<8;i++){let a=i*Math.PI/4;R(g,x+Math.cos(a)*24,y+Math.sin(a)*10,4,2,'#f0dfba')}R(g,x-5,y-25,10,21,'#746b6b');R(g,x-3,y-24,3,19,'#e2d2b7');pixelEllipse(g,x,y-24,11,5,'#6f6769');pixelEllipse(g,x,y-25,10,3,'#ded0b5');R(g,x,y-33,2,8,'#b8e4d5');for(let z=0;z<5;z++){R(g,x-8+z*4,y-17+Math.abs(2-z)*3,1,7,'#c7eae0')}}
function flowerArch(g,x,y,t){pixelEllipse(g,x,y,30,8,'#47313b44');for(let xx of [-23,19]){outline(g,x+xx,y-35,5,35,'#a57156');R(g,x+xx+1,y-32,2,30,'#e2b382')}for(let j=0;j<11;j++){let xx=x-27+j*5,yy=y-33-Math.round(Math.sin(j*Math.PI/10)*13);R(g,xx,yy,7,5,'#46674d');R(g,xx,yy+1,6,2,'#79956a');flower(g,xx+2,yy-3,j%2?'#ffd4bc':'#dd8da0')}for(let j=0;j<5;j++){flower(g,x-25+j%2*3,y-20+j*4,t.accent);flower(g,x+23-j%2*3,y-20+j*4,'#f1cb8e')}heart(g,x-3,y-40,'#ee9ca3')}
function snowFigure(g,x,y){pixelEllipse(g,x+6,y+2,14,6,'#859ea5');pixelEllipse(g,x,y-10,13,12,'#b4cbd0');pixelEllipse(g,x-1,y-12,11,10,'#edf4ed');pixelEllipse(g,x,y-27,10,9,'#b9cbd0');pixelEllipse(g,x-1,y-29,8,8,'#f8f4e7');R(g,x-8,y-23,16,3,'#ad5260');R(g,x+4,y-20,4,9,'#ac5260');R(g,x-4,y-30,2,2,'#3f3741');R(g,x+3,y-30,2,2,'#3f3741');R(g,x,y-26,7,2,'#dfa15a');R(g,x-13,y-13,4,2,'#875b43');R(g,x-18,y-17,6,2,'#875b43');R(g,x+10,y-13,9,2,'#875b43');R(g,x-12,y-39,24,4,'#4b4150');outline(g,x-7,y-48,14,10,'#584654');R(g,x-7,y-40,14,2,'#ca6b65');for(let j=0;j<3;j++)R(g,x,y-17+j*5,2,2,'#645c5d')}
function giftStack(g,x,y){pixelEllipse(g,x,y+2,25,7,'#342a3b39');box(g,x-14,y,'#8e595e');box(g,x+8,y,'#557b66');box(g,x-4,y-13,'#ba6c6b');box(g,x+16,y-8,'#b68b57');R(g,x-7,y-28,8,2,'#f3d8a1')}
function sleigh(g,x,y){pixelEllipse(g,x,y+4,34,7,'#3c304240');R(g,x-27,y-3,52,4,'#79513b');R(g,x-27,y-4,52,1,'#ecc17d');R(g,x-30,y-8,4,7,'#e3b778');R(g,x+24,y-9,4,8,'#e3b778');outline(g,x-22,y-18,44,14,'#b55c58');R(g,x-20,y-16,40,3,'#e29d7a');R(g,x-20,y-8,40,2,'#773d49');R(g,x-16,y-5,3,6,'#65443e');R(g,x+12,y-5,3,6,'#65443e');box(g,x-7,y-17,'#6a8871');box(g,x+10,y-17,'#c38667');R(g,x+22,y-20,4,16,'#dfb071')}
function festivalStage(g,x,y,t){pixelEllipse(g,x,y+5,31,11,'#27253d75');outline(g,x-28,y-19,56,18,'#735e6e');R(g,x-26,y-17,52,11,'#958092');for(let j=0;j<8;j++){R(g,x-25+j*7,y-15,6,1,'#c0a49c');R(g,x-25+j*7,y-4,6,2,'#523c55')}R(g,x-28,y-2,56,4,'#4c4055');for(let xx of [-27,24]){outline(g,x+xx,y-53,4,35,'#947d79');R(g,x+xx+1,y-51,1,31,'#cfb49b')}R(g,x-29,y-54,58,4,'#a18d88');for(let i=0;i<7;i++){R(g,x-25+i*8,y-49,3,4,'#f5d88d');R(g,x-23+i*8,y-48,1,2,'#ffebc2')}R(g,x-16,y-34,32,2,'#48374e');for(let i=0;i<5;i++)star(g,x-16+i*7,y-32,'#e9b87d')}
function paperLamps(g,x,y){R(g,x-2,y-37,4,39,'#766173');R(g,x-19,y-36,38,2,'#bb9c80');for(let i=0;i<5;i++){let xx=x-18+i*8,yy=y-30+i%2*4;R(g,xx,yy-5,1,5,'#b5997e');outline(g,xx-3,yy,7,9,'#d6a674','#5d4250');R(g,xx-1,yy+1,3,7,'#fff0b3');R(g,xx-2,yy+9,5,2,'#9c6a58')}}
function telescope(g,x,y){pixelEllipse(g,x,y,14,4,'#262e435b');for(let xx of [-9,8]){R(g,x+xx,y-1,3,2,'#c99d6e');for(let i=0;i<10;i++)R(g,x+xx-(xx>0?1:-1)*i*.7,y-i,2,2,'#c99d6e')}outline(g,x-11,y-22,23,7,'#c0a087');R(g,x-10,y-21,20,2,'#edd4a1');R(g,x+9,y-24,6,11,'#5e7186');R(g,x+10,y-23,3,9,'#9bbbd0');R(g,x-1,y-15,3,10,'#8a6765')}
function clockKiosk(g,x,y){outline(g,x-15,y-41,30,39,'#8b7585');R(g,x-13,y-38,26,34,'#b39ba0');R(g,x-12,y-37,3,28,'#d6bab0');pixelEllipse(g,x,y-28,10,10,'#41394f');pixelEllipse(g,x,y-28,8,8,'#f0cb91');R(g,x,y-34,1,7,'#523d52');R(g,x,y-28,5,1,'#523d52');R(g,x-6,y-13,12,11,'#514052');R(g,x-3,y-11,6,3,'#d1aa76')}
function districtProp(g,x,y,kind){let t=themes[world];if(kind==='fountain')fountain(g,x,y,t);else if(kind==='arch'||kind==='gazebo')flowerArch(g,x,y,t);else if(kind==='snowman')snowFigure(g,x,y);else if(kind==='sleigh')sleigh(g,x,y);else if(kind==='gifts')giftStack(g,x,y);else if(kind==='stage'||kind==='festival')festivalStage(g,x,y,t);else if(kind==='lanterns')paperLamps(g,x,y);else if(kind==='clock')clockKiosk(g,x,y);else if(kind==='telescope')telescope(g,x,y);else if(kind==='market')stall(g,x,y,t);else if(kind==='garden'){for(let j=0;j<3;j++){let yy=y-2+j*8;for(let k=0;k<6;k++)flower(g,x-20+k*8,yy,['#e5a2b7','#ffda87','#e4d4ad'][j])}fence(g,x-27,y+9,54)}else if(kind==='picnic'){R(g,x-18,y-8,36,20,'#a96a78');for(let j=0;j<6;j++)R(g,x-18+j*6,y-8,3,20,'#e4bb9f');for(let j=0;j<4;j++)R(g,x-18,y-8+j*6,36,2,'#e9c5a1');box(g,x+10,y,'#a37d53');pot(g,x-12,y-4,t)}}
const basicWorld=makeWorld;
makeWorld=function(){basicWorld();let g=background.getContext('2d'),m=maps[world],t=themes[world];let [x,y,w,h]=m.pond;
 // Shore edges and foliage clusters, season-specific mosaics, and detailed plaza.
 for(let i=0;i<64;i++){let ang=i*Math.PI/32,xx=x+w/2+Math.cos(ang)*(w/2+4),yy=y+h/2+Math.sin(ang)*(h/2+4);R(g,xx-2,yy,5,2,world===1?'#f4f4ea':world===2?'#8a859a':'#a7a88a');if(i%3===0&&world!==1)R(g,xx,yy-2,2,3,t.leaf[2]);if(world===1&&i%3===0)R(g,xx,yy-1,3,2,'#c1dde0')}
 if(world===0){for(let row=0;row<4;row++)for(let col=0;col<12;col++)flower(g,33+col*6,320+row*8,['#f8ccc1','#e88aa3','#f8da97','#ddc0e2'][row])}
 if(world===1){for(let i=0;i<18;i++){let xx=x+25+(i*37)%(w-50),yy=y+20+(i*29)%(h-40);if(((xx-x-w/2)/(w/2-8))**2+((yy-y-h/2)/(h/2-8))**2<1){R(g,xx-5,yy,11,1,'#dae8e5');R(g,xx+5,yy-2,2,2,'#b9d7db')}}}
 if(world===2){for(let i=0;i<8;i++){let xx=75+i*64;R(g,xx-11,209,22,2,'#e3b37d');R(g,xx-9,208,2,4,'#b99579');R(g,xx+8,208,2,4,'#b99579')}}
 for(let [xx,yy,kind] of districtArt[world].props){objects.push({y:yy,draw:v=>districtProp(v,xx,yy,kind)});if(['fountain','snowman','sleigh','stage','festival','market','clock','telescope'].includes(kind)){let rw=kind==='fountain'?44:kind==='stage'||kind==='festival'||kind==='market'||kind==='sleigh'?46:20;solids.push({rect:[xx-rw/2,yy-7,rw,9]})}}
};
// The furniture library is reused in hand-composed, individually themed interiors.
function roomFloor(g,t,k){R(g,0,0,MW,MH,'#24202f');pixelEllipse(g,320,306,129,11,'#171521');outline(g,204,136,232,164,'#ad8064','#443540');groundTexture(g,208,174,224,117,70+world*9+k,['#bd8f6a','#d0a477','#a67b5c','#c59c75']);for(let y=175;y<292;y+=8){R(g,208,y,224,1,'#9a7358');for(let x=209+(y%16?7:0);x<432;x+=28)R(g,x,y+1,1,7,'#997258')}R(g,208,140,224,34,t.wall[1]);R(g,208,141,224,5,t.wall[2]);R(g,208,171,224,4,t.wall[0]);for(let x of [225,399]){outline(g,x,147,22,19,world===2?'#4b5677':'#7daba6');R(g,x+2,149,18,2,'#cfe4cd');R(g,x+10,148,2,17,'#d9ba92');R(g,x+1,157,20,2,'#d9ba92')}R(g,287,292,34,10,'#987257');R(g,294,292,20,10,'#d9bb88')}
function rug(g,x,y,w,h,c){R(g,x-2,y-2,w+4,h+4,'#794b57');R(g,x,y,w,h,c);for(let xx=x+3;xx<x+w-2;xx+=6){R(g,xx,y+2,3,2,'#ead0a7');R(g,xx,y+h-4,3,2,'#ead0a7')}for(let yy=y+9;yy<y+h-8;yy+=12){for(let xx=x+9;xx<x+w-7;xx+=12){R(g,xx,yy,5,1,'#e6b49c');R(g,xx+2,yy-2,1,5,'#e6b49c')}}}
function fixture(g,x,y,kind,t){const add=(xx,yy,w,h,col)=>R(g,x+xx,y+yy,w,h,col);
 if(kind==='bed'){outline(g,x-17,y-30,34,30,'#855e50');add(-15,-29,30,10,'#e6d2b1');add(-14,-25,13,6,'#fff0d0');add(1,-25,13,6,'#fff0d0');add(-16,-18,32,16,world===2?'#8d779e':'#ba7883');for(let xx=-14;xx<16;xx+=6)add(xx,-15,2,12,'#e2abac');add(-17,-2,34,3,'#a6775e')}
 else if(kind==='fire'){outline(g,x-20,y-31,40,32,'#926457');for(let yy=-29;yy<-3;yy+=5)for(let xx=-18+(yy%2)*3;xx<18;xx+=8){add(xx,yy,7,4,'#ba8a72');add(xx,yy,7,1,'#e0b08a')}outline(g,x-11,y-20,22,18,'#442e35');for(let j=0;j<5;j++){add(-8+j*4,-7-Math.abs(2-j)*2,3,6,'#eaa65b');add(-7+j*4,-7,1,4,'#ffdd9a')}add(-23,-32,46,4,'#6a4a45');add(-22,-31,44,1,'#d5af85')}
 else if(kind==='shelf'){outline(g,x-17,y-30,34,30,'#795544');add(-15,-28,30,26,'#ac8865');for(let yy=-22;yy<-3;yy+=9){add(-15,yy,30,2,'#704a44');for(let xx=-13;xx<13;xx+=5){add(xx,yy-6,4,6,['#ad6677','#769989','#e0bb7d','#8e83a6'][Math.abs(xx+yy)%4]);add(xx+1,yy-5,1,4,'#e4d1ae')}}}
 else if(kind==='table'){pixelEllipse(g,x,y+2,19,6,'#60454c55');outline(g,x-16,y-13,32,11,'#ad794f');add(-14,-12,28,3,'#e1b282');add(-12,-2,4,7,'#64463f');add(8,-2,4,7,'#64463f');outline(g,x-7,y-16,6,5,'#e8d5ae');outline(g,x+5,y-15,6,5,'#f5dec0');add(-2,-13,4,2,'#ad676a');}
 else if(kind==='sofa'){outline(g,x-21,y-14,42,14,'#89566c');add(-19,-12,38,6,'#b77b8b');add(-16,-5,32,5,'#d5a0a3');add(-20,-9,5,11,'#784f63');add(15,-9,5,11,'#784f63');add(-17,1,3,4,'#624941');add(14,1,3,4,'#624941')}
 else if(kind==='plant'){pot(g,x,y,t);flower(g,x,y-21,t.accent)}
 else if(kind==='gifts'){giftStack(g,x,y)}
 else if(kind==='lanterns'){paperLamps(g,x,y)}
 else if(kind==='piano'){outline(g,x-19,y-22,38,21,'#604052');add(-17,-20,34,9,'#98768a');add(-16,-10,32,7,'#e9d5b5');for(let j=0;j<10;j++){add(-15+j*3,-10,1,6,'#705365');if(j%3!==0)add(-15+j*3,-10,2,4,'#3d3446')}add(-16,0,3,4,'#65434d');add(13,0,3,4,'#65434d')}
 else if(kind==='photo'){outline(g,x-18,y-24,36,20,'#9a6950');for(let j=0;j<3;j++){outline(g,x-15+j*11,y-20,8,9,'#ead4ac');pixelEllipse(g,x-11+j*11,y-16,2,2,'#b9807a');add(-13+j*11,-14,4,2,'#8ca999')}}
}
const roomLayouts={
 cafe:[[239,217,'table'],[400,217,'table'],[240,260,'table'],[399,260,'table'],[266,170,'shelf'],[371,170,'plant']],
 cafeNight:[[239,218,'table'],[400,218,'piano'],[240,260,'table'],[399,260,'sofa'],[266,170,'shelf'],[371,170,'lanterns']],
 home:[[241,221,'bed'],[399,221,'sofa'],[239,266,'shelf'],[400,267,'plant'],[266,170,'photo'],[371,170,'plant']],
 homeNight:[[241,221,'bed'],[399,221,'piano'],[239,266,'shelf'],[400,267,'sofa'],[266,170,'photo'],[371,170,'lanterns']],
 greenhouse:[[239,216,'plant'],[400,216,'plant'],[240,250,'plant'],[399,250,'plant'],[240,270,'plant'],[399,270,'plant'],[266,170,'plant'],[371,170,'plant']],
 fireplace:[[239,217,'sofa'],[400,217,'table'],[240,260,'table'],[399,260,'sofa'],[266,170,'fire'],[371,170,'shelf']],
 workshop:[[239,217,'gifts'],[400,217,'shelf'],[240,260,'table'],[399,260,'gifts'],[266,170,'shelf'],[371,170,'gifts']],
 market:[[239,217,'table'],[400,217,'gifts'],[240,260,'shelf'],[399,260,'table'],[266,170,'shelf'],[371,170,'gifts']],
 lodge:[[239,217,'bed'],[400,217,'fire'],[240,260,'sofa'],[399,260,'shelf'],[266,170,'photo'],[371,170,'plant']],
 lanternShop:[[239,217,'lanterns'],[400,217,'lanterns'],[240,260,'table'],[399,260,'shelf'],[266,170,'lanterns'],[371,170,'lanterns']],
 festival:[[239,217,'piano'],[400,217,'lanterns'],[240,260,'sofa'],[399,260,'table'],[266,170,'lanterns'],[371,170,'lanterns']],
 memoryRoom:[[239,217,'photo'],[400,217,'photo'],[240,260,'sofa'],[399,260,'shelf'],[266,170,'photo'],[371,170,'photo']]
};
function detailedIndoor(){let k=Number(area.slice(4)),kind=indoorTypes[world][k]||'home',t=themes[world];background=document.createElement('canvas');background.width=MW;background.height=MH;let g=background.getContext('2d');roomFloor(g,t,k);rug(g,268,222,104,56,world===1?'#9b6567':world===2?'#827398':'#b77683');objects=[];solids=[];
 for(let [x,y,what] of roomLayouts[kind]){objects.push({y,draw:v=>fixture(v,x,y,what,t)});if(y>174){let wide=['bed','sofa','fire','piano','table','shelf','gifts'].includes(what);solids.push({rect:[x-(wide?17:6),y-(what==='bed'?27:10),wide?34:12,what==='bed'?29:12]})}}
 // Shared activity table remains reachable, preserving old mission coordinates.
 objects.push({y:199,draw:v=>{outline(v,280,179,44,16,'#ab795b');R(v,282,181,40,3,'#e6ba88');for(let j=0;j<3;j++){let x=286+j*12;if(kind==='workshop'||kind==='market')box(v,x,191,'#a56870');else if(kind==='greenhouse')pot(v,x,190,t);else if(kind==='lanternShop'||kind==='festival')star(v,x-2,182,'#f2d292');else outline(v,x-3,184,7,5,'#f3dfb7')}R(v,283,195,3,6,'#62463e');R(v,317,195,3,6,'#62463e')}});
 solids.push({rect:[280,179,44,19]});if(kind==='greenhouse')for(let x=264;x<379;x+=14){R(g,x,142,10,26,'#81a99c');R(g,x,142,2,26,'#e7d6ad');R(g,x+3,145,1,20,'#bad2bb')}
}

// Optional district interactions, never required to unlock envelopes.
const districtActivities=[
 [{title:'Arranjo de flores',pos:[182,413],description:'Monte um buquê na sequência indicada.',mode:'sequence',steps:['Rosa','Margarida','Lavanda'],options:['Lavanda','Rosa','Margarida'],reward:'Buquê do jardim'},
 {title:'Moedas na fonte',pos:[118,269],description:'Encontre os pares de desejos escondidos na água.',mode:'pairs',options:['Viagem','Casa','Abraço'],reward:'Moeda dos desejos'},
 {title:'Pôr do sol no jardim',pos:[548,197],description:'Escolha e escreva um pequeno desejo para este lugar.',mode:'write',reward:'Cartão do jardim'}],
 [{title:'Boneco de neve',pos:[115,253],description:'Monte o boneco: base, corpo, cabeça, cachecol.',mode:'sequence',steps:['Base','Corpo','Cabeça','Cachecol'],options:['Cabeça','Cachecol','Base','Corpo'],reward:'Mini boneco'},
 {title:'Memória de presentes',pos:[248,400],description:'Combine os pares de presentes para organizar a oficina.',mode:'pairs',options:['Fita','Estrela','Sino'],reward:'Presente artesanal'},
 {title:'Um cartão de Natal',pos:[455,194],description:'Escreva uma mensagem de Natal para guardar no inventário.',mode:'write',reward:'Cartão de Natal'}],
 [{title:'Festival musical',pos:[119,263],description:'Toque as notas na sequência do festival.',mode:'sequence',steps:['Dó','Mi','Sol','Mi','Dó'],options:['Sol','Dó','Mi'],reward:'Medalha musical'},
 {title:'Constelações',pos:[178,395],description:'Conecte as estrelas encontrando os pares de símbolos.',mode:'pairs',options:['Lua','Estrela','Cometa'],reward:'Mapa celeste'},
 {title:'Lanterna dos desejos',pos:[365,409],description:'Escreva uma promessa para soltar uma lanterna virtual.',mode:'write',reward:'Lanterna especial'}]
];
function nearDistrictActivity(){if(area!=='overworld')return null;let i=districtActivities[world].findIndex((q,i)=>!sideDone.includes('district'+i)&&pointNear(q.pos,26));return i<0?null:{...districtActivities[world][i],i}}
function districtActivity(a){let root=panel(a.title);paragraph(root,a.description);let status=el('p');root.append(status);function finish(){let k='district'+a.i;if(sideDone.includes(k))return;sideDone.push(k);addItem(a.reward);achievement(a.title);updateHUD();saveProgress(false);soundNotes([523,659,784]);closePanel()}
 if(a.mode==='sequence'){let i=0;const render=()=>status.textContent='Próximo: '+a.steps[i]+' · '+i+'/'+a.steps.length;render();for(let [j,n] of a.options.entries())root.append(button(n,()=>{if(n!==a.steps[i]){status.textContent='Experimente '+a.steps[i]+'.';return}soundNotes([262+j*83]);if(++i===a.steps.length)finish();else render()}))}
 else if(a.mode==='pairs'){let arr=shuffleChoices([...a.options,...a.options]),first=-1,matched=new Set(),tiles=el('div',undefined,'district-pairs'),timer=0;root.append(tiles);let busy=false;const paint=()=>{tiles.replaceChildren();arr.forEach((s,i)=>{let b=button(matched.has(i)||i===first?s:'?',()=>{if(busy||matched.has(i)||first===i)return;if(first<0){first=i;paint();return}b.textContent=s;if(arr[first]===s){matched.add(first);matched.add(i);first=-1;status.textContent=matched.size/2+' / '+a.options.length+' pares';soundNotes([659,784]);if(matched.size===arr.length)finish();else paint()}else{busy=true;timer=setTimeout(()=>{first=-1;busy=false;paint()},settings.reducedMotion?250:650)}});b.disabled=matched.has(i);tiles.append(b)})};panelCleanup=()=>clearTimeout(timer);paint()}
 else{let input=el('textarea');input.maxLength=500;input.placeholder='Eu desejo...';root.append(input,button('Guardar lembrança',()=>{if(!input.value.trim()){status.textContent='Escreva uma mensagem primeiro.';return}decisions.district||={};decisions.district[a.i]=str(input.value,500);finish()},'gold'))}
}
function partnerPoint(){let m=maps[world];return [m.final[0]+24,m.final[1]+30]}
function partnerActivity(){let cv=el('canvas');cv.width=152;cv.height=94;cv.className='couple-scene';let selected='happy',timer=0,root=panel(gift.from,()=>clearInterval(timer));root.append(cv);const paint=()=>drawDressing(cv,gift.avatar,gift.partner,'down',false,world,selected);paint();timer=setInterval(paint,100);paragraph(root,'A aventura acabou, mas vocês podem criar novos momentos aqui.');for(let [kind,label] of [['hug','Abraçar'],['dance','Dançar juntos'],['gift','Entregar um presente'],['kiss','Beijar'],['handhold','Dar as mãos'],['lean','Encostar no ombro'],['laugh','Rir juntos']])root.append(button(label,()=>{selected=kind;paint();pose(kind);if(!sideDone.includes('partner-'+kind)){sideDone.push('partner-'+kind);addItem('Recordação: '+label);achievement(label);updateHUD();saveProgress(false)}soundNotes([392,523,659],'music')},'gold'))}
