import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const url=process.env.COMPARISON_URL||'http://127.0.0.1:8790/';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
function pdfText(text){const stream='BT /F1 9 Tf 35 790 Td '+text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').split('\n').map((line,i)=>(i?'0 -20 Td ':'')+'('+line.replace(/[()\\]/g,'\\$&')+') Tj').join(' ')+' ET';
const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream'];
let pdf='%PDF-1.4\n';const offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n';}const xref=Buffer.byteLength(pdf);pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return Buffer.from(pdf);}
const slip=(period,base,prime,gross,cot,before,tax,after)=>pdfText(`BULLETIN FICTIF
${period}
ELEMENTS DE REVENU BRUT Quantité Valeur unitaire Montant Employeur
SALAIRE DE BASE ${base}
PRIME DE NUIT ${prime}
MONTANT BRUT ${gross}
COTISATIONS ET CONTRIBUTIONS SOCIALES OBLIGATOIRES Base Taux Salarié Employeur
MONTANT NET SOCIAL ${before}
MONTANT NET A PAYER AVANT IMPOT SUR LE REVENU ${before}
IMPOT SUR LE REVENU Base Taux Montant Cumul annuel
IMPOT SUR LE REVENU PRELEVE A LA SOURCE ${before} 5,00 ${tax} 0,00
MONTANT NET A PAYER (en Euros) ${after}
DU MOIS CUMULE DU MOIS CUMULE
COTISATIONS SALARIALES ${cot} 1000,00
COTISATIONS PATRONALES 800,00 1600,00
Total ajustements nets 0,00`);
const a=slip('Periode de paie du 01/12/2026 au 31/12/2026','2000,00','50,00','2050,00','400,00','1650,00','82,50','1567,50');
const b=slip('Periode de paie du 01/01/2027 au 31/01/2027','2100,00','100,00','2200,00','440,00','1760,00','88,00','1672,00');
const c=slip('Date de paiement 01/02/2027','2100,00','100,00','2200,00','440,00','1760,00','88,00','1672,00');
for(const width of [320,390,1280]){
 const context=await browser.newContext({viewport:{width,height:844},hasTouch:width<500,isMobile:width<500,locale:'fr-FR'});
 const page=await context.newPage();const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))external.push(r.url())});
 const importSlip=async(buffer,expected)=>{
  const chooser=page.waitForEvent('filechooser');await page.locator('#compare-import').click();await (await chooser).setFiles({name:'bulletin-fictif.pdf',mimeType:'application/pdf',buffer});
  await page.locator('#analyze-quick').waitFor({state:'visible'});await page.locator('#analyze-quick').click();
  await page.locator('#save-month').waitFor({state:'visible'});
  assert.equal(await page.locator('#save-month').inputValue(),expected);
 };
 await page.goto(url+'#comparison');
 await importSlip(a,'2026-12');
 await page.locator('#save-month-next').click();assert.equal(await page.locator('#save-month').inputValue(),'2027-01');
 await page.locator('#save-month-prev').click();assert.equal(await page.locator('#save-month').inputValue(),'2026-12');
 await page.locator('#save-month').fill('2026-13');await page.locator('#save-month-btn').click();assert.match(await page.locator('#month-status').innerText(),/AAAA-MM/);
 await page.locator('#save-month').fill('2026-12');await page.locator('#save-month-btn').click();
 assert.equal(await page.locator('#month-list .month-row').count(),1);
 await page.locator('#save-month-btn').click();assert.match(await page.locator('#month-status').innerText(),/déjà présent/);
 await importSlip(b,'2027-01');await page.locator('#save-month-btn').click();
 await page.locator('.month-summary').waitFor();
 assert.match(await page.locator('.month-summary').innerText(),/104,50/);
 assert.match(await page.locator('.month-summary').innerText(),/Prime de nuit/);
 assert.match(await page.locator('.month-summary').innerText(),/ne pas les additionner/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 await importSlip(c,'');await page.locator('#save-month-btn').click();assert.match(await page.locator('#month-status').innerText(),/AAAA-MM/);
 assert.equal(await page.locator('#month-list .month-row').count(),2);
 await page.locator('#demo-months').click();assert.match(await page.locator('#month-status').innerText(),/Retirez/);
 await page.reload();await page.locator('#compare-import').waitFor();assert.equal(await page.locator('#month-list .month-row').count(),0);
 await page.locator('#demo-months').click();assert.match(await page.locator('.month-summary').innerText(),/EXEMPLE FICTIF/);
 await importSlip(a,'2026-12');await page.locator('#save-month-btn').click();assert.match(await page.locator('#month-status').innerText(),/doivent rester séparés/);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS',width,'2 PDFs, diff+prime, month rollover/reject, absent period, demo separation, reload, no external requests');await context.close();
}
await browser.close();
