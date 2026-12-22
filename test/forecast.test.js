import test from 'node:test';
import assert from 'node:assert/strict';
import {forecast,referenceRates,shiftMonth,parsePlanningCSV} from '../src/forecast.js';
import {parseNumber} from '../src/engine.js';
const base={target:'2026-12',base:2100,low:20,central:21,high:22,tax:45,rows:[]};
test('variable paid in target month only, separate gross and net, explicit band',()=>{
 const rows=[{month:'2026-11',kind:'prime',quantity:8,unit:3.75,delay:1},{month:'2026-11',kind:'refund',quantity:12,unit:6.5,delay:1},{month:'2026-12',kind:'prime',quantity:6,unit:5,delay:1}];
 const r=forecast({...base,rows});
 assert.equal(r.gross,2130);assert.equal(r.adjustments,78);assert.equal(r.contributions,447.3);
 assert.equal(r.net,1715.7);assert.equal(r.min,1694.4);assert.equal(r.max,1737);
 assert.equal(r.included.length,2);assert.equal(r.excluded[0].payMonth,'2027-01');
});
test('retained absence and net deduction, gross full extra distinct',()=>{
 const row=(kind,quantity,unit)=>({month:'2026-12',kind,quantity,unit,delay:0});
 const r=forecast({...base,rows:[row('absence',2,14),row('extra',4,17.5),row('deduction',1,50)]});
 assert.equal(r.gross,2142);assert.equal(r.adjustments,-50);assert.equal(r.net,1597.18);
});
test('without unknown rates, missing values, invalid month/row, unsafe totals',()=>{
 for(const bad of [{low:null},{tax:null},{central:10},{base:null},{target:'2026-13'},{rows:[{kind:'constructor',month:'2026-12',quantity:1,unit:10,delay:0}]},{rows:[{kind:'prime',month:'2026-12',quantity:null,unit:10,delay:0}]},{rows:[{kind:'absence',month:'2026-12',quantity:100,unit:100,delay:0}]}])assert.ok(forecast({...base,...bad}).error);
 assert.equal(shiftMonth('2026-12',1),'2027-01');assert.equal(shiftMonth('2026-12',4),null);
 assert.equal(forecast({...base,low:0,central:0,high:0,tax:0}).net,2100);
});
test('rates from maximum three earlier valid months, no mixing sample/personal',()=>{
 const list=[['2026-08',1000,120],['2026-09',1000,200],['2026-10',2000,440],['2026-11',1000,210],['2026-12',1000,300],['2027-01',1000,400]].map(([month,gross,employee])=>({month,values:{gross,employee}}));
 const r=referenceRates(list,'2026-12');assert.deepEqual(r.months,['2026-11','2026-10','2026-09']);assert.equal(r.low,20);assert.equal(r.central,21);assert.equal(r.high,22);
 list[3].sample=true;assert.equal(referenceRates(list,'2026-12'),null);
});
test('CSV accepts French decimals, multiple rows, rejects malformed partially',()=>{
 const header='mois;type;quantite;montant_unitaire;decalage\n';
 const p=parsePlanningCSV(header+'2026-11;prime;8;3,75;1\n2026-11;absence;2;14;1',parseNumber);
 assert.equal(p.rows[0].unit,3.75);assert.equal(p.rows.length,2);
 for(const bad of ['2026-13;prime;8;3,75;1','2026-11;prime;8;3,75;5','2026-11;prime;;3,75;1','2026-11;other;8;3,75;1','2026-11;absence;-2;14;1'])assert.ok(parsePlanningCSV(header+'2026-11;prime;8;3,75;1\n'+bad,parseNumber).error);
});
