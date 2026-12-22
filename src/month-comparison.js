import {norm,parseNumber,money} from './engine.js';
import {compareMonths} from './advanced.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const finite=Number.isFinite;
const round=n=>Math.round(n*100)/100;
export function detectedPayMonth(raw=''){
 const values=[];
 for(const m of raw.matchAll(/p[ée]riode\s+(?:de paie\s*)?[:\s]*(?:du\s+)?(\d{2})[/.\-](\d{2})[/.\-](20\d{2})\s*(?:au|à|[-–])\s*(\d{2})[/.\-](\d{2})[/.\-](20\d{2})/gi)){
  const [a,ma,ya,b,mb,yb]=m.slice(1).map(Number);
  const valid=(d,mo,y)=>mo>=1&&mo<=12&&d>=1&&d<=new Date(Date.UTC(y,mo,0)).getUTCDate();
  if(!valid(a,ma,ya)||!valid(b,mb,yb)||ma!==mb||ya!==yb||a>b)return null;
  values.push(m[3]+'-'+m[2]);
 }
 return values.length&&new Set(values).size===1?values[0]:null;
}
const groups=[
 [/^(?:salaire de base|salaire mensuel|heures normales|traitement brut)\b/,'Salaire de base'],
 [/^(?:heures? (?:supp|suppl|complement)|h\.s\.)/,'Heures en plus'],
 [/^(?:heures? absences?|absence|retenue absence)/,'Absence'],
 [/^(?:majoration|majo\.?|prime)\b.*\bnuit\b/,'Prime de nuit'],
 [/^(?:majoration|majo\.?|prime)\b.*\bdimanche\b/,'Prime du dimanche'],
 [/^(?:majoration|majo\.?|prime)\b.*\bferie/,'Majoration jour férié'],
 [/^(?:majoration|majo\.?|prime)\b.*\bhabillage\b/,'Prime d’habillage'],
 [/^(?:majoration|majo\.?|prime)(?:\s|$)/,'Prime / majoration'],
 [/^(?:indemnite de fin de mission|indem\. fin mission)/,'Fin de mission'],
 [/^(?:conges payes|indemnite de conges)/,'Congés'],
 [/^(?:indem\.? residence|indemnite de residence|indem\.? diff)/,'Indemnité'],
 [/^(?:ind\.? ?(?:de )?(?:transport|repas|nettoyage)|indemnite|panier|titre.restaurant|acompte|avance)/,'Ajustement net'],
];
// Only structured, explicit earnings or net-adjustment columns are comparable.
// Keep exact normalized labels internally; display generic descriptions only.
export function captureLines(rows=[]){
 const byKey=new Map();let excluded=0;
 for(const row of rows){
  const notes=(row.detail??[]).filter(s=>/^Effet sur le (?:brut|net) : /.test(s));
  if(!notes.length)continue;
  const line=norm(row.line??'');
  if(notes.length!==1||/^rap\b/.test(line)||/\b(?:rappel|cumul|annuel(?:le)?s?|annee)\b/.test(line)){excluded++;continue;}
  const label=line.replace(/^(?:ev|\d{3})\s+/,'').split(/(?<![\d.,])[-−]?(?:\d{1,3}(?:[ .]\d{3})+|\d+)[,.]\d{2,4}(?![\d.,])/)[0].trim();
  const cat=groups.find(([re])=>re.test(label))?.[1];
  const value=parseNumber(notes[0].slice(notes[0].indexOf(':')+1));
  if(!cat||!finite(value)||label.length>100){excluded++;continue;}
  const domain=notes[0].includes('brut')?'brut':'net';
  const key=domain+':'+label;
  const list=byKey.get(key)??[];list.push({key,cat,domain,value});byKey.set(key,list);
 }
 const unique=[];const ambiguous=[];
 for(const [key,list] of byKey){if(list.length===1)unique.push(list[0]);else {excluded+=list.length;ambiguous.push(key);}}
 return {unique,ambiguous,excluded};
}
export function compareLines(a,b){
 const previous=new Map((a?.unique??[]).map(r=>[r.key,r]));
 const next=new Map((b?.unique??[]).map(r=>[r.key,r]));
 const bad=new Set([...(a?.ambiguous??[]),...(b?.ambiguous??[])]);
 const changes=[];let unmatched=0;
 for(const key of new Set([...previous.keys(),...next.keys()])){
  const p=previous.get(key),n=next.get(key);
  if(!p||!n||bad.has(key)){unmatched++;continue;}
  const delta=round(n.value-p.value);
  if(delta)changes.push({cat:n.cat,domain:n.domain,value:delta,from:p.value,to:n.value});
 }
 changes.sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));
 return {changes,unmatched,excluded:(a?.excluded??0)+(b?.excluded??0)};
}
const signed=n=>n>0?'+'+money(n):money(n);
export function renderMonthComparison(a,b){
 const c=compareMonths(a.values,b.values),n=c.changes.after;
 const lines=compareLines(a.lines,b.lines);
 const sorted=c.contributions.filter(x=>x.value!==0).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));
 const names={gross:'Variation du brut',employee:'Variation des cotisations salariales',adjustments:'Variation des ajustements nets',tax:'Variation de l’impôt à la source'};
 const missing=Object.entries(c.changes).filter(([k,v])=>v===null&&['gross','employee','adjustments','tax','after'].includes(k)).map(([k])=>({...names,after:'Net à payer'}[k]));
 return `<section class="balance month-summary"><small>${a.sample?'EXEMPLE FICTIF · ':''}${esc(a.month)} → ${esc(b.month)}</small><h3>${finite(n)?n===0?'Net à payer stable':money(Math.abs(n))+(n>0?' de plus':' de moins'):'Variation du net non calculable'}</h3><div class="extra-results"><div><span>Net du premier mois</span><strong>${money(a.values.after)}</strong></div><div><span>Net du second mois</span><strong>${money(b.values.after)}</strong></div></div><p>Ce sont les montants à payer indiqués sur les bulletins, pas les virements bancaires vérifiés.</p><h4>Ce qui explique la différence</h4>${sorted.length?sorted.map(x=>`<div class="month-effect"><span>${names[x.key]}</span><b>${signed(x.value)}</b></div>`).join(''):'<p>Aucune variation chiffrable parmi les éléments comparables.</p>'}${finite(c.residual)&&c.residual!==0?`<div class="month-effect"><span>Écart non ventilé (pas attribué à une catégorie)</span><b>${signed(c.residual)}</b></div>`:''}<p>${!c.complete?'Explication partielle. Montants manquants ou non comparables : '+missing.join(', ')+'.':c.residual?'L’écart n’est pas entièrement ventilé.':'Les chiffres confirmés se réconcilient arithmétiquement, sans certifier la paie.'}</p><h4>Les lignes repérées qui ont changé</h4>${lines.changes.length?lines.changes.map(x=>`<div class="month-effect"><span>${esc(x.cat)} (${x.domain}) <small>${money(x.from)} → ${money(x.to)}</small></span><b>${signed(x.value)}</b></div>`).join(''):'<p>Pas de variation de ligne comparable identifiée.</p>'}<p>Ces lignes détaillent les variations de brut ou d’ajustements ci-dessus ; ne pas les additionner une seconde fois. Une ligne absente d’un bulletin n’est pas supposée valoir zéro.</p>${lines.unmatched||lines.excluded?`<p>${lines.unmatched} libellé(s) non apparié(s) et ${lines.excluded} ligne(s) exclue(s) (ambiguïtés, cumuls, rappels ou libellés inconnus). Lecture partielle : rapprochez les deux bulletins.</p>`:''}<p>Contrôlez ensuite les périodes concernées, les heures/absences et les éventuelles régularisations auprès de votre service paie.</p></section>`;
}
