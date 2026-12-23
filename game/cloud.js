'use strict';
// V11.0 — cross-device gift delivery. No external SDK, no elevated secret,
// no recipient account. The password and decrypted gift never go to the API.
const CLOUD_MAX_BYTES=8*1024*1024-1024,CLOUD_PROOF_ROUNDS=250000;
let cloudSession=null;
function cloudConfigured(){
 const c=LOVEQUEST_CLOUD;
 return /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(c.url)&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(c.publishableKey);
}
function cloudId(raw){
 const value=String(raw||'').trim().toUpperCase().replace(/^LQ[\s-]*/,'').replace(/[\s-]/g,'');
 if(!/^[A-F0-9]{20}$/.test(value))throw Error('Confira o ID: são 20 letras de A a F ou números.');
 return value
}
function cloudDisplayId(raw){return 'LQ-'+cloudId(raw).match(/.{5}/g).join('-')}
function cloudNewId(){if(!cryptoAvailable())throw Error('Use um navegador moderno com HTTPS.');return Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()}
function cloudStorageId(id){return 'cloud-'+cloudId(id).toLowerCase()}
function cloudPassword(pass){
 if(typeof pass!=='string'||pass.length<12||pass.length>200||!pass.trim())throw Error('Escolha uma senha de 12 a 200 caracteres. Uma frase longa é mais segura.');
 return pass
}
function cloudGeneratedPassword(){if(!cryptoAvailable())throw Error('Use HTTPS para gerar uma senha.');return Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>n.toString(16).padStart(2,'0')).join('')}
async function cloudProof(id,pass){
 if(!cryptoAvailable())throw Error('O acesso protegido exige HTTPS e Web Crypto.');
 const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(cloudPassword(pass)),'PBKDF2',false,['deriveBits']);
 // Separate domain from the random-salt AES encryption key used in encryptGift.
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('LoveQuest:delivery-access:v1:'+cloudId(id)),iterations:CLOUD_PROOF_ROUNDS,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(bits),n=>n.toString(16).padStart(2,'0')).join('')
}
function cloudOwnerActive(){return !!(cloudSession?.token&&cloudSession.expires>Date.now()+30000)}
function cloudForgetOwner(){cloudSession=null}
function cloudFailure(res,data){
 if(res.status===401||res.status===403){cloudForgetOwner();return 'Credenciais inválidas, sessão expirada ou acesso não autorizado.'}
 if(res.status===429)return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
 if(data?.code==='23505')return 'Este ID já existe. Tente publicar novamente.';
 if(data?.code==='54000')return 'Limite de presentes ou armazenamento online atingido.';
 if(data?.code==='22023')return 'O presente ou a data de liberação não atende aos limites.';
 if(res.status===404||data?.code==='PGRST202')return 'O serviço de presentes ainda não foi ativado no banco de dados.';
 return 'Não foi possível completar a solicitação online. Tente novamente.'
}
async function cloudRequest(path,body,owner=false){
 if(!cloudConfigured())throw Error('O compartilhamento por ID ainda precisa da conexão ao Supabase.');
 if(owner&&!cloudOwnerActive())throw Error('Entre na sua conta de criador novamente.');
 const headers={'apikey':LOVEQUEST_CLOUD.publishableKey,'Content-Type':'application/json','Accept':'application/json'};
 if(owner)headers.Authorization='Bearer '+cloudSession.token;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000);
 try{
  let res=await fetch(LOVEQUEST_CLOUD.url.replace(/\/$/,'')+path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
  let data;try{data=await res.json()}catch{throw Error('Resposta inválida do serviço de presentes.')}
  if(!res.ok)throw Error(cloudFailure(res,data));return data
 }catch(err){
  if(err instanceof TypeError||err.name==='AbortError')throw Error('Sem conexão com o serviço de presentes. Confira sua internet e tente novamente.');
  throw err
 }finally{clearTimeout(timeout)}
}
const cloudRpc=(name,data={},owner=false)=>cloudRequest('/rest/v1/rpc/'+name,data,owner);
async function cloudAuth(email,password,signup=false){
 const e=String(email||'').trim();if(!/^\S+@\S+\.\S+$/.test(e)||e.length>254||!password||password.length>200)throw Error('Informe um e-mail e uma senha válidos.');
 if(signup&&password.length<10)throw Error('A senha da sua conta deve ter ao menos 10 caracteres.');
 const data=await cloudRequest(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{email:e,password});
 if(!data?.access_token){if(signup)return false;throw Error('Não foi possível entrar. Confira o e-mail, a senha e a confirmação da conta.')}
 const life=Number(data.expires_in)||3600;cloudSession={token:data.access_token,expires:Date.now()+Math.max(0,life)*1000,email:e};return true
}
async function cloudPublishGift(raw,password,releaseAt=null){
 if(!cloudOwnerActive())throw Error('Entre na conta de criador antes de publicar.');
 cloudPassword(password);let release=null;if(releaseAt){let parsed=new Date(releaseAt);if(!Number.isFinite(parsed.valueOf()))throw Error('Data de liberação inválida.');release=parsed.toISOString()}
 let id=cloudNewId(),g=normalizeGift({...raw,giftId:cloudStorageId(id)});
 // Reject very large offline gifts before encryption allocates extra buffers.
 if(new TextEncoder().encode(JSON.stringify(g)).length>Math.floor((CLOUD_MAX_BYTES-600)*.75))throw Error('Este presente é grande demais para o acesso online inicial. Reduza as mídias ou use o arquivo protegido.');
 const encrypted=await encryptGift(g,password),proof=await cloudProof(id,password);
 if(new TextEncoder().encode(JSON.stringify(encrypted)).length>CLOUD_MAX_BYTES)throw Error('Este presente excede o limite online de 8 MiB criptografados.');
 const data=await cloudRpc('lq_publish_gift',{p_id:id,p_proof:proof,p_payload:encrypted,p_release:release},true);
 if(data?.id!==id)throw Error('O serviço não confirmou a publicação. Não compartilhe este ID.');
 return {id,release_at:data.release_at}
}
async function cloudRedeemGift(rawId,password){
 const id=cloudId(rawId),proof=await cloudProof(id,password);
 const data=await cloudRpc('lq_redeem_gift',{p_id:id,p_proof:proof});
 if(data?.status==='scheduled')throw Error('Este presente é uma surpresa agendada. Volte a partir de '+new Date(data.release_at).toLocaleString('pt-BR')+'.');
 if(data?.status!=='ok'||!data.payload)throw Error('Presente indisponível. Confira o ID e a senha. Se fez várias tentativas, aguarde 10 minutos.');
 const gift=await decryptGift(data.payload,password);
 if(gift.giftId!==cloudStorageId(id))throw Error('O presente recebido não corresponde ao ID informado.');
 return gift
}
function cloudLink(id){let u=new URL('player.html',location.href);u.searchParams.set('mode','receive');u.searchParams.set('id',cloudDisplayId(id));return u.href}
async function cloudCopy(value,status){try{await navigator.clipboard.writeText(value);status.textContent='Copiado.'}catch{status.textContent='Não foi possível copiar automaticamente. Selecione o texto e copie.'}}
function cloudField(root,title,type,placeholder,value=''){
 let label=el('label',title,'cloud-label'),input=el('input');input.type=type;input.placeholder=placeholder;input.value=value;label.append(input);root.append(label);return input
}
function cloudStatus(root){let p=el('p',undefined,'cloud-status');p.setAttribute('role','status');p.setAttribute('aria-live','polite');root.append(p);return p}
function cloudInactive(root){
 paragraph(root,'A publicação por ID está preparada, mas o banco de dados ainda não foi conectado. Nenhum presente foi enviado à internet.');
 root.append(button('Usar arquivo protegido',()=>{$('editor').open?exportProtected():openGiftFile()},'gold'));
}
function openGiftAccess(initial=''){
 let root=panel('Entrar na sua aventura'),cover=el('div',undefined,'cloud-cover');let cv=el('canvas');cv.width=128;cv.height=80;envelopeSealArt(cv,.08);cover.append(cv,el('h3','Uma história só de vocês'));root.append(cover);
 paragraph(root,'Recebeu uma aventura de alguém especial? Informe o ID e a senha para entrar no mundo que criaram para você.');
 let prefill='';try{if(initial)prefill=cloudDisplayId(initial)}catch{}
 let id=cloudField(root,'ID do presente','text','LQ-ABCDE-12345-ABCDE-12345',prefill),pass=cloudField(root,'Senha do presente','password','Senha enviada pelo criador');
 id.maxLength=35;id.autocomplete='off';id.autocapitalize='characters';pass.maxLength=200;pass.autocomplete='current-password';
 let status=cloudStatus(root),submit=button('Entrar no mundo',async()=>{
  submit.disabled=true;status.textContent='Buscando e desbloqueando sua aventura...';
  try{const g=await cloudRedeemGift(id.value,pass.value);pass.value='';closePanel();await acceptReceived(g)}
  catch(e){status.textContent=e.message||'Não foi possível abrir o presente.'}finally{submit.disabled=false}
 },'gold');
 root.append(submit,button('Tenho um arquivo de presente',openGiftFile));
 pass.onkeydown=e=>{if(e.key==='Enter'&&!submit.disabled)submit.onclick()};
 if(!cloudConfigured()){submit.disabled=true;id.disabled=pass.disabled=true;status.textContent='Acesso por ID aguardando conexão do serviço online. Arquivos .lqg e .json continuam funcionando.'}
}
function showCloudAuth(next){
 let root=panel('Conta do criador');paragraph(root,'Entre com sua própria conta para publicar e gerenciar os presentes. Quem recebe usa apenas o ID e a senha do presente.');
 if(!cloudConfigured()){cloudInactive(root);return}
 let email=cloudField(root,'E-mail','email','nome@email.com'),pass=cloudField(root,'Senha da conta','password','Sua senha');
 email.autocomplete='email';pass.autocomplete='current-password';pass.maxLength=200;
 paragraph(root,'Nesta fase inicial, use o e-mail associado à equipe do projeto Supabase para criar a conta. A confirmação para outros e-mails depende da configuração de envio de mensagens.');
 let status=cloudStatus(root),login=button('Entrar',()=>go(false),'gold'),signup=button('Criar conta',()=>go(true));root.append(login,signup);
 async function go(create){
  login.disabled=signup.disabled=true;status.textContent=create?'Criando conta...':'Entrando...';
  try{let ok=await cloudAuth(email.value,pass.value,create);pass.value='';if(ok){await next()}else status.textContent='Confira o e-mail de confirmação. Depois de abrir o link de confirmação, volte ao LoveQuest e entre com a conta.'}
  catch(e){status.textContent=e.message}finally{login.disabled=signup.disabled=false}
 }
 pass.onkeydown=e=>{if(e.key==='Enter'&&!login.disabled)go(false)};
}
function requireCloudOwner(next){
 if(!cloudConfigured()){let root=panel('Publicação online');cloudInactive(root);return}
 if(cloudOwnerActive())return next();showCloudAuth(next)
}
function showCloudPublish(){if(!validateStudio()||studioBusy)return;requireCloudOwner(cloudPublishPanel)}
function cloudPublishPanel(){
 let root=panel('Publicar com ID e senha');paragraph(root,'Seu presente será criptografado neste dispositivo e guardado online. Quem receber precisará do ID e da senha. Uma nova publicação gera um novo ID.');
 let pass=cloudField(root,'Senha do presente','password','Pelo menos 12 caracteres'),repeat=cloudField(root,'Repita a senha','password','Confirme a senha');pass.autocomplete=repeat.autocomplete='new-password';pass.maxLength=repeat.maxLength=200;
 let status=cloudStatus(root);
 root.append(button('Gerar uma senha segura',()=>{try{pass.value=repeat.value=cloudGeneratedPassword();pass.type=repeat.type='text';status.textContent='Senha gerada. Você poderá copiá-la depois de publicar.'}catch(e){status.textContent=e.message}}));
 let release=cloudField(root,'Data e hora de liberação (opcional)','datetime-local','',studioData.release?studioData.release+'T00:00':'');
 paragraph(root,'Sem data, o acesso é imediato. Limite inicial de 8 MiB criptografados por presente; arquivos maiores podem ser enviados pelo formato .lqg.');
 let publish=button('Publicar aventura',async()=>{
  if(pass.value!==repeat.value){status.textContent='As duas senhas precisam ser iguais.';return}
  const secret=pass.value;publish.disabled=true;status.textContent='Criptografando e enviando a aventura...';
  try{
   if(!await saveStudio(true))throw Error('Não foi possível salvar o rascunho. Faça backup antes de publicar.');
   let result=await cloudPublishGift(studioData,secret,release.value);
   pass.value=repeat.value='';showCloudReceipt(result,secret)
  }catch(e){status.textContent=e.message}finally{publish.disabled=false}
 },'gold');root.append(publish,button('Gerenciar publicações',showCloudManager));
}
function showCloudReceipt(result,password){
 let root=panel('Presente publicado!'),display=cloudDisplayId(result.id),link=cloudLink(result.id);
 paragraph(root,'Compartilhe este acesso com a pessoa especial. Guarde a senha: ela não pode ser recuperada pelo LoveQuest.');
 let id=cloudField(root,'ID da aventura','text','',display),pass=cloudField(root,'Senha da aventura','text','',password),url=cloudField(root,'Link exclusivo','url','',link);
 id.readOnly=pass.readOnly=url.readOnly=true;pass.autocomplete='off';
 if(result.release_at)paragraph(root,'Liberação: '+new Date(result.release_at).toLocaleString('pt-BR'));
 let status=cloudStatus(root);root.append(button('Copiar ID e link',()=>cloudCopy('Sua aventura no LoveQuest\nID: '+display+'\n'+link,status),'gold'),button('Copiar senha',()=>cloudCopy(password,status)),button('Gerenciar minhas publicações',showCloudManager),button('Voltar ao estúdio',closePanel));
 paragraph(root,'Envie a senha por uma mensagem separada, de preferência por outro canal. A cópia desbloqueada e o progresso ficam no dispositivo de quem joga.');
}
function showCloudManager(){requireCloudOwner(cloudManagerPanel)}
async function cloudManagerPanel(){
 let root=panel('Presentes publicados');paragraph(root,'As publicações da sua conta. Excluir uma delas bloqueia novos acessos, mas não apaga cópias já desbloqueadas em outros aparelhos.');
 root.append(button('Sair da conta de criador',()=>{cloudForgetOwner();closePanel()}));
 let status=cloudStatus(root);status.textContent='Carregando...';
 try{
  let rows=await cloudRpc('lq_list_gifts',{},true);
  if(!Array.isArray(rows))throw Error('Resposta inesperada do servidor.');
  status.textContent=rows.length?rows.length+' de 10 publicações.':'Você ainda não publicou nenhuma aventura.';
  for(let r of rows){
   let display=cloudDisplayId(r.id),card=el('section',undefined,'save-card');card.append(el('strong',display),el('p','Criado em '+new Date(r.created_at).toLocaleString('pt-BR')+' · '+(r.bytes/1048576).toFixed(1)+' MiB'),el('p','Liberação: '+new Date(r.release_at).toLocaleString('pt-BR')));
   rowMenu(card,button('Copiar link',()=>cloudCopy(cloudLink(r.id),status)),button('Excluir acesso',async()=>{
    if(!confirm('Excluir esta publicação? O ID deixará de funcionar para novos acessos; o projeto local continua salvo.'))return;
    try{let ok=await cloudRpc('lq_delete_gift',{p_id:r.id},true);if(ok!==true)throw Error('Publicação não localizada na sua conta.');await cloudManagerPanel()}catch(e){status.textContent=e.message}
   }));root.append(card)
  }
 }catch(e){status.textContent=e.message}
}
// Never keep a confirmation access token in the visible URL; the creator
// signs in explicitly after confirming their e-mail.
if(typeof location!=='undefined'&&typeof history!=='undefined'&&/access_token=|refresh_token=/.test(location.hash||'')){
 history.replaceState(null,'',location.pathname+location.search)
}
