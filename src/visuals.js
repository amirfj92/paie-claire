import {money,parseNumber,norm} from './engine.js';
const finite=Number.isFinite;
const cents=x=>Math.round(x*100);
const colors={gross:'var(--chart-gross)',adjustment:'#729bb9',net:'var(--chart-net)',employee:'var(--gold)',tax:'var(--chart-tax)',deduction:'#735b91',unknown:'#8a9490',employer:'#536f95'};
const item=(id,label,amount)=>({id,label,amount:amount/100,color:colors[id]});
// Balance validated monthly values in integer cents. A balancing residual is explicitly unknown,
// never attributed to social insurance, tax, or a guessed reimbursement.
export function salaryFlow(v){
 if(!finite(v.gross)||v.gross<=0||!finite(v.after)||v.after<0||['employee','tax'].some(k=>finite(v[k])&&v[k]<0))return null;
 const inputs=[item('gross','Salaire brut',cents(v.gross))];
 const outputs=[item('net','Sur votre compte',cents(v.after))];
 const missing=[];
 for(const [k,label] of [['employee','Cotisations salariales'],['tax','Impôt prélevé']]){
  if(finite(v[k]))outputs.push(item(k,label,cents(v[k])));else missing.push(label);
 }
 if(finite(v.adjustments)){
  const a=cents(v.adjustments);
  if(a>0)inputs.push(item('adjustment','Ajustements nets positifs',a));
  if(a<0)outputs.push(item('deduction','Ajustements nets négatifs',-a));
 }else missing.push('Ajustements nets');
 const sum=xs=>xs.reduce((s,x)=>s+cents(x.amount),0);
 const difference=sum(inputs)-sum(outputs);
 if(difference>0)outputs.push(item('unknown','Écart non ventilé',difference));
 if(difference<0)inputs.push(item('unknown','Écart entrant non expliqué',-difference));
 const total=sum(inputs)/100;
 if(total<=0||!finite(total))return null;
 return {inputs:inputs.filter(x=>x.amount>0),outputs:outputs.filter(x=>x.amount>0),total,missing,difference:difference/100};
}
const number=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:4});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=(n,total)=>number(Math.round(n/total*1000)/10)+' %';
function legend(items,total){return '<ul class="visual-legend">'+items.map(x=>`<li><i style="background:${x.color}"></i><span>${x.label}<small>${pct(x.amount,total)}</small></span><strong>${money(x.amount)}</strong></li>`).join('')+'</ul>';}
function donut(flow){
 let pos=0;const segments=flow.outputs.map(x=>{const start=pos;pos+=x.amount/flow.total*100;return x.color+' '+start+'% '+Math.min(100,pos)+'%';});
 return `<div class="donut-layout"><div class="donut" role="img" aria-label="Répartition des sommes disponibles, détail dans la légende" style="background:conic-gradient(${segments.join(',')})"><div><small>Sur votre compte</small><strong>${money(flow.outputs.find(x=>x.id==='net')?.amount??0)}</strong><span>${pct(flow.outputs.find(x=>x.id==='net')?.amount??0,flow.total)}</span></div></div>${legend(flow.outputs,flow.total)}</div>`;
}
// Flow thickness is proportional to euros, with spacing between destination nodes.
function sankey(flow){
 const width=400,height=190,scale=120/flow.total;
 const sizes=(items)=>{let y=20;return items.map(x=>{const h=x.amount*scale;const r={...x,y,h};y+=h+10;return r;});};
 const inputs=sizes(flow.inputs),outputs=sizes(flow.outputs);
 const midTop=20,midX=190,bar=10;
 let offset=0;const incoming=inputs.map(x=>{const y=midTop+offset;offset+=x.h;return `<path d="M 28 ${x.y} C 95 ${x.y}, 125 ${y}, ${midX} ${y} L ${midX} ${y+x.h} C 125 ${y+x.h},95 ${x.y+x.h},28 ${x.y+x.h} Z" fill="${x.color}" opacity=".68"/><rect x="18" y="${x.y}" width="${bar}" height="${x.h}" rx="1" fill="${x.color}"/>`;});
 offset=0;const outgoing=outputs.map(x=>{const y=midTop+offset;offset+=x.h;return `<path d="M 200 ${y} C 267 ${y},305 ${x.y},372 ${x.y} L 372 ${x.y+x.h} C 305 ${x.y+x.h},267 ${y+x.h},200 ${y+x.h} Z" fill="${x.color}" opacity=".68"/><rect x="372" y="${x.y}" width="${bar}" height="${x.h}" rx="1" fill="${x.color}"/>`;});
 return `<div class="flow-labels"><span>Origine</span><span>Sommes disponibles</span><span>Destination</span></div><svg class="sankey" viewBox="0 0 ${width} ${height}" role="img" aria-label="Flux proportionnels des origines vers les destinations, détaillés dans les légendes"><title>Flux du brut au net versé</title>${incoming.join('')}${outgoing.join('')}<rect x="${midX}" y="${midTop}" width="${bar}" height="120" rx="1" fill="var(--muted)"/></svg><div class="flow-legends"><div><h4>Entrées · ${money(flow.total)}</h4>${legend(flow.inputs,flow.total)}</div><div><h4>Sorties · ${money(flow.total)}</h4>${legend(flow.outputs,flow.total)}</div></div>`;
}
const getNote=(row,key)=>{
 const note=row.detail?.find(x=>x.startsWith(key+' :'));
 if(!note)return null;
 return parseNumber(note.slice(key.length+2).replace('%','').trim());
};
export function checkFormula({base,rate,actual,percent=true}){
 if(![base,rate,actual].every(finite))return null;
 const expected=Math.round(Math.abs(base*rate/(percent?100:1))*100)/100;
 const difference=Math.round((Math.abs(actual)-expected)*100)/100;
 return {base,rate,actual,expected,difference,percent,ok:Math.abs(difference)<=.02};
}
// Only a recognized layout's explicit columns may be used. No generic guessing from a row of numbers.
export function lineFormulas(row){
 const result=[];
 for(const side of ['salarié','employeur']){
  const base=getNote(row,'Base '+side)??getNote(row,'Base');
  const rate=getNote(row,'Taux '+side),actual=getNote(row,'Part '+side);
  const formula=checkFormula({base,rate,actual});
  if(formula)result.push({...formula,side});
 }
 const quantity=getNote(row,'Quantité'),unit=getNote(row,'Valeur unitaire imprimée'),actual=getNote(row,'Effet sur le brut');
 // Avoid ambiguous percentage rows, quantities with units, and rates with unknown meaning.
 if(/^(?:salaire de base|heures normales|salaire mensuel)$/.test(norm(row.title??''))){
  const formula=checkFormula({base:quantity,rate:unit,actual,percent:false});
  if(formula)result.push({...formula,side:'Rémunération'});
 }
 return result;
}
function category(row){
 const key=norm(row.title+' '+row.line);
 if(/csg|crds|\brds\b/.test(key))return 'CSG / CRDS';
 if(/retraite|vieillesse|ircantec|agirc|arrco|\bceg\b|\bcet\b/.test(key))return 'Retraite';
 if(/chomage|\bags\b/.test(key))return 'Chômage';
 if(/maladie|mutuelle|sante|prevoyance|incapacite|invalidite/.test(key))return 'Santé / prévoyance';
 if(/famille|alloc fam/.test(key))return 'Famille';
 if(/accidents? du travail/.test(key))return 'Accidents du travail';
 return 'Autres cotisations repérées';
}
export function contributionGroups(rows,total,side='salarié'){
 if(!finite(total)||total<=0)return null;
 const used=rows.map(row=>({row,value:getNote(row,'Part '+side)})).filter(x=>finite(x.value)&&x.value!==0);
 if(!used.length||new Set(used.map(x=>Math.sign(x.value))).size>1||new Set(used.map(x=>x.row.line)).size!==used.length)return null;
 const groups=new Map();for(const {row,value} of used){const key=category(row);groups.set(key,(groups.get(key)??0)+Math.abs(cents(value)));}
 const remainder=cents(total)-[...groups.values()].reduce((a,b)=>a+b,0);
 if(remainder<0)return null;
 const list=[...groups].map(([label,amount])=>({label,amount:amount/100})).sort((a,b)=>b.amount-a.amount);
 if(remainder>0)list.push({label:'Part non ventilée',amount:remainder/100,unknown:true});
 return list;
}
const bars=(groups,total)=>groups.map(x=>`<div class="purpose-row"><div><span>${x.label}</span><strong>${money(x.amount)} · ${pct(x.amount,total)}</strong></div><div class="purpose-track"><i class="${x.unknown?'unallocated':''}" style="width:${x.amount/total*100}%"></i></div></div>`).join('');
export function renderVisuals(v,rows=[]){
 const f=salaryFlow(v);
 const employer=finite(v.gross)&&v.gross>=0&&finite(v.employer)&&v.employer>=0?`<article class="panel visual-panel"><h3>Ce que finance votre employeur</h3><div class="employer-summary"><div><small>Brut</small><strong>${money(v.gross)}</strong></div><b>+</b><div><small>Cotisations patronales</small><strong>${money(v.employer)}</strong></div><b>=</b><div><small>Somme des deux</small><strong>${money(v.gross+v.employer)}</strong></div></div>${v.gross+v.employer>0?`<div class="employer-bar"><i style="width:${v.gross/(v.gross+v.employer)*100}%"></i></div>`:''}<p>Coût total employeur imprimé : <strong>${money(v.cost)}</strong>. Les cotisations patronales ne sont pas retirées de votre salaire brut.${finite(v.cost)&&Math.abs(v.cost-v.gross-v.employer)>.02?' Le coût affiché diffère de la somme : d’autres éléments ou allègements peuvent intervenir.':''}</p></article>`:''; 
 const details=[['salarié',v.employee],['employeur',v.employer]].map(([side,total])=>{const groups=contributionGroups(rows,total,side);return groups?`<article class="panel visual-panel"><h3>Cotisations : part ${side}</h3><p>Ventilation indicative des lignes repérées, à vérifier sur l’original. Les montants non identifiés restent à part.</p>${bars(groups,total)}</article>`:'';}).join('');
 return `<section class="visual-section"><div class="visual-heading"><h3>Le trajet de votre argent</h3><p>Les montants sont ceux du bulletin confirmé, pas des pourcentages théoriques.</p></div>${f?`<div class="visual-grid"><article class="panel visual-panel"><h3>Flux du brut au net</h3><p>L’épaisseur de chaque flux correspond au montant en euros.</p>${sankey(f)}</article><article class="panel visual-panel"><h3>Répartition des sommes</h3><p>Sur ${money(f.total)} de sommes disponibles, voici ce qui est versé ou retenu.</p>${donut(f)}</article></div>${f.missing.length||f.difference!==0?`<p class="visual-warning">${f.missing.length?'Champs non renseignés : '+f.missing.join(', ')+'. ':''}${f.difference!==0?'L’écart n’est pas attribué à une catégorie sans justificatif. ':''}Les flux sont une réconciliation arithmétique, non une preuve du versement réel.</p>`:''}`: '<p class="small-note">Renseignez le salaire brut et le net versé pour visualiser le flux. Les régularisations négatives nécessitent une lecture séparée.</p>'}${employer}${details?'<div class="visual-grid purpose-grid">'+details+'</div>':''}</section>`;
}
function formulaMarkup(f){
 const equation=f.percent?`${money(f.base)} × ${number(f.rate)} %`:`${number(f.base)} × ${number(f.rate)} €`;
 return `<div class="formula-card"><span>Part ${esc(f.side)}</span><div class="formula-equation">${equation} = <strong>${money(f.expected)}</strong></div><p>Montant imprimé : ${money(f.actual)} · ${f.ok?'cohérent à 2 centimes près':'écart entre les montants absolus : '+money(f.difference)}</p><small>${f.percent?'La base est la somme sur laquelle le pourcentage est appliqué. Elle peut différer du brut.':'La quantité est multipliée par la valeur unitaire.'} Le signe dépend de la colonne. Arrondis, régularisations et lecture OCR peuvent expliquer un écart.</small></div>`;
}
export function renderLineFormulas(row){return lineFormulas(row).map(formulaMarkup).join('');}
export function renderCalculations(v){
 const steps=[];
 const has=(...ks)=>ks.every(k=>finite(v[k]));
 const step=(title,equation,actual,expected,description)=>`<div class="formula-card"><span>${title}</span><div class="formula-equation">${equation} = <strong>${money(expected)}</strong></div><p>${finite(actual)?'Montant confirmé : '+money(actual)+' · écart '+money((cents(actual)-cents(expected))/100):'Résultat calculé à partir des valeurs confirmées.'}</p><small>${description}</small></div>`;
 if(has('gross','employee','adjustments'))steps.push(step('Net avant impôt',`${money(v.gross)} − ${money(v.employee)} + (${money(v.adjustments)})`,v.before,v.gross-v.employee+v.adjustments,'Brut moins les cotisations salariales, puis les ajustements nets renseignés.'));
 else if(has('gross','employee'))steps.push(step('Sous-total après cotisations',`${money(v.gross)} − ${money(v.employee)}`,v.before,v.gross-v.employee,'Les ajustements ne sont pas renseignés : ce sous-total peut différer du net avant impôt.'));
 if(has('taxable','taxRate','tax'))steps.push(step('Prélèvement à la source',`${money(v.taxable)} × ${number(v.taxRate)} %`,v.tax,v.taxable*v.taxRate/100,'La base fiscale mensuelle doit correspondre à l’assiette du prélèvement. Le net imposable peut différer du net versé.'));
 if(has('before','tax'))steps.push(step('Net après impôt',`${money(v.before)} − ${money(v.tax)}`,v.after,v.before-v.tax,'Le montant à recevoir après prélèvement à la source.'));
 if(has('gross','hours')&&v.hours>0)steps.push(step('Brut moyen par heure',`${money(v.gross)} ÷ ${number(v.hours)} h`,undefined,v.gross/v.hours,'Cette moyenne inclut les primes éventuelles et ne remplace pas le taux horaire de base.'));
 return `<section class="panel calculation-panel"><h3>Comment les chiffres sont calculés</h3><p>Les opérations sont affichées avec les bases et les montants confirmés. Un écart n’est pas forcément une erreur de paie.</p>${steps.join('')||'<p class="small-note">Renseignez plus de montants pour afficher les opérations.</p>'}<p class="tiny">Pour les cotisations individuelles, ouvrez le <a class="source-link" href="#lines">décryptage des lignes repérées</a> (si disponible).</p></section>`;
}
