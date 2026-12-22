'use strict';
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let pendingInstall;
const installButton=document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pendingInstall=e;if(installButton){installButton.hidden=false;installButton.classList.add('visible')}});
if(installButton)installButton.onclick=async()=>{if(!pendingInstall)return;await pendingInstall.prompt();pendingInstall=null;installButton.hidden=true;installButton.classList.remove('visible')};
