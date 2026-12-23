'use strict';
// V10.16 — illustrated, interactive activities. Every panel owns its timer;
// replacing, closing or escaping a panel stops its animation.
function activityCanvas(root,w=240,h=112){
 const cv=el('canvas');cv.width=w;cv.height=h;cv.className='activity-scene';cv.setAttribute('aria-hidden','true');root.append(cv);return cv
}
function activityLoop(root,draw){
 let start=performance.now(),timer=0,old=panelCleanup;
 const paint=()=>{if(document.hidden)return;draw(settings.reducedMotion?0:(performance.now()-start)/1000)};
 panelCleanup=()=>{clearInterval(timer);if(old)old()};
 paint();if(!settings.reducedMotion)timer=setInterval(paint,80);return paint
}
function activitySky(g,w,h,kind=world){
 const sky=[['#e6b3a3','#f3d3a4','#c7bd9e'],['#839db6','#c1d3db','#efddcc'],['#33354e','#4f496c','#9e6e83']][kind];
 for(let j=0;j<3;j++)R(g,0,j*h/3,w,h/3+1,sky[j]);
 if(kind===2){pixelEllipse(g,199,19,13,13,'#f3d6ac');pixelEllipse(g,205,15,12,12,sky[0]);for(let j=0;j<23;j++)R(g,(j*73+7)%w,4+(j*17)%45,1+(j%7===0),1,'#f8e2b4')}
 else {pixelEllipse(g,200,22,16,16,kind===0?'#ffe7b3':'#e5e3dc');for(let j=0;j<8;j++){let x=j*35-14,y=15+j%3*9;R(g,x,y,21,4,'#f9e7ce77');R(g,x+5,y-3,14,7,'#f9e7ce77')}}
 for(let j=0;j<7;j++){let x=j*43-14;artShape(g,x,62,[[-25,0],[9,-28-j%3*7],[39,0]],kind===1?'#9bb7be':kind===2?'#403b58':'#9b9e8b')}
}
function activitySprite(g,x,y,kind){
 // Ingredient illustrations and a common high-contrast material palette.
 const o='#473541',cream='#f7e1b6',gold='#dbb06b',wood='#a47554';
 if(kind==='Farinha'||kind==='Açúcar'){
   artShape(g,x,y,[[-9,9],[-11,-3],[-5,-13],[5,-13],[11,-3],[9,9]],o);
   artShape(g,x,y,[[-7,7],[-9,-3],[-4,-11],[4,-11],[9,-3],[7,7]],kind==='Farinha'?'#dfc9a9':'#ece5d6');R(g,x-7,y-8,14,2,wood);R(g,x-4,y-2,8,7,cream);artLine(g,x-2,y+3,x+3,y-1,gold,2)
 }else if(kind==='Leite'||kind==='Mel'){
   const milk=kind==='Leite';outline(g,x-8,y-7,16,17,milk?'#d4e8df':'#be8145',o);outline(g,x-4,y-13,8,6,milk?'#98a5b7':gold,o);R(g,x-6,y-3,12,8,milk?'#8aa9a5':'#f1cb80');R(g,x-6,y-7,2,14,cream)
 }else if(kind==='Frutas'||kind==='Flores'){
   for(let i=0;i<3;i++){let xx=x-6+i*6,yy=y+4-(i===1?6:0);if(kind==='Flores')craftedFlower(g,xx,yy,treeColors.oak,i%2?'#efb8bb':'#e8cb85',i);else{pixelEllipse(g,xx,yy,6,7,o);pixelEllipse(g,xx,yy-1,5,6,i%2?'#d7a859':'#b86b76');R(g,xx-3,yy-4,3,2,'#ecc5a2');R(g,xx,yy-8,3,3,'#6d8a6e')}}
 }else if(kind==='Manteiga'){artShape(g,x,y,[[-10,0],[-5,-7],[9,-7],[12,0],[12,7],[-10,7]],o);R(g,x-8,y,18,5,'#e7b85f');artShape(g,x,y,[[-8,-1],[-4,-6],[8,-6],[10,-1]],'#f9dd90')}
 else if(kind==='Canela'){for(let i=0;i<3;i++){artLine(g,x-9+i*3,y+7,x+3+i*3,y-9,o,5);artLine(g,x-8+i*3,y+6,x+3+i*3,y-8,'#af704c',3);R(g,x+2+i*3,y-10,3,2,'#e3b67b')}}
 else if(kind==='Lanternas'){lantern(g,x,y+14,true)}
 else if(kind==='Fitas'){box(g,x,y+8,'#ad7184')}
 else star(g,x-4,y-6,cream)
}
function recipeScene(cv,steps,n,t){
 const g=cv.getContext('2d'),w=cv.width,h=cv.height;
 R(g,0,0,w,h,'#4d3b49');for(let j=0;j<7;j++){R(g,j*40,0,39,58,j%2?'#70534e':'#795b50');R(g,j*40+2,0,1,58,'#a27b61')}
 timberWindow(g,19,9,53,36,world!==0,'#d3aa79');timberWindow(g,169,9,53,36,world!==0,'#d3aa79');
 R(g,0,57,w,55,'#9d6f4e');for(let j=0;j<8;j++){R(g,0,58+j*8,w,1,'#62453f');for(let i=0;i<6;i++)R(g,i*43+j%2*19,59+j*8,1,7,'#c7986c')}
 R(g,0,57,w,4,'#e7b987');
 if(world===2){
   for(let i=0;i<4;i++){let x=76+i*30;artLine(g,x,32,x,64,'#e1c1a4');outline(g,x-7,46,14,18,i<n?'#dbac65':'#826c84','#594150');R(g,x-5,48,10,2,i<n?'#fff3c5':'#a391a8');if(i<n)pixelEllipse(g,x,54,14,17,'#ffcb802b')}
 }else{
   pixelEllipse(g,120,85,34,13,'#573d3d66');pixelEllipse(g,120,77,29,19,'#503943');pixelEllipse(g,120,75,27,16,'#dbb895');pixelEllipse(g,120,72,24,11,'#7a5849');pixelEllipse(g,120,72,21,9,n===0?'#8d6851':n===1?'#e0cba4':n===2?'#f0d1a4':n===3?'#dbab82':'#bf855f');if(n>0)for(let j=0;j<12;j++)R(g,102+(j*11)%35,68+(j*7)%9,2,1,n<3?'#fff0c4':'#8e5548');
   artLine(g,130,73,151,49,'#60433b',5);artLine(g,130,73,151,49,'#dbad76',3);
   if(n===steps.length)for(let j=0;j<4;j++)star(g,98+j*12,42+Math.sin(t+j)*3,'#f7e0a9')
 }
 for(let i=0;i<steps.length;i++){let x=i<2?29+i*34:177+(i-2)*35;activitySprite(g,x,83,steps[i]);if(i<n){R(g,x-11,100,22,3,'#557d68');R(g,x-9,100,18,1,'#b8d2a6')}}
}
recipeGame=function(){
 let root=panel(recipeTitle[world]),steps=recipeNames[world],index=0,cv=activityCanvas(root);
 paragraph(root,world===2?'Monte a decoração na ordem do caderno. Cada peça acende uma nova lanterna.':'Prepare a receita do caderno, adicionando um ingrediente de cada vez.');
 let guide=el('div',undefined,'activity-steps'),status=el('p',''),mix=[steps[2],steps[0],steps[3],steps[1]];root.append(guide,status);
 const paint=()=>{guide.replaceChildren();steps.forEach((s,i)=>guide.append(el('span',s,i<index?'done':i===index?'next':'')));status.textContent=index+' / '+steps.length+' · '+(steps[index]||'Pronto!');recipeScene(cv,steps,index,0)};
 let done=false;function step(x){if(done)return;if(x!==steps[index]){status.textContent='Experimente '+steps[index]+'. Não há penalidade.';return}index++;soundNotes([440+index*72]);paint();if(index===steps.length){done=true;miniFinish()}}
 mix.forEach(x=>root.append(button(x,()=>step(x),'activity-choice')));if(settings.assist)root.append(button('Montar com ajuda',()=>step(steps[index])));
 paint();activityLoop(root,t=>recipeScene(cv,steps,index,t));
};
function fishingScene(cv,phase,p,ok,t){
 let g=cv.getContext('2d'),w=cv.width,h=cv.height;activitySky(g,w,65);R(g,0,51,w,h-51,world===2?'#435e80':world===1?'#769ea9':'#719a97');
 for(let j=0;j<33;j++){let x=(j*37)%w,y=53+(j*13)%59;R(g,x+Math.sin(t*.7+j)*3,y,5+j%8,1,world===2?'#a5adc4aa':'#c6dbccaa')}
 for(let i=0;i<6;i++){let x=42+i*34,y=91+Math.sin(i*1.7+t*.8)*5;artShape(g,x,y,[[-5,0],[-1,-2],[4,-1],[7,-3],[7,3],[4,1],[-1,2]],'#3b69777c')}
 R(g,0,75,84,37,'#67463d');for(let j=0;j<8;j++){R(g,0,77+j*5,84,4,'#b2855f');R(g,0,77+j*5,84,1,'#e5ba80');R(g,15+(j%2)*27,78+j*5,1,3,'#78543f')}
 for(let x of [6,74]){outline(g,x,70,5,41,'#a77a53','#533b3d');R(g,x+1,71,3,1,'#dfb986')}
 characterSprite(g,48,86,gift.avatar,'right',false,false,0,phase==='ready'?'idle':'handhold');
 artLine(g,62,67,97,30,'#714e3d',3);artLine(g,63,66,97,29,'#dcb781');
 if(phase!=='ready'){let bx=147+Math.sin(t*1.8)*3,by=76+Math.sin(t*5)*(phase==='bite'?3:1);artLine(g,97,30,bx,by-3,'#e3d6b7');pixelEllipse(g,bx,by,8,2,'#dce7d0aa');R(g,bx-2,by-5,5,5,'#f0d9b2');R(g,bx-2,by-5,5,2,'#ba6577');if(phase==='bite')for(let i=0;i<3;i++)pixelEllipse(g,bx,by,8+i*6,2+i,'#e7e8d588')}
 for(let j=0;j<ok;j++){let x=200+j*18;pixelEllipse(g,x,17,7,7,'#403849');star(g,x-3,13,'#f4da90')}
}
fishGame=function(){
 let phase='ready',p=0,ok=0,done=false,started=performance.now(),root=panel('Pesca tranquila'),cv=activityCanvas(root);
 paragraph(root,'Lance a linha e recolha quando a bóia estiver na zona dourada. Duas capturas revelam a lembrança.');
 const track=el('div',undefined,'timing-track'),zone=el('div',undefined,'timing-zone'),cursor=el('div',undefined,'timing-cursor'),stat=el('p','0 / 2 · Lance a linha');track.append(zone,cursor);root.append(track,stat);
 let cast=button('Lançar linha',()=>{if(done)return;phase='waiting';p=settings.reducedMotion?50:0;started=performance.now();stat.textContent=ok+' / 2 · Aguarde o brilho da bóia.';cast.disabled=true;pull.disabled=false});
 let pull=button('Puxar',()=>{if(done||phase==='ready')return;if(settings.reducedMotion||p>=35&&p<=65)catchFish();else stat.textContent='Quase! Espere a marca dourada.'});pull.disabled=true;
 function catchFish(){if(done)return;ok++;soundNotes([587,784]);phase='ready';p=0;cast.disabled=false;pull.disabled=true;stat.textContent=ok+' / 2 · Captura feita!';fishingScene(cv,phase,p,ok,0);if(ok===2){done=true;miniFinish()}}
 root.append(cast,pull,button('Pesca sem precisão',catchFish,'activity-assist'));
 activityLoop(root,t=>{if(phase!=='ready'){let elapsed=(performance.now()-started)/1000;p=(1-Math.abs((elapsed/(settings.assist?2.4:1.5))%2-1))*100;phase=p>=35&&p<=65?'bite':'waiting';cursor.style.left=p+'%';}else cursor.style.left='0%';fishingScene(cv,phase,p,ok,t)});
};
function puzzleFallback(cv){
 let g=cv.getContext('2d');activitySky(g,cv.width,112);R(g,0,98,cv.width,cv.height-98,'#839477');
 for(let j=0;j<7;j++)R(g,0,101+j*8,cv.width,1,'#5d7b69');
 for(let j=0;j<6;j++)craftedFlower(g,10+j*23,140-j%2*10,treeColors.oak,j%2?'#df9db0':'#f0daa0',j);
 characterSprite(g,65,130,gift.avatar,'right',false,false,0,'handhold');characterSprite(g,86,130,gift.partner,'left',false,false,0,'handhold');heart(g,72,78,'#c66c82')
}
puzzleGame=function(){
 let root=panel('Reconstruir lembrança'),order=[3,1,2,0,4,5,8,7,6],selected=-1,done=false;
 const photo=unlocked.slice().reverse().flatMap(i=>letterPhotos(gift.letters[i])).find(Boolean);
 paragraph(root,'Reforme a fotografia trocando duas peças. Os pequenos números também ajudam a localizar cada posição.');
 let grid=el('div',undefined,'puzzle-grid activity-puzzle'),status=el('p');root.append(grid,status);
 let fallback=el('canvas');fallback.width=fallback.height=144;puzzleFallback(fallback);const cut=photo||(typeof fallback.toDataURL==='function'?fallback.toDataURL('image/png'):'');
 const paint=()=>{grid.replaceChildren();status.textContent=order.filter((n,j)=>n===j).length+' / 9 peças no lugar';order.forEach((v,i)=>{let b=button(String(v+1),()=>{if(done)return;if(selected===i){selected=-1;paint();return}if(selected<0)selected=i;else{[order[selected],order[i]]=[order[i],order[selected]];selected=-1;soundNotes([490]);if(check())return}paint()},selected===i?'selected':'');b.setAttribute('aria-label','Peça '+(v+1)+', posição '+(i+1));if(cut){b.style.backgroundImage='url("'+cut+'")';b.style.backgroundSize='300% 300%';b.style.backgroundPosition=(v%3)*50+'% '+Math.floor(v/3)*50+'%'}grid.append(b)})};
 function check(){if(!order.every((n,j)=>n===j))return false;done=true;miniFinish();return true}
 root.append(button('Organizar com ajuda',()=>{if(done)return;let i=order.findIndex((n,j)=>n!==j);if(i>=0){let j=order.indexOf(i);[order[i],order[j]]=[order[j],order[i]]}if(!check())paint()}));paint();
};
function danceScene(cv,step,t){
 let g=cv.getContext('2d');activitySky(g,240,75,2);R(g,0,65,240,47,'#66475b');for(let y=68;y<112;y+=7){R(g,0,y,240,1,'#a58082');for(let x=10+(y%2)*16;x<240;x+=32)R(g,x,y,1,7,'#503a4e')}for(let x of [18,222])lantern(g,x,71,true);
 for(let j=0;j<8;j++){let x=22+j*28,y=16+Math.abs(j-4)*2;R(g,x,y,3,3,['#eac489','#d6909c','#86c2bd'][j%3]);R(g,x-1,y+3,5,1,'#483b51')}
 characterSprite(g,103,98,gift.avatar,'right',false,false,t,'dance');characterSprite(g,136,98,gift.partner,'left',false,false,t+.33,'dance');for(let j=0;j<step;j++)star(g,79+j*12,32+Math.sin(t*2+j)*3,'#f3dba0')
}
danceGame=function(){
 let root=panel('Dança das lanternas'),seq=[0,2,1,3,0,1],labels=['Esquerda','Estrela','Direita','Luz'],n=0,timed=false,done=false,start=performance.now(),cv=activityCanvas(root);
 paragraph(root,'Dancem ao som da música. Siga os seis passos; o modo Ritmo é opcional.');
 let status=el('h3',''),track=el('div',undefined,'dance-beat'),indicator=el('div',undefined,'dance-beat-fill');track.append(indicator);root.append(status,track);
 function paint(){status.textContent=labels[seq[n]]+' · '+n+'/6';start=performance.now()}
 let rhythm=button('Modo ritmo: desligado',()=>{timed=!timed;rhythm.textContent='Modo ritmo: '+(timed?'ligado':'desligado');paint()});root.append(rhythm);
 labels.forEach((x,i)=>root.append(button(x,()=>{if(done)return;let p=((performance.now()-start)/1200)%1;if(i!==seq[n]){status.textContent='Próximo passo: '+labels[seq[n]];return}if(timed&&!settings.reducedMotion&&(p<.25||p>.8)){status.textContent='Espere o pulso chegar à faixa dourada: '+x;return}soundNotes([330+n*55]);pose('dance');n++;if(n===seq.length){done=true;miniFinish()}else paint()},'activity-choice')));
 paint();activityLoop(root,t=>{let p=((performance.now()-start)/1200)%1;indicator.style.width=Math.floor(p*100)+'%';danceScene(cv,n,t)});
};

