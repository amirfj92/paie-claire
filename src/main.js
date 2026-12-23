import {prefillForecast} from './forecast-ui.js';
import {lineChecks} from './review.js';

import {initNavigation,showReport,showEntry,invalidate} from './navigation.js';
import './style.css';
import './refresh.css';
import './mobile.css';
import './novafact.css';
import './report.css';
import {renderSummary,renderPrintReport} from './report.js';
import {fields,extract,calculate,money,parseNumber,norm,needsPublicTableOCR,mergePublicTableOCR} from './engine.js';
import {hourlyBreakdown,convertSalary,overtime} from './hourly.js';
import {initAdvanced,setAdvancedCurrent,resetAdvanced,openComparisonAfterImport} from './advanced-ui.js';
import {renderVisuals,renderCalculations,renderLineFormulas,checkFormula} from './visuals.js';
import {faq} from './faq.js';
import {eraseGridPixels} from './ocr-grid.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const demo=`ELEMENTS DE REVENU BRUT Quantité Valeur unitaire Montant Employeur
SALAIRE DE BASE 151,67 16,483 2500,00
SALAIRE BRUT 2500,00
MONTANT BRUT 2500,00
COTISATIONS ET CONTRIBUTIONS SOCIALES OBLIGATOIRES Base Taux Salarié Employeur
Sécurité Sociale Vieillesse plafonnée 2500,00 6,900 -172,50 213,75
CSG déductible 2456,25 6,800 -167,03 0,00
Retraite complémentaire 2500,00 3,150 -78,75 118,13
TOTAL DES COTISATIONS ET CONTRIBUTIONS OBLIGATOIRES -500,00 850,00
MONTANT NET SOCIAL 2000,00
MONTANT NET A PAYER AVANT IMPOT SUR LE REVENU 2000,00
IMPOT SUR LE REVENU Base Taux Montant Cumul annuel
Montant net imposable 0,00 0,000 2200,00 4400,00
IMPOT SUR LE REVENU PRELEVE A LA SOURCE 2200,00 5,000 110,00 220,00
MONTANT NET A PAYER (en Euros) 1890,00
Total versé par l'employeur 3350,00
DU MOIS CUMULE DU MOIS CUMULE
BRUT 2500,00 5000,00 COTISATIONS SALARIALES 500,00 1000,00
COTISATIONS PATRONALES 850,00 1700,00
Total ajustements nets 0,00
Heures rémunérées 151,67
Taux horaire brut 16,48`;
let version=0, busy=false, verifiedValues=null, recognizedRows=[];
$('fields').innerHTML=fields.map(([id,label,desc])=>`<div class="field"><label for="${id}">${label}</label><div class="unit"><input id="${id}" type="text" inputmode="decimal" placeholder="—" autocomplete="off" aria-describedby="hint-${id} found-${id}"><span>${id==='hours'?'h':id==='taxRate'?'%':'€'}</span></div><small id="hint-${id}">${desc}</small><div class="hint" id="found-${id}"></div></div>`).join('');
const status=s=>$('status').textContent=s;
let isExample=false,forecastImport=false,comparisonImport=false;
$('fields').insertAdjacentHTML('beforebegin','<section id="review-quick" class="review-quick"><div id="review-message"></div><button id="analyze-quick" class="primary" type="button">Comprendre mon salaire →</button><small>Vous pouvez aussi corriger les champs plus bas.</small></section>');
$('analyze-quick').onclick=()=>render();
function reviewQuick(values={},matches={}){
 const ambiguous=Object.keys(matches).filter(id=>!(id in values));
 const proposed=Object.keys(values).length;
 $('review-message').innerHTML=proposed||ambiguous.length?`<h3>${proposed} chiffre(s) proposé(s) à confirmer</h3>${ambiguous.length?`<p>Montants ambigus : vérifiez les lignes suivantes sur votre fiche.</p><div class="review-links">${ambiguous.map(id=>`<button type="button" class="secondary" data-review="${id}">${esc(fields.find(f=>f[0]===id)[1])} ↓</button>`).join('')}</div>`:'<p>Vérifiez les valeurs proposées ci-dessous. Laissez vide ce que vous ne connaissez pas.</p>'}`:'<h3>Renseignez les chiffres que vous connaissez</h3><p>Les montants inconnus ne bloquent pas une analyse partielle.</p>';
 $('review-message').querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{$(b.dataset.review).focus();$(b.dataset.review).scrollIntoView({block:'center'});});
}
reviewQuick();
function clearFields(){invalidate();isExample=false;$('demo-note').dataset.active='false';$('line-search').value='';$('line-count').textContent='';$('input-error').textContent='';recognizedRows=[];verifiedValues=null;reviewQuick();setAdvancedCurrent(null);$('use-payslip').disabled=true;for(const [id] of fields){$(id).value='';$('found-'+id).textContent='';$(id).removeAttribute('aria-invalid');}}
function readText(t){
 clearFields(); $('results').hidden=true;
 const {values,matches,recognized}=extract(t);recognizedRows=recognized;
 for(const [id,val] of Object.entries(values))$(id).value=String(val).replace('.',',');
 reviewQuick(values,matches);
 for(const [id,items] of Object.entries(matches)){
  $('found-'+id).textContent=(id in values?'Repéré — à confirmer : ':'Plusieurs valeurs ou cumul — choisissez le montant mensuel : ')+items.map(x=>x.line).join(' / ');
 }
 $('line-list').innerHTML=recognized.map(g=>`<details class="line"><summary>${esc(g.title)} <span>${esc(g.line)}</span></summary><p>${esc(g.explanation)}</p>${g.detail?.length?'<ul class="line-values">'+g.detail.map(d=>'<li>'+esc(d)+'</li>').join('')+'</ul>':''}${renderLineFormulas(g)}</details>`).join('');
 $('lines').hidden=!recognized.length;
 status(Object.keys(values).length+' montant(s) proposé(s). Vérifiez chaque chiffre avec votre bulletin. Les autres sont à saisir manuellement.');
}
async function load(file){
 if(file)location.hash='analyse';
 if(!file||busy)return;
 if(file.size>15*1024*1024){status('Fichier trop volumineux (15 Mo maximum).');return;}
 if(!/\.(pdf|jpg|jpeg|png|webp|bmp)$/i.test(file.name)){status('Format non accepté. Choisissez un PDF ou une image compatible.');return;}
 const token=++version; busy=true; location.hash='analyse';clearFields(); $('raw').value=''; $('results').hidden=true;$('lines').hidden=true;$('line-list').textContent='';$('file').disabled=true;
 let worker;
 const active=()=>{if(token!==version)throw Error('annulé');};
 try{
  status('Lecture du fichier dans votre navigateur…');
  const ocr=async img=>{
   active();
   if(!worker){
    const {createWorker}=await import('tesseract.js');
    worker=await createWorker('fra',1,{workerPath:new URL('./ocr/worker.min.js',location.href).href,corePath:new URL('./ocr/core',location.href).href,langPath:new URL('./ocr/lang',location.href).href,cacheMethod:'none',logger:m=>{if(token===version&&m.status==='recognizing text')status('Reconnaissance du texte : '+Math.round(m.progress*100)+' %');}});
   }
   const result=await worker.recognize(img); active();
   let text=result.data.text;
   if(needsPublicTableOCR(text)){try{
    status('Deuxième lecture du tableau récapitulatif…');
    let source=img,release=()=>{};
    if(img instanceof Blob){
     if(typeof createImageBitmap==='function'){source=await createImageBitmap(img);release=()=>source.close();}
     else {const url=URL.createObjectURL(img);source=new Image();source.src=url;try{await source.decode();}catch(e){URL.revokeObjectURL(url);throw e;}release=()=>URL.revokeObjectURL(url);}
    }
    const crop=document.createElement('canvas');
    try{
     const sw=source.width,sh=source.height,top=Math.floor(sh*.55),ch=Math.floor(sh*.93)-top,scale=Math.min(1,3200/sw);
     crop.width=Math.round(sw*scale);crop.height=Math.round(ch*scale);
     const ctx=crop.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,top,sw,ch,0,0,crop.width,crop.height);
     const pixels=ctx.getImageData(0,0,crop.width,crop.height);
     eraseGridPixels(pixels.data,crop.width,crop.height);ctx.putImageData(pixels,0,0);
     const table=await worker.recognize(crop);active();text=mergePublicTableOCR(text,table.data.text);
    }finally{crop.width=0;crop.height=0;release();}
   }catch(e){active(); /* Keep the first OCR result if a second pass is unavailable. */}}
   return text;
  };
  let content='';
  if(/\.pdf$/i.test(file.name)){
   const pdfjs=await import('pdfjs-dist');
   const {default:workerUrl}=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
   pdfjs.GlobalWorkerOptions.workerSrc=workerUrl;
   const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
   try{
    if(doc.numPages>8)throw Error('PDF limité à 8 pages.');
    for(let i=1;i<=doc.numPages;i++){
     active(); status('Lecture de la page '+i+' / '+doc.numPages+'…');
     const page=await doc.getPage(i); const tc=await page.getTextContent();
     const rows=[];
     for(const item of tc.items){if(!item.str?.trim())continue; const y=item.transform[5];let row=rows.find(r=>Math.abs(r.y-y)<3);if(!row){row={y,items:[]};rows.push(row);}row.items.push(item);}
     const txt=rows.sort((a,b)=>b.y-a.y).map(r=>r.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(x=>x.str).join(' ')).join('\n');
     if(txt.trim().length<80){const originalViewport=page.getViewport({scale:1});const viewport=page.getViewport({scale:Math.min(1.75,4000/Math.max(originalViewport.width,originalViewport.height))});const canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;content+=await ocr(canvas)+'\n';canvas.width=0;canvas.height=0;}
     else content+=txt+'\n';
    }
   }finally{await doc.destroy();}
  }else content=await ocr(file);
  active();$('raw').value=content;document.querySelector('.text-details').open=true;readText(content);showEntry();
 }catch(e){if(token===version)status('Lecture impossible : '+(e.message||'erreur inconnue')+'. Vous pouvez saisir les montants manuellement.');}
 finally{if(worker)await worker.terminate().catch(()=>{});busy=false;$('file').disabled=false;$('file').value='';}
}
$('file').onchange=e=>load(e.target.files[0]);
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag');};
$('drop').ondragleave=()=>$('drop').classList.remove('drag');
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');load(e.dataTransfer.files[0]);};
$('parse').onclick=()=>{if(busy)return;readText($('raw').value);showEntry();};
$('reset').onclick=()=>{forecastImport=false;comparisonImport=false;version++;clearFields();resetAdvanced();$('raw').value='';$('results').hidden=true;$('results').textContent='';$('lines').hidden=true;$('line-list').textContent='';$('convert-amount').value='2500';$('convert-direction').value='gross';$('convert-period').value='month';$('convert-hours').value='151,67';$('convert-rate').value='20';$('extra-hourly').value='';$('extra-hours').value='1';$('extra-bonus').value='';$('convert-rate-note').textContent='20 % est un exemple fictif modifiable, pas un taux légal.';updateConverter();status('Données effacées.');};
function hourCards(v){
 const h=hourlyBreakdown(v,$('raw').value);
 const card=(label,value,description,emphasis=false)=>`<article class="result-card ${emphasis?'highlight':''}"><span>${label}</span><strong>${Number.isFinite(value)?money(value)+' /h':'Non renseigné'}</strong><p>${description}</p></article>`;
 return `<section class="hour-section"><div class="section-title"><div><h3>Votre rémunération par heure</h3><p>${h.hours?h.hours.toLocaleString('fr-FR')+' h indiquées sur la fiche.':'Renseignez le nombre d’heures du bulletin pour calculer les moyennes.'}</p></div></div><div class="hour-grid">${card('Taux brut normal',h.contract,h.contractSource??'Taux inscrit ou calculé à partir de la base du contrat, hors majorations.')}${card('Taux net normal estimé',h.estimatedContractNet,h.rate!==null?'Estimation avant impôt, avec le taux effectif de cotisations de la fiche.':'Taux brut normal et cotisations nécessaires.')}${card('Brut moyen',h.gross,'Total brut ÷ heures indiquées ; primes éventuelles incluses.')}${card('Net moyen avant impôt',h.netBefore,'Net avant impôt ÷ heures, ajustements éventuels inclus.')}${card('Net moyen après impôt',h.netAfter,'Montant versé ÷ heures indiquées.',true)}${card('Net moyen hors ajustements',h.netWithoutAdjustments,'Avant impôt, sans les remboursements et retenues identifiés ; primes brutes incluses.')}</div></section>`;
}
function render(){
 $('input-error').textContent='';
 const v={};let valid=true;
 for(const [id,label] of fields){const input=$(id);v[id]=parseNumber(input.value);const invalid=input.value.trim()&&(v[id]===null||(['hours','hourly','taxRate'].includes(id)&&v[id]<0)||(id==='taxRate'&&v[id]>100));if(invalid){input.setAttribute('aria-invalid','true'); $('found-'+id).textContent='Valeur invalide — vérifiez '+label;valid=false;}else input.removeAttribute('aria-invalid');}
 if(!valid){$('input-error').textContent='Corrigez les valeurs signalées.';document.querySelector('[aria-invalid=true]')?.focus();return;}
 if(!Object.values(v).some(Number.isFinite)){$('input-error').textContent='Saisissez au moins un montant pour commencer.';$('gross').focus();return;}
 const computed=calculate(v);const metrics=computed.metrics.filter(([a])=>!/^Net moyen|^Taux horaire/.test(a)),checks=[...computed.checks,...lineChecks(recognizedRows)].sort((a,b)=>Number(a.ok)-Number(b.ok));
 verifiedValues={...v};setAdvancedCurrent(verifiedValues,isExample,recognizedRows,$('raw').value);$('use-payslip').disabled=!(Number.isFinite(v.gross)&&v.gross>0&&Number.isFinite(v.hours)&&v.hours>0&&hourlyBreakdown(v).rate!==null&&hourlyBreakdown(v).rate<1);
 const card=(id,desc)=>`<article class="result-card ${id==='after'?'highlight':''}"><span>${fields.find(x=>x[0]===id)[1]}</span><strong>${money(v[id])}</strong><p>${desc}</p></article>`;
 $('results').innerHTML=`<div class="section-title"><div><p class="eyebrow">VOTRE ANALYSE</p><h2>Où va votre argent ?</h2><p>Calculs basés sur les valeurs que vous avez saisies ou confirmées.</p></div><div class="actions"><a class="secondary" href="#advanced">Comparer / bilan annuel</a><button class="secondary" id="print">Imprimer / PDF</button></div></div>${renderSummary(v,checks,$('raw').value)}${renderVisuals(v,recognizedRows)}<div class="panel calculation-panel audit"><h3>Points à contrôler</h3>${checks.length?checks.map(c=>`<div class="check ${c.ok?'ok':'warn'}"><strong>${c.ok?'✓ Cohérent':'! À vérifier'} · ${esc(c.title)}</strong><p>${esc(c.message)}</p></div>`).join(''):'<p>Renseignez les montants nécessaires pour comparer les calculs.</p>'}<p class="tiny">Ces contrôles sont arithmétiques, pas un audit de conformité. Les écarts ne prouvent pas une erreur et un résultat cohérent ne garantit pas une paie correcte.</p></div>${hourCards(v)}<div class="result-grid">${card('after','Ce que vous devez recevoir sur votre compte.')}${card('gross','Votre rémunération avant les retenues.')}${card('before','Ce que vous percevriez avant l’impôt.')}${card('tax','L’impôt retenu à la source.')}${card('taxable','Le montant fiscal, pas le montant reçu.')}${card('social','Le montant utilisé pour certaines prestations.')}${card('employee','Votre part des cotisations, si renseignée.')}${card('adjustments','Remboursements et autres ajustements, si renseignés.')}${card('employer','La part financée par votre employeur.')}${card('cost','Le coût total affiché sur votre fiche.')}</div>${renderCalculations(v)}<section class="panel calculation-panel"><h3>Vérifier une cotisation manuellement</h3><p>Si les colonnes n’ont pas été reconnues, recopiez la base, le pourcentage et le montant de la ligne.</p><div class="convert-form"><div class="field"><label for="check-base">Base retenue (€)</label><div class="unit"><input id="check-base" inputmode="decimal" placeholder="ex. 2500"></div></div><div class="field"><label for="check-rate">Taux (%)</label><div class="unit"><input id="check-rate" inputmode="decimal" placeholder="ex. 6,9"></div></div><div class="field"><label for="check-amount">Montant de la ligne (€)</label><div class="unit"><input id="check-amount" inputmode="decimal" placeholder="ex. 172,50"></div></div></div><p id="check-manual" aria-live="polite">Renseignez les trois valeurs.</p></section><div class="result-lower"><div class="panel"><h3>Vos chiffres en détail</h3>${metrics.length?metrics.map(([a,b,c])=>`<div class="metric"><span>${esc(a)}</span><strong>${esc(b)}</strong><small>${esc(c)}</small></div>`).join(''):'<p>Renseignez plus de montants pour afficher les calculs.</p>'}</div></div>${renderPrintReport(v,checks,$('raw').value,isExample)}`;
 for(const id of ['check-base','check-rate','check-amount'])$(id).oninput=()=>{
 const f=checkFormula({base:parseNumber($('check-base').value),rate:parseNumber($('check-rate').value),actual:parseNumber($('check-amount').value)});
 $('check-manual').textContent=f?'Montant calculé : '+money(f.expected)+' · Montant imprimé : '+money(f.actual)+' · Écart (montants absolus) : '+money(f.difference)+(f.ok?' · Cohérent à 2 centimes près.':' · Vérifiez les arrondis, la base et la période.'):'Renseignez les trois valeurs.';
 };
 $('results').hidden=false;$('print').onclick=()=>window.print();showReport(v,checks,isExample);if(forecastImport){forecastImport=false;prefillForecast();location.hash='forecast';}else if(comparisonImport){comparisonImport=false;openComparisonAfterImport();}
}
$('analyze').onclick=render;
function example(){if(busy)return;forecastImport=false;comparisonImport=false;$('raw').value=demo;readText(demo);isExample=true;render();}
$('demo').onclick=example;$('demo-top').onclick=example;
function renderFaq(q=''){$('qa').innerHTML=faq.filter(a=>norm(a.join(' ')).includes(norm(q))).map(([q,a])=>`<details class="question"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')||'<p>Aucune question trouvée. Essayez un autre mot.</p>';}
$('search').oninput=e=>renderFaq(e.target.value);renderFaq();

