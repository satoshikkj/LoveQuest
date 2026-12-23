const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const blank=()=>{};const ctx=new Proxy({}, {get:(target,key)=>target[key]??blank,set:(obj,k,v)=>(obj[k]=v,true)});
class Element{constructor(t){this.tagName=t.toUpperCase();this.children=[];this.style={setProperty(){}};this.dataset={};this.value='';this.hidden=false;this.open=false;this.textContent='';this.classList={toggle(){},add(){},remove(){}};}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}setAttribute(){}removeAttribute(){}addEventListener(){}showModal(){this.open=true}close(){this.open=false}querySelectorAll(){return []}contains(){return false}animate(){}get firstElementChild(){return this.children[0]}getContext(){return ctx}}
const els={},el=id=>els[id]||=new Element('div');el('joystick').append(new Element('span'));el('sealCanvas').width=160;el('sealCanvas').height=100;el('portrait').width=76;el('portrait').height=76;
const document={getElementById:el,createElement:t=>new Element(t),documentElement:new Element('html'),body:new Element('body'),querySelectorAll:()=>[],querySelector:()=>null,addEventListener:()=>{},hidden:false};
const data={};const c=vm.createContext({document,console,Math,Date,Array,Number,String,JSON,Error,Boolean,Set,setInterval:()=>0,setTimeout:()=>0,clearInterval(){},clearTimeout(){},addEventListener(){},matchMedia:()=>({matches:false}),requestAnimationFrame(){},cancelAnimationFrame(){},performance:{now:()=>0},localStorage:{setItem(k,v){data[k]=v},getItem(k){return data[k]||null},removeItem(k){delete data[k]}},window:{},navigator:{},crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,Uint8Array,btoa,atob,confirm:()=>true});
for(let f of ['art','worlds','campaigns','story','storage','characters','renaissance','atelier-art','retreats','living-art','projects','audio','engine','ui','activities','cloud-config','cloud','studio'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',f+'.js'),'utf8'),c,{filename:f});
const run=s=>vm.runInContext(s,c);

c.AbortController=AbortController;c.URL=URL;c.location={href:'https://satoshikkj.github.io/LoveQuest/player.html?mode=studio'};
let row=null,authRequests=0,requests=[];
const response=(data,status=200)=>({status,ok:status>=200&&status<300,json:async()=>data});
c.fetch=async(url,opts)=>{
 const body=JSON.parse(opts.body);requests.push({url,body,headers:opts.headers});
 if(url.includes('/auth/v1/')){authRequests++;return response({access_token:'test-creator-token',expires_in:3600})}
 if(url.endsWith('lq_publish_gift')){assert.equal(opts.headers.Authorization,'Bearer test-creator-token');row=body;return response({id:body.p_id,release_at:body.p_release})}
 if(url.endsWith('lq_redeem_gift')){assert.ok(!opts.headers.Authorization);if(body.p_id!==row?.p_id||body.p_proof!==row?.p_proof)return response({status:'unavailable'});if(row.p_release)return response({status:'scheduled',release_at:row.p_release});return response({status:'ok',payload:row.p_payload})}
 throw Error('Unexpected request: '+url)
};
(async()=>{
 assert.equal(run('cloudConfigured()'),true);assert.match(run('cloudNewId()'),/^[A-F0-9]{20}$/);assert.notEqual(run('cloudNewId()'),run('cloudNewId()'));
 assert.equal(run("cloudId('LQ-abcde-12345-abcde-12345')"),'ABCDE12345ABCDE12345');
 assert.throws(()=>run("cloudId('bad')"),/Confira o ID/);
 const pass='Long test password 42!',id='ABCDE12345ABCDE12345';
 c.testPass=pass;c.testId=id;
 const proof=await run('cloudProof(testId,testPass)');
 assert.match(proof,/^[a-f0-9]{64}$/);assert.equal(proof,await run('cloudProof(testId,testPass)'));assert.notEqual(proof,await run("cloudProof(testId,'Another password 42!')"));assert.notEqual(proof,await run('cloudProof(cloudNewId(),testPass)'));
 await assert.rejects(run('cloudPublishGift(demoGift(0),testPass)'),/Entre na conta/);
 assert.equal(await run("cloudAuth('creator@example.test','test-account-pass')"),true);assert.equal(authRequests,1);
 const result=await run("cloudPublishGift({...demoGift(1),to:'Private Recipient',from:'Private Creator'},testPass)");
 assert.equal(result.id,row.p_id);assert.ok(!JSON.stringify(row).includes('Private Recipient'));assert.ok(!JSON.stringify(row).includes(pass));assert.match(row.p_proof,/^[a-f0-9]{64}$/);
 c.publishedId=result.id;
 run('cloudForgetOwner()');
 const opened=await run('cloudRedeemGift(publishedId,testPass)');
 assert.equal(opened.theme,1);assert.equal(opened.to,'Private Recipient');assert.equal(opened.giftId,'cloud-'+result.id.toLowerCase());
 await assert.rejects(run("cloudRedeemGift(publishedId,'Another password 42!')"),/indisponível/);
 row.p_release='2099-01-01T00:00:00Z';await assert.rejects(run('cloudRedeemGift(publishedId,testPass)'),/agendada/);row.p_release=null;
 const link=run('cloudLink(publishedId)');assert.ok(link.includes('mode=receive'));assert.ok(link.includes('id=LQ-'));assert.ok(!link.includes(pass));
 const previous=row.p_payload;row.p_payload={...row.p_payload,ciphertext:'AAAA'};if('ciphertext' in previous)await assert.rejects(run('cloudRedeemGift(publishedId,testPass)'));
 row.p_payload=previous;
 run("cloudConfigured=()=>false");await assert.rejects(run('cloudRedeemGift(publishedId,testPass)'),/conexão/);
 console.log('V11 cloud: ID normalization, proof isolation, creator auth, encrypted publication, redemption, invalid password, release schedule and no password in URL passed');
})().catch(e=>{console.error(e);process.exitCode=1});