// V10.14 — three replayable local activities, available from completed scenic
// encounters. Rewards are one-time, saved in the existing side quest schema.
const scenicWorkshops=[
 {title:'Jardim de nós dois',reward:'Flor que cultivamos',instruction:'Plante, regue e colha cada uma das três flores.'},
 {title:'Patinação sob a aurora',reward:'Medalha de gelo',instruction:'Siga os cristais numerados até o outro lado do lago.'},
 {title:'Festival de lanternas',reward:'Lanterna do futuro',instruction:'Escolha a cor de cada lanterna e envie as três ao céu.'}
];
function finishScenicWorkshop(root,cv){
 let a=scenicWorkshops[world],key='scenic-workshop';
 if(!sideDone.includes(key)){sideDone.push(key);addItem(a.reward);achievement(a.title);updateHUD();saveProgress(false)}
 soundNotes([523,659,784,1047]);if(panelCleanup){panelCleanup();panelCleanup=null}
 const done=el('p','Atividade concluída! '+a.reward+' está na mochila.','workshop-done');root.replaceChildren(cv,done,button('Rever postal',retreatPostcard,'gold'),button('Jogar novamente',scenicWorkshop),button('Voltar ao mundo',closePanel))
}
function scenicWorkshop(){
 const a=scenicWorkshops[world],root=panel(a.title),cv=activityCanvas(root,240,132);paragraph(root,a.instruction);
 if(world===0){
  let stage=[0,0,0],done=false,status=el('p'),grid=el('div',undefined,'workshop-grid');root.append(status,grid);
  function garden(t){
   const g=cv.getContext('2d');activitySky(g,240,85,0);R(g,0,60,240,72,'#7e9a73');for(let i=0;i<24;i++)R(g,i*31%240,64+i*13%66,3,1,'#b9bc81');
   for(let i=0;i<3;i++){
    let x=40+i*80,y=112;pixelEllipse(g,x+5,y+3,33,8,'#465e4c55');artShape(g,x,y,[[-33,-22],[33,-22],[27,2],[-27,2]],'#5a3c3e');artShape(g,x,y,[[-30,-19],[30,-19],[25,0],[-25,0]],'#b47a52');R(g,x-27,y-17,54,13,'#755443');R(g,x-28,y-21,56,2,'#efc38a');
    if(stage[i]===1)for(let j=0;j<4;j++){let xx=x-16+j*11;R(g,xx,y-9,2,2,'#e5c996');R(g,xx+1,y-10,1,1,'#fff0c2')}
    if(stage[i]>=2)for(let j=0;j<4;j++){let xx=x-16+j*11;craftedFlower(g,xx,y-14,treeColors.oak,['#ecb1c5','#e4cb8a','#b8a8d5'][i],j);if(stage[i]===2&&Math.sin(t*4+j)>.2)star(g,xx-2,y-33,'#f6e5bb')}
   }
   characterSprite(g,120,82,gift.avatar,'down',false,false,t,'water');
  }
  const paint=()=>{grid.replaceChildren();status.textContent=stage.filter(x=>x===3).length+' / 3 flores colhidas';stage.forEach((n,i)=>{let b=button(['Plantar','Regar','Colher','Colhida'][n]+' '+['rosa','amarela','lilás'][i],()=>{if(done||stage[i]>=3)return;stage[i]++;soundNotes([440+stage[i]*100]);garden(0);if(stage.every(v=>v===3)){done=true;finishScenicWorkshop(root,cv)}else paint()});b.disabled=n===3;grid.append(b)})};
  paint();activityLoop(root,garden);
 }else if(world===1){
  // The next numbered checkpoint is reachable from one of four directional
  // buttons. Wrong directions are harmless; the route is visible at all times.
  let route=[['Direita',1,0],['Cima',0,-1],['Direita',1,0],['Baixo',0,1],['Direita',1,0],['Cima',0,-1]],n=0,px=0,py=1,done=false,status=el('p');root.append(status);
  const points=[[0,1]];for(let [_,dx,dy] of route){let p=points[points.length-1];points.push([p[0]+dx,p[1]+dy])}
  function ice(t){let g=cv.getContext('2d');activitySky(g,240,68,1);pixelEllipse(g,120,99,114,33,'#c5dadc');pixelEllipse(g,120,93,109,30,'#7da9ba');pixelEllipse(g,120,94,102,26,'#94bfcb');for(let j=0;j<17;j++){let x=25+j*11,y=77+j*13%38;R(g,x,y,4+j%7,1,'#d9ebeb')}
   const xy=p=>[44+p[0]*49,81+p[1]*26];
   for(let i=0;i<points.length;i++){let [x,y]=xy(points[i]);if(i){let [x0,y0]=xy(points[i-1]);artLine(g,x0,y0,x,y,i<=n?'#ebd999':'#577d9380',2)}pixelEllipse(g,x,y,8,5,i<=n?'#e4ce94':'#607d93');g.fillStyle=i<=n?'#5a4751':'#f6f0d7';g.font='7px monospace';g.textAlign='center';g.fillText(String(i+1),x,y+2)}
   let [x,y]=xy([px,py]);characterSprite(g,x,y-4,gift.avatar,'right',true,false,t,'run');R(g,x-10,y-3,22,2,'#e9f5f1');g.textAlign='left'
  }
  let controls=el('div',undefined,'workshop-grid');root.append(controls);for(let label of ['Cima','Esquerda','Direita','Baixo'])controls.append(button(label,()=>{if(done)return;if(label!==route[n][0]){status.textContent='Siga o cristal '+(n+2)+'.';return}let [_,dx,dy]=route[n++];px+=dx;py+=dy;ice(0);soundNotes([440+n*45]);if(n===route.length){done=true;finishScenicWorkshop(root,cv)}else status.textContent=n+' / 6 · próximo: '+route[n][0]}));status.textContent='0 / 6 · próximo: Direita';activityLoop(root,ice)
 }else{
  let launched=[],chosen=-1,done=false,status=el('p','Escolha uma cor.'),colors=['#e3a0ad','#e9c57e','#91c7bf'];root.append(status);
  function festival(t){let g=cv.getContext('2d');activitySky(g,240,100,2);R(g,0,99,240,33,'#384e6a');for(let j=0;j<22;j++)R(g,j*13%240,100+j*11%30,5+j%8,1,'#c8a99955');
   function drawLight(x,y,c){pixelEllipse(g,x,y,11,14,c+'33');outline(g,x-6,y-9,12,18,c,'#6b4659');R(g,x-4,y-5,2,11,'#fff1bf');R(g,x-5,y+8,10,2,'#745158')}
   launched.forEach((j,i)=>drawLight(65+i*55+Math.sin(t+i)*4,34+(i%2)*13,colors[j]));
   if(chosen>=0)drawLight(120,94+Math.sin(t*3),colors[chosen]);characterSprite(g,96,126,gift.avatar,'right',false,false,0,'handhold');characterSprite(g,144,126,gift.partner,'left',false,false,0,'handhold')
  }
  let colorsUI=el('div',undefined,'workshop-grid');root.append(colorsUI);['Rosa','Dourada','Turquesa'].forEach((label,i)=>colorsUI.append(button(label,()=>{if(done)return;chosen=i;status.textContent='Lanterna '+label.toLowerCase()+' pronta para subir.';launch.disabled=false;festival(0)})));
  let launch=button('Soltar lanterna',()=>{if(done||chosen<0)return;launched.push(chosen);chosen=-1;launch.disabled=true;festival(0);soundNotes([523,659+launched.length*55]);if(launched.length===3){done=true;finishScenicWorkshop(root,cv)}else status.textContent=launched.length+' / 3 · Escolha outra cor.'},'gold');launch.disabled=true;root.append(launch);activityLoop(root,festival);
 }
}
const postcardBeforeWorkshop=retreatPostcard;
retreatPostcard=function(){
 postcardBeforeWorkshop();
 body.append(button(scenicWorkshops[world].title+(sideDone.includes('scenic-workshop')?' · jogar novamente':''),scenicWorkshop,'gold'))
};
const journalBeforeWorkshop=showJournal;
showJournal=function(){
 journalBeforeWorkshop();if(sideDone.includes('retreat-finish'))paragraph(body,(sideDone.includes('scenic-workshop')?'Concluída · ':'Disponível · ')+scenicWorkshops[world].title+' — no postal do mirante')
};
// V10.15 — an animated personal cover using the actual map and layered
// characters. No private memory is drawn before its mission is completed.
function narrativeCover(cv,profile,ending=false){
 const scene=document.createElement('canvas');scene.width=cv.width;scene.height=cv.height;
 let sg=scene.getContext('2d'),w=cv.width,h=cv.height,m=maps[world],px=ending?m.final[0]:320,py=ending?m.final[1]+38:242;
 let sx=Math.round(Math.max(0,Math.min(MW-w,px-w/2))),sy=Math.round(Math.max(0,Math.min(MH-h,py-h*.73)));
 sg.imageSmoothingEnabled=false;sg.drawImage(background,sx,sy,w,h,0,0,w,h);
 sg.save();sg.translate(-sx,-sy);let layer=objects.slice();if(area==='overworld')for(let [i,[x,y]] of m.acts.entries())layer.push({y,draw:g=>drawAct(g,x,y,i)});layer.sort((a,b)=>a.y-b.y).forEach(o=>o.draw(sg));sg.restore();
 const g=cv.getContext('2d');let first=true;
 return t=>{
  if(first||!settings.reducedMotion){first=false;g.imageSmoothingEnabled=false;g.drawImage(scene,0,0);
   const x=px-sx,y=py-sy,offset=ending?10:15,action=ending?(Math.floor(t/2)%2?'handhold':'hug'):'handhold';
   characterSprite(g,x-offset,y,profile.avatar,'right',false,false,t,action);characterSprite(g,x+offset,y,profile.partner,'left',false,false,t+.2,action);
   if(!settings.reducedMotion){for(let j=0;j<12;j++){let xx=(j*59+t*7)%w,yy=(j*31+t*9)%h;R(g,xx,yy,1+(j%4===0),1,world===1?'#faf4e4bb':world===2?'#ffdc9eaa':'#f9c5bd88')}}
   heart(g,x-3,y-46-Math.sin(t*1.8)*2,'#f7a8bf');R(g,0,0,w,2,'#433449');R(g,0,h-2,w,2,'#433449');
  }
 }
}
