'use strict';
// Layered original sprite. Pixel coordinates are shared by the world and the character atelier.
function shade(hex,n){let v=parseInt(hex.slice(1),16);return '#'+[16,8,0].map(s=>Math.max(0,Math.min(255,((v>>s)&255)+n)).toString(16).padStart(2,'0')).join('')}
function characterSprite(g,x,y,profile,direction='down',walk=false,npc=false,time=clock){
 const a=normalizeAvatar(profile),ink='#322831',s=a.skin,ss=shade(s,-34),sl=shade(s,23),h=a.hair,hh=a.hairHi,hs=shade(h,-25),c=a.clothes,ch=a.clothesHi,cs=shade(c,-37),acc=a.accessoryColor;
 const step=walk?Math.floor(time*8)%4:0,phase=walk?(step===1?1:step===3?-1:0):0,bob=walk&&step%2?1:0,side=direction==='left'||direction==='right',back=direction==='up',flip=direction==='left'?-1:1;
 g.save();g.translate(Math.round(x),Math.round(y));pixelEllipse(g,0,1,11,4,'#211a2e66');if(side)g.scale(flip,1);g.translate(0,-bob);
 const p=(xx,yy,w,z,col)=>R(g,xx,yy,w,z,col);
 // Legs and articulated shoes.
 p(-7,-9,14,7,ink);p(-6,-8,5,7+phase,a.pants);p(1,-8,5,7-phase,a.pants);p(-6,-8,2,6+phase,shade(a.pants,23));p(1,-8,2,6-phase,shade(a.pants,23));p(-7,-1+phase,6,3,ink);p(1,-1-phase,7,3,ink);p(-6,-1+phase,5,2,a.shoes);p(2,-1-phase,5,2,a.shoes);p(-6,-1+phase,3,1,shade(a.shoes,35));p(2,-1-phase,4,1,shade(a.shoes,35));
 // Behind-body hair silhouette; styles remain distinct from every angle.
 if(['long','braids','bob'].includes(a.style)){p(-10,-30,20,a.style==='bob'?19:26,ink);p(-9,-29,18,a.style==='bob'?17:24,h);p(-9,-25,3,15,hs);p(6,-26,2,17,hh)}
 if(a.style==='bun'){p(-7,-42,13,9,ink);p(-6,-41,11,7,h);p(-5,-40,6,2,hh)}
 // Torso, neck, independently moving arms.
 p(-4,-22,8,6,ink);p(-3,-22,6,5,ss);p(-8,-18,16,12,ink);p(-7,-17,14,10,c);p(-6,-16,11,2,ch);p(-7,-9,14,2,cs);
 const armL=side?1:0,armR=side?2:0;
 p(-10+armL,-17+phase,4,10,ink);p(-9+armL,-16+phase,3,5,c);p(-9+armL,-11+phase,3,3,s);p(6-armR,-17-phase,4,10,ink);p(6-armR,-16-phase,3,5,cs);p(6-armR,-11-phase,2,3,ss);
 if(a.outfit==='hoodie'){p(-6,-18,12,3,cs);p(-4,-16,8,2,ch);p(-3,-14,1,4,'#e6d6c2');p(2,-14,1,4,'#e6d6c2');p(-4,-10,8,2,cs)}
 if(a.outfit==='overalls'){p(-5,-17,3,10,a.pants);p(3,-17,3,10,a.pants);p(-5,-13,11,5,a.pants);p(-3,-12,6,2,shade(a.pants,25));p(-4,-16,1,1,'#f5cf82');p(4,-16,1,1,'#f5cf82')}
 if(a.outfit==='dress'){p(-7,-13,14,2,cs);p(-8,-11,16,10,ink);p(-7,-10,14,8,c);p(-5,-9,2,6,ch);p(3,-7,2,5,cs);p(-7,-3,14,2,ch)}
 if(a.outfit==='formal'){p(-6,-17,12,10,cs);p(-3,-17,6,8,'#ece0cb');p(-1,-16,2,6,ch);p(-6,-16,3,7,c);p(3,-16,3,7,c);p(-4,-12,1,1,'#eedba5')}
 if(a.outfit==='winter'){p(-7,-18,14,4,ch);p(-7,-14,14,2,cs);p(-7,-9,14,2,cs);p(0,-17,1,9,'#d4b3a1');p(-8,-7,16,2,ch)}
 // Head contour and ears; facial orientation uses different shapes, not mirrored front-only view.
 p(-8,-36,16,18,ink);p(-10,-32,20,10,ink);p(-7,-38,14,19,ink);p(-8,-35,16,15,s);p(-9,-29,18,7,s);p(-7,-21,14,2,ss);p(-9,-27,2,5,ss);p(7,-27,2,5,ss);p(-7,-33,2,5,sl);
 if(a.style!=='bald'){p(-8,-37,16,7,h);p(-9,-34,18,6,h);p(-6,-39,12,3,ink);p(-5,-38,10,3,h);p(-6,-36,6,2,hh);p(1,-36,4,1,hh);
 if(a.style==='short'){p(-8,-31,4,5,h);p(-6,-33,7,3,h);p(1,-32,7,2,h)}
 if(a.style==='fade'){p(-8,-34,16,3,h);p(-8,-31,2,4,ss);p(6,-31,2,4,ss);p(-3,-38,9,3,hh)}
 if(a.style==='wavy'||a.style==='curly'){for(let i=0;i<5;i++){let xx=-8+i*4,yy=-37-(i%2);p(xx-1,yy,5,5,h);p(xx,yy,3,2,hh);if(a.style==='curly')p(xx,yy+4,4,3,h)}}
 if(['long','bob','braids','bun'].includes(a.style)){p(-8,-33,5,6,h);p(4,-33,4,4,h);p(-5,-35,7,2,hh)}
 }
 if(back){p(-8,-34,16,14,a.style==='bald'?s:h);p(-6,-33,3,9,a.style==='bald'?sl:hh);p(4,-30,3,9,a.style==='bald'?ss:hs);p(-4,-20,8,2,ss)}
 else if(side){p(-8,-32,5,11,a.style==='bald'?s:h);p(-4,-30,2,5,ss);p(4,-28,2,3,a.eyes);p(4,-28,1,1,'#fff3dc');p(8,-25,3,3,s);p(7,-24,3,1,ss);p(4,-22,4,1,'#925f5c');if(a.glasses){p(2,-30,6,1,ink);p(2,-30,1,5,ink);p(7,-29,1,4,ink);p(-3,-28,6,1,ink)}}
 else{p(-6,-29,4,1,ss);p(2,-29,4,1,ss);p(-5,-27,3,3,a.eyes);p(3,-27,3,3,a.eyes);p(-5,-27,1,1,'#fff3db');p(3,-27,1,1,'#fff3db');p(-1,-24,2,1,ss);p(-2,-21,4,1,'#996060');p(-7,-23,2,1,shade(s,-15));p(5,-23,2,1,shade(s,-15));
 if(a.glasses){for(let xx of [-7,1]){p(xx,-29,6,1,ink);p(xx,-24,6,1,ink);p(xx,-28,1,4,ink);p(xx+5,-28,1,4,ink)}p(-1,-27,3,1,ink)}
 if(a.faceDetail==='freckles')for(let xx of [-6,-4,3,5])p(xx,-24,1,1,ss);if(a.faceDetail==='beard'){p(-6,-23,2,4,h);p(4,-23,2,4,h);p(-4,-20,8,2,h)}if(a.faceDetail==='moustache'){p(-3,-23,6,1,h);p(-4,-22,3,1,h);p(1,-22,3,1,h)}
 }
 if(a.style==='braids'){for(let xx of [-9,7]){p(xx,-29,3,20,h);for(let yy=-28;yy<-10;yy+=4)p(xx,yy,2,2,hh);p(xx,-10,3,2,acc)}}
 if(a.style==='long'||a.style==='bob'){p(-9,-29,3,a.style==='bob'?12:23,h);p(7,-29,3,a.style==='bob'?12:23,h);p(-9,-27,1,a.style==='bob'?9:18,hh)}
 if(a.accessory==='scarf'){p(-7,-19,14,3,ink);p(-6,-19,12,2,acc);p(3,-16,3,7,acc);p(3,-11,3,1,shade(acc,-35))}
 if(a.accessory==='hat'||a.accessory==='beanie'||npc){p(-9,-39,18,4,ink);p(-7,-43,14,7,npc?'#b78e54':acc);p(-7,-41,14,2,shade(npc?'#b78e54':acc,27));p(-9,-38,a.accessory==='hat'?23:18,3,acc);if(a.accessory==='beanie')p(-2,-46,4,3,'#f5dfb8')}
 if(a.accessory==='bow'){p(4,-37,5,5,acc);p(9,-37,4,5,acc);p(8,-35,2,2,shade(acc,-35))}
 if(a.accessory==='flower'){p(6,-34,5,3,acc);p(7,-35,3,5,acc);p(8,-33,1,1,'#fff0a2')}
 if(a.accessory==='earrings'&&!back){p(-9,-24,2,3,acc);if(!side)p(8,-24,2,3,acc)}
 g.restore();
}
// Preserve the public renderer used by NPCs and all previously implemented systems.
person=function(g,x,y,v=0,dir='down',walk=false,npc=false){characterSprite(g,x,y,v,dir,walk,npc,clock)};
