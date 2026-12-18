import test from 'node:test';
import assert from 'node:assert/strict';
import {salaryFlow,lineFormulas,contributionGroups,checkFormula,renderVisuals} from '../src/visuals.js';
import {extract} from '../src/engine.js';
import fs from 'node:fs';
const sum=items=>Math.round(items.reduce((s,x)=>s+x.amount,0)*100)/100;
test('flux exact, sans mélanger part patronale et brut',()=>{
 const f=salaryFlow({gross:2500,employee:500,tax:110,after:1890,adjustments:0,employer:850});
 assert.equal(f.total,2500);assert.equal(sum(f.outputs),2500);assert.equal(sum(f.inputs),2500);assert.equal(f.difference,0);
 assert.equal(f.outputs.some(x=>x.id==='employer'),false);
});
test('remboursements et déductions, réconciliation des écarts dans les deux sens',()=>{
 let f=salaryFlow({gross:2500,employee:500,tax:110,after:1950,adjustments:60});
 assert.equal(f.total,2560);assert.equal(sum(f.outputs),2560);
 f=salaryFlow({gross:2500,employee:500,tax:110,after:1850,adjustments:-40});
 assert.equal(f.outputs.find(x=>x.id==='deduction').amount,40);
 f=salaryFlow({gross:2500,employee:500,tax:100,after:1800});
 assert.equal(f.outputs.find(x=>x.id==='unknown').amount,100);
 f=salaryFlow({gross:2500,employee:500,tax:100,after:2200});
 assert.equal(f.inputs.find(x=>x.id==='unknown').amount,300);assert.equal(sum(f.inputs),sum(f.outputs));
});
test('champs manquants jamais imputés à des cotisations',()=>{
 const f=salaryFlow({gross:2000,after:1600});
 assert.equal(f.outputs.find(x=>x.id==='unknown').amount,400);assert.equal(f.missing.length,3);assert.equal(f.outputs.some(x=>x.id==='employee'),false);
 assert.equal(salaryFlow({gross:1000}),null);assert.equal(salaryFlow({gross:1000,after:-100}),null);
});
test('bases et taux distincts de chaque côté, signe préservé',()=>{
 const row={title:'Retraite',line:'Retraite',detail:['Base salarié : 2 000,00 €','Taux salarié : 6,9001 %','Part salarié : −138,00 €','Base employeur : 2 500,00 €','Taux employeur : 8,55 %','Part employeur : 213,75 €']};
 const [a,b]=lineFormulas(row);assert.equal(a.expected,138);assert.equal(a.actual,-138);assert.equal(a.rate,6.9001);assert.equal(b.expected,213.75);assert.equal(b.base,2500);assert.equal(a.ok,true);assert.equal(b.ok,true);
 assert.equal(lineFormulas({line:'Retraite 1000,00 6,00 60,00'}).length,0);
 assert.equal(checkFormula({base:2500,rate:6.9,actual:-170}).difference,-2.5);
});
test('ventilation partielle et refus des doublons, signes mixtes ou dépassement du total',()=>{
 const r={title:'Retraite',line:'Retraite 138',detail:['Part salarié : -138,00 €']}, c={title:'CSG',line:'CSG 50',detail:['Part salarié : -50,00 €']};
 assert.deepEqual(contributionGroups([r,c],200),[{label:'Retraite',amount:138},{label:'CSG / CRDS',amount:50},{label:'Part non ventilée',amount:12,unknown:true}]);
 assert.equal(contributionGroups([r,r],300),null);assert.equal(contributionGroups([r,c],100),null);
 assert.equal(contributionGroups([r,{...c,detail:['Part salarié : 50,00 €']}],200),null);
});
test('exemple fictif affiche correctement les deux graphiques et des calculs individuels',()=>{
 const demo=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8').match(/const demo=`([\s\S]*?)`;/)[1];
 const r=extract(demo);assert.equal(r.values.after,1890);assert.equal(r.values.adjustments,0);
 assert.ok(r.recognized.flatMap(lineFormulas).length>=3);assert.ok(contributionGroups(r.recognized,500));
 assert.match(renderVisuals(r.values,r.recognized),/conic-gradient/);assert.match(renderVisuals(r.values,r.recognized),/class="sankey"/);
});
