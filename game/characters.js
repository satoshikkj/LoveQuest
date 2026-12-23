'use strict';
// Layered original sprite. Pixel coordinates are shared by the world and the character atelier.
function shade(hex,n){let v=parseInt(hex.slice(1),16);return '#'+[16,8,0].map(s=>Math.max(0,Math.min(255,((v>>s)&255)+n)).toString(16).padStart(2,'0')).join('')}
function characterSprite(g,x,y,profile,direction='down',walk=false,npc=false,time=clock,action='idle'){
 const a=normalizeAvatar(profile),ink='#322831',s=a.skin,ss=shade(s,-34),sl=shade(s,23),h=a.hair,hh=a.hairHi,hs=shade(h,-25),c=a.clothes,ch=a.clothesHi,cs=shade(c,-37),acc=a.accessoryColor;
 if(action==='run'||action==='dance'||action==='walk')walk=true;const step=walk?Math.floor(time*(action==='run'?16:action==='dance'?8:12))%8:0,phases=[0,1,2,1,0,-1,-2,-1],phase=walk?phases[step]:0,bob=walk?(step%4===2?2:step%2):0,side=direction==='left'||direction==='right',back=direction==='up',flip=direction==='left'?-1:1,emotionFrame=Math.floor(Math.max(0,time)*4)%4,breath=emotionFrame===2?1:0;
 g.save();g.translate(Math.round(x),Math.round(y));pixelEllipse(g,0,1,11,4,'#211a2e66');if(side)g.scale(flip,1);g.translate(0,-bob);g.scale(a.body==='broad'?1.17:1,a.body==='small'?.85:a.body==='tall'?1.13:1);if(action==='sit'){g.translate(0,2);g.scale(1,.82)}if(action==='sleep'){g.translate(0,-5);g.rotate(-Math.PI/2);g.translate(0,-15)}if(action==='dance'){g.translate(phase*2,-Math.abs(phase)*2)}if(action==='lean'){g.rotate((side?.055*flip:.04)+breath*.06);g.translate(0,-breath)}if(action==='hug'||action==='kiss'){g.translate(breath*(side?1:0),-breath);g.rotate(side?.022*breath:0)}if(action==='handhold'||action==='sit'){g.translate(0,-breath)}if(action==='run'){g.rotate(side?.09:.025*phase);}if(action==='laugh'){g.translate(0,-(Math.floor(time*5)%2))}
 const p=(xx,yy,w,z,col)=>R(g,xx,yy,w,z,col);
 // Legs and articulated shoes.
 p(-7,-9,14,7,ink);p(-6,-8,5,Math.max(4,7+phase),a.pants);p(1,-8,5,Math.max(4,7-phase),a.pants);p(-6,-8,2,6+phase,shade(a.pants,23));p(1,-8,2,6-phase,shade(a.pants,23));p(-7,-1+phase,6,3,ink);p(1,-1-phase,7,3,ink);p(-5,-5+phase,3,1,shade(a.pants,-21));p(3,-5-phase,3,1,shade(a.pants,-21));p(-6,-1+phase,5,2,a.shoes);p(2,-1-phase,5,2,a.shoes);p(-6,-1+phase,3,1,shade(a.shoes,35));p(2,-1-phase,4,1,shade(a.shoes,35));
 // Behind-body hair silhouette; styles remain distinct from every angle.
 if(['long','braids','bob','twists','ponytail'].includes(a.style)){p(-10,-30,20,a.style==='bob'?19:26,ink);p(-9,-29,18,a.style==='bob'?17:24,h);p(-9,-25,3,15,hs);p(6,-26,2,17,hh)}
 if(a.style==='ponytail'){let sway=walk?phase:0;p(-13+sway,-30,8,6,ink);p(-14+sway,-25,8,11,ink);p(-13+sway,-29,6,12,h);p(-12+sway,-25,4,11,h);p(-12+sway,-28,2,10,hh);p(-11,-31,4,2,acc)}if(a.style==='bun'){p(-7,-42,13,9,ink);p(-6,-41,11,7,h);p(-5,-40,6,2,hh)}
 // Torso, neck, independently moving arms.
 p(-4,-22,8,6,ink);p(-3,-22,6,5,ss);p(-8,-18,16,12,ink);p(-7,-17,14,10,c);p(-6,-16,11,2,ch);p(-7,-9,14,2,cs);
 const armL=side?1:0,armR=side?2:0;
 p(-10+armL,-17+phase,4,10,ink);p(-9+armL,-16+phase,3,5,c);p(-9+armL,-11+phase,3,3,s);p(-9+armL,-11+phase,1,2,sl);p(6-armR,-17-phase,4,10,ink);p(6-armR,-16-phase,3,5,cs);p(6-armR,-11-phase,2,3,ss);
 p(-6,-15,1,5,ch);p(5,-14,1,5,cs);p(-6,-9,4,1,shade(c,-10));if(!back&&a.outfit==='shirt'){p(1,-14,3,3,shade(c,-12));p(1,-14,3,1,ch)}
 if(a.bottom==='wide'){p(-8,-9,7,10,a.pants);p(1,-9,7,10,a.pants);p(-7,-8,2,8,shade(a.pants,24));p(2,-8,2,8,shade(a.pants,24))}
 if(a.bottom==='shorts'){p(-6,-6,5,5,s);p(1,-6,5,5,s);p(-7,-7,14,2,a.pants)}
 if(a.bottom==='skirt'){p(-7,-10,14,5,a.pants);p(-8,-6,16,4,a.pants);p(-6,-5,2,3,shade(a.pants,22))}
 if(a.bottom==='jeans'){p(-5,-7,1,4,shade(a.pants,32));p(4,-7,1,4,shade(a.pants,32))}
 if(a.footwear==='boots'){p(-7,-5+phase,6,6,a.shoes);p(1,-5-phase,7,6,a.shoes);p(-7,-1+phase,6,2,ink);p(1,-1-phase,7,2,ink)}
 if(a.footwear==='sneakers'){p(-7,phase,6,2,'#e7e0ce');p(1,-phase,7,2,'#e7e0ce');p(-5,-3+phase,3,1,'#e7e0ce');p(3,-3-phase,3,1,'#e7e0ce')}
 if(a.outfit==='jacket'||a.outfit==='vest'||a.outfit==='overcoat'){p(-7,-17,14,a.outfit==='overcoat'?14:10,cs);p(-6,-16,4,10,c);p(2,-16,4,10,c);p(-2,-16,4,10,ch);p(-6,-13,3,1,ch);p(3,-13,3,1,ch);p(-1,-9,1,2,'#eed9ad')}
 if(a.outfit==='polo'||a.outfit==='blouse'){p(-6,-18,12,3,ch);p(-1,-15,2,5,cs);p(-1,-14,1,1,'#e9d6bb')}
 if(a.outfit==='sweater'){for(let yy=-15;yy<-7;yy+=3)p(-7,yy,14,1,ch);p(-7,-8,14,2,cs)}
 if(a.outfit==='party'){p(-6,-17,12,9,c);for(let xx=-6;xx<7;xx+=3)p(xx,-15+(xx%2),1,2,'#ffe7b3');p(-7,-10,14,3,ch)}
 if(a.outfit==='hoodie'){p(-6,-18,12,3,cs);p(-4,-16,8,2,ch);p(-3,-14,1,4,'#e6d6c2');p(2,-14,1,4,'#e6d6c2');p(-4,-10,8,2,cs)}
 if(a.outfit==='overalls'){p(-5,-17,3,10,a.pants);p(3,-17,3,10,a.pants);p(-5,-13,11,5,a.pants);p(-3,-12,6,2,shade(a.pants,25));p(-4,-16,1,1,'#f5cf82');p(4,-16,1,1,'#f5cf82')}
 if(a.outfit==='dress'){p(-7,-13,14,2,cs);p(-8,-11,16,10,ink);p(-7,-10,14,8,c);p(-5,-9,2,6,ch);p(3,-7,2,5,cs);p(-7,-3,14,2,ch)}
 if(a.outfit==='formal'){p(-6,-17,12,10,cs);p(-3,-17,6,8,'#ece0cb');p(-1,-16,2,6,ch);p(-6,-16,3,7,c);p(3,-16,3,7,c);p(-4,-12,1,1,'#eedba5')}
 if(a.outfit==='winter'){p(-7,-18,14,4,ch);p(-7,-14,14,2,cs);p(-7,-9,14,2,cs);p(0,-17,1,9,'#d4b3a1');p(-8,-7,16,2,ch)}
 // Material-dependent seam highlights and folds at the shoulder, waist and hem.
 if(!['dress','formal','overalls','winter','overcoat','party'].includes(a.outfit)){p(-6,-17,4,1,ch);p(-7,-16,1,3,shade(c,22));p(5,-15,1,5,shade(c,-21));p(-5,-10,4,1,shade(c,13));p(3,-9,3,1,cs)}
 if(a.outfit==='dress'||a.outfit==='skirt'){p(-6,-12,9,1,ch);p(-5,-8,1,4,shade(c,20));p(-2,-7,1,5,ch);p(5,-8,1,4,cs)}
 if(a.outfit==='winter'||a.outfit==='overcoat'){p(-5,-15,2,9,ch);p(4,-15,1,9,cs);p(-3,-10,2,1,shade(c,30))}
 if(a.footwear==='boots'||a.footwear==='shoes'){p(-6,-2+phase,3,1,shade(a.shoes,32));p(2,-2-phase,3,1,shade(a.shoes,32))}
 // Head contour and ears; facial orientation uses different shapes, not mirrored front-only view.
 p(-7,-37,14,19,ink);p(-9,-34,18,13,ink);p(-10,-30,20,7,ink);p(-6,-39,12,3,ink);
 p(-6,-36,12,17,s);p(-8,-33,16,12,s);p(-9,-29,18,6,s);p(-7,-22,14,2,ss);p(-5,-20,10,1,ss);p(-9,-27,2,3,ss);p(7,-27,2,3,ss);p(-7,-33,2,5,sl);p(-5,-35,6,2,sl);p(7,-26,1,2,sl);if(a.faceShape==='square'){p(-8,-22,16,3,s);p(-7,-20,14,1,ink)}if(a.faceShape==='oval'){p(-8,-23,2,4,ink);p(6,-23,2,4,ink);p(-5,-20,10,2,s)}
 if(a.style!=='bald'){p(-8,-37,16,7,h);p(-9,-34,18,6,h);p(-6,-39,12,3,ink);p(-5,-38,10,3,h);p(-6,-36,6,2,hh);p(1,-36,4,1,hh);p(-7,-34,3,2,shade(hh,-10));p(-4,-35,1,3,hh);p(2,-37,4,1,shade(h,-16));p(5,-34,2,2,hs);p(-8,-33,1,2,hs);
 if(a.style==='afro'){for(let xx=-10;xx<=8;xx+=4){p(xx,-39-Math.abs(xx%3),5,8,h);p(xx+1,-39,2,2,hh)}p(-11,-34,4,8,h);p(7,-34,4,8,h)}
 if(a.style==='fringe'){p(-8,-34,15,6,h);p(-7,-29,3,4,h);p(-3,-30,4,3,hh)}
 if(a.style==='undercut'){p(-8,-34,5,7,ss);p(-3,-37,12,6,h);p(1,-38,7,2,hh)}
 if(a.style==='asym'){p(-9,-35,6,12,h);p(-5,-34,10,4,h);p(-8,-31,2,5,hh)}
 if(a.style==='twists'){for(let xx=-8;xx<=6;xx+=4){p(xx,-37,3,11,h);p(xx,-35,1,7,hh)}}
 if(a.style==='short'){p(-8,-31,4,5,h);p(-6,-33,7,3,h);p(1,-32,7,2,h)}
 if(a.style==='fade'){p(-8,-34,16,3,h);p(-8,-31,2,4,ss);p(6,-31,2,4,ss);p(-3,-38,9,3,hh)}
 if(a.style==='wavy'||a.style==='curly'){for(let i=0;i<5;i++){let xx=-8+i*4,yy=-37-(i%2);p(xx-1,yy,5,5,h);p(xx,yy,3,2,hh);if(a.style==='curly')p(xx,yy+4,4,3,h)}}
 if(['long','bob','braids','bun'].includes(a.style)){p(-8,-33,5,6,h);p(4,-33,4,4,h);p(-5,-35,7,2,hh)}
 }
 // Individually authored pixel clusters for the crown, not an unbroken solid band.
 if(a.style!=='bald'){p(-6,-38,4,1,hh);p(-7,-37,2,2,shade(hh,10));p(-2,-37,3,1,shade(hh,-10));p(3,-36,3,2,hs);p(5,-34,2,1,shade(h,-16));if(['curly','afro','wavy'].includes(a.style))for(let i=0;i<4;i++){let xx=-7+i*4;p(xx,-37+(i%2),2,1,hh);p(xx+1,-35+(i%2),2,1,hs)}}
 if(back){p(-8,-34,16,14,a.style==='bald'?s:h);p(-6,-33,3,9,a.style==='bald'?sl:hh);p(4,-30,3,9,a.style==='bald'?ss:hs);p(-4,-20,8,2,ss)}
 else if(side){p(-8,-32,5,11,a.style==='bald'?s:h);p(-4,-30,2,5,ss);if(['kiss','hug','sleep','happy','laugh','blush','lean'].includes(action)){p(3,-27,3,1,ink)}else{p(4,-28,2,3,a.eyes);p(4,-28,1,1,'#fff3dc')}p(8,-25,3,3,s);p(7,-24,3,1,ss);p(4,-22,4,1,'#925f5c');if(['laugh','blush','lean'].includes(action)){p(5,-24,3,1,shade(s,-26));p(5,-22,3,2,action==='laugh'?'#5f3e46':'#9c6166')}if(a.glasses){p(2,-30,6,1,ink);p(2,-30,1,5,ink);p(7,-29,1,4,ink);p(-3,-28,6,1,ink)}}
 else{p(-6,-29,4,1,ss);p(2,-29,4,1,ss);p(-6,-28,5,4,'#e9d9bd');p(2,-28,5,4,'#e9d9bd');p(-5,-28,3,4,a.eyes);p(3,-28,3,4,a.eyes);p(-5,-28,1,1,'#fff3db');p(3,-28,1,1,'#fff3db');p(-6,-29,5,1,shade(h,-8));p(2,-29,5,1,shade(h,-8));p(-1,-25,2,2,ss);p(-1,-25,1,1,sl);p(-2,-21,4,1,'#996060');p(-7,-23,2,1,shade(s,-15));p(5,-23,2,1,shade(s,-15));
 if(a.brows==='thick'){p(-6,-30,5,2,h);p(2,-30,5,2,h)}else if(a.brows==='straight'){p(-6,-30,5,1,h);p(2,-30,5,1,h)}
 if(a.eyeShape==='almond'){p(-6,-27,5,2,a.eyes);p(2,-27,5,2,a.eyes);p(-5,-27,1,1,'#fff3db');p(3,-27,1,1,'#fff3db')}else if(a.eyeShape==='large'){p(-6,-28,4,4,a.eyes);p(2,-28,4,4,a.eyes);p(-5,-28,1,2,'#fff3db');p(3,-28,1,2,'#fff3db')}
 if(a.makeup==='pink'||a.faceDetail==='blush'){p(-7,-24,3,2,'#c77c79');p(4,-24,3,2,'#c77c79')}if(a.makeup==='lip')p(-2,-21,4,2,'#b95168');
 if(a.faceDetail==='mole')p(6,-23,1,1,'#594044');if(a.faceDetail==='scar'){p(5,-28,1,3,ss);p(4,-25,1,2,ss)}if(a.faceDetail==='stubble'){for(let xx=-5;xx<6;xx+=2)p(xx,-22+(xx%2),1,2,hs)}
 if(action==='sleep'||action==='hug'||action==='kiss'||action==='happy'||(!walk&&action==='idle'&&time%4>3.83)){p(-6,-28,5,4,s);p(2,-28,5,4,s);p(-5,-26,3,1,ink);p(3,-26,3,1,ink);p(-2,-22,4,1,'#ac5d66')}
 if(action==='surprise'){p(-2,-22,4,3,ss);p(-1,-21,2,2,ink)}
 if(['blush','laugh','lean'].includes(action)){p(-6,-28,5,4,s);p(2,-28,5,4,s);p(-6,-26,1,1,ink);p(-5,-27,3,1,ink);p(-2,-26,1,1,ink);p(2,-26,1,1,ink);p(3,-27,3,1,ink);p(6,-26,1,1,ink);p(-7,-24,3,2,shade(s,-26));p(5,-24,3,2,shade(s,-26));if(action==='laugh'){p(-3,-23,6,3,ink);p(-2,-23,4,1,'#f3dbc3');p(-2,-21,4,1,'#b86f72')}else{p(-2,-22,4,1,'#9e5963');p(-1,-21,2,1,shade(s,-22))}}
 if(action==='sad'){p(-6,-29,4,1,ink);p(-6,-28,1,1,ink);p(2,-29,4,1,ink);p(5,-28,1,1,ink);p(-2,-21,4,1,'#9d6665');p(-2,-22,1,1,'#9d6665');p(1,-22,1,1,'#9d6665')}

 if(a.glasses){for(let xx of [-7,1]){p(xx,-29,6,1,ink);p(xx,-24,6,1,ink);p(xx,-28,1,4,ink);p(xx+5,-28,1,4,ink)}p(-1,-27,3,1,ink)}
 if(a.faceDetail==='freckles')for(let xx of [-6,-4,3,5])p(xx,-24,1,1,ss);if(a.faceDetail==='beard'){p(-6,-23,2,4,h);p(4,-23,2,4,h);p(-4,-20,8,2,h)}if(a.faceDetail==='moustache'){p(-3,-23,6,1,h);p(-4,-22,3,1,h);p(1,-22,3,1,h)}
 }
 if(a.style==='braids'||a.style==='twists'){for(let xx of [-9,7]){p(xx,-29,3,20,h);for(let yy=-28;yy<-10;yy+=4)p(xx,yy,2,2,hh);p(xx,-10,3,2,acc)}}
 if(a.style==='long'||a.style==='bob'){p(-9,-29,3,a.style==='bob'?12:23,h);p(7,-29,3,a.style==='bob'?12:23,h);p(-9,-27,1,a.style==='bob'?9:18,hh)}
 if(a.accessory==='scarf'){p(-7,-19,14,3,ink);p(-6,-19,12,2,acc);p(3,-16,3,7,acc);p(3,-11,3,1,shade(acc,-35))}
 if(a.accessory==='hat'||a.accessory==='beanie'||a.headwear==='hat'||a.headwear==='beanie'||npc){p(-9,-39,18,4,ink);p(-7,-43,14,7,npc?'#b78e54':acc);p(-7,-41,14,2,shade(npc?'#b78e54':acc,27));p(-9,-38,(a.accessory==='hat'||a.headwear==='hat')?23:18,3,acc);if(a.accessory==='beanie'||a.headwear==='beanie')p(-2,-46,4,3,'#f5dfb8')}
 if(a.accessory==='bow'||a.headwear==='bow'){p(4,-37,5,5,acc);p(9,-37,4,5,acc);p(8,-35,2,2,shade(acc,-35))}
 if(a.accessory==='flower'||a.headwear==='flower'){p(6,-34,5,3,acc);p(7,-35,3,5,acc);p(8,-33,1,1,'#fff0a2')}
 if((a.accessory==='earrings'||a.ears!=='none')&&!back){p(-9,-24,2,3,acc);if(!side)p(8,-24,2,3,acc)}
 if(a.ears==='hoop'&&!back){p(-10,-23,3,4,acc);p(-9,-22,1,2,s);if(!side){p(8,-23,3,4,acc);p(9,-22,1,2,s)}}
 if(a.jewelry==='necklace'&&!back){p(-4,-17,2,1,acc);p(2,-17,2,1,acc);p(-2,-16,4,1,acc);p(-1,-15,2,2,'#ffe0a0')}
 if(a.jewelry==='ring')p(7-armR,-9-phase,2,1,acc);if(a.jewelry==='watch'||a.jewelry==='bracelet'){p(-9+armL,-10+phase,3,2,acc);if(a.jewelry==='watch')p(-8+armL,-11+phase,2,2,'#453746')}
 if(a.jewelry==='piercing'&&!back)p(side?8:4,-23,1,1,acc);
 if(['wave','dance','hug','kiss','handhold','carry','water','gift','surprise'].includes(action)){
   let raised=action==='wave'||action==='dance'||action==='surprise',extended=['hug','kiss','gift','handhold'].includes(action),wave=action==='wave'?Math.round(Math.sin(time*8)*3):0;
   let ex=extended?14+breath:raised?10+wave:12,ey=action==='handhold'?-9-breath:raised?-25+Math.abs(wave):extended?-13-breath:-11;
   const limb=(x1,y1,x2,y2,col,width)=>{let n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);for(let i=0;i<=n;i++)p(Math.round(x1+(x2-x1)*i/n)-Math.floor(width/2),Math.round(y1+(y2-y1)*i/n),width,width,col)};
   limb(7,-15,11,-13,ink,5);limb(7,-15,11,-13,c,3);limb(11,-13,ex,ey,ink,4);limb(11,-13,ex,ey,s,2);p(ex-2,ey-2,4,4,s);p(ex-1,ey-2,2,1,sl);
   if(action==='dance'||action==='surprise'){limb(-7,-15,-12,-20,ink,4);limb(-7,-15,-12,-20,c,2);p(-13,-22,3,4,s)}
   if(action==='wave'){p(ex-1,ey-4,2,3,s)}if(action==='hug'||action==='kiss'){limb(-7,-15,-3,-12,ink,5);limb(-7,-15,-3,-12,c,3);limb(-3,-12,7,-14-breath,ink,4);limb(-3,-12,7,-14-breath,s,2);p(6,-15-breath,3,3,sl)}
 }
 if(action==='carry'||action==='gift'){outline(g,9,-14,11,9,'#bd737a',ink);p(13,-14,2,9,acc);p(9,-14,11,2,acc)}if(action==='water'){outline(g,10,-12,9,6,'#61928c',ink);p(18,-11,5,2,'#94c6c5');for(let z=0;z<4;z++){let dy=(z*3+Math.floor(time*12)%5)%12;p(22+Math.floor(dy/2),-9+dy,1,2,'#b7e4e8')}}
 g.restore();
}
// Preserve the public renderer used by NPCs and all previously implemented systems.
person=function(g,x,y,v=0,dir='down',walk=false,npc=false,action='idle'){characterSprite(g,x,y,v,dir,walk,npc,clock,action)};
