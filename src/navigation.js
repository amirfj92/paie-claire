import {prefillForecast} from './forecast-ui.js';
import {money,norm} from './engine.js';
import {trend,csv} from './insights.js';
const $=id=>document.getElementById(id);
const show=(el,on)=>el.hidden=!on;
const hero=document.querySelector('.hero'),workspace=document.querySelector('.workspace');

export function showReport(v,checks,demo){
 $('demo-note').dataset.active=String(demo);
 const root=$('results'),lines=$('lines');
 const warnings=checks.filter(c=>!c.ok).length;
 const summary=document.createElement('div');
 summary.className='summary-strip';
 summary.innerHTML=`<div><small>${demo?'Exemple fictif · ':''}Net à payer sur votre compte</small><strong>${money(v.after)}</strong></div><div><small>Brut mensuel</small><strong>${money(v.gross)}</strong></div><div><small>Cotisations salariales</small><strong>${money(v.employee)}</strong></div><button data-check>${warnings?warnings+' point(s) à vérifier':checks.length?checks.length+' calculs cohérents':'Contrôles incomplets'} ↗</button>`;
 const tabs=document.createElement('div');tabs.className='switches';
 const panels=[['Synthèse','.plain-summary'],['Détail & heures','.hour-section,.result-grid,.visual-section'],['Vérifications','.calculation-panel,.result-lower'],['Lignes du bulletin','']];
 const select=i=>{
  panels.forEach(([,selector],j)=>{if(selector)root.querySelectorAll(selector).forEach(n=>show(n,i===j));tabs.children[j].setAttribute('aria-pressed',String(i===j));});
  show(lines,i===3);
 };
 panels.forEach(([title],i)=>{const b=document.createElement('button');b.textContent=title;b.onclick=()=>select(i);tabs.append(b);});
 tabs.lastChild.hidden=!$('line-list').children.length;
 summary.querySelector('button').onclick=()=>{select(2);root.querySelector('.audit').scrollIntoView({block:'start'});};
 root.querySelector('.section-title').after(summary,tabs);
 root.querySelector('h2').textContent=demo?'Exemple de bulletin':'Votre salaire expliqué';
 root.querySelector('[data-open-checks]').onclick=()=>{select(2);root.querySelector('.audit').scrollIntoView({block:'start'});};
 root.querySelector('.section-title p:last-child').textContent=demo?'Tous les montants de cet exemple sont fictifs.':'Calculs fondés sur les montants confirmés.';
 const edit=document.createElement('a');edit.href='#saisie';edit.className='secondary';edit.textContent='Modifier';root.querySelector('.actions').prepend(edit);
 root.querySelector('a[href="#lines"]')?.addEventListener('click',e=>{e.preventDefault();if(!tabs.lastChild.hidden){select(3);lines.scrollIntoView();}});
 if(tabs.lastChild.hidden)root.querySelector('a[href="#lines"]')?.parentElement.remove();
 root.querySelector('a[href="#advanced"]').href='#comparison';
 root.querySelector('.print-report').insertAdjacentHTML('beforebegin','<div class="next-tools"><a href="#pro">Passer en indépendant →</a><a href="#clock">Mon salaire en direct →</a><a href="#forecast">Prévoir ma prochaine paie →</a></div>');
 root.querySelector('a[href="#forecast"]').onclick=()=>prefillForecast();
 select(0);go('rapport');
}
export function showEntry(){go('saisie');}
function go(name){if(location.hash==='#'+name)route();else location.hash=name;}
function route(){
 let page=location.hash.slice(1)||'top';
 const forecastPage=page==='forecast';
 if(page==='comparison'){document.querySelector('#advanced .switches button').click();page='advanced';}
 if(['pro','clock','forecast'].includes(page)){
  document.querySelectorAll('#advanced .switches button')[page==='pro'?7:page==='clock'?8:9].click();
  page='advanced';
 }
 const menus=$('advanced').querySelector('.switches');menus.hidden=forecastPage; $('advanced').firstElementChild.hidden=forecastPage; document.body.classList.toggle('forecast-route',forecastPage);
 if(page==='rapport'&&!$('results').children.length)page='analyse';
 if(!['top','analyse','saisie','rapport','conversion','advanced','faq'].includes(page))page='top';
 const home=page==='top',entry=['analyse','saisie'].includes(page),report=page==='rapport';
 show($('guides'),home||page==='faq');
 show(hero,home);show($('analyse'),home||entry||report);
 show(workspace,home||entry);show(document.querySelector('.fields-panel'),page==='saisie');
 show(document.querySelector('.input-panel'),page!=='saisie');
 show($('analyse').firstElementChild,!report);
 show($('results'),report);
 
 $('lines').hidden=!report||$('results').querySelector('.switches button:last-child')?.getAttribute('aria-pressed')!=='true';
 for(const id of ['conversion','advanced','faq'])show($(id),page===id);
 show(document.querySelector('.sources'),page==='faq');
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+(entry||report||home?'analyse':page)?'page':'false'));
 $('analyse').querySelector('h2').textContent=page==='saisie'?'Vérifiez vos chiffres':'Ajouter un bulletin';
 $('back-report').hidden=report||!$('results').children.length;
 $('demo-note').hidden=$('demo-note').dataset.active!=='true'||page!=='saisie';
 $('manual').textContent=$('results').children.length&&$('demo-note').dataset.active!=='true'?'Modifier mes montants →':'Saisir les montants à la main →';
 $('quick-report').hidden=report||!$('results').children.length||home||entry;
 $('demo-top').hidden=$('demo').hidden=!!$('results').children.length;
 $('demo').hidden=true;
 if(location.hash==='#guides')$('guides').scrollIntoView({behavior:'instant'});
 else window.scrollTo({top:0,behavior:'instant'});
}
export function initNavigation(){
 document.querySelector('.panel-heading').remove();
 document.querySelector('header').insertAdjacentHTML('afterend','<a id="quick-report" href="#rapport" hidden>← Revenir à mon analyse</a>');
 $('analyse').querySelector('.eyebrow').textContent='ANALYSE LOCALE';
 document.querySelector('.fields-panel .panel-heading').innerHTML='<p>Vérifiez les chiffres repérés. Laissez les montants inconnus vides.</p>';
 document.querySelector('.fields-panel').insertAdjacentHTML('afterbegin','<p id="demo-note" class="small-note" hidden>Exemple fictif</p><p id="input-error" role="alert"></p>');
 document.querySelector('.input-panel').insertAdjacentHTML('beforeend','<button class="secondary full" id="manual">Saisir les montants à la main →</button>');
 $('manual').onclick=()=>{if($('demo-note').dataset.active==='true')$('new-slip').click();showEntry();};
 $('manual').textContent='Saisir les montants à la main →';
 $('reset').before(Object.assign(document.createElement('a'),{id:'back-report',href:'#rapport',className:'secondary',textContent:'Mon analyse'}));
 $('reset').onclick=((reset)=>()=>{reset();go('analyse');})($('reset').onclick);
 $('lines').insertAdjacentHTML('afterbegin','<input type="search" id="line-search" placeholder="Rechercher une ligne, par exemple retraite" aria-label="Rechercher une ligne"><p id="line-count" role="status"></p>');
 $('line-search').oninput=()=>{let n=0;for(const el of $('line-list').children){el.hidden=!norm(el.textContent).includes(norm($('line-search').value));if(!el.hidden)n++;} $('line-count').textContent=n+' ligne(s) trouvée(s)';};
 $('advanced').querySelector('.tool-panel').insertAdjacentHTML('beforeend','<a class="secondary" id="next-slip" href="#analyse">Analyser un autre bulletin →</a>');
 $('next-slip').onclick=()=>{$('new-slip').click();};
 const panels=[...$('advanced').querySelectorAll('article.tool-panel')];
 const buttons=document.createElement('div');buttons.className='switches';
 const list=[$('advanced').querySelector('.tool-panel'),...panels];
 ['Comparaison & bilan','SMIC','Augmentation','Primes','Congés','Public / privé','Temps & offres','Indépendant','Salaire en direct','Prévoir ma paie'].forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>{list.forEach((p,j)=>{show(p,j===i);buttons.children[j].setAttribute('aria-pressed',String(i===j));});};buttons.append(b);
 });
 $('advanced').firstElementChild.after(buttons);buttons.firstChild.click();
 window.addEventListener('hashchange',route);route();
}
export function invalidate(){ $('results').replaceChildren();$('back-report').hidden=true; }
export function renderTrend(entries,year){
 const t=trend(entries,year);
 const host=$('annual-output');
 if(!year)return;
 const section=document.createElement('div');section.className='trend';
 section.innerHTML=(t.rows.length?`<h4>Net versé par mois</h4><p>Moyenne sur ${t.rows.length} mois renseigné(s) · <b>${money(t.average)}</b></p>`+t.rows.map(e=>`<div><span>${new Date(e.month+'-01T12:00:00').toLocaleDateString('fr-FR',{month:'short'})}</span><i><b style="width:${Math.abs(e.values.after)/t.peak*100}%;background:${e.values.after<0?'var(--chart-tax)':'var(--chart-net)'}"></b></i><strong>${money(e.values.after)}</strong></div>`).join(''):'')+'<button class="secondary">Exporter le bilan CSV</button><p class="tiny">Ce fichier contient vos montants personnels.</p>';
 section.querySelector('button').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv(entries,year)],{type:'text/csv;charset=utf-8'}));a.download='bilan-'+year+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
 host.prepend(section);
}
