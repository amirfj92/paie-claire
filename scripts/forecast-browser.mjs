import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const url=process.env.FORECAST_URL||'http://127.0.0.1:8765/';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
// PDF texte minimal et synthétique, jamais un bulletin réel.
const stream='BT /F1 14 Tf 50 750 Td (PLANNING FICTIF - novembre 2026) Tj 0 -25 Td (8 heures de nuit, prime unitaire 3,75 EUR) Tj ET';
const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream'];
let pdf='%PDF-1.4\n';const offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n';}const xref=Buffer.byteLength(pdf);pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
for(const width of [320,390,1280]){
 const context=await browser.newContext({viewport:{width,height:844},hasTouch:width<500,isMobile:width<500,locale:'fr-FR'});
 const page=await context.newPage();const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.goto(url);await page.getByRole('link',{name:'Prévoir ma paie →'}).click();await page.locator('#forecast').waitFor({state:'visible'});
 await page.locator('#fc-demo').click();assert.match(await page.locator('#fc-result').innerText(),/1[\s\u202f]715,70/);
 assert.match(await page.locator('#fc-result').innerText(),/2027-01/);
 await page.locator('#fc-actual-month').fill('2026-12');await page.locator('#fc-actual').fill('1730');await page.locator('#fc-compare').click();assert.match(await page.locator('#fc-difference').innerText(),/14,30/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 await page.locator('#fc-reset').click();assert.equal(await page.locator('#fc-base').inputValue(),'');assert.equal(await page.locator('#fc-rows fieldset').count(),0);
 await page.getByText('Importer une liste CSV',{exact:true}).click();await page.locator('#fc-csv').setInputFiles({name:'fixture.csv',mimeType:'text/csv',buffer:Buffer.from('mois;type;quantite;montant_unitaire;decalage\n2026-11;prime;8;3,75;1')});await page.locator('#fc-csv-apply').click();assert.equal(await page.locator('#fc-rows fieldset').count(),1);
 await page.locator('#fc-month').fill('2026-12');await page.locator('#fc-base').fill('2100');await page.locator('#fc-low').fill('20');await page.locator('#fc-rate').fill('21');await page.locator('#fc-high').fill('22');await page.locator('#fc-tax').fill('45');await page.locator('#fc-confirm').check();await page.locator('#fc-calculate').click();assert.match(await page.locator('#fc-result').innerText(),/1[\s\u202f]637,70/);
 await page.getByText('Lire un planning ou une prépaie PDF texte',{exact:true}).click();await page.locator('#fc-pdf').setInputFiles({name:'planning-fictif.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdf)});await page.waitForFunction(()=>document.querySelector('#fc-text').value.includes('PLANNING FICTIF'));assert.match(await page.locator('#fc-text').inputValue(),/8 heures de nuit/);await page.locator('#fc-pdf-clear').click();assert.equal(await page.locator('#fc-text').inputValue(),'');
 await page.getByRole('button',{name:'Comparaison & bilan',exact:true}).click();await page.locator('#demo-months').click();await page.getByRole('button',{name:'Prévoir ma paie',exact:true}).click();await page.locator('#fc-demo').click();await page.locator('#fc-same').check();await page.locator('#fc-reference').click();assert.equal(await page.locator('#fc-rate').inputValue(),'20.0000');await page.locator('#fc-same').uncheck();assert.equal(await page.locator('#fc-rate').inputValue(),'');
 await page.reload();await page.locator('#forecast').waitFor({state:'visible'});assert.equal(await page.locator('#fc-base').inputValue(),'');assert.equal(await page.locator('#fc-rows fieldset').count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS',width,'navigation, forecast, comparison, CSV, PDF, history, reset/reload, no external requests');await context.close();
}
await browser.close();
