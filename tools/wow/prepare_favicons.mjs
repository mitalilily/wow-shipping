/** Export discovery icons from the supplied WOW emblem; no generated artwork. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const root=path.resolve(import.meta.dirname,'../..');
const brand=path.join(root,'public/assets/wow/brand');
const source=`data:image/png;base64,${(await fs.readFile(path.join(brand,'emblem.png'))).toString('base64')}`;
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();
 const images=new Map();
 for(const size of [16,32,48,64,96,128,180,192]){
  const data=await page.evaluate(async({source,size})=>{
   const image=new Image();image.src=source;await image.decode();
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
   const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
   // The supplied master includes empty scan margins around the four-panel mark.
   const inset=Math.max(1,Math.round(size*.045));
   ctx.drawImage(image,120,110,1040,1040,inset,inset,size-inset*2,size-inset*2);
   return canvas.toDataURL('image/png').split(',')[1];
  },{source,size});
  images.set(size,Buffer.from(data,'base64'));
 }
 await fs.writeFile(path.join(brand,'favicon.png'),images.get(192));
 await fs.writeFile(path.join(root,'public/favicon.png'),images.get(192));
 await fs.writeFile(path.join(root,'public/apple-touch-icon.png'),images.get(180));
 // PNG-backed ICO entries retain crisp edges at each browser's actual tab size.
 const sizes=[16,32,48,64,96,128,192],header=Buffer.alloc(6+sizes.length*16);
 header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);
 let offset=header.length;
 sizes.forEach((size,index)=>{
  const data=images.get(size),position=6+index*16;
  header[position]=header[position+1]=size;
  header.writeUInt16LE(1,position+4);header.writeUInt16LE(32,position+6);
  header.writeUInt32LE(data.length,position+8);header.writeUInt32LE(offset,position+12);
  offset+=data.length;
 });
 await fs.writeFile(path.join(brand,'favicon.ico'),Buffer.concat([header,...sizes.map(size=>images.get(size))]));
 await fs.copyFile(path.join(brand,'favicon.ico'),path.join(root,'public/favicon.ico'));
 console.log('Prepared WOW PNG (192), Apple icon (180) and seven-size ICO.');
}finally{await browser.close()}
