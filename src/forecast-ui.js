import {parseSchedule} from './forecast-schedule.js';
import {money,parseNumber} from './engine.js';
import {forecast,kinds,referenceRates,parsePlanningCSV,validMonth,profileFromSlip,carryVariable,variablesFromSchedule,shiftMonth} from './forecast.js';
import './forecast.css';
const $=id=>document.getElementById(id);
const read=id=>parseNumber($(id).value);
let entries=[],current=null,demo=false,rateSource='',sampleMode=false,actual=null,actualMonth='',sequence=0,profile=null,schedule=null,wizardStep=0,scheduleMissing=[];
const input=(id,label,unit='€')=>`<div class="field"><label for="${id}">${label}</label><div class="unit"><input id="${id}" inputmode="decimal" autocomplete="off"><span>${unit}</span></div></div>`;
const monthNow=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
const sign=n=>(n>0?'+':'')+money(n);
export function initForecast(){
 const panel=document.createElement('article');
 panel.id='forecast';panel.className='panel tool-panel';
 panel.innerHTML=`<p class="eyebrow">NOUVEAU · ESTIMATION LOCALE</p><h3>Combien vais-je toucher ce mois-ci ?</h3><p>Anticipez le montant sur votre compte avec vos bulletins précédents, votre planning et vos variables de paie. Les règles et dates de versement restent à confirmer.</p>
 <div class="forecast-block fc-start"><h4>1. Importez votre dernier bulletin</h4><p>Le salaire de base, les cotisations et le prélèvement du dernier bulletin seront proposés dès sa vérification. Pas besoin de les recopier.</p><div class="actions"><button id="fc-import-slip" type="button" class="primary">Importer mon bulletin</button><button id="fc-prefill" class="secondary" disabled>Utiliser mon dernier bulletin confirmé</button></div><p id="fc-prefill-status" role="status"></p><p id="fc-sector" class="small-note" hidden></p><div id="fc-past" hidden><div class="field"><label for="fc-reference-month">Mois payé du bulletin de référence</label><input id="fc-reference-month" type="month"></div><p class="tiny">Si votre prochain mois est similaire, sélectionnez les anciennes variables à utiliser comme hypothèses. Les absences et acomptes ne sont jamais présélectionnés. Les montants ne sont pas garantis.</p><div id="fc-suggestions"></div><button id="fc-all-suggested" type="button" class="secondary">Sélectionner les primes et remboursements</button><button id="fc-apply-suggested" type="button" class="secondary">Reprendre la sélection dans la prévision</button><p id="fc-suggest-status" role="status"></p></div><p class="tiny" id="fc-quick-note" hidden>Les variables non sélectionnées ne sont pas incluses. Vous pouvez ajuster les hypothèses détaillées plus bas.</p><button id="fc-quick" type="button" class="primary" hidden>J’ai vérifié, estimer ma paie</button></div><div class="forecast-block"><h4>2. Vérifiez le mois et le salaire fixe</h4><div class="tool-form"><div class="field"><label for="fc-month">Mois payé</label><input id="fc-month" type="month"></div>${input('fc-base','Brut fixe contractuel')}</div><p class="tiny">Hors primes et heures supplémentaires à ajouter ci-dessous. Ne recopiez pas le brut total d'un bulletin comprenant déjà ces variables.</p></div>
 <div class="forecast-block"><h4>3. Variables à ajuster</h4><p>Choisissez le mois travaillé et le décalage de paie pour chaque ligne. Une prime de novembre payée en décembre est comptée une seule fois. Utilisez une seule source par ligne : planning OU prépaie.</p>
 <div id="fc-rows"></div><button type="button" class="secondary" id="fc-add">+ Ajouter une variable</button>
 <details><summary>Importer une liste CSV</summary><p class="tiny">Modèle : mois;type;quantite;montant_unitaire;decalage. Séparez par des points-virgules. Types : prime, extra, absence, refund, deduction. Les montants sont positifs ; le type détermine le signe. Remplace la liste actuelle après confirmation.</p><button id="fc-template" class="secondary" type="button">Télécharger le modèle fictif</button><label for="fc-csv">Choisir un fichier CSV</label><input id="fc-csv" type="file" accept=".csv,text/csv"><p id="fc-csv-status" role="status"></p><button id="fc-csv-apply" class="secondary" hidden>Remplacer les variables par le CSV</button></details>
 <details><summary>Lire un planning ou une prépaie PDF texte</summary><p class="tiny">Le document est lu dans ce navigateur. Recopiez les variables vérifiées dans la liste ci-dessus : le texte d'un planning n'est pas encore interprété automatiquement. Les scans sans texte ne sont pas pris en charge ici.</p><label for="fc-pdf">PDF (15 Mo, 8 pages maximum)</label><input id="fc-pdf" type="file" accept="application/pdf,.pdf"><p id="fc-pdf-status" role="status"></p><label for="fc-text">Texte extrait, à vérifier</label><textarea id="fc-text" rows="5" readonly></textarea><button type="button" id="fc-pdf-clear" class="secondary">Effacer le texte extrait</button></details></div>
 <div class="forecast-block"><h4>4. Cotisations et impôt</h4><p>Ajoutez 2 ou 3 bulletins vérifiés par « Comparaison & bilan », du même emploi et avant le mois estimé.</p><label class="fc-check"><input id="fc-same" type="checkbox"> Je confirme que mes bulletins de référence concernent le même emploi.</label><button id="fc-reference" class="secondary" disabled>Utiliser jusqu'à 3 bulletins antérieurs</button><p id="fc-source" role="status" class="tiny"></p><div class="tool-form">${input('fc-low','Cotisations basses','%')}${input('fc-rate','Cotisations centrales','%')}${input('fc-high','Cotisations hautes','%')}${input('fc-tax','Impôt prévu (montant, pas taux)')}</div><p class="tiny">Taux effectifs observés ou hypothèses manuelles. Pour un prélèvement nul, saisissez explicitement 0. La fourchette ne varie que les cotisations, pas les autres incertitudes.</p><label class="fc-check"><input id="fc-confirm" type="checkbox"> J'ai vérifié les variables, les montants nets et les décalages, sans doublons.</label></div>
 <div class="actions"><button id="fc-calculate" class="primary">Estimer mon salaire</button><button id="fc-demo" class="secondary">Exemple fictif</button><button id="fc-reset" class="secondary">Effacer cette prévision</button></div><div id="fc-result" class="tool-output" aria-live="polite"></div>
 <div class="forecast-block"><h4>5. Comparer au bulletin reçu</h4><div class="tool-form"><div class="field"><label for="fc-actual-month">Mois du bulletin reçu</label><input id="fc-actual-month" type="month"></div>${input('fc-actual','Net réellement versé')}</div><button id="fc-use-current" class="secondary" disabled>Reprendre le net du dernier bulletin confirmé</button><button id="fc-compare" class="secondary">Comparer à la prévision</button><p id="fc-difference" role="status"></p></div>
 <p class="small-note">Estimation pédagogique, pas un bulletin officiel ni un audit réglementaire. Les cotisations réelles, exonérations, plafonds, régularisations, accords et retenues peuvent modifier le résultat. Rien n'est conservé après effacement ou rechargement.</p>`;
 $('advanced').append(panel);
 setupWizard(panel);
 $('fc-month').value=monthNow();
 $('fc-prefill').onclick=()=>prefillForecast();
 $('fc-quick').onclick=()=>showStep(1);
 $('fc-all-suggested').onclick=()=>{for(const el of $('fc-suggestions').querySelectorAll('input[type=checkbox]'))el.checked=['prime','extra','refund'].includes(el.dataset.kind)&&!el.disabled;};
 $('fc-apply-suggested').onclick=applySuggested;
 $('fc-reference-month').onchange=renderSuggestions;
 $('fc-add').onclick=()=>addRow({month:$('fc-month').value,kind:'prime',quantity:1,unit:'',delay:0});
 $('fc-calculate').onclick=()=>calculateUI({provisional:true});
 $('fc-reference').onclick=applyRates;
 $('fc-same').onchange=()=>{if(!$('fc-same').checked&&rateSource)clearRates();refreshReference();};
 $('fc-month').onchange=()=>{refreshReference();if(rateSource&&rateSource!=='bulletin')clearRates();renderSuggestions();refreshSchedule({auto:true,jump:true});};
 $('fc-demo').onclick=demoExample;
 $('fc-reset').onclick=resetForecast;
 $('fc-compare').onclick=compare;
 $('fc-use-current').onclick=()=>{if(current&&Number.isFinite(current.after)&&demo===sampleMode){$('fc-actual').value=current.after;compare();}};
 $('fc-template').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['mois;type;quantite;montant_unitaire;decalage\n2026-11;prime;8;3,75;1\n2026-11;refund;12;6,50;1\n'],{type:'text/csv;charset=utf-8'}));a.download='planning-modele-fictif.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
 let pending=null;
 $('fc-csv').onchange=async e=>{const file=e.target.files[0];e.target.value='';pending=null;$('fc-csv-apply').hidden=true;if(!file)return;const token=++sequence;if(file.size>100000){$('fc-csv-status').textContent='CSV trop volumineux.';return;}try{const p=parsePlanningCSV(await file.text(),parseNumber);if(token!==sequence)return;if(p.error){$('fc-csv-status').textContent=p.error;return;}pending=p.rows;$('fc-csv-status').textContent=p.rows.length+' lignes vérifiables à importer.';$('fc-csv-apply').hidden=false;}catch{$('fc-csv-status').textContent='Lecture impossible.';}};
 $('fc-csv-apply').onclick=()=>{if(!pending)return;$('fc-rows').replaceChildren();pending.forEach(addRow);pending=null;$('fc-csv-apply').hidden=true;$('fc-csv-status').textContent='Liste remplacée. Vérifiez les lignes avant calcul.';invalidateResult();};
 $('fc-pdf').onchange=readPDF;
 $('fc-pdf-clear').onclick=()=>{sequence++;schedule=null;scheduleMissing=[];$('fc-text').value='';for(const el of [...$('fc-rows').children])if(el.dataset.source==='schedule')el.remove();invalidateResult();$('fc-pdf-status').textContent='Texte et variables automatiques effacés.';refreshSchedule();};
 panel.addEventListener('input',e=>{if(e.target.id?.startsWith('fs-'))return;if(e.target.closest('.fc-row'))e.target.closest('.fc-row').dataset.source='manual';if(e.target.id?.startsWith('fc-actual')){$('fc-difference').textContent='';return;}if(['fc-text','fc-csv','fc-pdf','fc-same','fc-reference-month'].includes(e.target.id)||e.target.closest('#fc-suggestions'))return;if(['fc-low','fc-rate','fc-high'].includes(e.target.id)){rateSource='';$('fc-source').textContent='Taux saisis / modifiés manuellement.';}invalidateResult(e.target.id==='fc-confirm');});
 refreshReference();
}
function addRow({month,kind,quantity,unit,delay,label,source='manual'}){
 if($('fc-rows').children.length>=100){$('fc-csv-status').textContent='Limite : 100 variables.';return;}
 const row=document.createElement('fieldset');row.className='fc-row';row.dataset.source=source;row.innerHTML=`<legend>Variable</legend><label>Mois travaillé<input type="month" data-key="month"></label><label>Type<select data-key="kind">${Object.entries(kinds).map(([v,k])=>`<option value="${v}">${k.label}</option>`).join('')}</select></label><label>Quantité<input data-key="quantity" inputmode="decimal"></label><label>Montant par unité (€)<input data-key="unit" inputmode="decimal"></label><label>Décalage<select data-key="delay">${[0,1,2,3].map(d=>`<option value="${d}">${d===0?'Même mois':'+'+d+' mois'}</option>`).join('')}</select></label><button type="button" class="secondary">Retirer</button>`;
 if(label)row.querySelector('legend').textContent=label;
 for(const [k,v] of Object.entries({month,kind,quantity,unit,delay}))row.querySelector('[data-key='+k+']').value=v;
 row.querySelector('button').onclick=()=>{row.remove();invalidateResult();};$('fc-rows').append(row);invalidateResult();
}
function invalidateResult(keep=false){actual=null;$('fc-result').replaceChildren();$('fc-difference').textContent='';if(!keep)$('fc-confirm').checked=false;}
function getRows(){return [...$('fc-rows').children].map(el=>{const k=n=>el.querySelector('[data-key='+n+']').value;return {month:k('month'),kind:k('kind'),quantity:parseNumber(k('quantity')),unit:parseNumber(k('unit')),delay:Number(k('delay'))};});}
function refreshReference(){const r=referenceRates(entries,$('fc-month').value);$('fc-reference').disabled=!(r&&$('fc-same').checked&&r.sample===sampleMode);if(!rateSource)$('fc-source').textContent=r?`${r.months.length} bulletin(s) de référence disponible(s)${r.sample?' (fictifs)':''}.`:'Aucun bulletin antérieur exploitable.';}
function clearRates(){rateSource='';for(const id of ['fc-low','fc-rate','fc-high'])$(id).value='';$('fc-source').textContent='Réimportez les taux pour ce mois.';invalidateResult();}
function applyRates(){const r=referenceRates(entries,$('fc-month').value);if(!r||!$('fc-same').checked||r.sample!==sampleMode)return;for(const [id,value] of [['fc-low',r.low],['fc-rate',r.central],['fc-high',r.high]])$(id).value=value.toFixed(4);rateSource=r.months.join(', ');$('fc-source').textContent='Taux observés sur : '+rateSource+'. Corrigez si votre situation a changé.';invalidateResult();}
function calculateUI({provisional=false}={}){
 showStep(2,false);if(!$('fc-confirm').checked&&!provisional){$('fc-result').textContent='Confirmez les variables avant de calculer.';return;}
 const r=forecast({target:$('fc-month').value,base:read('fc-base'),low:read('fc-low'),central:read('fc-rate'),high:read('fc-high'),tax:read('fc-tax'),rows:getRows()});
 if(r.error){$('fc-result').textContent=r.error;return;}
 actual=r;actualMonth=$('fc-month').value;
 const incomplete=(r.included.length===0&&!$('fc-no-vars').checked)||(schedule&&!schedule.error&&schedule.month!==expectedWorkMonth())||scheduleMissing.length>0;
 const metric=(label,v)=>`<div class="metric"><span>${label}</span><strong>${money(v)}</strong></div>`;
 $('fc-result').innerHTML=`<div class="balance"><small>${sampleMode?'EXEMPLE FICTIF · ':''}${incomplete?(r.included.length?'ESTIMATION PARTIELLE':'BASE SEULE — PRÉVISION INCOMPLÈTE'):provisional?'PRÉVISION AUTOMATIQUE À VÉRIFIER':'NET ESTIMÉ'} · ${actualMonth}</small><h3>${money(r.net)}</h3>${incomplete?'<p>Les variables de la bonne période ne sont pas toutes confirmées. Importez la prépaie ou confirmez explicitement qu’il n’y a aucune variable.</p>':''}
${scheduleMissing.length?'<p>Éléments non chiffrés : '+scheduleMissing.join(', ')+'.</p>':''}${r.min===r.max?'<p>Un seul taux de cotisations retenu : aucune fourchette disponible.</p>':`<p>Fourchette selon vos trois hypothèses de cotisations : <b>${money(r.min)} à ${money(r.max)}</b></p>`}</div><details><summary>Voir le détail du calcul</summary>${metric('Brut projeté',r.gross)}${metric('Cotisations estimées',r.contributions)}${metric('Ajustements nets',r.adjustments)}${metric('Avant impôt',r.before)}${metric('Prélèvement prévu',r.tax)}<h4>Variables comptées (${r.included.length})</h4>${r.included.map(x=>`<div class="metric"><span>${kinds[x.kind].label} · ${x.month}</span><strong>${sign(x.amount)}</strong></div>`).join('')||'<p>Aucune variable.</p>'}<h4>Variables hors mois (${r.excluded.length})</h4>${r.excluded.map(x=>`<p>${kinds[x.kind].label} · prévu en ${x.payMonth} : ${sign(x.amount)}</p>`).join('')||'<p>Aucune.</p>'}<p class="tiny">La fourchette n'est pas une probabilité ni une garantie. Un écart réel mérite vérification, pas une conclusion automatique.</p></details>`;
}
function compare(){const v=read('fc-actual');if(!actual||!validMonth($('fc-actual-month').value)||$('fc-actual-month').value!==actualMonth||v===null){$('fc-difference').textContent='Calculez d’abord la prévision et renseignez le net du même mois.';return;}const diff=Math.round((v-actual.net)*100)/100;$('fc-difference').textContent='Net reçu − estimation : '+sign(diff)+'. '+(diff===0?'Montants identiques.':v>=actual.min&&v<=actual.max?'Dans la fourchette de cotisations.':'En dehors de la fourchette : vérifiez primes, cotisations, impôt et décalage.')+' Ce calcul ne prouve pas une erreur de paie.';}
export function syncForecast(v,isDemo,recognized=[],raw=''){current=v;demo=isDemo;profile=profileFromSlip(v,recognized,raw);const b=$('fc-use-current');if(b)b.disabled=!(v&&Number.isFinite(v.after)&&demo===sampleMode);if($('fc-prefill'))$('fc-prefill').disabled=!profile; if(!v&&$('fc-past')){$('fc-past').hidden=true;$('fc-quick').hidden=true;$('fc-quick-note').hidden=true;$('fc-suggestions').replaceChildren();}}
export function prefillForecast(){
 if(!profile)return;
 if(sampleMode!==demo){resetForecast();sampleMode=demo;} // données fictives et personnelles jamais mélangées
 const p=profile;
 $('fc-sector').hidden=false;$('fc-sector').textContent=p.sector.label+(p.sector.rule?' : paramètres proposés sans sélection.':' : les paramètres observés sur le bulletin sont repris.');
 $('fs-profile-note').textContent=p.sector.label+'. '+(p.sector.rule?'Paramètres proposés automatiquement ; vérifiez leur applicabilité.':'Les taux propres au contrat restent à confirmer si absents du bulletin.');$('fs-profile').value=p.sector.rule==='airport'?'airport':'manual';$('fs-law').hidden=p.sector.rule!=='airport';
 $('fs-sunday').value=p.observedSunday!==null?p.observedSunday.toFixed(4):p.sector.sunday??'';$('fs-night').value=p.observedNight!==null?p.observedNight.toFixed(4):p.sector.night??'';
 if(p.observedSunday!==null||p.observedNight!==null)$('fs-profile-note').textContent+=' Les majorations clairement lues sur le bulletin sont prioritaires.';
 for(const [id,value] of [['fc-base',p.base],['fc-low',p.ratio],['fc-rate',p.ratio],['fc-high',p.ratio],['fc-tax',p.tax]])$(id).value=value===null?'':id.startsWith('fc-')&&['fc-low','fc-rate','fc-high'].includes(id)?value.toFixed(4):value;
 rateSource=p.ratio===null?'':'bulletin';$('fc-source').textContent=p.ratio===null?'Cotisations non reconnues : renseignez le taux effectif.':'Taux effectif du dernier bulletin (un seul scénario). Modifiable ; ajoutez les trois derniers mois pour une fourchette.';
 $('fc-reference-month').value=p.month??'';if(p.month&&p.month>=$('fc-month').value)$('fc-month').value=shiftMonth(p.month,1);
 for(const [id,value] of [['fs-hourly',p.hourly],['fs-absence-rate',p.hourly],['fs-dress',p.dress],['fs-meal',p.meal],['fs-transport',p.transport],['fs-delay',p.delay]]){$(id).value=value===null||value===undefined?'':id==='fs-hourly'||id==='fs-absence-rate'?value.toFixed(4):value;}refreshSchedule();
 $('fc-prefill-status').textContent=(sampleMode?'Exemple fictif. ':'Bulletin repris. ')+[p.base===null?'Salaire fixe à confirmer':'Salaire fixe proposé : '+money(p.base),p.ratio===null?'Cotisations à renseigner':'Cotisations observées : '+p.ratio.toLocaleString('fr-FR',{maximumFractionDigits:2})+' %',p.tax===null?'Impôt à renseigner':'Prélèvement précédent : '+money(p.tax)].join(' · ')+'. Vérifiez les montants avant de calculer.';
 $('fc-past').hidden=!p.suggestions.length;$('fc-quick').hidden=!(p.base!==null&&p.ratio!==null&&p.tax!==null);$('fc-quick-note').hidden=$('fc-quick').hidden;renderSuggestions();invalidateResult();showStep(0,false);
}
function renderSuggestions(){
 const host=$('fc-suggestions');if(!host||!profile||$('fc-past').hidden)return;
 host.replaceChildren();const ref=$('fc-reference-month').value,target=$('fc-month').value;
 profile.suggestions.forEach((v,i)=>{
  const wrap=document.createElement('label');wrap.className='fc-check';
  const check=document.createElement('input');check.type='checkbox';check.dataset.index=i;check.dataset.kind=v.kind;check.disabled= !carryVariable(v,ref,target);check.checked=false;
  const text=document.createElement('span');text.textContent=v.label+' · '+money(v.amount)+(v.sourceMonth?' (rappel '+v.sourceMonth+')':' (même mois supposé)');
  wrap.append(check,text);host.append(wrap);
 });
 $('fc-suggest-status').textContent=validMonth(ref)&&ref<target?'Sélectionnez les variables qui devraient se reproduire. Le décalage imprimé est repris automatiquement.':'Indiquez le mois du bulletin de référence, antérieur au mois prévu.';
}
function applySuggested(){
 if(!profile)return;
 const chosen=[...$('fc-suggestions').querySelectorAll('input:checked')].map(e=>carryVariable(profile.suggestions[Number(e.dataset.index)],$('fc-reference-month').value,$('fc-month').value)).filter(Boolean);
 if(!chosen.length){$('fc-suggest-status').textContent='Sélectionnez au moins une variable.';return;}
 if($('fc-rows').children.length){$('fc-suggest-status').textContent='Retirez les variables existantes avant de reprendre cette liste, pour éviter un doublon avec un planning ou une prépaie.';return;}
 chosen.forEach(addRow);$('fc-suggest-status').textContent=chosen.length+' variable(s) préremplie(s). Ajustez seulement celles qui changent.';
}
export function syncForecastHistory(list){entries=list;if($('fc-reference')){if(rateSource&&rateSource!=='bulletin')clearRates();refreshReference();}}
export function resetForecast(){sequence++;schedule=null;scheduleMissing=[];$('fc-no-vars').checked=false;for(const id of ['fs-hourly','fs-absence-rate','fs-dress','fs-meal','fs-transport','fs-sunday','fs-night'])$(id).value='';$('fs-delay').value='';$('fs-profile').value='manual';$('fs-profile-note').textContent='';$('fs-law').hidden=true;refreshSchedule();showStep(0,false);sampleMode=false;rateSource='';actual=null;actualMonth='';$('fc-rows').replaceChildren();for(const id of ['fc-base','fc-low','fc-rate','fc-high','fc-tax','fc-actual','fc-actual-month','fc-text','fc-pdf','fc-csv'])$(id).value='';$('fc-month').value=monthNow();for(const id of ['fc-confirm','fc-same'])$(id).checked=false;for(const id of ['fc-pdf-status','fc-csv-status','fc-difference','fc-result'])$(id).textContent='';$('fc-csv-apply').hidden=true;$('fc-prefill-status').textContent='';$('fc-sector').textContent='';$('fc-sector').hidden=true;$('fc-quick').hidden=true;$('fc-quick-note').hidden=true;$('fc-reference-month').value='';$('fc-suggest-status').textContent='';$('fc-past').hidden=true;$('fc-suggestions').replaceChildren();refreshReference();$('fc-use-current').disabled=!(current&&Number.isFinite(current.after)&&demo===sampleMode);}
function demoExample(){resetForecast();sampleMode=true;$('fc-use-current').disabled=!(current&&Number.isFinite(current.after)&&demo===sampleMode);$('fc-month').value='2026-12';for(const [id,v] of [['fc-base',2100],['fc-low',20],['fc-rate',21],['fc-high',22],['fc-tax',45]])$(id).value=v;addRow({month:'2026-11',kind:'prime',quantity:8,unit:3.75,delay:1});addRow({month:'2026-11',kind:'refund',quantity:12,unit:6.5,delay:1});addRow({month:'2026-12',kind:'prime',quantity:6,unit:5,delay:1});$('fc-confirm').checked=true;calculateUI();}
async function readPDF(e){const file=e.target.files[0];e.target.value='';if(!file)return;const token=++sequence;$('fc-text').value='';if(file.size>15*1024*1024||!/\.pdf$/i.test(file.name)){$('fc-pdf-status').textContent='PDF invalide ou trop volumineux.';return;}let doc;try{$('fc-pdf-status').textContent='Lecture locale…';const pdfjs=await import('pdfjs-dist');const {default:workerUrl}=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');pdfjs.GlobalWorkerOptions.workerSrc=workerUrl;doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;if(doc.numPages>8)throw Error('Nombre de pages');let content='';for(let i=1;i<=doc.numPages;i++){if(token!==sequence)return;const page=await doc.getPage(i);const t=await page.getTextContent();const rows=[];for(const v of t.items){if(!v.str?.trim())continue;const y=v.transform[5];let row=rows.find(r=>Math.abs(r.y-y)<3);if(!row){row={y,items:[]};rows.push(row);}row.items.push(v);}content+=rows.sort((a,b)=>b.y-a.y).map(r=>r.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(x=>x.str).join(' ')).join('\n')+'\n';}if(token!==sequence)return;$('fc-text').value=content.slice(0,100000);$('fc-pdf-status').textContent=content.trim()?'Texte disponible. Recherche des horaires…':'Aucun texte repéré. Saisissez les variables manuellement.';parseScheduleUI(file.name);}catch{if(token===sequence)$('fc-pdf-status').textContent='PDF illisible ou non pris en charge. Saisissez les variables manuellement.';}finally{if(doc)await doc.destroy();}}

function setupWizard(panel){
 const blocks=[...panel.querySelectorAll(':scope > .forecast-block')];
 const actions=panel.querySelector(':scope > .actions'),result=$('fc-result');
 const tabs=document.createElement('div');tabs.className='fc-steps';tabs.setAttribute('aria-label','Étapes de la prévision');
 ['Bulletin','Planning','Estimation'].forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+' · '+label;b.onclick=()=>showStep(i);tabs.append(b);});
 panel.querySelector('h3').after(tabs);
 const screens=[0,1,2].map(i=>{const el=document.createElement('div');el.className='fc-screen';el.id='fc-step-'+i;panel.append(el);return el;});
 const base=blocks[1],variables=blocks[2],rates=blocks[3],compareBlock=blocks[4],past=$('fc-past');
 blocks[0].querySelector('h4').textContent='Votre dernier bulletin';
 base.querySelector('h4').textContent='Quel mois voulez-vous prévoir ?';
 variables.querySelector('h4').textContent='Ajuster les variables';
 rates.querySelector('h4').textContent='Hypothèses de cotisations et impôt';
 compareBlock.querySelector('h4').textContent='Comparer au bulletin reçu';
 const confirm=$('fc-confirm').closest('label');rates.removeChild(confirm);
 const advanced=document.createElement('details');advanced.className='forecast-block';const summary=document.createElement('summary');summary.textContent='Vérifier ou modifier les cotisations et l’impôt';advanced.append(summary,rates);rates.classList.remove('forecast-block');
 const quick=$('fc-quick');quick.textContent='Continuer vers mon planning';$('fc-quick-note').textContent='Les champs repris sont modifiables si nécessaire.';
 screens[0].append(blocks[0],base,advanced);
 const next=document.createElement('button');next.className='primary';next.textContent='Continuer vers le planning';next.type='button';next.onclick=()=>showStep(1);screens[0].append(next);
 quick.hidden=true;quick.remove(); // one CTA; detached ID is reinserted as secondary status-compatible control
 screens[0].append(quick);quick.style.display='none';
 // Retain a secondary sample action globally without crowding the workflow.
 const examples=document.createElement('div');examples.className='fc-footer-actions';examples.append($('fc-demo'),$('fc-reset'));tabs.after(examples);
 const auto=document.createElement('div');auto.className='forecast-block';auto.id='fs-auto';auto.innerHTML=`
 <h4>Importer le planning ou la prépaie</h4><p>Le document doit correspondre au mois travaillé dont les variables sont payées sur votre salaire prévu. Préférez la prépaie (heures réalisées).</p>
 <div class="field"><label for="fs-delay">Décalage des variables</label><select id="fs-delay"><option value="">Décalage à confirmer</option>${[0,1,2,3].map(d=>`<option value="${d}">${d===0?'Même mois':d===1?'Mois suivant':'+'+d+' mois'}</option>`).join('')}</select></div><p id="fs-expected" class="small-note"></p>
 <div id="fs-upload"></div><div id="fs-period-field" class="field" hidden><label for="fs-document-month">Mois du document détecté (à vérifier)</label><input id="fs-document-month" type="month"></div><div id="fs-detected" role="status"></div>
 <details id="fs-rules"><summary>Vérifier les taux et indemnités</summary><p class="tiny">Utilisez les taux réellement applicables. Les majorations s’ajoutent au salaire de base ; confirmez l’éligibilité des repas/habillage par jour, les retenues, les jours fériés et les autres variables non modélisées.</p><div class="field"><label for="fs-profile">Convention / hypothèses</label><select id="fs-profile"><option value="manual">Mes taux (à renseigner)</option><option value="airport">Sûreté aéroportuaire (annexe VIII)</option></select></div><p id="fs-profile-note" class="tiny"></p><p id="fs-law" hidden class="tiny">Repères de l’<a href="https://www.legifrance.gouv.fr/conv_coll/article/KALIARTI000037938180/" target="_blank" rel="noopener">annexe VIII, article 3 (Légifrance)</a> : à confirmer selon votre contrat et accord.</p>
 <div class="tool-form">${input('fs-hourly','Taux horaire brut','€/h')}${input('fs-sunday','Majoration dimanche','%')}${input('fs-night','Majoration nuit (21h–6h)','%')}${input('fs-dress','Habillage par jour','€')}${input('fs-meal','Repas par jour','€')}${input('fs-transport','Transport prévu','€')}${input('fs-absence-rate','Retenue absence par heure','€/h')}</div></details><button id="fs-apply" class="primary" type="button" disabled>Ajouter les variables détectées</button><p id="fs-status" role="status"></p>`;
 const pdfDetails=$('fc-pdf').closest('details');const upload=auto.querySelector('#fs-upload');upload.append(pdfDetails.querySelector('label'),$('fc-pdf'),$('fc-pdf-status'));pdfDetails.querySelector('summary').textContent='Voir le texte extrait du PDF';pdfDetails.querySelector('p').textContent='Vérifiez les lignes détectées avant de les utiliser. Les scans sans texte restent à saisir manuellement.';
 upload.append(pdfDetails);
 const pastDetails=document.createElement('details');pastDetails.className='forecast-block';const ps=document.createElement('summary');ps.textContent='Autre option : reprendre des variables du bulletin précédent';pastDetails.append(ps,past);
 const manual=document.createElement('details');manual.className='forecast-block';const ms=document.createElement('summary');ms.textContent='Ajouter manuellement ou importer un CSV';manual.append(ms,variables);variables.classList.remove('forecast-block');
 const next2=document.createElement('button');next2.type='button';next2.className='primary';next2.textContent='Voir mon estimation';next2.onclick=()=>showStep(2);
 screens[1].append(auto,pastDetails,manual,next2);
 const noVars=document.createElement('label');noVars.className='fc-check';noVars.innerHTML='<input id="fc-no-vars" type="checkbox"> Je confirme qu’aucune prime, absence ou indemnité n’est à ajouter ce mois.';
 const info=document.createElement('div');info.id='fc-check-summary';info.className='small-note';
 const compact=document.createElement('details');compact.className='forecast-block';compact.innerHTML='<summary>Comparer au salaire réellement reçu</summary>';compact.append(compareBlock);compareBlock.classList.remove('forecast-block');screens[2].append(info,noVars,confirm,actions,result,compact);
 const original=panel.querySelector(':scope > .small-note');if(original)panel.append(original);
 $('fs-delay').value='';
 $('fs-profile').onchange=()=>{const selected=$('fs-profile').value==='airport';$('fs-law').hidden=!selected;if(selected){$('fs-sunday').value='50';$('fs-night').value='25';}else{$('fs-sunday').value='';$('fs-night').value='';}refreshSchedule({auto:true});};
 $('fs-delay').onchange=()=>refreshSchedule({auto:true,jump:true}); $('fs-document-month').onchange=()=>parseScheduleUI('',true);
 $('fs-apply').onclick=()=>applySchedule({jump:true});
 for(const id of ['fs-hourly','fs-absence-rate','fs-dress','fs-meal','fs-transport','fs-sunday','fs-night'])$(id).addEventListener('input',()=>refreshSchedule({auto:true}));
 for(const id of ['fc-month','fc-reference-month','fs-document-month','fc-actual-month'])installMonthControl(id);
 showStep(0,false);refreshSchedule();
}
function showStep(i,scroll=true){
 wizardStep=i;for(let j=0;j<3;j++){const s=$('fc-step-'+j);if(s)s.hidden=j!==i;}
 document.querySelectorAll('#forecast .fc-steps button').forEach((b,j)=>b.setAttribute('aria-current',j===i?'step':'false'));
 if(i===2&&$('fc-check-summary')){const count=getRows().filter(v=>shiftMonth(v.month,v.delay)===$('fc-month').value).length;$('fc-check-summary').textContent=count?count+' variable(s) prévues pour '+$('fc-month').value+'. Vérifiez qu’aucune autre ligne ne manque.':'Aucune variable prévue : le résultat sera limité au salaire fixe et aux cotisations, sauf confirmation qu’il n’y a aucune variable.';}
 if(scroll)$('forecast').scrollIntoView({block:'start',behavior:'smooth'});
}
function expectedWorkMonth(){const m=$('fc-month').value;if(!validMonth(m)||$('fs-delay').value==='')return null;const [y,n]=m.split('-').map(Number),i=y*12+n-1-Number($('fs-delay').value||0);return Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0');}
function parseScheduleUI(filename='',manual=false){
 const existing=[...$('fc-rows').children];if(existing.length&&existing.every(e=>e.dataset.source==='schedule')){$('fc-rows').replaceChildren();invalidateResult();}
 scheduleMissing=[]; const exp=expectedWorkMonth()??$('fc-month').value,text=$('fc-text').value;
 const normalized=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const monthNames=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
 const numeric=normalized.match(/\b\d{2}\/(\d{2})\/(20\d{2})\s+au\s+\d{2}\/\1\/\2\b/i);
 const named=[...normalized.matchAll(/(?:^|\n)\s*(?:\d{1,2}\s+)?(?:lun|mar|mer|jeu|ven|sam|dim)\.?\s+\d{1,2}[- /]([a-z]+)\s+/g)].map(m=>monthNames.indexOf(m[1])+1).filter(n=>n>0);
 const unique=[...new Set(named)];
 const dates=[...normalized.matchAll(/(?:^|\n)\s*(\d{2})[/.\-](\d{2})[/.\-](20\d{2})(?=[;|\s]|$)/g)].map(m=>m[3]+'-'+m[2]);
 const isoDates=[...normalized.matchAll(/(?:^|\n)\s*(20\d{2})-(\d{2})-\d{2}(?=[;|\s]|$)/g)].map(m=>m[1]+'-'+m[2]);
 const dateMonths=[...new Set([...dates,...isoDates])].filter(validMonth);
 let suggested=manual?$('fs-document-month').value:'';
 if(!manual&&numeric)suggested=numeric[2]+'-'+numeric[1];
 else if(!manual&&dateMonths.length===1)suggested=dateMonths[0];
 else if(!manual&&unique.length===1){const year=filename.match(/20\d{2}/)?.[0]??exp?.slice(0,4);if(year)suggested=year+'-'+String(unique[0]).padStart(2,'0');}
 if(!manual&&!suggested)suggested=exp??'';
 $('fs-period-field').hidden=false;$('fs-document-month').value=suggested;
 const y=Number(suggested.slice(0,4)),m=Number(suggested.slice(5));
 schedule=parseSchedule(text,{year:y,month:m,nightStart:21,nightEnd:6});
 if(!schedule.error&&unique.length>1)schedule.warnings.push('Plusieurs mois visibles ; vérifiez la période sélectionnée.');
 if(!schedule.error&&!numeric&&dateMonths.length!==1&&!filename.match(/20\d{2}/)&&!manual)schedule.warnings.push('Année proposée d’après le mois de paie ; vérifiez-la.');
 refreshSchedule({auto:true,jump:true});
}
function refreshSchedule({auto=false,jump=false}={}){
 if(!$('fs-auto'))return;
 const exp=expectedWorkMonth();$('fs-expected').textContent=exp?'Pour '+$('fc-month').value+', importez les heures de '+exp+'.':'Décalage non déterminé : confirmez-le seulement si le bulletin ne permet pas de le déduire.';
 const host=$('fs-detected');host.replaceChildren();$('fs-apply').disabled=true;$('fs-status').textContent='';
 if(!schedule){scheduleMissing=[];$('fs-period-field').hidden=true;$('fs-document-month').value='';return;}
 if(schedule.error){scheduleMissing=['Document non reconnu'];host.textContent='Format non reconnu : '+schedule.error+' Utilisez des variables manuelles.';$('fc-pdf-status').textContent='PDF lu, vérification nécessaire.';return;}
 $('fc-pdf-status').textContent='Horaires repérés localement.';const title=document.createElement('strong');title.textContent=(schedule.kind==='prepaie'?'Prépaie':schedule.kind==='presence'?'Feuille de présence':'Planning prévisionnel')+' · '+schedule.month;host.append(title);
 for(const [label,n] of [['Jours travaillés',schedule.workedDays],['Dimanche (h)',schedule.sundayHours],['Nuit (h)',schedule.nightHours],['Absence (h)',schedule.absenceHours],['Heures réalisées/prévues',schedule.workedHours]]){const el=document.createElement('div');el.className='metric';const name=document.createElement('span'),val=document.createElement('strong');name.textContent=label;val.textContent=Number.isFinite(n)?n.toLocaleString('fr-FR',{maximumFractionDigits:2}):'Non identifié';el.append(name,val);host.append(el);}
 if(schedule.warnings?.length){const warn=document.createElement('p');warn.className='small-note';warn.textContent=schedule.warnings.join(' · ');host.append(warn);}
 if(!exp){$('fs-status').textContent='Le décalage n’a pas été identifié sur le bulletin. Confirmez le mois de paiement.';return;}
 if(schedule.month!==exp){const existing=[...$('fc-rows').children];if(existing.length&&existing.every(e=>e.dataset.source==='schedule')){$('fc-rows').replaceChildren();invalidateResult();}$('fs-status').textContent='Ce document concerne '+schedule.month+' : avec ce décalage, il sera payé en '+shiftMonth(schedule.month,Number($('fs-delay').value))+', pas en '+$('fc-month').value+'. Choisissez la bonne période ou le bon décalage.';return;}
 const v=variablesFromSchedule(schedule,{...settings(),allowPartial:true});$('fs-apply').disabled=!!v.error;$('fs-status').textContent=v.error??(v.missing.length?'Éléments à compléter si applicables : '+v.missing.join(', ')+'.':'Les montants sont proposés automatiquement.');if(auto&&!v.error)applySchedule({auto:true,jump});
}
function settings(){return {delay:$('fs-delay').value===''?null:Number($('fs-delay').value),hourly:read('fs-hourly'),sunday:read('fs-sunday'),night:read('fs-night'),meal:read('fs-meal'),dress:read('fs-dress'),transport:read('fs-transport'),absenceRate:read('fs-absence-rate')};}
function applySchedule({auto=false,jump=false}={}){
 const v=variablesFromSchedule(schedule,{...settings(),allowPartial:true});
 if(v.error||v.payMonth!==$('fc-month').value){$('fs-status').textContent=v.error??'Document hors période.';return;}
 const existing=[...$('fc-rows').children];
 if(existing.some(e=>e.dataset.source!=='schedule')){
  $('fs-status').textContent='Des variables manuelles sont déjà présentes. Retirez-les si vous souhaitez utiliser ce document à la place.';return;
 }
 $('fc-rows').replaceChildren();v.rows.forEach(row=>addRow({...row,source:'schedule'}));scheduleMissing=v.missing;$('fc-no-vars').checked=false;invalidateResult();
 $('fs-status').textContent=v.rows.length+' lignes proposées automatiquement. '+(v.missing.length?'Certains montants sont encore inconnus.':'Vérifiez les hypothèses.');
 if(jump||wizardStep===2){calculateUI({provisional:true});if(jump)$('fc-step-2').scrollIntoView({block:'start'});}
}

function installMonthControl(id){
 const el=$(id);if(!el)return;el.type='text';el.placeholder='AAAA-MM';el.inputMode='text';el.autocomplete='off';el.setAttribute('aria-label',el.closest('.field')?.querySelector('label')?.textContent??'Mois (AAAA-MM)');
 const group=document.createElement('div');group.className='fc-month-controls';el.before(group);group.append(el);
 for(const d of [-1,1]){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=d===-1?'‹':'›';b.setAttribute('aria-label',d===-1?'Mois précédent':'Mois suivant');b.onclick=()=>{const value=validMonth(el.value)?el.value:monthNow();const [y,m]=value.split('-').map(Number),i=y*12+m-1+d;el.value=Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0');el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};if(d===-1)group.prepend(b);else group.append(b);}
}
