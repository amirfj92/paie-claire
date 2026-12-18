import test from 'node:test';
import assert from 'node:assert/strict';
import {freelance,ticker,premium} from '../src/sim.js';
import redirect from '../api/out.js';
import {guides,render} from '../scripts/guides.mjs';
test('TJM couvre frais et revenu après cotisations avec arrondi supérieur',()=>{
 const f=freelance(2000,200,200,21.2);
 assert.equal(f.daily,167.52);
 assert.equal(freelance(2000,200,160,21.2).daily,209.40);
 assert.ok(Math.abs(f.revenue-f.annualFees-f.annualCosts-24000)<0.001);
 for(const args of [[0,0,180,21], [1000,-1,180,21],[1000,0,0,25],[1000,0,200,100]])assert.equal(freelance(...args),null);
});
test('compteur sur temps écoulé et objectif sans valeur négative',()=>{
 const t=ticker(1800,150,5400,30);
 assert.equal(t.earned,18);assert.equal(t.remaining,1);
 assert.equal(ticker(1800,150,5400,10).remaining,0);
 assert.equal(ticker(1800,0,0,10),null);
});
test('majoration et base séparées',()=>{
 assert.deepEqual(premium(15,4,25),{base:60,extra:15,total:75});
 assert.equal(premium(15,8,10).extra,12);
 assert.equal(premium(15,8,-2),null);
});
test('six simulateurs dans les guides',()=>{
 assert.equal(guides.filter(g=>render(g).includes('/guides/sim.js')).length,6);
});
test('sorties à cible fixe sans reprise des données et respect DNT/GPC',t=>{
 const logs=t.mock.method(console,'info',()=>{});
 const headers={'sec-fetch-user':'?1','sec-fetch-site':'same-origin'};
 function run(source,extra){
  const res={setHeader(k,v){this[k]=v},status(n){this.code=n;return this},end(){}};
  redirect({query:{source,amount:'9876'},method:'GET',headers:{...headers,...extra}},res);return res;
 }
 assert.equal(run('https://example.org').code,404);
 assert.equal(run('facture').Location,'https://novafact.fr/outils/generateur-facture');
 for(const h of [{dnt:'1'},{'sec-gpc':'1'},{purpose:'prefetch'},{'sec-fetch-site':'cross-site'}])run('tjm',h);
 assert.deepEqual(logs.mock.calls.map(c=>c.arguments),[['nf_outbound facture']]);
});
