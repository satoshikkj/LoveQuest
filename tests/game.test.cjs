const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const blank=()=>{};const ctx=new Proxy({}, {get:(target,key)=>target[key]??blank,set:(obj,k,v)=>(obj[k]=v,true)});
class Element{constructor(t){this.tagName=t.toUpperCase();this.children=[];this.style={setProperty(){}};this.dataset={};this.value='';this.hidden=false;this.open=false;this.textContent='';this.classList={toggle(){},add(){},remove(){}};}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}setAttribute(){}removeAttribute(){}addEventListener(){}showModal(){this.open=true}close(){this.open=false}querySelectorAll(){return []}contains(){return false}animate(){}get firstElementChild(){return this.children[0]}getContext(){return ctx}}
const els={},el=id=>els[id]||=new Element('div');el('joystick').append(new Element('span'));el('sealCanvas').width=160;el('sealCanvas').height=100;el('portrait').width=76;el('portrait').height=76;
const document={getElementById:el,createElement:t=>new Element(t),documentElement:new Element('html'),body:new Element('body'),querySelectorAll:()=>[],querySelector:()=>null,addEventListener:()=>{},hidden:false};
const data={};const c=vm.createContext({document,console,Math,Date,Array,Number,String,JSON,Error,Boolean,Set,setInterval:()=>0,setTimeout:()=>0,clearInterval(){},clearTimeout(){},addEventListener(){},matchMedia:()=>({matches:false}),requestAnimationFrame(){},cancelAnimationFrame(){},performance:{now:()=>0},localStorage:{setItem(k,v){data[k]=v},getItem(k){return data[k]||null},removeItem(k){delete data[k]}},window:{},navigator:{},crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,Uint8Array,btoa,atob,confirm:()=>true});
for(let f of ['art','worlds','campaigns','story','storage','characters','renaissance','atelier-art','retreats','living-art','projects','audio','engine','ui','activities','cloud-config','cloud','studio'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',f+'.js'),'utf8'),c,{filename:f});
const run=s=>vm.runInContext(s,c);
// No browser rasterization in this handler suite; visual paths are covered by tests/art.test.cjs.
run('draw=()=>{};cacheStaticArt=()=>{};paintTerrain=()=>{}');
for(let w=0;w<3;w++){
 const reachable=run(`(()=>{begin(${w},null,false);let ret=[];function reach(start){let seen=new Set([start.join(',')]),q=[start];for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&!blocked(a,b)){seen.add(k);q.push([a,b])}}}return q}let q=reach([320,245]);for(let e of roomsEntry())ret.push(q.some(p=>Math.hypot(p[0]-e.pos[0],p[1]-e.pos[1])<25));for(let k=0;k<10;k++){let d=missionDefinition(world,k);if(d.room){loadArea(d.room);let r=reach([302,279]);for(let a of d.spots)ret.push(r.some(p=>Math.hypot(p[0]-a[0],p[1]-a[1])<30));ret.push(r.some(p=>p[1]>263));loadArea('overworld')}else for(let a of d.spots)ret.push(q.some(p=>Math.hypot(p[0]-a[0],p[1]-a[1])<(d.kind==='collect'?14:30)))}return ret})()`);assert.ok(reachable.every(Boolean),'Unreachable target in world '+w);console.log('World '+w+': '+reachable.length+' reachable objectives/doors');
 const result=run(`(()=>{begin(${w},null,true,false);const b=()=>document.getElementById('panelBody'),click=label=>{let e=b().children.find(x=>x.textContent===label);if(!e)throw Error('Missing button '+label);e.onclick()};for(let k=0;k<10;k++){let d=getMission();if(d.room&&area!==d.room)loadArea(d.room);else if(!d.room&&area!=='overworld')loadArea('overworld');if(d.kind==='collect'){for(let a of items.slice()){pos={x:a[0],y:a[1]};tick(last+16)}}else if(d.kind==='tend'){for(let a of d.spots){pos={x:a[0],y:a[1]};interactGame()}}else{let a=d.spots[0];pos={x:a[0],y:a[1]};interactGame();if(d.kind==='quiz'){document.getElementById('talkChoices').children[themes[world].correct].onclick()}if(d.kind==='recipe')for(let x of recipeNames[world])click(x);if(d.kind==='fish'){click('Pesca sem precisão');click('Pesca sem precisão')}if(d.kind==='puzzle'){for(let i=0;i<2;i++)click('Organizar com ajuda')}if(d.kind==='dance'){for(let x of ['Esquerda','Direita','Estrela','Luz','Esquerda','Estrela'])click(x)}if(d.kind==='promise'){b().children.find(x=>x.tagName==='TEXTAREA').value='Juntos';click('Guardar promessa')}}if(chapter!==k+1)throw Error('Chapter did not advance '+k+' '+d.kind);document.getElementById('memory').close();finalMemoryPending=false}return [chapter,unlocked.length,Object.keys(inventory).length]})()`);assert.equal(result[0],10);assert.equal(result[1],10);console.log('World '+w+': all ten actual mission handlers passed');
}
const migrated=run(`(()=>{restore({version:4,world:1,chapter:3,gift:{theme:1,to:'Teste',from:'A',date:'',avatar:1,letters:[{text:'A'},{text:'B'},{text:'C'},{text:'D'},{text:'E'}]},pos:{x:320,y:245},items:[],lit:[]});return [world,chapter,gift.letters.length,gift.letters[0].text]})()`);assert.deepEqual(Array.from(migrated),[1,3,10,'A']);
const saved=run('snapshot()');assert.equal(saved.version,6);assert.equal(saved.chapter,3);console.log('V4 gift and progress migration passed');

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

// V8/9/10: every new extended appearance/pose can render, old options remain in the schema.
const advanced=run(`(()=>{let a=normalizeAvatar({...baseAvatar(),style:'ponytail',body:'tall',faceShape:'oval',eyeShape:'almond',brows:'thick',bottom:'wide',footwear:'boots',jewelry:'necklace',ears:'hoop',headwear:'beanie',makeup:'pink',outfit:'overcoat',accessory:'scarf',glasses:true});let g=demoGift(0);g.avatar=a;g.avatarPresets={avatar:[{name:'Inverno',look:a}],partner:[]};return normalizeGift(g)})()`);
assert.equal(advanced.avatar.style,'ponytail');assert.equal(advanced.avatar.headwear,'beanie');assert.equal(advanced.avatar.jewelry,'necklace');assert.equal(advanced.avatarPresets.avatar[0].look.ears,'hoop');
run(`for(let [style] of avatarOptions.style)for(let [outfit] of avatarOptions.outfit)for(let dir of ['up','down','left','right'])for(let action of ['idle','run','sit','sleep','wave','dance','hug','gift','water'])characterSprite(ctx,35,80,{...baseAvatar(),style,outfit,body:'tall',jewelry:'ring',ears:'hoop'},dir,action==='run',false,1,action)`);
console.log('V8 extended avatar fields, multiple accessory layers, saved outfits, directions and pose render paths passed');
for(let w=0;w<3;w++){
 const reachable=run(`(()=>{begin(${w},null,false);let q=[[320,245]],seen=new Set(['320,245']);for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&!blocked(a,b)){seen.add(k);q.push([a,b])}}}return [...districtActivities[world].map(a=>a.pos),partnerPoint()].map(p=>q.some(([x,y])=>Math.hypot(x-p[0],y-p[1])<25))})()`);
 assert.ok(reachable.every(Boolean),'New area inaccessible: '+w);
 const activity=run(`(()=>{begin(${w},null,true,false);let a={...districtActivities[world][0],i:0};districtActivity(a);for(let val of a.steps)body.children.find(x=>x.textContent===val).onclick();return [sideDone.includes('district0'),inventory[a.reward]]})()`);
 assert.deepEqual(Array.from(activity),[true,1]);
 const written=run(`(()=>{let a={...districtActivities[world][2],i:2};districtActivity(a);body.children.find(e=>e.tagName==='TEXTAREA').value='Nossa promessa';body.children.find(e=>e.textContent==='Guardar lembrança').onclick();return [sideDone.includes('district2'),decisions.district[2]]})()`);
 assert.deepEqual(Array.from(written),[true,'Nossa promessa']);
}
console.log('V9 all nine district points reachable and three partner points reachable; six actual sequence/write activity handlers passed');
const routeResult=run(`(()=>{let g=demoGift(0);g.storyOrder=[4,0,9];g.scenes[4]={...cleanScene(),title:'Nosso encontro',intro:'A primeira noite',dialogue:'Você lembra?',choiceA:'Sim',choiceB:'Claro',replyB:'Que saudade!'};g.letters[4].title='Primeiro beijo';g.letters[4].photo='data:image/png;base64,AAAA';g.letters[4].photos=['data:image/png;base64,BBBB','data:image/png;base64,CCCC'];g.finalLetterAlt='Outro final';g=normalizeGift(g);begin(0,g,true,false);let title=currentObjective();finishMission();if(!$('talk').open)throw Error('Missing story scene');$('talkChoices').children[1].onclick();if(!$('talk').open)throw Error('Missing choice reply');$('talkChoices').children[0].onclick();if(!$('memory').open)throw Error('Missing earned envelope');$('photoNext').onclick();let data=snapshot(),photo=$('memoryPhoto').src;closeMemory();restore(data);return {title,chapter,unlocked:[...unlocked],next:missionId(),choice:decisions.story[4],photo,photos:letterPhotos(gift.letters[4]).length,alt:gift.finalLetterAlt}})()`);
assert.ok(routeResult.title.includes('A primeira noite'));assert.equal(routeResult.chapter,1);assert.deepEqual(Array.from(routeResult.unlocked),[4]);assert.equal(routeResult.next,0);assert.equal(routeResult.choice,1);assert.equal(routeResult.photo,'data:image/png;base64,BBBB');assert.equal(routeResult.photos,3);assert.equal(routeResult.alt,'Outro final');
assert.deepEqual(Array.from(run('storyOrder([1,1,11,4,9,2])')),[1,4,2,9]);assert.deepEqual(Array.from(run('storyOrder([9])')),Array.from({length:10},(_,i)=>i));
console.log('V10 reordered chapter, custom mission context, branching dialogue, multi-photo album, restore, and invalid route normalization passed');
const pairResult=run(`(()=>{begin(0,null,true,false);let original=shuffleChoices;shuffleChoices=arr=>arr.slice();let a={...districtActivities[0][1],i:1};districtActivity(a);let tiles=body.children.find(e=>e.className==='district-pairs');for(let i=0;i<3;i++){tiles.children[i].onclick();tiles.children[i+3].onclick()}shuffleChoices=original;return [sideDone.includes('district1'),inventory[a.reward]]})()`);
assert.deepEqual(Array.from(pairResult),[true,1]);console.log('V9 actual three-pair matching handler passed');
(async()=>{const g=run('normalizeGift(demoGift(0))');c.legacyTest=g;let id=await run('digestGift(legacyProjection(legacyTest))');c.legacyId=id;await run("dbSet('gift-save:'+legacyId,{version:5,world:0,gift:legacyTest,chapter:1})");assert.equal(await run('legacyGiftId(legacyTest)'),id);console.log('V7 ID-less reimport resumes the original legacy gift save')})().catch(e=>{console.error(e);process.exitCode=1});
// Verify that the editable chapter rows are mounted in the Studio, not just created.
const mounted=run(`(()=>{studioData=projectDraft(demoGift(0));studioRoot.replaceChildren();storyStudio();let card=studioRoot.children.find(e=>e.className==='studio-card'),list=card.children.find(e=>e.className==='story-order');return list?.children.length})()`);
assert.equal(mounted,10);console.log('V10 story editor mounts all ten interactive chapter rows');
// V10.5: the earned memory must open as an envelope; album review is immediate.
const sealFlow=run(`(()=>{begin(0,null,true,false);settings.reducedMotion=true;unlocked=[0];openMemory(0,true);let sealed=!$('sealScene').hidden&&$('memoryPages').hidden;revealEnvelope();let opened=$('sealScene').hidden&&!$('memoryPages').hidden;closeMemory();openMemory(0,false);let review=$('sealScene').hidden&&!$('memoryPages').hidden;closeMemory();settings.reducedMotion=false;return [sealed,opened,review]})()`);
assert.deepEqual(Array.from(sealFlow),[true,true,true]);
console.log('V10.5 earned envelope reveal and direct unlocked album review passed');
assert.equal(run("framePhase(0.2,true,'run').frame"),3);
assert.ok(run('sceneCache.size')<=4);

// V10.10: every scenic area is playable, not just a painted backdrop.
for(let w=0;w<3;w++){
 const result=run(`(()=>{begin(${w},null,true,false);pos={x:320,y:455};interactGame();if(area!=='overworld')throw Error('Locked scenic path opened');chapter=2;unlocked=storyOrder(gift.storyOrder).slice(0,chapter);resetTask();
 function reach(start){let seen=new Set([start.join(',')]),q=[start];for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&!blocked(a,b)){seen.add(k);q.push([a,b])}}}return q}
 let old=reach([320,245]);if(!old.some(p=>Math.hypot(p[0]-320,p[1]-455)<26))throw Error('Unreachable gate');pos={x:320,y:455};interactGame();if(area!=='retreat')throw Error('Open scenic path not entered');
 let a=retreatCurrent(),q=reach(a.spawn),check=[...a.finds.map(f=>[f.pos,29]),[a.finish,38],[a.exit,27]];let reached=check.map(([target,range])=>q.some(p=>Math.hypot(p[0]-target[0],p[1]-target[1])<range));if(!reached.every(Boolean))throw Error('Unreachable retreat target '+JSON.stringify(reached));
 for(let f of a.finds){let p=q.find(p=>Math.hypot(p[0]-f.pos[0],p[1]-f.pos[1])<27);pos={x:p[0],y:p[1]};interactGame()}
 if(retreatFindCount()!==3)throw Error('Collectibles not recorded');let p=q.find(p=>Math.hypot(p[0]-a.finish[0],p[1]-a.finish[1])<36);pos={x:p[0],y:p[1]};interactGame();
 body.children.find(e=>e.textContent===a.choices[0]).onclick();let grid=body.children.find(e=>e.className==='retreat-games'),seq=world===0?[0,1,2,3,0]:world===1?[2,0,1,3,1]:[1,0,2,3,1];grid.children[(seq[0]+1)%4].onclick();for(let i of seq)grid.children[i].onclick();
 if(!sideDone.includes('retreat-finish')||inventory[a.reward]!==1||chapter!==2)throw Error('Scenic activity did not reward once');closePanel();let save=snapshot();restore(save);if(area!=='retreat'||retreatFindCount()!==3||inventory[a.reward]!==1||decisions.retreat!==a.choices[0])throw Error('Scenic save did not restore');
 pos={x:a.exit[0],y:a.exit[1]};interactGame();if(area!=='overworld')throw Error('Exit failed');return reached.length})()`);
 assert.equal(result,5);console.log('V10.10 world '+w+': gate lock, 5 reachable scenic points, treasure hunt, sequence activity, reward, save and exit passed')
}

// V10.16: new independent workshop interactions, single-prize replay, save.
for(let w=0;w<3;w++){
 const r=run(`(()=>{begin(${w},null,true,false);chapter=2;resetTask();sideDone.push('retreat-finish');loadArea('retreat');scenicWorkshop();
 const click=(label)=>{let e=body.children.flatMap(x=>[x,...x.children]).find(x=>x.textContent===label);if(!e)throw Error('Missing new activity button '+label);e.onclick()};
 const play=()=>{if(world===0){for(let c of ['rosa','amarela','lilás'])for(let a of ['Plantar','Regar','Colher'])click(a+' '+c)}else if(world===1){click('Esquerda');for(let x of ['Direita','Cima','Direita','Baixo','Direita','Cima'])click(x)}else{for(let color of ['Rosa','Dourada','Turquesa']){click(color);click('Soltar lanterna')}}};
 play();let a=scenicWorkshops[world];if(!sideDone.includes('scenic-workshop')||inventory[a.reward]!==1)throw Error('New activity did not reward');click('Jogar novamente');play();if(inventory[a.reward]!==1)throw Error('Duplicate prize');closePanel();let state=snapshot();restore(state);return [chapter,sideDone.includes('scenic-workshop'),inventory[a.reward]]})()`);
 assert.deepEqual(Array.from(r),[2,true,1]);console.log('V10.16 world '+w+': new workshop, replay, one reward, restore passed');
}
