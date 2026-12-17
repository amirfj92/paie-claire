import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseNumber,extract,calculate} from '../src/engine.js';
test('formats français et zéro',()=>{assert.equal(parseNumber('1 234,56'),1234.56);assert.equal(parseNumber('0'),0);assert.equal(parseNumber(''),null);assert.equal(parseNumber('abc'),null);});
test('extrait les différents nets sans confondre',()=>{const r=extract('Salaire brut 2 500,00\nNet à payer avant impôt 2 000,00\nNet à payer 1 890,00\nNet imposable 2 200,00\nMontant net social 2 000,00');assert.deepEqual(r.values,{gross:2500,before:2000,after:1890,taxable:2200,social:2000});});
test('aucun montant inventé dans une ligne multicolonne ou cumul',()=>{const r=extract('Net imposable 2200,00 24000,00\nTotal brut annuel 26000,00\nNet à payer 1800,00\nNet à payer 1900,00');assert.deepEqual(r.values,{});});
test('calcul cohérent et anomalie non concluante',()=>{const r=calculate({gross:2500,before:2000,tax:110,after:1890,taxable:2200,taxRate:5,employee:500,hours:151.67});assert.equal(r.checks.length,3);assert.ok(r.checks.every(c=>c.ok));assert.equal(calculate({before:2000,tax:100,after:1800}).checks[0].ok,false);});
test('informations manquantes pas de calcul fantôme',()=>{assert.deepEqual(calculate({gross:1000,after:null}),{checks:[],metrics:[]});});
test('le taux de prélèvement est reconnu sans être pris pour un montant',()=>{assert.equal(extract('Taux de prélèvement 5,00\nPrélèvement à la source 110,00').values.taxRate,5);});
