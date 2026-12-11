// Trace only the white emblem from the official master. No redraw or blue tile.
import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
const {data,info}=await sharp('public/branding/shalom-app-icon.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
const {width:w,height:h}=info;
const white=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return false;const i=(y*w+x)*4;return data[i]>180&&data[i+1]>180&&data[i+2]>180&&data[i+3]>128};
const edges=new Map();
const edge=(x,y,a,b)=>edges.set(`${x},${y}`, [a,b]);
for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(white(x,y)){
 if(!white(x,y-1))edge(x,y,x+1,y);
 if(!white(x+1,y))edge(x+1,y,x+1,y+1);
 if(!white(x,y+1))edge(x+1,y+1,x,y+1);
 if(!white(x-1,y))edge(x,y+1,x,y);
}
const paths=[];
while(edges.size){
 const start=edges.keys().next().value,points=[start.split(',').map(Number)];let key=start;
 do{const next=edges.get(key);if(!next)break;edges.delete(key);points.push(next);key=next.join(',')}while(key!==start);
 if(points.length<80)continue; // Ignore isolated raster specks.
 const simple=points.filter((p,i)=>{if(i===0||i===points.length-1)return true;const a=points[i-1],b=points[i+1];return (p[0]-a[0])*(b[1]-p[1])!==(p[1]-a[1])*(b[0]-p[0])});
 paths.push('M'+simple.map(p=>p.join(' ')).join('L')+'Z');
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="white"><path d="${paths.join('')}"/></svg>`;
await writeFile('public/branding/shalom-symbol-white.svg',svg);
for(const size of [192,512]){
 const inner=Math.round(size*.55);
 const symbol=await sharp(Buffer.from(svg)).resize(inner,inner).png().toBuffer();
 for(const maskable of [false,true])await sharp({create:{width:size,height:size,channels:4,background:maskable?'#075bd8':'#00000000'}}).composite([{input:symbol,gravity:'centre'}]).png().toFile(`public/branding/shalom-launch-${maskable?'maskable-':''}${size}.png`);
}
console.log('Generated transparent white vector symbol and padded launch icons.');
