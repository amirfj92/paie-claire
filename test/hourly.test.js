import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hourlyBreakdown,convertSalary,overtime} from '../src/hourly.js';

test('moyennes brutes, nettes et taux contractuel distingués',()=>{
 const h=hourlyBreakdown({gross:2400,employee:480,hours:160,hourly:12,before:2000,after:1900,adjustments:80});
 assert.equal(h.contract,12);assert.equal(h.gross,15);assert.equal(h.netBefore,12.5);assert.equal(h.netAfter,11.875);assert.equal(h.netWithoutAdjustments,12);assert.ok(Math.abs(h.estimatedContractNet-9.6)<1e-10);
});
test('aucune moyenne inventée ou division par zéro',()=>{
 const h=hourlyBreakdown({gross:2400,hours:0,employee:480});
 assert.equal(h.gross,null);assert.equal(h.netBefore,null);assert.equal(h.estimatedContractNet,null);assert.equal(hourlyBreakdown({gross:2400,employee:2500,hourly:12}).estimatedContractNet,null);
});
test('simulation brut net et net brut sur les trois périodes',()=>{
 const r=convertSalary({amount:2500,direction:'gross',period:'month',hours:160,rate:20});
 assert.equal(r.net.month,2000);assert.equal(r.net.hour,12.5);assert.equal(r.net.year,24000);
 const a=convertSalary({amount:12.5,direction:'net',period:'hour',hours:160,rate:20});
 assert.equal(a.gross.month,2500);assert.equal(a.gross.year,30000);
 const b=convertSalary({amount:24000,direction:'net',period:'year',hours:160,rate:20});assert.equal(b.gross.month,2500);
});
test('simulation refuse valeurs incohérentes et accepte zéro',()=>{
 const base={amount:2000,direction:'gross',period:'month',hours:160,rate:20};
 for(const edit of [{rate:100},{hours:0},{amount:-10},{rate:-1},{direction:'?'}])assert.equal(convertSalary({...base,...edit}),null);
 assert.equal(convertSalary({...base,amount:0}).net.hour,0);
});
test('majoration saisie et net indicatif',()=>{
 assert.deepEqual(overtime({hourly:20,hours:3,bonus:25,rate:20}),{grossHourly:25,gross:75,net:60});
 assert.equal(overtime({hourly:20,hours:3,bonus:null,rate:20}),null);
});
test('base et durée hebdo explicite : taux normal estimé, pas heures payées inventées',()=>{
 const h=hourlyBreakdown({gross:2700,employee:500},'Salaire de base 2000,00\nDurée hebdo.contr. : 35,00');
 assert.ok(Math.abs(h.contract-2000/(35*52/12))<1e-10);
 assert.match(h.contractSource,/Estimation/);
 assert.equal(h.hours,null);assert.equal(h.netAfter,null);
 assert.equal(hourlyBreakdown({gross:2700},'Salaire de base 2000,00').contract,null);
 assert.equal(hourlyBreakdown({gross:2700},'Salaire de base 2000,00\nSalaire de base 1800,00\nDurée hebdo.contr. : 35,00').contract,null);
 const verified=hourlyBreakdown({},'Salaire de base 100,00 15,00 1500,00');
 assert.equal(verified.contract,15);assert.equal(verified.hours,null);
 assert.equal(hourlyBreakdown({},'Salaire de base 100,00 15,00 1800,00').contract,null);
});
test('taux sans nature brut/net dans en-tête contractuel : affiché mais jamais utilisé pour calculer',()=>{
 const h=hourlyBreakdown({gross:2000,employee:400},'Taux horaire : 15,1500 Durée hebdo.contr.: 35,00');
 assert.deepEqual(h.printed,{rate:15.15,weekly:35});
 assert.equal(h.contract,null);assert.equal(h.estimatedContractNet,null);assert.equal(h.hours,null);
 assert.equal(hourlyBreakdown({},'Taux horaire : 15,1500').printed,null);
});
test('en-tête à zéro : estimation base / durée contractuelle explicite, sans heures payées',()=>{
 const h=hourlyBreakdown({gross:2500,employee:500},'Taux horaire : 0,0000 Durée hebdo.contr.: 35,00\nSalaire de base 2000,00 1 Nov');
 assert.ok(Math.abs(h.contract-2000/(35*52/12))<1e-10);
 assert.match(h.contractSource,/zéro/);
 assert.equal(h.hours,null);assert.equal(h.netAfter,null);
 const conflict=hourlyBreakdown({},'Taux horaire : 19,0000 Durée hebdo.contr.: 35,00\nSalaire de base 2000,00');
 assert.equal(conflict.contract,null);assert.equal(conflict.printed.rate,19);
});
