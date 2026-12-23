'use strict';
// The storefront previews the actual original game art, not stock artwork.
const previews=[];
const captions=['O amor está nos pequenos momentos.','Um presente para aquecer o coração.','Novos sonhos, a mesma companhia.'];
function sceneImage(index){const previous=world;world=index;makeWorld();let c=document.createElement('canvas');c.width=MW;c.height=MH;let g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(background,0,0);let arr=objects.slice();const t=themes[index],m=maps[index];m.acts.forEach(([x,y],i)=>arr.push({y,draw:v=>drawAct(v,x,y,i)}));arr.sort((a,b)=>a.y-b.y).forEach(o=>o.draw(g));world=previous;return c}
function paintPreview(cv,index,animated=false){
 const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.imageSmoothingEnabled=false;g.fillStyle=themes[index].ground[0];g.fillRect(0,0,w,h);
 const cropW=360,cropH=cropW*h/w,sx=[125,123,182][index],sy=Math.max(0,Math.min(MH-cropH,245-cropH*.78));if(!previews[index])return;
 g.drawImage(previews[index],sx,sy,cropW,cropH,0,0,w,h);g.save();g.scale(w/cropW,h/cropH);
 const px=174,py=cropH*.82;characterSprite(g,px-14,py,baseAvatar(0),'right',false,false,clock,'handhold');characterSprite(g,px+14,py,baseAvatar(1),'left',false,false,clock,'handhold');heart(g,px-3,py-49+Math.sin(clock*2)*2,'#f099aa');
 if(animated)for(let i=0;i<31;i++){let x=(i*79+Math.sin(clock+i)*6)%cropW,y=(i*47+clock*(index===1?9:4))%cropH;R(g,x,y,index===2?2:1,index===2?2:1,index===0?'#f8c1c3':index===1?'#f7f6ee':'#ffe2aa')}
 if(index!==0&&g.createRadialGradient){const glow=g.createRadialGradient(px,py-20,2,px,py-20,52);glow.addColorStop(0,'#ffdcaa30');glow.addColorStop(1,'#ffdcaa00');g.fillStyle=glow;g.fillRect(px-52,py-72,104,104)}g.restore()
}
let activeScene=0;
function selectScene(i){activeScene=i;$('sceneWorld').textContent=themes[i].name.toLocaleUpperCase('pt-BR');$('sceneCaption').textContent=captions[i];document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.scene)===i)));paintPreview(canvas,i,true)}
function sceneReady(i,art){previews[i]=art;document.querySelectorAll('[data-thumb]').forEach(cv=>{if(+cv.dataset.thumb===i)paintPreview(cv,i)});if(activeScene===i)paintPreview(canvas,i,true)}
for(let i=0;i<3;i++){let image=new Image();image.onload=()=>sceneReady(i,image);image.onerror=()=>sceneReady(i,sceneImage(i));image.src='game/assets/world-preview-'+i+'.png'}
document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>selectScene(+b.dataset.scene));selectScene(0);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){let lastPaint=0;function animate(t){if(t-lastPaint>75&&!document.hidden){clock=t/1000;paintPreview(canvas,activeScene,true);lastPaint=t}requestAnimationFrame(animate)}requestAnimationFrame(animate)}
let brand=$('brandMark').getContext('2d');brand.save();brand.translate(3,4);brand.scale(2,2);heart(brand,0,0,'#e6a1ab');brand.restore();
document.querySelectorAll('[data-step]').forEach(cv=>{let g=cv.getContext('2d'),i=+cv.dataset.step;R(g,0,0,40,40,'#493448');if(i===0){g.save();g.translate(8,5);g.scale(.75,.75);characterSprite(g,12,39,baseAvatar(0),'down');characterSprite(g,28,39,baseAvatar(1),'down');g.restore()}else if(i===1){outline(g,6,11,28,20,'#f2d6a8');for(let x=0;x<14;x++){R(g,7+x,12+Math.floor(x*.65),2,1,'#b28970');R(g,32-x,12+Math.floor(x*.65),2,1,'#b28970')}heart(g,17,20,'#c46d82')}else{box(g,20,30,'#d0808b');star(g,26,3,'#ffe0a4')}});
