'use strict';
// Stable chapter IDs (0..9) preserve existing saves. Chapter is the number completed,
// not the mission ID. The finale always occupies the last slot of a customized route.
const fullStory=[0,1,2,3,4,5,6,7,8,9];
function storyOrder(raw){if(!Array.isArray(raw))return fullStory.slice();let list=[...new Set(raw.filter(n=>Number.isInteger(n)&&n>=0&&n<9))];return list.length>=2?[...list,9]:fullStory.slice()}
function storyCount(g=gift){return storyOrder(g?.storyOrder).length}
function missionId(g=gift,k=chapter){return storyOrder(g?.storyOrder)[k]??-1}
function cleanScene(s={}){return {title:str(s?.title,100),intro:str(s?.intro,350),dialogue:str(s?.dialogue,1200),speaker:s?.speaker==='guide'?'guide':'partner',choiceA:str(s?.choiceA,100),choiceB:str(s?.choiceB,100),replyA:str(s?.replyA,500),replyB:str(s?.replyB,500)}}
function normalizeScenes(raw){return fullStory.map(i=>cleanScene(Array.isArray(raw)?raw[i]:null))}
function missionTitle(g,id){return g?.scenes?.[id]?.title?.trim()||missionNames[g.theme]?.[id]||'Campanha concluída'}
function missionInstruction(g,id){let custom=g?.scenes?.[id]?.intro?.trim(),base=missionText[g.theme]?.[id]||'';return custom?custom+' — '+base:base}
function storyDecisions(raw){let out={};if(raw&&typeof raw==='object')for(let id of fullStory)if([0,1].includes(raw[id]))out[id]=raw[id];return out}
function letterPhotos(l){return [l?.photo,...(Array.isArray(l?.photos)?l.photos:[])].filter(x=>typeof x==='string'&&x.length)}
function giftMediaTotal(g){return (Array.isArray(g?.letters)?g.letters:[]).reduce((n,l)=>n+['photo','audio','video'].reduce((a,k)=>a+(typeof l?.[k]==='string'?l[k].length:0),0)+(Array.isArray(l?.photos)?l.photos.reduce((sum,v)=>sum+(typeof v==='string'?v.length:0),0):0),0)}
