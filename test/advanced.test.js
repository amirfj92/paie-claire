import test from 'node:test';
import assert from 'node:assert/strict';
import {compareMonths,annualSummary,smicCheck,raiseEstimate,leaveEstimate,publicLeave,premium} from '../src/advanced.js';
import {calculate} from '../src/engine.js';
test('comparaison réconcilie le net versé et couvre chaque poste',()=>{
 const a={gross:2500,employee:500,adjustments:0,tax:100,after:1900};
 const b={gross:2700,employee:540,adjustments:30,tax:110,after:2080};
 const c=compareMonths(a,b);
 assert.equal(c.changes.after,180);assert.equal(c.residual,0);assert.equal(c.complete,true);
 assert.equal(compareMonths(a,{...b,after:2075}).residual,-5);
});
test('comparaison ne remplace jamais une absence par zéro',()=>{
 const c=compareMonths({gross:2000,after:1600},{gross:2200,after:1700,employee:500});
 assert.equal(c.changes.employee,null);assert.equal(c.complete,false);assert.equal(c.residual,null);
});
test('bilan annuel partiel, mois en double et valeurs manquantes',()=>{
 const es=[{month:'2025-01',values:{gross:2500,after:2000}},{month:'2025-02',values:{gross:2000}},{month:'2026-01',values:{gross:5000}}];
 const s=annualSummary(es,'2025');assert.equal(s.months,2);assert.equal(s.missing.length,10);
 assert.deepEqual(s.totals.gross,{value:4500,count:2});assert.deepEqual(s.totals.after,{value:2000,count:1});assert.deepEqual(s.totals.tax,{value:null,count:0});
 assert.throws(()=>annualSummary([...es,es[0]],'2025'));
});
test('SMIC historique et limites explicites',()=>{
 for(const [month,minimum] of [['2022-01',10.57],['2024-10',11.65],['2025-12',11.88],['2026-01',12.02],['2026-06',12.31],['2026-12',12.51]])assert.equal(smicCheck({month,hourly:12}).minimum,minimum);
 assert.equal(smicCheck({month:'2026-12',hourly:12}).difference,-.51);assert.equal(smicCheck({month:'2027-01',hourly:12}),null);assert.equal(smicCheck({month:'2021-12',hourly:12}),null);
});
test('augmentation et baisse estimées',()=>{
 let r=raiseEstimate({gross:2500,percent:10,rate:20,hours:150});assert.equal(r.gross,2750);assert.equal(r.net,2200);assert.equal(r.annualGain,2400);
 assert.equal(raiseEstimate({gross:2500,percent:-100,rate:20,hours:150}),null);
 assert.equal(raiseEstimate({gross:2500,percent:-10,rate:20,hours:150}).gain,-200);
});
test('congés privés, dixième et maintien, public',()=>{
 assert.deepEqual(leaveEstimate({referenceGross:30000,acquired:25,taken:5,maintained:550}),{tenth:600,maintained:550,best:600});
 assert.equal(leaveEstimate({referenceGross:30000,acquired:25,taken:5,maintained:650}).best,650);
 assert.equal(leaveEstimate({referenceGross:30000,acquired:25,taken:30,maintained:650}),null);
 assert.equal(publicLeave(5),25);assert.equal(publicLeave(3),15);assert.equal(publicLeave(8),null);
});
test('prime seule distincte du salaire de base et brut global',()=>{
 assert.deepEqual(premium({hourly:15,hours:8,percent:25,rate:20}),{bonus:30,netBonus:24,total:150});
 assert.equal(premium({hourly:15,hours:8,percent:-25,rate:20}),null);
});
test('contrôles d’écarts coût employeur et cotisations inhabituelles',()=>{
 assert.equal(calculate({gross:2500,employer:750,cost:3250}).checks.find(c=>c.title==='Coût employeur').ok,true);
 assert.equal(calculate({gross:2500,employer:750,cost:3100}).checks.find(c=>c.title==='Coût employeur').ok,false);
 assert.equal(calculate({gross:2500,employee:3000}).checks.find(c=>c.title==='Cotisations salariales inhabituelles').ok,false);
});
