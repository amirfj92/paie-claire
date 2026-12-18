// Calculs indicatifs, sans stockage des saisies.
const positive = n => Number.isFinite(n) && n > 0;
const valid = n => Number.isFinite(n) && n >= 0;
const euro = n => n.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const number = n => n.toLocaleString('fr-FR',{maximumFractionDigits:2});
export function freelance(net,expenses,days,rate){
 if(!positive(net)||!valid(expenses)||!positive(days)||days>366||!valid(rate)||rate>=100)return null;
 const revenue=(net+expenses)*12/(1-rate/100);
 const daily=Math.ceil(revenue/days*100)/100;
 return {revenue,daily,annualFees:revenue*rate/100,annualCosts:expenses*12};
}
export function ticker(net,hours,elapsed,goal){
 if(!positive(net)||!positive(hours)||!valid(elapsed)||!valid(goal))return null;
 const hourly=net/hours,earned=hourly*elapsed/3600;
 return {earned,hourly,remaining:Math.max(0,(goal-earned)/hourly)};
}
export function premium(rate,hours,bonus){
 if(!positive(rate)||!positive(hours)||!valid(bonus))return null;
 const base=hours*rate,extra=base*bonus/100;
 return {base,extra,total:base+extra};
}
const fields={
 pro:[['Net mensuel visé avant impôt (€)',2000],['Frais professionnels par mois (€)',200],['Jours facturés par an',200],['Cotisations sur le CA (%)','21,2']],
 clock:[['Net versé par mois (€)',1890],['Heures payées par mois','151,67'],['Objectif (€)',100],['Minutes déjà travaillées',0]],
 extra:[['Taux horaire brut (€)',15],['Heures concernées',4],['Majoration (%)',25]],
 night:[['Taux horaire brut (€)',15],['Heures de nuit',8],['Majoration (%)',10]],
 gross:[['Salaire brut (€)',2500],['Cotisations salariales (%)',20],['Impôt prélevé (€)',110]],
 hourly:[['Net versé (€)',1890],['Heures payées','151,67']],
 compare:[['Premier net (€)',1900],['Heures du premier poste',150],['Second net (€)',2050],['Heures du second poste',169]]
};
const labels={pro:'Du salariat à la micro-entreprise',clock:'Mon salaire en direct',extra:'Heures supplémentaires',night:'Prime de nuit',gross:'Du brut au net',hourly:'Taux horaire moyen',compare:'Comparer deux salaires'};
const tips={
 pro:'Estimation hors TVA, impôt, ACRE et contribution à la formation. Incluez vos dépenses annuelles (assurance, CFE éventuelle…) divisées par 12. Déduisez congés, prospection et administration de vos jours facturables. Vérifiez votre régime et vos plafonds avant de fixer un tarif.',
 clock:'Compteur indicatif sur la base du net moyen, primes et remboursements compris. Mettez en pause pendant les interruptions. Fermer ou recharger la page arrête la session.',
 night:'Exemple fictif. Indiquez la majoration de votre accord. Si la prime est forfaitaire ou le repos compensateur seul prévu, cette formule ne convient pas.',
 extra:'Saisissez une tranche à la fois avec le taux prévu par votre accord. Le total inclut déjà la rémunération de base des heures saisies.',
 gross:'Taux fictif modifiable. Hors remboursements et autres ajustements.',
 hourly:'Moyenne sur le mois, primes et remboursements inclus.',
 compare:'Utilisez la même définition du net et la même période pour les deux offres.'
};
const row=(k,v)=>`<div><span>${k}</span><strong>${v}</strong></div>`;
const duration=s=>[Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s)%60].map(x=>String(x).padStart(2,'0')).join(' : ');
export function mount(box,kind,withSlip=false){
 const pro=kind==='pro',clock=kind==='clock';
 box.classList.add('nf-sim');
 box.innerHTML=`<h3>${labels[kind]}</h3><p>Exemple modifiable · calcul sur cet appareil</p>
 ${withSlip?'<button type="button" class="secondary copy-pay" disabled>Reprendre mon bulletin confirmé</button><small class="origin"></small>':''}
 ${pro?`<label>Activité micro · repères 2026<select><option value="21.2">Services BIC · 21,2 %</option><option value="25.6">Libéral BNC hors Cipav · 25,6 %</option><option value="12.3">Vente de marchandises · 12,3 %</option><option value="">Taux personnalisé</option></select></label>`:''}
 <div class="sim-inputs">${fields[kind].map(([label,v])=>`<label>${label}<input autocomplete="off" inputmode="decimal" value="${v}"></label>`).join('')}</div>
 ${clock?'<div class="timer-actions"><button class="primary run">Démarrer</button><button class="secondary clear">Remettre à zéro</button></div>':''}
 <div class="sim-out" aria-live="${clock?'off':'polite'}"></div>
 <p>${tips[kind]}</p>
 ${pro?`<p><a href="https://entreprendre.service-public.gouv.fr/vosdroits/F37353" target="_blank" rel="noopener noreferrer">Barème du régime micro-social ↗</a></p>
 <a class="promo-btn" href="/vers/facture/" target="_blank" rel="noopener noreferrer nofollow">Créer ma première facture avec NovaFact ↗</a>
 <p><a href="/vers/tjm/" target="_blank" rel="noopener noreferrer nofollow">Affiner mon tarif sur NovaFact ↗</a></p>`:''}`;
 const inputs=[...box.querySelectorAll('input')],select=box.querySelector('select'),out=box.querySelector('.sim-out');
 const run=box.querySelector('.run'),copy=box.querySelector('.copy-pay');
 let started=null,seconds=0,interval,source;
 const elapsed=()=>seconds+(started===null?0:Math.max(0,Date.now()-started)/1000);
 function refresh(){
  const [a,b,c,d]=inputs.map(i=>{const s=i.value.replace(/\s/g,'').replace(',','.');return /^\d+(?:\.\d+)?$/.test(s)&&Number(s)<=1e9?Number(s):NaN;});
  let html='';
  if(pro){
   const f=freelance(a,b,c,d);
   if(f)html=row('Tarif journalier HT minimum estimé',euro(f.daily))+row('CA annuel HT à encaisser',euro(f.revenue))+row('CA mensuel moyen HT',euro(f.revenue/12))+row('Cotisations annuelles',euro(f.annualFees))+row('Frais annuels',euro(f.annualCosts))+row('Calcul du CA',euro((a+b)*12)+' ÷ '+(1-d/100).toLocaleString('fr-FR',{maximumFractionDigits:12}));
  }else if(clock){
   const time=elapsed()+d*60;
   const t=ticker(a,b,time,c);
   if(t&&d<=1440)html=row('Gain estimé',euro(t.earned))+row('Temps comptabilisé',duration(time))+row('Par heure',euro(t.hourly))+row('Par minute',euro(t.hourly/60))+(c?row('Objectif',t.remaining?number(t.remaining)+' h restantes':'Atteint')+`<progress max="${c}" value="${Math.min(c,t.earned)}" aria-label="Progression vers l’objectif"></progress>`:'');
   run.disabled=!html&&started===null;
  }else if(kind==='night'||kind==='extra'){
   const p=premium(a,b,c);
   if(p)html=row('Majoration brute seule',euro(p.extra))+row('Base des heures',euro(p.base))+row('Total brut',euro(p.total));
  }else if(kind==='gross'&&positive(a)&&valid(b)&&b<100&&valid(c)){
   const net=a*(1-b/100);
   html=row('Net avant impôt',euro(net))+row('Net versé estimé',euro(net-c));
  }else if(kind==='hourly'&&valid(a)&&positive(b))html=row('Net horaire',euro(a/b));
  else if(kind==='compare'&&valid(a)&&positive(b)&&valid(c)&&positive(d))html=row('Premier poste par heure',euro(a/b))+row('Second poste par heure',euro(c/d))+row('Écart mensuel du second',euro(c-a));
  out.innerHTML=html||'Vérifiez les valeurs, les heures et les jours. Les cotisations doivent être inférieures à 100 %.';
 }
 function stop(){
  seconds=elapsed();started=null;clearInterval(interval);
  if(clock){run.textContent=seconds?'Reprendre':'Démarrer';inputs.forEach(i=>i.disabled=false);if(copy)copy.disabled=!source;}
 }
 function zero(){stop();seconds=0;inputs[3].value='0';run.textContent='Démarrer';refresh();}
 if(clock){
  run.onclick=()=>{
   if(started!==null){stop();refresh();return;}
   started=Date.now();run.textContent='Pause';inputs.forEach(i=>i.disabled=true);if(copy)copy.disabled=true;
   interval=setInterval(()=>{if(!document.hidden&&box.getClientRects().length)refresh();},1000);refresh();
  };
  box.querySelector('.clear').onclick=zero;
 }
 if(select){
  select.onchange=()=>{inputs[3].value=select.value.replace('.',',');refresh();};
  inputs[3].oninput=()=>select.value='';
 }
 box.addEventListener('input',refresh);
 if(copy)copy.onclick=()=>{
  if(!source)return;
  if(clock)zero();
  inputs[0].value=String(pro?source.before:source.after).replace('.',',');
  if(clock)inputs[1].value=String(source.hours).replace('.',',');
  box.querySelector('.origin').textContent=pro?'Net avant impôt repris. Retirez les remboursements et primes ponctuelles si nécessaire.':'Net versé et heures repris.';
  refresh();
 };
 refresh();
 return {
  sync(v){source=(pro?v?.before>0:v?.after>0&&v.hours>0)?v:null;if(copy)copy.disabled=!source||started!==null;},
  reset(){stop();seconds=0;if(run)run.textContent='Démarrer';inputs.forEach(i=>i.value=i.defaultValue);if(select)select.selectedIndex=0;if(copy)box.querySelector('.origin').textContent='';refresh();}
 };
}

