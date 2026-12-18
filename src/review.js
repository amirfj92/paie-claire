import {money} from './engine.js';
import {lineFormulas} from './visuals.js';
import {convertSalary} from './hourly.js';

export function lineChecks(rows){
 return rows.flatMap((row,index)=>lineFormulas(row).map(f=>({
  ok:f.ok,title:`Ligne reconnue n° ${index+1} · ${row.title} · ${f.side}`,
  message:`${f.percent?'Base × taux':'Quantité × prix'} en valeur absolue → ${money(f.expected)}. Montant lu en valeur absolue → ${money(Math.abs(f.actual))}. ${f.ok?'':'Vérifiez les colonnes sur l’original, les arrondis et les régularisations.'}`
 })));
}

export function purchasingTime(net,hours,price,day){
 if(![net,hours,price,day].every(n=>Number.isFinite(n)&&n>0)||day>24)return null;
 const duration=price*hours/net;
 return {minutes:Math.round(duration*60),days:duration/day,hourly:net/hours};
}

export function offer(amount,hours,rate,bonus){
 if(!Number.isFinite(bonus)||bonus<0||!(amount>0))return null;
 return convertSalary({amount:amount*12+bonus,hours,rate,period:'year',direction:'gross'})?.net??null;
}

export function explainChange({changes,contributions,complete,residual}){
 const n=changes.after;
 if(!Number.isFinite(n))return '<p>Renseignez le net versé des deux mois pour expliquer sa variation.</p>';
 const labels={gross:'Salaire brut',employee:'Cotisations salariales',adjustments:'Ajustements nets',tax:'Impôt prélevé'};
 const items=contributions.filter(c=>c.value).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));
 if(complete&&residual)items.push({key:'rest',value:residual});
 const scale=Math.max(...items.map(c=>Math.abs(c.value)),0.01);
 const headline=n===0?'Votre net reste stable':`Vous recevez ${money(Math.abs(n))} de ${n>0?'plus':'moins'}`;
 const rows=items.map(({key,value})=>{
  const sign=value>0?'+':'−';
  const text=key==='rest'?'Écart non expliqué':labels[key]+(changes[key]>0?' en hausse':' en baisse');
  return `<div class="effect"><span>${text}</span><b>${sign}${money(Math.abs(value))}</b><i style="width:${100*Math.abs(value)/scale}%;background:${value>0?'var(--chart-net)':'var(--chart-tax)'}"></i></div>`;
 }).join('');
 return `<section class="balance"><h3>${headline}</h3><p>Effet de chaque variation sur le montant versé, du premier au second mois.</p>${rows}${!complete?'<p>Explication partielle. Certaines valeurs manquent.</p>':residual?'<p>Vérifiez les montants et les ajustements sur les deux bulletins.</p>':'<p>Les montants renseignés expliquent tout l’écart.</p>'}</section>`;
}
