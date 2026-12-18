import {parseNumber,money} from './engine.js';
import {purchasingTime,offer} from './review.js';
const $=id=>document.getElementById(id);
const read=id=>parseNumber($(id).value);
const num=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
const field=(id,label,value)=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" inputmode="decimal" value="${value}"></div>`;
const use=(id,label)=>`<button type="button" class="secondary" id="${id}" disabled>${label}</button>`;
const pair=(label,value)=>`<div class="metric"><span>${label}</span><strong>${value}</strong></div>`;

export function initLab(){
 const host=document.createElement('article');
 host.className='panel tool-panel';
 host.id='lab';
 host.innerHTML=`<h3>Combien d’heures pour cet achat ?</h3>
 <p>Les chiffres de départ sont fictifs. Vous pouvez les modifier ou utiliser votre dernier bulletin confirmé.</p>
 ${use('time-use','Utiliser mon net versé et mes heures')}
 <div class="tool-form">${field('time-net','Net versé (€)','1890')}${field('time-hours','Heures du mois','151,67')}${field('time-price','Prix de l’achat (€)','1200')}${field('time-day','Heures par journée','7')}</div>
 <div id="time-result" class="balance" role="status"></div>
 <p class="tiny">Équivalence sur le net moyen après impôt, primes et remboursements éventuels inclus. Les dépenses courantes ne sont pas déduites.</p>
 <h3>Comparer deux offres</h3><p>Estimation avant impôt sur 12 mois. Adaptez les taux fictifs et indiquez les primes annuelles en plus des 12 salaires.</p>
 ${use('offer-use','Recopier le brut, les heures et le taux du bulletin dans A')}
 <div class="offers">${['A','B'].map((id,i)=>`<fieldset><legend>Offre ${id}</legend>${field(id+'gross','Brut mensuel (€)',i?'2700':'2500')}${field(id+'hours','Heures mensuelles',i?'169':'151,67')}${field(id+'rate','Cotisations estimées (%)','20')}${field(id+'bonus','Primes brutes par an (€)','0')}</fieldset>`).join('')}</div>
 <div id="offer-result" class="balance" role="status"></div><p class="tiny">Même pourcentage appliqué aux primes et au salaire de chaque offre. Les avantages en nature et les frais de trajet sont exclus. Si le bulletin inclut une prime ponctuelle, retirez-la du brut mensuel avant de comparer.</p>`;
 $('advanced').append(host);
 host.oninput=refresh;
 refresh();
}
export function syncLab(v){
 $('time-use').disabled=!(v?.after>0&&v.hours>0);
 $('time-use').onclick=()=>{$('time-net').value=v.after;$('time-hours').value=v.hours;refresh();};
 $('offer-use').disabled=!(v?.gross>0&&v.hours>0&&Number.isFinite(v.employee)&&v.employee>=0&&v.employee<v.gross);
 $('offer-use').onclick=()=>{$('Agross').value=v.gross;$('Ahours').value=v.hours;$('Arate').value=(100*v.employee/v.gross).toFixed(4);refresh();};
}
export function resetLab(){
 for(const el of $('lab').querySelectorAll('input'))el.value=el.defaultValue;
 refresh();
}
function refresh(){
 const t=purchasingTime(...['net','hours','price','day'].map(k=>read('time-'+k)));
 $('time-result').innerHTML=t?`<small>Temps de travail équivalent</small><h3>${t.minutes?Math.floor(t.minutes/60)+' h '+t.minutes%60+' min':'Moins d’une minute'}</h3>Environ ${num(t.days)} journées à ${money(t.hourly)} net par heure.`:'Indiquez des valeurs positives et une journée de 24 h maximum.';
 const [a,b]=['A','B'].map(id=>offer(...['gross','hours','rate','bonus'].map(k=>read(id+k))));
 const result=$('offer-result');
 if(!a||!b){result.textContent='Vérifiez les salaires, les heures, les taux (0 à moins de 100 %) et les primes.';return;}
 const diff=key=>{
  const n=Math.round(b[key]*100)-Math.round(a[key]*100);
  return n===0?'Égalité':`Offre ${n>0?'B':'A'} · +${money(Math.abs(n)/100)}`;
 };
 result.innerHTML='<h3>Net estimé avant impôt</h3>'+[['year','Par an'],['month','Par mois en moyenne'],['hour','Par heure']].map(([key,title])=>pair(title,diff(key))+`<small>A · ${money(a[key])} &nbsp; B · ${money(b[key])}</small>`).join('');
}
