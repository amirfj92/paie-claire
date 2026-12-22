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

import {profileFromSlip,carryVariable} from '../src/forecast.js';
import {extract} from '../src/engine.js';
test('réutilisation du bulletin sans prendre le total brut pour le fixe',()=>{
 const raw=`Période du 01/11/2026 au 30/11/2026
ELEMENTS DE REVENU BRUT Quantité Valeur unitaire Montant Employeur
SALAIRE DE BASE 2000,00
RAP 202610 PRIME HABILLAGE 10,00 2,000 20,00
SALAIRE BRUT 2020,00
MONTANT BRUT 2020,00
COTISATIONS ET CONTRIBUTIONS SOCIALES OBLIGATOIRES Base Taux Salarié Employeur
TOTAL DES COTISATIONS ET CONTRIBUTIONS OBLIGATOIRES -400,00 900,00
MONTANT NET SOCIAL 1620,00
REMBOURSEMENTS ET DEDUCTIONS DIVERSES Base Taux Salarié Employeur
RAP 202610 PANIER 10,00 5,000 50,00
MONTANT NET A PAYER AVANT IMPOT SUR LE REVENU 1670,00
IMPOT SUR LE REVENU Base Taux Montant Cumul annuel
IMPOT SUR LE REVENU PRELEVE A LA SOURCE 1700,00 0,000 0,00 0,00
MONTANT NET A PAYER (en Euros) 1670,00
DU MOIS CUMULE DU MOIS CUMULE`;
 const r=extract(raw);
 const p=profileFromSlip({gross:2020,employee:400,tax:0},r.recognized,raw);
 assert.equal(p.base,2000);assert.equal(p.tax,0);assert.equal(p.month,'2026-11');
 assert.ok(Math.abs(p.ratio-400/2020*100)<1e-10);
 assert.equal(p.suggestions.length,2);
 const carry=carryVariable(p.suggestions[0],p.month,'2026-12');
 assert.deepEqual({month:carry.month,delay:carry.delay,unit:carry.unit},{month:'2026-11',delay:1,unit:20});
 assert.equal(carryVariable(p.suggestions[0],p.month,'2026-11'),null);
});
test('brut total et base ambigüe non repris automatiquement',()=>{
 assert.equal(profileFromSlip({gross:2500,employee:500,tax:null},[]).base,null);
 assert.equal(profileFromSlip({gross:2500},[{line:'Salaire de base 2000,00'},{line:'Salaire de base 1800,00'}]).base,null);
 assert.equal(profileFromSlip({gross:2500},[{line:'Salaire de base 151,67 15,0 3000,00'}]).base,null);
 const p=profileFromSlip({gross:2500},[{line:'Salaire de base 151,67 15,000 2275,05'}]);assert.equal(p.base,2275.05);
});
import {variablesFromSchedule} from '../src/forecast.js';
test('date de bulletin avec deux-points, durée contractuelle et variables distinctes',()=>{
 const p=profileFromSlip({gross:2020,employee:400,tax:0},[{line:'SALAIRE DE BASE 2000,00'},{line:'RAP 202610 PANIER 10,00 5,00 50,00',detail:['Effet sur le net : 50,00 €','Valeur unitaire : 5,00 €']}],'Période de paie : du 01/11/2026 au 30/11/2026\nDurée hebdo.contr. : 35,00');
 assert.equal(p.month,'2026-11');assert.equal(p.delay,1);assert.equal(p.meal,5);assert.ok(Math.abs(p.hourly-2000/(35*52/12))<1e-10);
});
test('variables horaires à partir d’une seule source, absence explicite, taux manquant refusé',()=>{
 const doc={month:'2026-11',sundayHours:4,nightHours:2,workedDays:3,absenceHours:2};
 const rates={delay:1,hourly:12,sunday:50,night:25,meal:5,dress:2,transport:30,absenceRate:12};
 const v=variablesFromSchedule(doc,rates);
 assert.equal(v.rows.length,6);assert.equal(v.payMonth,'2026-12');
 const r=forecast({target:'2026-12',base:2000,low:20,central:20,high:20,tax:0,rows:v.rows});
 assert.equal(r.gross,2012);assert.equal(r.adjustments,45);assert.equal(r.net,1654.60);
 assert.ok(variablesFromSchedule(doc,{...rates,meal:null}).error);
 assert.equal(forecast({target:'2026-11',base:2000,low:20,central:20,high:20,tax:0,rows:v.rows}).included.length,0);
});
import {detectPayrollSector} from '../src/forecast.js';
test('convention détectée, annexe seulement avec preuve métier et sécurité',()=>{
 assert.equal(detectPayrollSector('IDCC 1351 Emploi : agent de sûreté aéroportuaire').rule,'airport');
 assert.equal(detectPayrollSector('Convention collective Sécurité Classif : AEXP99 Emploi : opérateur sûreté qualifié').rule,'airport');
 assert.equal(detectPayrollSector('IDCC 1351 Agent de sécurité').rule,null);
 assert.equal(detectPayrollSector('IDCC 9999 Agent de sûreté aéroportuaire').rule,null);
 assert.equal(detectPayrollSector('IDCC 1234 Nouvelle convention').idcc,1234);
 assert.equal(detectPayrollSector('IDCC 1351 et IDCC 1234 emploi sûreté aéroportuaire').rule,null);
});
test('estimation partielle conserve tous les paramètres non identifiés',()=>{
 const p=variablesFromSchedule({month:'2026-11',sundayHours:4,nightHours:0,workedDays:2,absenceHours:0},{delay:1,hourly:12,sunday:null,night:null,meal:5,dress:null,transport:0,absenceRate:null,allowPartial:true});
 assert.equal(p.rows.length,1);assert.deepEqual(p.missing,['Dimanche — majoration','Habillage']);assert.equal(p.rows[0].unit,5);
});
