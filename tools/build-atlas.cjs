// Asset import pipeline: original generated source sheet, magenta chroma key,
// crop each cell, nearest-neighbor downsampling, transparent PNG atlas.
// Usage: node tools/build-atlas.cjs PATH_TO_SOURCE OUTPUT
const {createCanvas,loadImage}=require('@napi-rs/canvas');const fs=require('node:fs');
(async()=>{const image=await loadImage(process.argv[2]);if(image.width!==1536||image.height!==1024)throw Error('Expected 1536 x 1024 source');
 const sheet=createCanvas(384,224),g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
 for(let i=0;i<6;i++){
 const sx=(i%3)*512,sy=i<3?0:490,sh=i<3?490:534;
 const cv=createCanvas(512,sh),cx=cv.getContext('2d');cx.drawImage(image,sx,sy,512,sh,0,0,512,sh);
 const im=cx.getImageData(0,0,512,sh),d=im.data;let minX=512,minY=sh,maxX=-1,maxY=-1;
 for(let y=0;y<sh;y++)for(let x=0;x<512;x++){let j=(y*512+x)*4,r=d[j],gr=d[j+1],b=d[j+2];if(r>153&&b>140&&gr<82&&Math.abs(r-b)<85&&Math.min(r,b)>gr*2.3){d[j]=d[j+1]=d[j+2]=d[j+3]=0;continue}if(d[j+3]){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}}
 cx.putImageData(im,0,0);let ww=maxX-minX+1,hh=maxY-minY+1,scale=Math.min(116/ww,106/hh),w=Math.round(ww*scale),h=Math.round(hh*scale);
 g.drawImage(cv,minX,minY,ww,hh,(i%3)*128+Math.round((128-w)/2),Math.floor(i/3)*112+112-h,w,h);
 }
 fs.writeFileSync(process.argv[3]||'game/assets/living-world.png',sheet.toBuffer('image/png'))
})().catch(e=>{console.error(e);process.exitCode=1});
