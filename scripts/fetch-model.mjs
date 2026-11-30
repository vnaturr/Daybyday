import { mkdir, writeFile } from 'node:fs/promises';
const url='https://www.innerscene.com/api/library/hex-weight-dumbbell-32966c1b/download';
const response=await fetch(url,{redirect:'follow'});
if(!response.ok)throw new Error('Model download failed: '+response.status);
const bytes=Buffer.from(await response.arrayBuffer());
if(bytes.length<20||bytes.subarray(0,4).toString()!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw new Error('Invalid GLB v2 payload');
await mkdir('public/assets',{recursive:true});
await writeFile('public/assets/hex-dumbbell.glb',bytes);
console.log('Downloaded validated GLB:',bytes.length,'bytes');
