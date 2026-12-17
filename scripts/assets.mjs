import {mkdir,copyFile,readdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const dir=path=>new URL(path,root);
await mkdir(dir('public/ocr/core/'),{recursive:true});
await mkdir(dir('public/ocr/lang/'),{recursive:true});
await copyFile(dir('node_modules/tesseract.js/dist/worker.min.js'),dir('public/ocr/worker.min.js'));
await copyFile(dir('node_modules/tesseract.js/dist/worker.min.js.LICENSE.txt'),dir('public/ocr/worker.min.js.LICENSE.txt'));
for(const name of await readdir(dir('node_modules/tesseract.js-core/')))if(/\.wasm(?:\.js)?$|^LICENSE$/.test(name))await copyFile(dir('node_modules/tesseract.js-core/'+name),dir('public/ocr/core/'+name));
await copyFile(dir('node_modules/@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz'),dir('public/ocr/lang/fra.traineddata.gz'));
