import {initForecast,syncForecast,syncForecastHistory,resetForecast} from './forecast-ui.js';
import {initMore,syncMore,resetMore} from './app.js';
import {initLab,syncLab,resetLab} from './lab.js';
import {detectedPayMonth,captureLines,renderMonthComparison} from './month-comparison.js';
import {renderTrend} from './navigation.js';
import {fields,money,parseNumber} from './engine.js';
import {comparisonKeys,compareMonths,annualSummary,smicCheck,raiseEstimate,leaveEstimate,publicLeave,premium} from './advanced.js';
const $=id=>document.getElementById(id);
const read=id=>parseNumber($(id).value);
const label=k=>fields.find(f=>f[0]===k)?.[1]??k;
const sign=n=>Number.isFinite(n)?(n>0?'+':'')+(money(n)): 'Non comparable';
const fmt=(k,n)=>!Number.isFinite(n)?'—':k==='hours'?n.toLocaleString('fr-FR')+' h':money(n);
const delta=(k,n)=>!Number.isFinite(n)?'—':(n>0?'+':'')+fmt(k,n);
const input=(id,title,placeholder='',value='',unit='€')=>`<div class="field"><label for="${id}">${title}</label><div class="unit"><input id="${id}" inputmode="decimal" placeholder="${placeholder}" value="${value}"><span>${unit}</span></div></div>`;
const output=id=>`<div id="${id}" class="tool-output" aria-live="polite"></div>`;
const cards=items=>`<div class="extra-results">${items.map(([a,b])=>`<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div>`;
const source=(url,title)=>`<a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
let entries=[], current=null, sample=false, currentLines=null, currentMonth=null;
export function initAdvanced(){
 $('advanced').innerHTML=`<div class="section-title"><div><p class="eyebrow">ALLER PLUS LOIN</p><h2>Mes outils de paie</h2><p>Comparer, vérifier et anticiper ses revenus.</p></div></div>
 <div class="panel tool-panel"><h3>Pourquoi mon salaire a changé ?</h3><p>Importez un premier bulletin, vérifiez ses chiffres et confirmez son mois. Puis importez le second : l’explication apparaît automatiquement dès que les deux mois sont confirmés.</p><div class="tool-actions"><button id="compare-import" class="primary" type="button">Importer un premier bulletin</button></div><p id="compare-progress" class="small-note" role="status"></p><p class="tiny">Tout reste sur cet appareil dans cette session. Vous pouvez comparer deux emplois, sans en déduire une anomalie. Pour suivre un même emploi, choisissez ses bulletins mensuels ; le bilan annuel doit rester limité à ce même emploi.</p>
 <div class="tool-actions"><div class="field"><label for="save-month">Mois du bulletin confirmé</label><div class="month-entry"><button id="save-month-prev" type="button" class="secondary" aria-label="Mois précédent">−</button><input id="save-month" type="text" inputmode="text" placeholder="AAAA-MM" maxlength="7" autocomplete="off" aria-describedby="month-status"><button id="save-month-next" type="button" class="secondary" aria-label="Mois suivant">+</button></div></div><button id="save-month-btn" class="primary" disabled>Confirmer ce mois</button><button id="demo-months" class="secondary">Exemple fictif</button></div><p id="month-status" role="status" class="tiny"></p><div id="month-list"></div>
 <div class="tool-actions"><div class="field"><label for="compare-a">Premier mois</label><select id="compare-a"></select></div><div class="field"><label for="compare-b">Second mois</label><select id="compare-b"></select></div></div>${output('compare-output')}
 <details class="month-detail"><summary>Mon bilan annuel</summary><div class="tool-actions"><div class="field"><label for="annual-year">Année du bilan</label><select id="annual-year"></select></div></div>${output('annual-output')}</details></div>
 <div class="tool-grid">
 <article class="panel tool-panel"><h3>Mon salaire face au SMIC</h3><p>Repère historique horaire brut en France hors Mayotte, de 2022 à décembre 2026. Pour un salarié adulte de droit commun ; pas un contrôle juridique.</p><div class="tool-form"><div class="field"><label for="smic-month">Mois de paie</label><input id="smic-month" type="month" min="2022-01" max="2026-12" value="2026-12"></div>${input('smic-hour','Taux horaire brut comparable','12,50','','€/h')}</div><button id="smic-use" class="secondary" disabled>Reprendre le taux déclaré</button>${output('smic-output')}<p class="tiny">Utilisez uniquement la rémunération horaire retenue pour le SMIC, pas le brut moyen avec toutes les primes. Certains compléments comptent, d’autres non. Cas particuliers (mineurs, apprentis, agents publics, Mayotte) non calculés ; vérifiez aussi votre minimum conventionnel.</p>${source('https://www.insee.fr/fr/statistiques/1375188','Historique Insee')} · ${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F2300','Règles du SMIC')}</article>
 <article class="panel tool-panel"><h3>Simuler une augmentation</h3><p>Comparez votre salaire actuel à une hausse ou une baisse, en gardant les mêmes heures et le même pourcentage de cotisations.</p><div class="tool-form">${input('raise-gross','Brut mensuel','','2500')}${input('raise-percent','Variation','','5','%')}${input('raise-rate','Cotisations estimées','','20','%')}${input('raise-hours','Heures par mois','','151,67','h')}</div><button id="raise-use" class="secondary" disabled>Reprendre mon bulletin</button>${output('raise-output')}<p class="tiny">Estimation avant impôt sur 12 mois identiques. Le taux de 20 % initial est fictif.</p></article>
 <article class="panel tool-panel"><h3>Primes de nuit, dimanche et jours fériés</h3><div class="field"><label for="premium-kind">Type de travail</label><select id="premium-kind"><option value="night">Nuit</option><option value="sunday">Dimanche</option><option value="holiday">Jour férié</option><option value="may">1er mai (privé)</option></select></div><p id="premium-explain" class="small-note"></p><div class="tool-form">${input('premium-hour','Brut horaire normal','15','','€/h')}${input('premium-hours','Heures concernées','8','','h')}${input('premium-percent','Majoration applicable','25','','%')}${input('premium-rate','Cotisations estimées','','20','%')}</div>${output('premium-output')}<p class="tiny">Le pourcentage doit venir de votre accord ou situation. Ce calcul ne cumule pas les majorations et ne modélise pas les exonérations. Les agents publics ont leurs propres règles.</p>${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F2212','Nuit')} · ${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F13887','Dimanche')} · ${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F2405','Jours fériés')}</article>
 <article class="panel tool-panel"><h3>Congés payés et congés annuels</h3><div class="field"><label for="leave-sector">Statut</label><select id="leave-sector"><option value="private">Salarié du privé</option><option value="public">Agent public</option></select></div><div id="leave-private"><p>Comparez le dixième du brut de référence au maintien de salaire pour les jours pris.</p><div class="tool-form">${input('leave-ref','Brut de référence éligible','30000')}${input('leave-acquired','Jours acquis','25','','j')}${input('leave-taken','Jours pris','5','','j')}${input('leave-maintained','Brut maintenu pour ces jours','600')}</div><p class="tiny">Saisissez les jours dans la même unité (ouvrés ou ouvrables) et le maintien calculé selon vos horaires réels. Certaines sommes sont exclues de la base du dixième.</p></div><div id="leave-public" hidden><p>Nombre de jours de congés annuels pour une année complète de service, hors jours supplémentaires et cas particuliers.</p>${input('leave-days','Jours travaillés par semaine','','5','j')}</div>${output('leave-output')}${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F33359','Indemnité du privé')} · ${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F488','Congés du public')}</article>
 </div>
 <article class="panel tool-panel"><h3>Privé, contractuel ou fonctionnaire : comprendre les différences</h3><div class="field"><label for="sector-kind">Votre statut</label><select id="sector-kind"><option value="private">Salarié du privé</option><option value="contract">Agent public contractuel (ex. AED)</option><option value="civil">Fonctionnaire titulaire</option></select></div><div id="sector-output" class="tool-output"></div><p class="tiny">Le statut ne permet pas de déduire un taux de cotisations unique. Les bases, primes et régimes varient. Pour comparer deux rémunérations réelles, utilisez la comparaison de bulletins, même si les statuts diffèrent.</p>${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F2302','Cotisations du privé')} · ${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F469','Contractuels')} · ${source('https://www.service-public.gouv.fr/particuliers/vosdroits/F468','Fonctionnaires')}</article>`;
 $('save-month-btn').onclick=()=>{
  const month=$('save-month').value;
  if(!current||!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)){ $('month-status').textContent='Confirmez un bulletin et saisissez son mois au format AAAA-MM (2000 à 2099).';$('save-month').setAttribute('aria-invalid','true');return;}
  $('save-month').removeAttribute('aria-invalid');
  if(entries.some(e=>!!e.sample!==sample)){$('month-status').textContent='Les exemples fictifs et les bulletins personnels doivent rester séparés. Retirez les mois précédents pour changer de mode.';return;}
  if(entries.some(e=>e.month===month)){$('month-status').textContent='Ce mois est déjà présent. Retirez-le avant de le remplacer.';return;}
  if(entries.length>=60){$('month-status').textContent='Limite : 60 mois.';return;}
  entries.push({month,sample,values:{...current},lines:currentLines});$('month-status').textContent='Bulletin ajouté pour '+month+'.';renderMonths();
 };
 for(const [id,delta] of [['save-month-prev',-1],['save-month-next',1]])$(id).onclick=()=>{
 const v=$('save-month').value,match=v.match(/^(20\d{2})-(0[1-9]|1[0-2])$/);
 if(!match){$('month-status').textContent='Saisissez d’abord un mois AAAA-MM.';return;}
 const d=new Date(Date.UTC(+match[1],+match[2]-1+delta,1));
 if(d.getUTCFullYear()<2000||d.getUTCFullYear()>2099)return;
 $('save-month').value=d.toISOString().slice(0,7);$('save-month').removeAttribute('aria-invalid');
};
$('save-month').oninput=()=>$('save-month').removeAttribute('aria-invalid');
 $('demo-months').onclick=()=>{
  if(entries.length){$('month-status').textContent='Retirez les bulletins présents avant de charger un exemple fictif.';return;}
  entries=[{sample:true,month:'2026-10',values:{gross:2500,employee:500,adjustments:0,before:2000,tax:100,after:1900,hours:151.67}},{sample:true,month:'2026-11',values:{gross:2700,employee:540,adjustments:30,before:2190,tax:110,after:2080,hours:151.67}}];$('month-status').textContent='Deux mois fictifs ajoutés (aucune donnée personnelle).';renderMonths();
 };
 for(const id of ['compare-a','compare-b','annual-year'])$(id).onchange=renderHistory;
 for(const id of ['smic-month','smic-hour','raise-gross','raise-percent','raise-rate','raise-hours','premium-kind','premium-hour','premium-hours','premium-percent','premium-rate','leave-sector','leave-ref','leave-acquired','leave-taken','leave-maintained','leave-days','sector-kind'])$(id).addEventListener('input',renderTools);
 $('smic-use').onclick=()=>{if(current&&Number.isFinite(current.hourly)){$('smic-hour').value=current.hourly;if($('save-month').value)$('smic-month').value=$('save-month').value;renderTools();}};
 $('raise-use').onclick=()=>{if(!current)return;$('raise-gross').value=current.gross;$('raise-hours').value=current.hours;$('raise-rate').value=(current.employee/current.gross*100).toFixed(4);renderTools();};
 initLab();initMore();initForecast();renderMonths();renderTools();
}
export function setAdvancedCurrent(v,demo=false,recognized=[],raw=""){
 syncLab(v);syncMore(v);syncForecast(v,demo,recognized,raw);sample=demo;
 current=v;currentLines=v?captureLines(recognized):null;currentMonth=v?detectedPayMonth(raw):null;$('save-month').value=currentMonth??'';$('save-month').removeAttribute('aria-invalid');$('save-month-btn').disabled=!v;$('smic-use').disabled=!(v&&Number.isFinite(v.hourly));$('raise-use').disabled=!(v&&v.gross>0&&v.hours>0&&Number.isFinite(v.employee)&&v.employee>=0&&v.employee<v.gross);
}
export function resetAdvanced(){
 resetLab();resetMore();resetForecast();entries=[];setAdvancedCurrent(null);$('month-status').textContent='';$('save-month').value='';$('smic-month').value='2026-12';$('smic-hour').value='';$('raise-gross').value='2500';$('raise-percent').value='5';$('raise-rate').value='20';$('raise-hours').value='151,67';$('premium-kind').value='night';for(const id of ['premium-hour','premium-hours','premium-percent','leave-ref','leave-acquired','leave-taken','leave-maintained'])$(id).value='';$('premium-rate').value='20';$('leave-days').value='5';$('leave-sector').value='private';$('sector-kind').value='private';renderMonths();renderTools();
}
export function openComparisonAfterImport(){
 $('advanced').querySelector('.switches button')?.click();location.hash='comparison';
 $('month-status').textContent=currentMonth?'Mois repéré : '+currentMonth+'. Confirmez ou corrigez-le.':'Mois non identifié : renseignez le mois du bulletin (pas la date du versement).';
}
function renderMonths(){
 entries.sort((a,b)=>a.month.localeCompare(b.month));syncForecastHistory(entries);
 $('compare-import').textContent=entries.length?'Importer le bulletin suivant':'Importer un premier bulletin';
 $('compare-progress').textContent=entries.length<2?entries.length+' / 2 bulletins confirmés pour comparer.':entries.length+' bulletins confirmés. Sélectionnez les mois à comparer.';
 $('month-list').innerHTML=entries.map(e=>`<div class="month-row"><strong>${e.month}${e.sample?" · Exemple":""}</strong><span>Net à payer indiqué : ${money(e.values.after)}</span><button class="secondary" data-remove="${e.month}" aria-label="Retirer ${e.month}">Retirer</button></div>`).join('');
 $('month-list').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{entries=entries.filter(e=>e.month!==b.dataset.remove);$('month-status').textContent='Mois retiré.';renderMonths();});
 $('compare-a').closest('.tool-actions').hidden=entries.length<2;$('annual-year').closest('.tool-actions').hidden=!entries.length;
 const choices=entries.map(e=>`<option value="${e.month}">${e.month}</option>`).join('');
 $('compare-a').innerHTML=choices;$('compare-a').selectedIndex=Math.max(0,entries.length-2);$('compare-b').innerHTML=choices;$('compare-b').selectedIndex=entries.length-1;
 $('annual-year').innerHTML=[...new Set(entries.map(e=>e.month.slice(0,4)))].reverse().map(y=>`<option>${y}</option>`).join('');
 renderHistory();
}
function renderHistory(){
 const a=entries.find(e=>e.month===$('compare-a').value),b=entries.find(e=>e.month===$('compare-b').value);
 if(a&&b&&a!==b){
  const c=compareMonths(a.values,b.values);
  $('compare-output').innerHTML=`${renderMonthComparison(a,b)}<details class="month-detail"><summary>Détail des deux mois</summary><div class="table-wrap"><table class="conversion-table"><thead><tr><th>Élément</th><th>${a.month}</th><th>${b.month}</th><th>Écart</th></tr></thead><tbody>${comparisonKeys.map(k=>`<tr><th scope="row">${label(k)}</th><td>${fmt(k,a.values[k])}</td><td>${fmt(k,b.values[k])}</td><td>${delta(k,c.changes[k])}</td></tr>`).join('')}</tbody></table></div></details>`;
 }else $('compare-output').innerHTML='<p>Ajoutez et sélectionnez deux mois différents pour les comparer.</p>';
 const year=$('annual-year').value;
 if(!year){$('annual-output').innerHTML='<p>Ajoutez des bulletins pour obtenir le bilan annuel.</p>';return;}
 const s=annualSummary(entries,year);
 $('annual-output').innerHTML=`<h4>Bilan ${year} · ${s.months}/12 mois</h4><div class="table-wrap"><table class="conversion-table"><thead><tr><th>Élément</th><th>Somme des valeurs connues</th><th>Mois renseignés</th></tr></thead><tbody>${Object.entries(s.totals).map(([k,t])=>`<tr><th scope="row">${label(k)}</th><td>${fmt(k,t.value)}</td><td>${t.count}/12</td></tr>`).join('')}</tbody></table></div><p class="tiny">${s.missing.length?'Mois absents : '+s.missing.join(', ')+'. ':'Les 12 mois sont présents. '}Un champ absent n’est jamais considéré comme zéro. Pas d’extrapolation ni de cumul annuel du bulletin.</p>`;
 renderTrend(entries,year);
}
function renderTools(){
 const s=smicCheck({month:$('smic-month').value,hourly:read('smic-hour')});
 $('smic-output').innerHTML=s?cards([['SMIC horaire brut',money(s.minimum)],['Écart de votre taux',s.difference===null?'À renseigner':sign(s.difference)]])+(s.difference===null?'':`<p class="small-note">${s.difference<0?'Votre taux saisi est sous le repère : vérifiez les éléments éligibles et votre statut.':'Votre taux saisi atteint ou dépasse le repère, sans garantie de conformité.'}</p>`):'<p>Mois non couvert par les données vérifiées.</p>';
 const r=raiseEstimate({gross:read('raise-gross'),percent:read('raise-percent'),rate:read('raise-rate'),hours:read('raise-hours')});
 $('raise-output').innerHTML=r?cards([['Net actuel estimé',money(r.oldNet)],['Nouveau brut mensuel',money(r.gross)],['Nouveau net estimé',money(r.net)],['Gain net mensuel',sign(r.gain)],['Gain net annuel',sign(r.annualGain)],['Nouveau net horaire',money(r.netHourly)] ]):'<p>Renseignez des valeurs valides.</p>';
 const explanations={night:'Le travail de nuit peut donner lieu à une majoration selon l’accord applicable, en plus du repos prévu pour les travailleurs de nuit.',sunday:'Le dimanche n’implique pas systématiquement une majoration salariale. Vérifiez votre convention ou les règles du secteur.',holiday:'La rémunération des jours fériés travaillés dépend des dispositions applicables. Le 1er mai est un cas distinct.',may:'Dans le privé, le 1er mai travaillé donne en principe droit à une rémunération doublée (+100 %).'};
 $('premium-explain').textContent=explanations[$('premium-kind').value];
 const p=premium({hourly:read('premium-hour'),hours:read('premium-hours'),percent:read('premium-percent'),rate:read('premium-rate')});
 $('premium-output').innerHTML=p?cards([['Prime brute seule',money(p.bonus)],['Prime nette estimée',money(p.netBonus)],['Brut heures incluses',money(p.total)]]):'<p>Saisissez les heures, le taux et la majoration.</p>';
 const pub=$('leave-sector').value==='public';$('leave-private').hidden=pub;$('leave-public').hidden=!pub;
 if(pub){const d=publicLeave(read('leave-days'));$('leave-output').innerHTML=d===null?'<p>Renseignez vos jours de travail hebdomadaires.</p>':cards([['Congés annuels de référence',d.toLocaleString('fr-FR')+' jours']]);}
 else{const l=leaveEstimate({referenceGross:read('leave-ref'),acquired:read('leave-acquired'),taken:read('leave-taken'),maintained:read('leave-maintained')});$('leave-output').innerHTML=l?cards([['Règle du dixième',money(l.tenth)],['Maintien du salaire saisi',money(l.maintained)],['Montant brut le plus favorable',money(l.best)]]):'<p>Renseignez les quatre valeurs (jours pris ≤ jours acquis).</p>';}
 const sectors={private:[['Salaire de base','Rémunération prévue au contrat, primes et heures en plus selon les accords.'],['Retraite','Assurance retraite et retraite complémentaire Agirc-Arrco.'],['Congés','Indemnité comparée selon les règles du dixième et du maintien.']],contract:[['Rémunération','Selon le contrat et les règles de l’administration : traitement ou rémunération, indemnités éventuelles.'],['Retraite','Assurance retraite et Ircantec, distincte d’Agirc-Arrco.'],['Congés','Congés annuels du public ; certaines fonctions comme AED suivent aussi un calendrier et une organisation spécifiques.']],civil:[['Traitement','Souvent calculé à partir d’un indice ; primes et indemnités peuvent s’ajouter.'],['Retraite','Régime statutaire selon la situation, et RAFP pour les agents concernés ; exceptions possibles.'],['Congés','Congés annuels du public et règles propres à l’administration.']]};
 $('sector-output').innerHTML=sectors[$('sector-kind').value].map(([a,b])=>`<div class="metric"><strong>${a}</strong><small>${b}</small></div>`).join('');
}
