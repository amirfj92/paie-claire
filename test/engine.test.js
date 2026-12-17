import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseNumber,extract,calculate} from '../src/engine.js';
test('formats français et zéro',()=>{assert.equal(parseNumber('1 234,56'),1234.56);assert.equal(parseNumber('0'),0);assert.equal(parseNumber(''),null);assert.equal(parseNumber('abc'),null);});
test('extrait les différents nets sans confondre',()=>{const r=extract('Salaire brut 2 500,00\nNet à payer avant impôt 2 000,00\nNet à payer 1 890,00\nNet imposable 2 200,00\nMontant net social 2 000,00');assert.deepEqual(r.values,{gross:2500,before:2000,after:1890,taxable:2200,social:2000});});
test('aucun montant inventé dans une ligne multicolonne ou cumul',()=>{const r=extract('Net imposable 2200,00 24000,00\nTotal brut annuel 26000,00\nNet à payer 1800,00\nNet à payer 1900,00');assert.deepEqual(r.values,{});});
test('calcul cohérent et anomalie non concluante',()=>{const r=calculate({gross:2500,before:2000,tax:110,after:1890,taxable:2200,taxRate:5,employee:500,hours:151.67});assert.equal(r.checks.length,3);assert.ok(r.checks.every(c=>c.ok));assert.equal(calculate({before:2000,tax:100,after:1800}).checks[0].ok,false);});
test('informations manquantes pas de calcul fantôme',()=>{assert.deepEqual(calculate({gross:1000,after:null}),{checks:[],metrics:[]});});
test('le taux de prélèvement est reconnu sans être pris pour un montant',()=>{assert.equal(extract('Taux de prélèvement 5,00\nPrélèvement à la source 110,00').values.taxRate,5);});

test('bulletin synthétique à colonnes : cumul, calendrier, cotisations et ajustements',()=>{
 const fake=`ELEMENTS DE REVENU BRUT Quantité Montant Employeur
SALAIRE DE BASE 2100,00 02 Fév
RAP 202601 PRIME HABILLAGE 10,00 2,000 20,00 03 Fév
SALAIRE BRUT 2120,00 04 Fév
SALAIRE BRUT SOUMIS À COTISATION 2120,00 05 Fév
MONTANT BRUT 2120,00 06 Fév
COTISATIONS ET CONTRIBUTIONS SOCIALES OBLIGATOIRES Base Taux Salarié Employeur
Sécurité Sociale Vieillesse plafonnée 2120,00 6,900 -146,28 170,00 10 Fév
TOTAL DES COTISATIONS ET CONTRIBUTIONS OBLIGATOIRES -420,00 900,00
EXONERATIONS ET ALLEGEMENTS DES COTISATIONS 0,00 -300,00
MONTANT NET SOCIAL Montant
MONTANT NET SOCIAL 1700,00
REMBOURSEMENTS ET DEDUCTIONS DIVERSES Base Taux Salarié Employeur
RAP 202601 IND DE TRANSPORT 60,00
RAP 202601 PANIER 10,00 5,000 50,00
MONTANT NET A PAYER AVANT IMPOT SUR LE REVENU 1810,00
IMPOT SUR LE REVENU Base Taux Montant Cumul annuel
Montant net Imposable 0,00 0,000 1780,00 3560,00
IMPOT SUR LE REVENU PRELEVE A LA SOURCE 1780,00 5,000 89,00 178,00
MONTANT NET A PAYER (en Euros) 1721,00
Total versé par l'employeur 2720,00
DU MOIS CUMULE DU MOIS CUMULE
BRUT 2120,00 4240,00 COTISATIONS SALARIALES 420,00 840,00
COTISATIONS PATRONALES 600,00 1200,00`;
 const r=extract(fake);
 assert.deepEqual(r.values,{gross:2120,before:1810,after:1721,social:1700,cost:2720,taxable:1780,tax:89,taxRate:5,employee:420,employer:600,adjustments:110});
 assert.ok(r.recognized.some(x=>x.detail?.includes('Part salarié : −146,28 €')||x.detail?.some(d=>d.startsWith('Part salarié :'))));
 assert.ok(calculate(r.values).checks.every(c=>c.ok));
 const unknown=extract(fake.replace('RAP 202601 PANIER 10,00 5,000 50,00','Autre élément 50,00'));
 assert.equal(unknown.values.adjustments,undefined);
});
