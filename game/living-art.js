'use strict';
// V10.11 — original environmental atlas. Cropped at native resolution with
// transparency; unchanged feet anchors keep collision and old saves compatible.
let livingAtlas=null,livingAtlas2=null,livingBounds=[];
function installLivingAtlas(bitmap,refresh=true,slot=0){
 if(!bitmap||bitmap.width!==384||bitmap.height!==224)return false;
 let cv=document.createElement('canvas');cv.width=384;cv.height=224;let g=cv.getContext('2d');g.drawImage(bitmap,0,0);let d=g.getImageData(0,0,384,224).data;
 const bounds=[];
 for(let i=0;i<6;i++){
  let sx=i%3*128,sy=Math.floor(i/3)*112,x0=128,y0=112,x1=-1,y1=-1;
  for(let y=0;y<112;y++)for(let x=0;x<128;x++)if(d[((sy+y)*384+sx+x)*4+3]>30){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<0)return false;bounds.push([sx+x0,sy+y0,x1-x0+1,y1-y0+1]);
 }
 if(slot===0){livingBounds.splice(0,6,...bounds);livingAtlas=cv}else if(slot===1){for(let i=0;i<6;i++)livingBounds[i+6]=bounds[i];livingAtlas2=cv}else return false;
 if(refresh&&typeof sceneCache!=='undefined'){
  sceneCache.clear();retreatCache.clear();
  if(background&&(area==='overworld'||area==='retreat')){const keepTrail=trail.slice();loadArea(area,[pos.x,pos.y]);trail=keepTrail}
 }
 return true
}
function livingSprite(g,id,x,y,width,height,flip=false){
 const atlas=id<6?livingAtlas:livingAtlas2;if(!atlas||!livingBounds[id])return false;const [sx,sy,sw,sh]=livingBounds[id];
 g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
 g.drawImage(atlas,sx,sy,sw,sh,-Math.round(width/2),-height,width,height);g.restore();return true
}
const preLivingHouse=house;
house=function(g,x,y,t,i){
 // Distinct role-based assets, not one house recolored for every world.
 const ids=[[0,0,6],[1,7,-1,1],[2,8,-1,-1,8]],id=ids[world][i];
 if(id===undefined||id<0||!(id<6?livingAtlas:livingAtlas2)){preLivingHouse(g,x,y,t,i);return}
 pixelEllipse(g,x+42,y+64,42,9,'#30283e50');
 livingSprite(g,id,x+34,y+65,id===2?91:id===6?88:84,id===2?85:88,i!==0&&id<3);
 // A small sign preserves the original building's functional identity.
 if(i===0&&world===0)woodenSign(g,x-10,y+63,'CAFÉ');
 if(i===1&&world===1)woodenSign(g,x-9,y+63,'OFICINA');
};
const preLivingTree=atelierTree;
atelierTree=function(g,x,y,kind,seed=0,scale=1){
 const id=kind==='cherry'?3:kind==='night'?(seed%3===1&&livingAtlas2?11:5):kind==='oak'&&livingAtlas2?9:-1;
 if(!livingAtlas||id===-1){preLivingTree(g,x,y,kind,seed,scale);return}
 const w=Math.round((id===3?73:75)*scale*(.95+(seed%4)*.035)),h=Math.round((id===3?75:78)*scale*(.95+(seed%4)*.035));
 pixelEllipse(g,x+8,y+2,Math.round(w*.36),8,'#29303c45');livingSprite(g,id,x,y+3,w,h,seed%2===1);
};
const preLivingFir=atelierFir;
atelierFir=function(g,x,y,t,snow,seed=0){
 if(!livingAtlas||!snow){preLivingFir(g,x,y,t,snow,seed);return}
 const decorated=world===1&&maps[1].trees.some(p=>p[0]===x&&p[1]===y)&&Math.abs(seed)%4===0||seed===77;
 const id=decorated?4:livingAtlas2?10:-1;if(id===-1){preLivingFir(g,x,y,t,snow,seed);return}
 const w=57+Math.abs(seed)%9,h=76+Math.abs(seed)%11;
 pixelEllipse(g,x+9,y+2,25,7,'#39495750');livingSprite(g,id,x,y+2,w,h,seed%2===1)
};
const preLivingRetreat=retreatCottage;
retreatCottage=function(g,x,y,kind){
 if(!livingAtlas){preLivingRetreat(g,x,y,kind);return}
 pixelEllipse(g,x+9,y+3,48,9,'#37344555');livingSprite(g,kind,x,y+2,kind===2?96:82,85)
};
// Start before the engine initializes. A slow or unavailable image does not
// block playing; successful loading invalidates only render caches, not data.
if(typeof Image!=='undefined'){
 function readAtlas(src){return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src})}
 Promise.all([readAtlas('game/assets/living-world.png?v=10.16'),readAtlas('game/assets/living-world-2.png?v=10.16')]).then(([a,b])=>{
  try{if(b)installLivingAtlas(b,false,1);if(a)installLivingAtlas(a,true,0);else if(b&&typeof sceneCache!=='undefined'){sceneCache.clear();retreatCache.clear()}}catch(e){console.warn('LoveQuest: optional atlas unavailable',e)}
 })
}
// Ground-level ornament differs per campaign, using the existing plaza center
// without adding collisions or covering interaction markers.
const villageBeforeMosaic=makeWorld;
makeWorld=function(){
 villageBeforeMosaic();const g=background.getContext('2d'),cx=320,cy=245;
 let colors=world===0?['#a58a6e','#ebc797']:world===1?['#a6b6b4','#e9e4ce']:['#777087','#d4b589'];
 for(let i=0;i<32;i++){let a=i*Math.PI/16,rx=43,ry=24,xx=Math.round(cx+Math.cos(a)*rx),yy=Math.round(cy+Math.sin(a)*ry);R(g,xx-1,yy,3,1,colors[0]);if(i%4===0){R(g,xx,yy-1,1,3,colors[1]);R(g,xx-2,yy,5,1,colors[1])}}
 // A locally meaningful inlaid symbol rather than a repetitive generic tile.
 if(world===1){for(let j=0;j<6;j++){let a=j*Math.PI/3,x=cx+Math.cos(a)*12,y=cy+Math.sin(a)*8;artLine(g,cx,cy,x,y,'#c1b7a2');R(g,x-1,y-1,3,3,'#f1e7d5')}}
 if(world===2){for(let i=0;i<12;i++){let a=i*Math.PI/6,x=cx+Math.sin(a)*23,y=cy+Math.cos(a)*13;R(g,x,y,2,2,i%3===0?'#e7cda0':'#a5a1a7')}artLine(g,cx,cy,cx,cy-8,'#dbc28f');artLine(g,cx,cy,cx+7,cy-3,'#dbc28f')}
};
