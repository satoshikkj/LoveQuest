const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
// Optional native Canvas integration test; no browser or network needed.
const repo=path.resolve(__dirname,'..');const blank=()=>{};class Element{constructor(t){this.tagName=t.toUpperCase();this.children=[];this.style={setProperty(){}};this.dataset={};this.value='';this.hidden=false;this.open=false;this.textContent='';this.classList={toggle(){},add(){},remove(){}};}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}setAttribute(){}removeAttribute(){}addEventListener(){}showModal(){this.open=true}close(){this.open=false}querySelectorAll(){return []}contains(){return false}animate(){}get firstElementChild(){return this.children[0]}}
let canvases=new Set(['game','portrait','sealCanvas','transitionSeal']),els={},el=id=>els[id]||=(canvases.has(id)?createCanvas(76,76):new Element('div'));el('joystick').append(new Element('span'));el('game').width=400;el('game').height=240;el('stage').clientHeight=720;el('stage').clientWidth=1200;
const document={getElementById:el,createElement:t=>t==='canvas'?createCanvas(300,150):new Element(t),documentElement:new Element('html'),body:new Element('body'),querySelectorAll:()=>[],querySelector:()=>null,addEventListener:()=>{},hidden:false};
const data={};const c=vm.createContext({document,console,Math,Date,Array,Number,String,JSON,Error,Boolean,Set,setInterval:()=>0,setTimeout:()=>0,clearInterval(){},clearTimeout(){},addEventListener(){},matchMedia:()=>({matches:false}),requestAnimationFrame(){},cancelAnimationFrame(){},performance:{now:()=>1000},localStorage:{setItem(k,v){data[k]=v},getItem(k){return data[k]||null},removeItem(k){delete data[k]}},window:{},navigator:{},crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,Uint8Array,btoa,atob,confirm:()=>true});
for(let f of ['art','worlds','campaigns','story','storage','characters','renaissance','atelier-art','retreats','living-art','projects','audio','engine','ui','activities','cloud-config','cloud','studio'])vm.runInContext(fs.readFileSync(path.join(repo,'game',f+'.js'),'utf8'),c,{filename:f});
const run=s=>vm.runInContext(s,c);
;(async()=>{const atlas=await loadImage(path.join(repo,'game/assets/living-world.png'));c.atlas=atlas;assert.equal(run('installLivingAtlas(atlas,false)'),true);const atlas2=await loadImage(path.join(repo,'game/assets/living-world-2.png'));c.atlas2=atlas2;assert.equal(run('installLivingAtlas(atlas2,false,1)'),true);assert.equal(run('livingBounds.length'),12);sceneReset();function sceneReset(){run('sceneCache.clear();retreatCache.clear()')}

const hashes=new Set(),{createHash}=require('node:crypto');
function hash(cv){return createHash('sha256').update(cv.toBuffer('image/png')).digest('hex')}
function assertRaster(cv,label,minColors=15){const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let colors=new Set(),opaque=0;for(let i=0;i<data.length;i+=4){if(data[i+3])opaque++;colors.add((data[i]<<16)|(data[i+1]<<8)|data[i+2])}assert.ok(opaque>cv.width*cv.height*.1,label+' has no visible render');assert.ok(colors.size>minColors,label+' has insufficient contrast');return colors.size}
for(let w=0;w<3;w++){
 const result=run(`(()=>{begin(${w},null,true,false);settings.quality='high';settings.shadows=true;settings.environment=true;settings.reducedMotion=false;clock=2.1;draw();return {scene:background,world:world,solids:solids.length}})()`);
 assert.equal(result.world,w);assert.ok(result.solids>10);let cv=el('game');console.log('World',w,'rendered colors:',assertRaster(cv,'world '+w));hashes.add(hash(cv));
 const full=run(`(()=>{let c=document.createElement('canvas');c.width=MW;c.height=MH;let g=c.getContext('2d');g.drawImage(background,0,0);let layer=objects.slice();maps[world].acts.forEach(([x,y],i)=>layer.push({y,draw:v=>drawAct(v,x,y,i)}));layer.sort((a,b)=>a.y-b.y).forEach(o=>o.draw(g));return c})()`);
 assertRaster(full,'world atlas '+w);
 if(process.env.GENERATE_ART==='1')fs.writeFileSync(path.join(repo,'game/assets','world-preview-'+w+'.png'),full.toBuffer('image/png'));
 for(let k=0;k<run('maps[world].homes.length');k++){run(`loadArea('room${k}');draw()`);assertRaster(el('game'),'room '+w+':'+k)}
}
assert.equal(hashes.size,3);
for(let w=0;w<3;w++){
 run(`begin(${w},null,true,false);chapter=2;resetTask();loadArea('retreat');clock=2.1;draw()`);
 assertRaster(el('game'),'scenic region '+w,100);
 const full=run(`(()=>{let c=document.createElement('canvas');c.width=MW;c.height=MH;let g=c.getContext('2d');g.drawImage(background,0,0);objects.slice().sort((a,b)=>a.y-b.y).forEach(o=>o.draw(g));return c})()`);
 assertRaster(full,'scenic atlas '+w,100);
 if(process.env.GENERATE_ART==='1')fs.writeFileSync(path.join(repo,'game/assets','retreat-preview-'+w+'.png'),full.toBuffer('image/png'));
}
assert.ok(run('retreatCache.size')<=2);

const poses=run(`(()=>{let a={...baseAvatar(),style:'braids',outfit:'formal',headwear:'flower',glasses:true};let arr=[];for(let direction of ['up','down','left','right'])for(let action of ['idle','run','wave','hug','kiss','handhold','water','gift','dance','surprise','blush','laugh','sad','lean']){let c=document.createElement('canvas');c.width=96;c.height=80;characterSprite(c.getContext('2d'),48,60,a,direction,action==='run',false,1.12,action);arr.push(c)}return arr})()`);
assert.ok(new Set(Array.from(poses,hash)).size>=35,'distinct direction/action frames');
const expressions=run(`(()=>{let arr=[];for(let a of ['blush','laugh','sad','lean']){let c=document.createElement('canvas');c.width=96;c.height=80;characterSprite(c.getContext('2d'),48,60,baseAvatar(),'down',false,false,1.4,a);arr.push(c)}return arr})()`);
assert.equal(new Set(Array.from(expressions,hash)).size,4,'four different expressions');
const seal=run(`(()=>{let a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=160;a.height=b.height=100;envelopeSealArt(a,0);envelopeSealArt(b,1);return [a,b]})()`);
assert.notEqual(hash(seal[0]),hash(seal[1]));assertRaster(seal[0],'sealed envelope',6);assertRaster(seal[1],'opened envelope',6);
run("begin(0,null,true,false);for(let i=0;i<220;i++){let a={...baseAvatar(),hair:'#'+i.toString(16).padStart(6,'0')};characterSprite(ctx,200,120,a,'down',false,false,0,'idle')}");
assert.ok(run('spriteFrames.size')<=192);assert.ok(run('sceneCache.size')<=4);
for(let w=0;w<3;w++){run(`begin(${w},null,true,false);chapter=10;resetTask();cinematic=1;for(let t of [1.5,4,9]){cinemaTime=t;draw()}`);assertRaster(el('game'),'finale '+w,100)}
for(let w=0;w<3;w++){
 const a=run(`(()=>{begin(${w},null,true,false);let canvases=[];function scene(){let c=document.createElement('canvas');c.width=240;c.height=132;canvases.push(c);return c}recipeScene(scene(),recipeNames[world],3,.6);fishingScene(scene(),'bite',50,1,.6);danceScene(scene(),4,.9);puzzleFallback(scene());let paint=narrativeCover(scene(),gift,false);paint(.4);return canvases})()`);
 for(let [i,cv] of Array.from(a).entries())assertRaster(cv,'activity/intro '+w+':'+i,30)
}
console.log('V10.16: native raster checks of 6 outdoor regions, 12 interiors, 56 avatar action/direction combinations, seal animation and bounded caches passed');

})().catch(e=>{console.error(e);process.exitCode=1})
