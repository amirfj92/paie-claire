import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {buildGuides,guides,pathFor} from '../scripts/guides.mjs';
test('Chaque page du sitemap est accessible depuis l’accueil et identifie son URL',async t=>{
 const dir=await mkdtemp(tmpdir()+'/nf-');
 t.after(()=>rm(dir,{recursive:true,force:true}));
 await buildGuides(dir);
 const read=p=>readFile(dir+p,'utf8');
 const site='https://paie.novafact.fr';
 const home=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const paths=['/',...guides.map(pathFor)];
 assert.ok((await read('/robots.txt')).includes('Sitemap: '+site+'/sitemap.xml'));
 assert.deepEqual([...((await read('/sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g))].map(m=>m[1]),paths.map(p=>site+p));
 const titles=new Set(),descriptions=new Set();
 for(const path of paths){
  const html=path==='/'?home:await read(path+'index.html');
  if(path!=='/')assert.ok(home.includes('href="'+path+'"'));
  assert.ok(html.includes('rel="canonical" href="'+site+path+'"'));
  assert.ok(html.includes('property="og:url" content="'+site+path+'"'));
  assert.equal(html.match(/<h1[ >]/g).length,1);
  assert.doesNotMatch(html,/noindex/i);
  JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  titles.add(html.match(/<title>(.+?)<\/title>/)[1]);
  descriptions.add(html.match(/name="description" content="(.+?)"/)[1]);
  for(const [,link] of html.matchAll(/href="(\/guides\/[^"]+\/)"/g))assert.ok(paths.includes(link));
 }
 assert.equal(titles.size,paths.length);
 assert.equal(descriptions.size,paths.length);
});
