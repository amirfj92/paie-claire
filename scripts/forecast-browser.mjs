import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const url=process.env.FORECAST_URL||'http://127.0.0.1:8765/';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
// PDF texte minimal et synthétique, jamais un bulletin réel.
function pdfText(text){const stream='BT /F1 9 Tf 35 790 Td '+text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').split('\n').map((line,i)=>(i?'0 -20 Td ':'')+'('+line.replace(/[()\\]/g,'\\$&')+') Tj').join(' ')+' ET';
const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream'];
let pdf='%PDF-1.4\n';const offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n';}const xref=Buffer.byteLength(pdf);pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return Buffer.from(pdf);}
const pdf=pdfText('PLANNING FICTIF - novembre 2026\n8 heures de nuit, prime unitaire 3,75 EUR');
const slip=pdfText(`Periode de paie : du 01/11/2026 au 30/11/2026
Duree hebdo.contr. : 35,00
IDCC 1351 Emploi : agent de surete aeroportuaire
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
RAP 202610 IND DE TRANSPORT 30,00
MONTANT NET A PAYER AVANT IMPOT SUR LE REVENU 1700,00
IMPOT SUR LE REVENU Base Taux Montant Cumul annuel
IMPOT SUR LE REVENU PRELEVE A LA SOURCE 1700,00 0,000 0,00 0,00
MONTANT NET A PAYER (en Euros) 1700,00
DU MOIS CUMULE DU MOIS CUMULE
COTISATIONS SALARIALES 400,00 800,00
COTISATIONS PATRONALES 900,00 1800,00`);

const wrong=pdfText(`Sem Jour Date Horaire Abs Affectation Duree
49 mar 01-decembre 06:00-14:00
mer 02-decembre OFF`);
const prepay=pdfText(`01/11/2026 AU 30/11/2026
Date Prev HPRE Vac HW
06/11/2026 05:00 10:00 05:00 10:00 5
08/11/2026 08:00 12:00 08:00 12:00 4
09/11/2026 08:00 10:00 08:00 10:00 2
2 SUSP`);
for(const width of [320,390,1280]){
 const context=await browser.newContext({viewport:{width,height:844},hasTouch:width<500,isMobile:width<500,locale:'fr-FR'});
 const page=await context.newPage();const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))external.push(r.url())});
 const step=i=>page.locator('#forecast .fc-steps button').nth(i).click();
 const expectStep=async i=>{for(let j=0;j<3;j++)assert.equal(await page.locator('#fc-step-'+j).isVisible(),i===j);};
 await page.goto(url);await page.getByRole('link',{name:'Prévoir ma paie →'}).click();await page.locator('#forecast').waitFor({state:'visible'});await expectStep(0);assert.equal(await page.locator('#advanced .switches').isVisible(),false);
 await page.locator('#fc-demo').click();await expectStep(2);assert.match(await page.locator('#fc-result').innerText(),/1[\s\u202f]715,70/);
 await page.getByText('Voir le détail du calcul',{exact:true}).click();assert.match(await page.locator('#fc-result').innerText(),/2027-01/);
 await page.getByText('Comparer au salaire réellement reçu',{exact:true}).click();await page.locator('#fc-actual-month').fill('2026-12');await page.locator('#fc-actual').fill('1730');await page.locator('#fc-compare').click();assert.match(await page.locator('#fc-difference').innerText(),/14,30/);
 await page.locator('#fc-reset').click();await expectStep(0);assert.equal(await page.locator('#fc-base').inputValue(),'');
 const chooser=page.waitForEvent('filechooser');await page.locator('#fc-import-slip').click();await (await chooser).setFiles({name:'bulletin-fictif-novembre.pdf',mimeType:'application/pdf',buffer:slip});
 await page.locator('#analyze').waitFor({state:'visible'});assert.equal(await page.locator('#gross').inputValue(),'2020');assert.equal(await page.locator('#employee').inputValue(),'400');assert.equal(await page.locator('#tax').inputValue(),'0');
 await page.locator('#analyze').click();await page.locator('#forecast').waitFor({state:'visible'});assert.equal(await page.locator('#fc-base').inputValue(),'2000');assert.equal(await page.locator('#fc-tax').inputValue(),'0');assert.match(await page.locator('#fc-rate').inputValue(),/19.8020/);assert.equal(await page.locator('#fc-reference-month').inputValue(),'2026-11');
 await page.locator('#fc-month').fill('2026-12');await step(1);await expectStep(1);assert.match(await page.locator('#fs-expected').innerText(),/2026-11/);
 await page.locator('#fc-pdf').setInputFiles({name:'planning-fictif-decembre-2026.pdf',mimeType:'application/pdf',buffer:wrong});
 await page.waitForFunction(()=>document.querySelector('#fs-status').textContent.includes('2027-01'));assert.equal(await page.locator('#fs-apply').isDisabled(),true);
 await page.locator('#fc-pdf').setInputFiles({name:'prepaie-fictive-2026-11.pdf',mimeType:'application/pdf',buffer:prepay});
 await page.waitForFunction(()=>document.querySelector('#fc-result').textContent.includes('PRÉVISION AUTOMATIQUE'));await expectStep(2);
 assert.match(await page.locator('#fs-detected').innerText(),/2026-11/);
 assert.equal(await page.locator('#fs-profile').inputValue(),'airport');
 assert.equal(await page.locator('#fs-sunday').inputValue(),'50');assert.equal(await page.locator('#fs-night').inputValue(),'25');
 assert.equal(await page.locator('#fs-dress').inputValue(),'2');assert.equal(await page.locator('#fs-meal').inputValue(),'5');assert.equal(await page.locator('#fs-transport').inputValue(),'30');
 assert.equal(await page.locator('#fc-rows fieldset').count(),6);
 assert.equal(await page.locator('#fc-confirm').isChecked(),false);
 await step(1);await page.locator('#fs-apply').click();await expectStep(2);assert.equal(await page.locator('#fc-rows fieldset').count(),6);
 await page.getByText('Voir le détail du calcul',{exact:true}).click();assert.match(await page.locator('#fc-result').innerText(),/Variables comptées \(6\)/);

 await step(1);const attendance=pdfText(`Feuille de presence
Date Entree Sortie Pause Duree Signature
06/11/2026 05:00 10:00 00:00 05:00 signe
08/11/2026 08:00 12:00 00:00 04:00 signe`);
 await page.locator('#fc-pdf').setInputFiles({name:'presence-fictive-2026-11.pdf',mimeType:'application/pdf',buffer:attendance});await page.waitForFunction(()=>document.querySelector('#fs-detected').textContent.includes('Feuille de présence'));await expectStep(2);
 assert.equal(await page.locator('#fc-rows fieldset').count(),5);
 await step(0);const monthControl=page.locator('#fc-month').locator('..');await monthControl.getByRole('button',{name:'Mois suivant'}).click();assert.equal(await page.locator('#fc-month').inputValue(),'2027-01');await monthControl.getByRole('button',{name:'Mois précédent'}).click();assert.equal(await page.locator('#fc-month').inputValue(),'2026-12');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 await page.reload();await page.locator('#forecast').waitFor({state:'visible'});assert.equal(await page.locator('#fc-base').inputValue(),'');assert.equal(await page.locator('#fc-rows fieldset').count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS',width,'automatic convention, two PDFs, mismatched month warning, provisional result, reset; no external requests');await context.close();
}
await browser.close();
