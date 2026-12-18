import test from 'node:test';
import assert from 'node:assert/strict';
import {trend,csv} from '../src/insights.js';
const entries=[{month:'2026-03',values:{after:1000.5}},{month:'2026-02',values:{after:null}},{month:'2026-01',values:{after:0}},{month:'2025-12',values:{after:100}}];
test('moyenne sur mois connus dont zéro, tri chronologique',()=>{
 const t=trend(entries,'2026');assert.equal(t.average,500.25);assert.equal(t.rows[0].month,'2026-01');assert.equal(trend(entries,'2024').average,null);
});
test('CSV annuel français sans texte du bulletin ni valeur inventée',()=>{
 const file=csv([...entries,{month:'2026-04',values:{raw:'privé',gross:'=1+1'}}],'2026');
 assert.match(file,/1000,5/);assert.doesNotMatch(file,/2025|privé|null|=1/);assert.equal(file.split('\r\n').length,5);
});
