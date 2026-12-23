import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('Mode avion simulé • seules les ressources publiques prévues sont servies',async()=>{
 const origin='https://paie.novafact.fr',events={},files=['/','/ocr/worker.min.js'],saved=new Map();
 const cache={
  addAll:async requests=>requests.forEach(r=>{assert.equal(r.credentials,'omit');saved.set(r.path,r)}),
  match:async path=>saved.get(path),
  keys:async()=>Array.from(saved.keys(),path=>({url:origin+path}))
 };
 runInNewContext(readFileSync('scripts/worker.js','utf8'),{
  files,version:'nf-paie-test',URL,caches:{open:async()=>cache},
  self:{location:{origin},skipWaiting:async()=>{},addEventListener:(name,fn)=>events[name]=fn},
  Request:class{constructor(path,options){this.path=path;this.credentials=options.credentials}},
  fetch:()=>{throw Error('offline')}
 });
 let pending,status;
 const waitUntil=p=>pending=p;
 events.install({waitUntil});await pending;
 events.message({waitUntil,data:'check',source:{postMessage:value=>status=value}});await pending;
 assert.equal(status,'ready');
 async function request(url,method='GET'){
  let response;
  events.fetch({request:{url,method},respondWith:p=>response=p});
  return response;
 }
 for(const path of files)assert.equal((await request(origin+path)).path,path);
 for(const path of ['/bulletin.pdf','/vers/tjm/'])assert.equal(await request(origin+path),undefined);
 assert.equal(await request(origin+'/','POST'),undefined);
 assert.equal(await request('https://novafact.fr/'),undefined);
});
