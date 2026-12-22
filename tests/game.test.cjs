const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const blank=()=>{};const ctx=new Proxy({}, {get:(target,key)=>target[key]??blank,set:(obj,k,v)=>(obj[k]=v,true)});
class Element{constructor(t){this.tagName=t.toUpperCase();this.children=[];this.style={setProperty(){}};this.dataset={};this.value='';this.hidden=false;this.open=false;this.textContent='';this.classList={toggle(){},add(){},remove(){}};}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}setAttribute(){}removeAttribute(){}addEventListener(){}showModal(){this.open=true}close(){this.open=false}querySelectorAll(){return []}contains(){return false}animate(){}get firstElementChild(){return this.children[0]}getContext(){return ctx}}
const els={},el=id=>els[id]||=new Element('div');el('joystick').append(new Element('span'));
const document={getElementById:el,createElement:t=>new Element(t),documentElement:new Element('html'),body:new Element('body'),querySelectorAll:()=>[],querySelector:()=>null,addEventListener:()=>{},hidden:false};
const data={};const c=vm.createContext({document,console,Math,Date,Array,Number,String,JSON,Error,Boolean,Set,setInterval:()=>0,setTimeout:()=>0,clearInterval(){},clearTimeout(){},addEventListener(){},matchMedia:()=>({matches:false}),requestAnimationFrame(){},cancelAnimationFrame(){},performance:{now:()=>0},localStorage:{setItem(k,v){data[k]=v},getItem(k){return data[k]||null},removeItem(k){delete data[k]}},window:{},navigator:{},crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,Uint8Array,btoa,atob,confirm:()=>true});
for(let f of ['art','campaigns','storage','characters','projects','engine','ui','studio'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',f+'.js'),'utf8'),c,{filename:f});
const run=s=>vm.runInContext(s,c);
for(let w=0;w<3;w++){
 const reachable=run(`(()=>{begin(${w},null,false);let ret=[];function reach(start){let seen=new Set([start.join(',')]),q=[start];for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&!blocked(a,b)){seen.add(k);q.push([a,b])}}}return q}let q=reach([320,245]);for(let e of roomsEntry())ret.push(q.some(p=>Math.hypot(p[0]-e.pos[0],p[1]-e.pos[1])<25));for(let k=0;k<10;k++){let d=missionDefinition(world,k);if(d.room){loadArea(d.room);let r=reach([302,279]);for(let a of d.spots)ret.push(r.some(p=>Math.hypot(p[0]-a[0],p[1]-a[1])<30));ret.push(r.some(p=>p[1]>263));loadArea('overworld')}else for(let a of d.spots)ret.push(q.some(p=>Math.hypot(p[0]-a[0],p[1]-a[1])<(d.kind==='collect'?14:30)))}return ret})()`);assert.ok(reachable.every(Boolean),'Unreachable target in world '+w);console.log('World '+w+': '+reachable.length+' reachable objectives/doors');
 const result=run(`(()=>{begin(${w},null,true,false);const b=()=>document.getElementById('panelBody'),click=label=>{let e=b().children.find(x=>x.textContent===label);if(!e)throw Error('Missing button '+label);e.onclick()};for(let k=0;k<10;k++){let d=getMission();if(d.room&&area!==d.room)loadArea(d.room);else if(!d.room&&area!=='overworld')loadArea('overworld');if(d.kind==='collect'){for(let a of items.slice()){pos={x:a[0],y:a[1]};tick(last+16)}}else if(d.kind==='tend'){for(let a of d.spots){pos={x:a[0],y:a[1]};interactGame()}}else{let a=d.spots[0];pos={x:a[0],y:a[1]};interactGame();if(d.kind==='quiz'){document.getElementById('talkChoices').children[themes[world].correct].onclick()}if(d.kind==='recipe')for(let x of recipeNames[world])click(x);if(d.kind==='fish'){click('Pesca sem precisão');click('Pesca sem precisão')}if(d.kind==='puzzle'){for(let i=0;i<2;i++)click('Organizar com ajuda')}if(d.kind==='dance'){for(let x of ['Esquerda','Direita','Estrela','Luz','Esquerda','Estrela'])click(x)}if(d.kind==='promise'){b().children.find(x=>x.tagName==='TEXTAREA').value='Juntos';click('Guardar promessa')}}if(chapter!==k+1)throw Error('Chapter did not advance '+k+' '+d.kind);document.getElementById('memory').close();finalMemoryPending=false}return [chapter,unlocked.length,Object.keys(inventory).length]})()`);assert.equal(result[0],10);assert.equal(result[1],10);console.log('World '+w+': all ten actual mission handlers passed');
}
const migrated=run(`(()=>{restore({version:4,world:1,chapter:3,gift:{theme:1,to:'Teste',from:'A',date:'',avatar:1,letters:[{text:'A'},{text:'B'},{text:'C'},{text:'D'},{text:'E'}]},pos:{x:320,y:245},items:[],lit:[]});return [world,chapter,gift.letters.length,gift.letters[0].text]})()`);assert.deepEqual(Array.from(migrated),[1,3,10,'A']);
const saved=run('snapshot()');assert.equal(saved.version,5);assert.equal(saved.chapter,3);console.log('V4 gift and progress migration passed');

// V6: imported former avatars and gifts retain all data; new custom layers are validated.
const newGift=run(`(()=>{let g=demoGift(2);Object.assign(g.avatar,{style:'braids',outfit:'formal',faceDetail:'freckles',accessory:'earrings',pants:'#334455',glasses:true});g.partner=normalizeAvatar({style:'bun',outfit:'winter',shoes:'#123456'});g.quiz=[{question:'Onde?',answer:'Praça',wrong1:'Praia',wrong2:'Cinema'},{question:'Duplicadas',answer:'A',wrong1:'a',wrong2:'B'}];g.trial='custom';g.trialName='Longe de casa';g.surprise='Viajar juntos?';g.intro='Olá!';return normalizeGift(g)})()`);
assert.equal(newGift.avatar.style,'braids');assert.equal(newGift.avatar.outfit,'formal');assert.equal(newGift.avatar.accessory,'earrings');assert.equal(newGift.partner.style,'bun');assert.equal(newGift.partner.shoes,'#123456');assert.equal(newGift.quiz.length,1);assert.equal(newGift.trialName,'Longe de casa');assert.equal(newGift.surprise,'Viajar juntos?');assert.equal(newGift.intro,'Olá!');
assert.equal(run("normalizeAvatar({style:'invalid',outfit:'x',skin:'url(evil)'}).style"),'short');
assert.equal(run("normalizeAvatar({style:'invalid',outfit:'x',skin:'url(evil)'}).skin"),'#f3bd8d');
run(`for(let [style] of avatarOptions.style)for(let [outfit] of avatarOptions.outfit)for(let dir of ['up','down','left','right'])characterSprite(ctx,30,70,{...baseAvatar(),style,outfit},dir,true)`);
console.log('V6 avatar options, four directions, normalization, quiz and finale fields passed');
// Drive actual custom quiz and challenge through the button handlers.
const quizResult=run(`(()=>{let g=demoGift(0);g.quiz=[{question:'Onde?',answer:'Praça',wrong1:'Centro',wrong2:'Rua'},{question:'Quando?',answer:'Junho',wrong1:'Julho',wrong2:'Abril'}];begin(0,g,true,false);chapter=2;resetTask();coupleQuiz();for(let value of ['Centro','Praça','Junho']){let b=body.children.find(x=>x.textContent===value);if(!b)throw Error('Quiz button missing: '+value);b.onclick()}return [chapter,decisions.quiz,unlocked.length]})()`);
assert.deepEqual(Array.from(quizResult),[3,'Quiz completo: 2 perguntas',1]);run("document.getElementById('memory').close();finalMemoryPending=false");
const finale=run(`(()=>{let g=demoGift(1);g.trial='custom';g.trialName='A distância';begin(1,g,true,false);chapter=9;resetTask();promiseGame();for(let v of ['Escutar','Confiar','Respeitar']){let b=body.children.flatMap(x=>x.children).find(x=>x.textContent===v);if(!b)throw Error('Challenge button missing');b.onclick()}let input=body.children.find(x=>x.tagName==='TEXTAREA');input.value='Sempre juntos';body.children.find(x=>x.textContent==='Guardar promessa').onclick();return [chapter,decisions.trial,decisions.promise]})()`);
assert.deepEqual(Array.from(finale),[10,'A distância','Sempre juntos']);console.log('V6 customized quiz, three-round final challenge and promise passed');
(async()=>{run('previewMode=true');assert.equal(await run('saveProgress(false)'),false);run('previewMode=false');console.log('Preview persistence guard passed')})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 let p=run("projectDraft({...demoGift(0),to:'Ana',from:'Alex',giftId:'project-test-001'})");
 let q=run("projectDraft({...demoGift(0),to:'Jo',from:'Lu',giftId:'project-test-002'})");
 c.p=p;c.q=q;
 assert.equal(await run("writeProject(p.giftId,p)"),true);
 assert.equal(await run("writeProject(q.giftId,q)"),true);
 let list=await run("listProjects()");assert.ok(list.some(x=>x.id===p.giftId));assert.ok(list.some(x=>x.id===q.giftId));
 assert.equal((await run("readProject(p.giftId)")).gift.to,'Ana');
 assert.equal((await run("readProject(q.giftId)")).gift.to,'Jo');
 assert.equal(await run("storeGame({world:0,gift:p,chapter:2,updated:dateNow()})"),true);
 assert.equal(await run("storeGame({world:0,gift:q,chapter:7,updated:dateNow()})"),true);
 assert.equal((await run("dbGet('gift-save:'+p.giftId)")).chapter,2);
 assert.equal((await run("dbGet('gift-save:'+q.giftId)")).chapter,7);
 let encrypted=await run("encryptGift(p,'uma-frase-de-teste-2026')");c.encrypted=encrypted;
 assert.equal(encrypted.format,'lovequest-encrypted-gift');
 assert.ok(!JSON.stringify(encrypted).includes('Ana'));
 let recovered=await run("decryptGift(encrypted,'uma-frase-de-teste-2026')");assert.equal(recovered.to,'Ana');assert.equal(recovered.giftId,p.giftId);
 await assert.rejects(run("decryptGift(encrypted,'uma-senha-errada')"),/Senha incorreta/);
 const tampered={...encrypted,ciphertext:(encrypted.ciphertext[0]==='A'?'B':'A')+encrypted.ciphertext.slice(1)};c.tampered=tampered;
 await assert.rejects(run("decryptGift(tampered,'uma-frase-de-teste-2026')"),/Senha incorreta/);
 assert.equal(await run("removeProject(p.giftId)"),true);
 assert.equal(await run("readProject(p.giftId)"),null);
 assert.equal((await run("readProject(q.giftId)")).gift.to,'Jo');
 console.log('V7: isolated local projects and gift slots, protected file round-trip, wrong password/tamper rejection, selective deletion passed');
})().catch(e=>{console.error(e);process.exitCode=1});
