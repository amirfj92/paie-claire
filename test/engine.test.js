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

test('intérim synthétique : footer de période et net séparé, indemnité kilométrique',()=>{
 const fake=`Eléments du revenu Base Taux Gains Retenues
001 HEURES NORMALES 80,00 15,00 1200,00
390 INDEMN. FIN MISSION 1200,00 10,00 120,00
Total Brut 1320,00
502 INDEMNITE KMS 4,00 10,00 40,00
Cotisations et contributions sociales Base Taux salarial Part salarié Part employeur
Total des cotisations et contributions 250,00 300,00
NET A PAYER AVANT IMPOT SUR LE REVENU 1110,00
Impôt sur le revenu Taux Période Cumul
Impôt sur le revenu prélevé à la source 2,000 22,00 44,00
BRUT Cotisations Val. hrs. sup. IMPOSABLE Non soumis A déduire GAINS RETENUES Total Employeur
Pér 1320,00 220,00 1100,00 40,00 1360,00 250,00 1620,00
Cum 2640,00 440,00 2200,00 80,00
Heures N E T A P A Y E R Allègements Employeur
80,00 25,00
80,00 1088,00`;
 const r=extract(fake);
 assert.deepEqual(r.values,{gross:1320,before:1110,employee:250,employer:300,tax:22,taxRate:2,taxable:1100,cost:1620,hours:80,hourly:15,after:1088,adjustments:40});
 assert.ok(calculate(r.values).checks.every(c=>c.ok));
 assert.ok(r.recognized.some(x=>x.title==='Indemnité de fin de mission'&&x.detail));
});
test('deux pages synthétiques : net et coût séparés, allègements et compteurs',()=>{
 const fake=`Éléments de revenu brut Quantité Valeur unitaire Montant Part employeur
Salaire mensuel 2100,00
EV Prime d’habillage 100,00 0,200 20,00
Salaire brut 2120,00
Cotisations et contributions sociales Base Taux salarial Part salarié Part employeur
TOTAL DES COTISATIONS ET CONTRIBUTIONS -420,00 -1000,00
NET SOCIAL 1700,00
Autres éléments de paie Quantité Valeur unitaire Montant Part employeur
Heures travaillées 150,00
EV Ind. de nettoyage 1,00 10,000 10,00
EV Indemnité panier 10,00 5,000 50,00
EV Cpt théo modul 200,00 1,000 200,00
Totaux Brut Net Impos. Av. Nat.
Mensuel
Net à payer avant impôt sur le revenu 1760,00
Impôt sur le revenu Base Taux Montant
Impôt sur le revenu prélevé à la source - Taux personnalisé 1750,00 4,00 -70,00
Net payé en euros
1690,00
Allègement de
cotisations employeur 400,00
Total versé par
l'employeur 2720,00
Totaux Brut Net Impos. Av. Nat.
Mensuel 2120,00 1750,00
Cumul Annuel 4240,00 3500,00`;
 const r=extract(fake);
 assert.deepEqual(r.values,{gross:2120,before:1760,social:1700,employee:420,employer:600,tax:70,taxRate:4,taxable:1750,hours:150,after:1690,cost:2720,adjustments:60});
 assert.ok(calculate(r.values).checks.every(c=>c.ok));
});
test('format synthétique à décimales au point : taux, heures, coût et net',()=>{
 const fake=`Eléments de paie Base Taux A déduire A payer Charges patronales
Salaire de base 100.00 15.0000 1 500.00
Absence pour entrée/sortie - 20.00 15.0000 300.00
Salaire brut 1200.00
Santé
CSG déduct. de l'impôt sur le revenu 1200.00 6.8000 81.60
Total des cotisations et contributions 240.00 300.00
Indemnité de panier de jour 5.00 4.0000 20.00
Indemnité d'entretien des tenues 10.00
Réintégration fiscale 12.00
Montant net social 960.00
Net à payer avant impôt sur le revenu 990.00
Impôt sur le revenu prélevé à la source - PAS 1000.00 2.0000 20.00
Net payé 970.00
Heures Heures suppl. Brut Plafond S.S. Net imposable Ch. patronales Coût Global Total versé Allègements
Mensuel 80.00 1200.00 1500.00 1000.00 300.00 1530.00 1500.00 100.00
Annuel 80.00 1200.00 1500.00 1000.00 300.00 1530.00 1500.00 100.00
Net payé : 970.00 euros`;
 const r=extract(fake);
 assert.deepEqual(r.values,{gross:1200,before:990,social:960,employee:240,employer:300,tax:20,taxRate:2,taxable:1000,hours:80,hourly:15,cost:1500,after:970,adjustments:30});
 assert.ok(calculate(r.values).checks.every(c=>c.ok));
 assert.ok(r.recognized.some(x=>x.detail?.some(d=>d.startsWith('Effet sur le brut : -')||d.startsWith('Effet sur le brut : −'))));
});

test('bulletin public synthétique : deuxième OCR du récapitulatif, pas de cumul',async()=>{
 const {needsPublicTableOCR,mergePublicTableOCR}=await import('../src/engine.js');
 const fake=`Codes Rubriques Activités Date Nombre ou Taux Montants Part patronale
TR0 TRAITEMENT BRUT 2000,00
IRF INDEM. RESIDENCE 60,00
UM6 VIEILLESSE 2060,00 0,400 8,24 2,020 41,61
UIA IRCANTEC TR A 2060,00 2,800 57,68 4,200 86,52
— Congés acquis : Net à payer avant PAS : 1660,00
== Congés pris : Assiette PAS : 1700,00
= Solde congés : Taux PAS : 2,00
— Montant PAS : 34,00
= Net à payer : 1626,00
— Montant net social : 1660,00
Brut Cot. sociales Brut fiscal Net imposable Charges employeur Nb. heures`;
 assert.equal(needsPublicTableOCR(fake),true);
 assert.equal(extract(fake).values.gross,undefined);
 const table='| | Mois 2060,00 400,00 2060,00 1700,00 700,00 | 150,00\nAn 4120,00 800,00 4120,00 3400,00 1400,00 300,00';
 const result=extract(mergePublicTableOCR(fake,table));
 assert.deepEqual(result.values,{gross:2060,employee:400,taxable:1700,employer:700,hours:150,before:1660,after:1626,social:1660,tax:34,taxRate:2});
 assert.ok(result.recognized.some(r=>r.title.startsWith('Ircantec')&&r.detail));
 assert.ok(calculate(result.values).checks.every(c=>c.ok));
 const bad=extract(mergePublicTableOCR(fake,table.replace('400,00','900,00')));
 assert.equal(bad.values.gross,undefined);
 assert.equal(needsPublicTableOCR(mergePublicTableOCR(fake,table)),false);
});
test('effacement des traits longs du tableau OCR, sans supprimer les petits caractères',async()=>{
 const {eraseGridPixels}=await import('../src/ocr-grid.js');
 const w=200,h=120,a=new Uint8ClampedArray(w*h*4).fill(255);
 const black=(x,y)=>{const i=(y*w+x)*4;a[i]=a[i+1]=a[i+2]=0;};
 for(let x=10;x<190;x++)black(x,30);
 for(let y=10;y<100;y++)black(15,y);
 for(let y=60;y<64;y++)for(let x=100;x<104;x++)black(x,y);
 eraseGridPixels(a,w,h);
 assert.equal(a[(30*w+50)*4],255);assert.equal(a[(50*w+15)*4],255);assert.equal(a[(61*w+101)*4],0);
});
