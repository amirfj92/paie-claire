import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {guides,pathFor} from './guides.mjs';
const assets=(await readdir('dist/assets')).filter(x=>/\.(js|css|mjs)$/.test(x)).map(x=>'/assets/'+x);
const paths=['/',...assets,'/novafact.svg','/icon-192.png','/icon-512.png','/app.webmanifest',
 '/guides/lecture.css','/guides/sim.js',...guides.map(pathFor),
 '/ocr/worker.min.js','/ocr/lang/fra.traineddata.gz','/ocr/core/tesseract-core-lstm.wasm.js','/ocr/core/tesseract-core-simd-lstm.wasm.js'];
const code=await readFile('scripts/worker.js','utf8');
const hash=createHash('sha256').update(code);
for(const path of paths)hash.update(path).update(await readFile('dist'+path+(path.endsWith('/')?'index.html':'')));
await writeFile('dist/sw.js','const files='+JSON.stringify(paths)+', version="nf-paie-'+hash.digest('hex').slice(0,16)+'";\n'+code);

