import test from 'node:test';
import assert from 'node:assert/strict';
import {offer,purchasingTime,lineChecks,explainChange} from '../src/review.js';
import {compareMonths} from '../src/advanced.js';

test('primes annuelles comptées une fois, comparatif horaire distinct du mensuel',()=>{
 const a=offer(2500,151.67,20,1200),b=offer(2700,169,20,0);
 assert.equal(a.year,24960);
 assert.ok(a.month<b.month&&a.hour>b.hour);
 assert.equal(offer(2000,0,20,0),null);
 assert.equal(offer(2000,150,100,0),null);
 assert.equal(offer(2000,150,15,null),null);
});
test('durée sans arrondi intermédiaire et saisies incomplètes',()=>{
 assert.equal(purchasingTime(1890,151.67,1200,7).minutes,5778);
 assert.equal(purchasingTime(0,151,1,7),null);
 assert.equal(purchasingTime(1700,null,1,7),null);
 assert.equal(purchasingTime(1700,151,10,25),null);
});
test('écarts des lignes reconnues uniquement',()=>{
 const row={title:'Retraite',detail:['Base : 2500','Taux salarié : 6,9 %','Part salarié : -170']};
 assert.equal(lineChecks([row])[0].ok,false);
 row.detail[2]='Part salarié : -172,50';
 assert.equal(lineChecks([row])[0].ok,true);
 assert.deepEqual(lineChecks([{title:'Autre'}]),[]);
});
test('effets signés, écart inexpliqué et montants manquants',()=>{
 const a={gross:2500,employee:500,adjustments:0,tax:100,after:1900};
 const b={gross:2700,employee:540,adjustments:30,tax:110,after:2080};
 const result=explainChange(compareMonths(a,b));
 assert.match(result,/180,00.*de plus/);
 assert.match(result,/Cotisations salariales en hausse.*−40,00/);
 assert.match(explainChange(compareMonths(b,a)),/180,00.*de moins/);
 assert.match(explainChange(compareMonths(a,{...b,after:2045})),/Écart non expliqué/);
 assert.match(explainChange(compareMonths(a,{...b,tax:null})),/partielle/);
 assert.match(explainChange(compareMonths(a,{})),/Renseignez/);
});
