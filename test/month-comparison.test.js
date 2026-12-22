import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectedPayMonth,captureLines,compareLines,renderMonthComparison} from '../src/month-comparison.js';
const row=(line,val,domain='brut')=>({line,detail:['Effet sur le '+domain+' : '+val.toFixed(2).replace('.',',')+' €']});
test('periods explicit, valid, unambiguous: payment date and cross-month ignored',()=>{
 assert.equal(detectedPayMonth('Période de paie : du 01/11/2026 au 30/11/2026\nVirement 02/12/2026'),'2026-11');
 assert.equal(detectedPayMonth('Période : du 16/11/2026 au 15/12/2026'),null);
 assert.equal(detectedPayMonth('Date de paiement 01/11/2026'),null);
 assert.equal(detectedPayMonth('Période de paie : du 01/02/2026 au 31/02/2026'),null);
 assert.equal(detectedPayMonth('Période de paie : du 01/11/2026 au 30/11/2026\nPériode de paie : du 01/12/2026 au 31/12/2026'),null);
});
test('matched private sector rows: base, premium, absence, overtime, transport; no additive overclaim',()=>{
 const a=captureLines([row('SALAIRE DE BASE 2000,00',2000),row('PRIME DE NUIT 50,00',50),row('HEURES SUPPLEMENTAIRES 30,00',30),row('ABSENCE 0,00',0),row('PANIER 50,00',50,'net')]);
 const b=captureLines([row('SALAIRE DE BASE 2100,00',2100),row('PRIME DE NUIT 75,00',75),row('HEURES SUPPLEMENTAIRES 25,00',25),row('ABSENCE -100,00',-100),row('PANIER 60,00',60,'net')]);
 const c=compareLines(a,b);assert.equal(c.changes.length,5);assert.equal(c.unmatched,0);
 assert.ok(c.changes.some(x=>x.cat==='Absence'&&x.value===-100));assert.ok(c.changes.some(x=>x.domain==='net'&&x.value===10));
});
test('public and interim: classify explicit matched lines, omit missing as zero and label changes',()=>{
 const a=captureLines([row('TRAITEMENT BRUT 2000,00',2000),row('INDEMNITE DE RESIDENCE 25,00',25),row('INDEM. FIN MISSION 70,00',70)]);
 const b=captureLines([row('TRAITEMENT BRUT 2100,00',2100),row('INDEM. RESIDENCE 28,00',28)]);
 const c=compareLines(a,b);assert.deepEqual(c.changes.map(x=>x.value),[100]);assert.equal(c.unmatched,3);
});
test('duplicates, cumulative lines, reminders, unexplained lines not compared',()=>{
 const a=captureLines([row('PRIME DE NUIT 10,00',10),row('PRIME DE NUIT 20,00',20),row('RAP 202610 PRIME 10,00',10),row('PRIME ANNUELLE 100,00',100),row('INCONNU 1,00',1)]);
 const b=captureLines([row('PRIME DE NUIT 40,00',40)]);
 assert.equal(a.excluded,5);assert.equal(compareLines(a,b).changes.length,0);
});
test('partial net comparison still reports known components and non-comparables',()=>{
 const html=renderMonthComparison({month:'2026-01',values:{gross:2000,employee:400,after:1600}},{month:'2026-02',values:{gross:2200,employee:440,after:1740}});
 assert.match(html,/Explication partielle/);assert.match(html,/Variation du brut/);assert.match(html,/Cotisations salariales/i);assert.match(html,/pas les virements/);assert.doesNotMatch(html,/se réconcilient/);
 const missing=renderMonthComparison({month:'2026-01',values:{gross:2000}},{month:'2026-02',values:{gross:2200}});
 assert.match(missing,/Variation du net non calculable/);assert.match(missing,/Variation du brut/);
});