function updateConverter(){
 const read=id=>parseNumber($(id).value);
 const rate=read('convert-rate'),hours=read('convert-hours');
 const out=convertSalary({amount:read('convert-amount'),direction:$('convert-direction').value,period:$('convert-period').value,hours,rate});
 $('convert-output').innerHTML=out?`<table class="conversion-table"><thead><tr><th>Période</th><th>Brut</th><th>Net estimé</th></tr></thead><tbody>${[['hour','Par heure'],['month','Par mois'],['year','Par an']].map(([key,label])=>`<tr><th scope="row">${label}</th><td>${money(out.gross[key])}</td><td class="estimated">${money(out.net[key])}</td></tr>`).join('')}</tbody></table>`:'<p class="tiny">Saisissez des valeurs valides : montant positif ou nul, heures supérieures à 0, taux entre 0 et moins de 100 %.</p>';
 const extra=overtime({hourly:read('extra-hourly'),hours:read('extra-hours'),bonus:read('extra-bonus'),rate});
 $('extra-output').innerHTML=extra?`<div class="extra-results"><div><span>Brut majoré par heure</span><strong>${money(extra.grossHourly)}</strong></div><div><span>Total brut</span><strong>${money(extra.gross)}</strong></div><div><span>Total net estimé</span><strong>${money(extra.net)}</strong></div></div>`:'<p class="tiny">Renseignez le taux horaire, le nombre d’heures et la majoration.</p>';
}
for(const id of ['convert-amount','convert-direction','convert-period','convert-hours','convert-rate','extra-hourly','extra-hours','extra-bonus'])$(id).addEventListener('input',updateConverter);
$('convert-rate').addEventListener('input',()=>{$('convert-rate-note').textContent='Hypothèse saisie par vos soins, pas un taux légal.';});
$('use-payslip').onclick=()=>{
 if(!verifiedValues)return;
 const h=hourlyBreakdown(verifiedValues);
 if(!h.hours||h.rate===null||h.rate>=1)return;
 $('convert-amount').value=String(verifiedValues.gross).replace('.',',');$('convert-direction').value='gross';$('convert-period').value='month';$('convert-hours').value=String(h.hours).replace('.',',');$('convert-rate').value=String(Math.round(h.rate*1000000)/10000).replace('.',',');$('convert-rate-note').textContent='Taux effectif calculé sur le bulletin, modifiable ; pas un taux légal.';
 $('extra-hourly').value=h.contract?String(h.contract).replace('.',','):'';
 updateConverter();
};
updateConverter();

initAdvanced();initNavigation();
$('fc-import-slip').onclick=()=>{forecastImport=true;comparisonImport=false;$('file').click();};
$('compare-import').onclick=()=>{forecastImport=false;comparisonImport=true;$('file').click();};$('file').addEventListener('cancel',()=>{forecastImport=false;comparisonImport=false;});
$('start').onclick=()=>$('file').click();
$('new-slip').onclick=()=>{forecastImport=false;comparisonImport=false;clearFields();$('raw').value='';$('line-list').replaceChildren();status('Choisissez votre prochain bulletin.');location.hash='analyse';};
$('reset').addEventListener('click',()=>{$('search').value='';renderFaq();});

for(const [id] of fields)$(id).addEventListener('input',()=>{invalidate();$('input-error').textContent='';verifiedValues=null;setAdvancedCurrent(null);$('use-payslip').disabled=true;$('results').hidden=true;});
