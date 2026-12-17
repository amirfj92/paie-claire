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
