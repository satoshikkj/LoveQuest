'use strict';
// V10.10 original arrangements. No copyrighted samples, music files or network requests.
// Pitch values are MIDI notes; each phrase is an original four-bar melody.
const loveScores=[
 {tempo:460,melody:[72,76,79,76,74,76,72,0,69,72,76,72,67,72,74,0,72,76,81,79,76,74,72,0,71,74,79,76,72,0,67,0,64,67,72,76,74,72,69,0,65,69,72,77,76,72,69,0,67,71,74,79,77,74,71,0,72,76,79,84,81,79,76,72],chords:[[48,55,60,64],[45,52,57,60],[53,57,60,64],[55,59,62,67],[48,55,60,64],[53,57,60,65],[55,59,62,65],[48,55,60,64]],lead:'piano'},
 {tempo:520,melody:[74,78,81,78,76,74,69,0,71,74,76,78,81,78,76,0,74,78,81,85,81,78,74,0,76,79,83,81,78,76,74,0,69,74,78,81,78,74,76,0,67,71,74,79,78,76,71,0,69,73,76,81,83,81,76,0,78,81,85,86,81,78,76,74],chords:[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61],[50,57,62,66],[43,50,55,62],[45,52,57,61],[50,57,62,66]],lead:'bell'},
 {tempo:410,melody:[69,72,76,79,76,72,69,0,71,74,77,81,77,74,71,0,72,76,79,84,79,76,72,0,71,74,79,83,79,74,71,0,64,69,72,76,81,76,72,0,65,69,74,77,82,77,74,0,67,71,76,79,86,79,76,0,72,76,79,84,88,84,79,72],chords:[[45,52,57,60],[43,50,55,59],[48,55,60,64],[47,54,59,62],[45,52,57,60],[50,57,62,65],[43,50,55,59],[48,55,60,64]],lead:'piano'}
];
const finaleScore=[72,76,79,84,81,79,76,74,72,76,79,86,84,79,76,72];
let audioWorld=-1,musicClock=0,lastMusic=0,lastStepSound=0,musicTimer,scoreRegion='',ambientBus=null,ambientSource=null,ambientFilter=null,ambientCtx=null,noiseBank=new Map();
function loveTone(note,start,length,level,kind='piano'){
 if(!note||level<=0||!audio)return;
 let hz=440*2**((note-69)/12),partial=kind==='piano'?[[1,1],[2,.33],[3,.13],[4,.05]]:kind==='bell'?[[1,1],[2.01,.24],[3.98,.10]]:kind==='bass'?[[1,1],[2,.08]]:[[1,1],[2,.13]];
 let out=audio.createGain(),low=audio.createBiquadFilter();low.type='lowpass';low.frequency.value=kind==='bass'?600:kind==='bell'?3100:kind==='chord'?1250:2300;out.connect(low);low.connect(audio.destination);
 let attack=kind==='chord'?.16:.017;
 out.gain.setValueAtTime(.0001,start);out.gain.linearRampToValueAtTime(level,start+attack);out.gain.exponentialRampToValueAtTime(Math.max(.0001,level*.20),start+Math.min(length*.62,.42));out.gain.exponentialRampToValueAtTime(.0001,start+length);
 for(let [ratio,amp] of partial){let osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=hz*ratio;gain.gain.value=amp;osc.connect(gain);gain.connect(out);osc.start(start);osc.stop(start+length+.03);osc.onended=()=>{try{osc.disconnect();gain.disconnect()}catch{}}}
 // Allow the audio graph to be garbage-collected promptly after the release.
 setTimeout(()=>{try{out.disconnect();low.disconnect()}catch{}},(Math.max(0,start-audio.currentTime)+length+.15)*1000)
}
function noiseBuffer(key,seconds){
 if(!audio)return null;if(noiseBank.has(key))return noiseBank.get(key);
 let n=Math.floor(audio.sampleRate*seconds),buf=audio.createBuffer(1,n,audio.sampleRate),v=buf.getChannelData(0),state=0,r=rng(1371+key.length*11);
 for(let i=0;i<n;i++){state=(state+r()*.04-.02)/1.018;v[i]=state*2.2}
 // Cross-fade the last 40 ms with the opening to remove the loop click.
 let edge=Math.min(Math.floor(audio.sampleRate*.04),n>>1);for(let i=0;i<edge;i++){let f=i/edge;v[n-edge+i]=v[n-edge+i]*(1-f)+v[i]*f}
 if(noiseBank.size>=5)noiseBank.delete(noiseBank.keys().next().value);noiseBank.set(key,buf);return buf;
}
function updateAmbient(){
 if(!audio||audio.state!=='running')return;let now=audio.currentTime,muted=settings.mute||document.hidden,volume=muted?0:settings.volume/100*settings.ambient/100;
 if(ambientCtx!==audio||!ambientBus){ambientCtx=audio;ambientBus=audio.createGain();ambientFilter=audio.createBiquadFilter();ambientFilter.type='lowpass';ambientSource=audio.createBufferSource();ambientSource.buffer=noiseBuffer('wind-loop',5);ambientSource.loop=true;ambientSource.connect(ambientFilter);ambientFilter.connect(ambientBus);ambientBus.connect(audio.destination);ambientBus.gain.value=0;ambientSource.start()}
 let outdoor=area==='overworld'||area==='retreat',wet=outdoor&&(area==='retreat'&&world!==1||settings.weather==='rain'),base=outdoor?wet?.12:world===1?.075:.065:.026;
 ambientFilter.frequency.setTargetAtTime(wet?920:world===1?450:outdoor?580:240,now,.18);ambientBus.gain.setTargetAtTime(volume*base,now,.15);
}
function scoreTick(){
 if(!audio||audio.state!=='running')return;updateAmbient();if(document.hidden||settings.mute)return;
 let score=loveScores[world],now=audio.currentTime,region=cinematic?'finale':area==='retreat'?'retreat':area==='overworld'?'village':'interior';
 if(audioWorld!==world||scoreRegion!==region){audioWorld=world;scoreRegion=region;musicClock=0;lastMusic=0}
 let tempo=score.tempo*(region==='retreat'?1.14:region==='finale'?1.18:region==='interior'?1.04:1)/1000;if(now-lastMusic<tempo)return;lastMusic=now;
 let k=musicClock++%score.melody.length,chord=score.chords[Math.floor(k/8)],v=settings.volume/100*settings.music/100*.038;
 if(v){let melody=region==='finale'?finaleScore[k%finaleScore.length]:score.melody[k];loveTone(melody,now,tempo*1.67,v,score.lead);
  // Quiet arpeggios, bass on the downbeat, and sustained harmonic voice.
  loveTone(chord[1+(k%3)],now+.035,tempo*.85,v*.32,'piano');
  if(k%4===0)loveTone(chord[0],now,tempo*3.4,v*.64,'bass');
  if(k%8===0)for(let [j,n] of chord.slice(1).entries())loveTone(n,now+j*.04,tempo*6.8,v*.13,'chord');
  if(world===1&&k%8===6)loveTone(88,now+.01,tempo*1.6,v*.21,'bell');
 }
 if(playing&&settings.ambient>0&&k%16===6&&area==='retreat'){let a=settings.volume/100*settings.ambient/100*.009;loveTone(world===0?84:world===1?79:88,now,.7,a,'bell')}
}
function startMusic(){if(musicTimer)return;musicTimer=setInterval(()=>{try{scoreTick()}catch{}},85)}
function playFootstep(){
 if(settings.mute||!audio||audio.state!=='running'||clock-lastStepSound<(keys.has('run')?.17:.27))return;lastStepSound=clock;let v=settings.volume/100*settings.effects/100*.028;if(v<=0)return;
 try{let outdoor=area==='overworld'||area==='retreat',surface=!outdoor?'wood':world===1?'snow':world===2?'stone':'grass',n=Math.floor(audio.sampleRate*(surface==='snow'?.095:.06)),buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<n;i++){let t=i/n,env=(1-t)**2;d[i]=(Math.random()*2-1)*env*(surface==='snow'?.7:.52)+Math.sin(i*(surface==='wood'?.12:.04))*env*.35}
 let src=audio.createBufferSource(),f=audio.createBiquadFilter(),gain=audio.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=surface==='snow'?1900:surface==='stone'?1150:surface==='wood'?390:810;gain.gain.value=v;src.connect(f);f.connect(gain);gain.connect(audio.destination);src.start();src.onended=()=>{src.disconnect();f.disconnect();gain.disconnect()}
 }catch{}
}
function toggleGameAudio(){settings.mute=!settings.mute;persistSettings();if(!settings.mute)soundNotes([523,659,784]);try{updateAmbient()}catch{}syncAudioToggle()}
function syncAudioToggle(){let b=$('audioToggle');if(!b)return;b.textContent=settings.mute?'Som desligado':'Som ligado';b.setAttribute('aria-pressed',String(!settings.mute));b.setAttribute('aria-label',settings.mute?'Ativar áudio':'Silenciar áudio')}
