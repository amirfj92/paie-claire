// Estimation de paie, sans barème légal ni transmission de documents.
export const kinds={prime:{label:'Prime / majoration brute',sign:1,gross:true},extra:{label:'Heure supplémentaire brute complète',sign:1,gross:true},absence:{label:'Retenue brute / absence',sign:-1,gross:true},refund:{label:'Remboursement net',sign:1,gross:false},deduction:{label:'Retenue nette / acompte',sign:-1,gross:false}};
const valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
export const validMonth=m=>typeof m==='string'&&/^(?:20[0-9]{2})-(0[1-9]|1[0-2])$/.test(m);
export function shiftMonth(month,delay){
 if(!validMonth(month)||!Number.isInteger(delay)||!valid(delay,0,3))return null;
 const [y,m]=month.split('-').map(Number),i=y*12+m-1+delay;
 return String(Math.floor(i/12))+'-'+String(i%12+1).padStart(2,'0');
}
const cents=n=>Math.round((n+Number.EPSILON)*100);
const euros=n=>n/100;
const median=xs=>{const s=[...xs].sort((a,b)=>a-b);const i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;};
export function referenceRates(entries,target){
 if(!validMonth(target))return null;
 const sorted=entries.filter(e=>validMonth(e.month)&&e.month<target&&e.values?.gross>0&&valid(e.values.employee,0,e.values.gross-0.01)).sort((a,b)=>b.month.localeCompare(a.month));
 const used=sorted.slice(0,3);
 if(!used.length)return null;
 const ratios=used.map(e=>100*e.values.employee/e.values.gross);
 const masks=new Set(used.map(e=>!!e.sample));if(masks.size>1)return null;
 return {low:Math.min(...ratios),central:median(ratios),high:Math.max(...ratios),months:used.map(e=>e.month),sample:!!used[0].sample};
}
// Les heures déjà payées au salaire de base reçoivent uniquement la prime,
// tandis que les heures réellement en plus incluent leur rémunération complète.
export function forecast({target,base,low,central,high,tax,rows}){
 if(!validMonth(target)||!valid(base,0,100000)||!valid(low,0,99.99)||!valid(central,low,99.99)||!valid(high,central,99.99)||!valid(tax,0,100000)||!Array.isArray(rows)||rows.length>100)return {error:'Renseignez le mois, le brut fixe, les trois taux ordonnés et le prélèvement estimé.'};
 let grossC=cents(base),adjustC=0;
 const included=[],excluded=[];
 for(const row of rows){
  const k=kinds[row.kind],payMonth=shiftMonth(row.month,row.delay);
  if(!Object.hasOwn(kinds,row.kind)||!payMonth||!valid(row.quantity,0,10000)||!valid(row.unit,0,100000)||row.quantity*row.unit>100000)return {error:'Vérifiez chaque variable : mois, décalage, quantité et montant unitaire.'};
  const amount=k.sign*cents(row.quantity*row.unit);
  const item={kind:row.kind,month:row.month,payMonth,amount:euros(amount)};
  if(payMonth!==target){excluded.push(item);continue;}
  included.push(item);if(k.gross)grossC+=amount;else adjustC+=amount;
 }
 if(grossC<0||grossC>10000000)return {error:'Brut projeté hors limites : vérifiez les retenues et les ajouts.'};
 const n=rate=>grossC-Math.round(grossC*rate/100)+adjustC-cents(tax);
 const estimate=n(central);
 return {gross:euros(grossC),adjustments:euros(adjustC),tax:euros(cents(tax)),contributions:euros(Math.round(grossC*central/100)),before:euros(estimate+cents(tax)),net:euros(estimate),min:euros(n(high)),max:euros(n(low)),included,excluded};
}
export function parsePlanningCSV(raw,parseNumber){
 if(typeof raw!=='string'||raw.length>100000)return {error:'Fichier trop volumineux.'};
 const lines=raw.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
 if(lines.shift()?.trim()!=='mois;type;quantite;montant_unitaire;decalage')return {error:'En-tête CSV non reconnu. Utilisez le modèle fourni.'};
 if(!lines.length||lines.length>100)return {error:'Le CSV doit contenir 1 à 100 lignes.'};
 const rows=[];
 for(const [index,line] of lines.entries()){
  const a=line.split(';').map(s=>s.trim());
  if(a.length!==5||!validMonth(a[0])||!Object.hasOwn(kinds,a[1])||!valid(parseNumber(a[2]),0,10000)||!valid(parseNumber(a[3]),0,100000)||!/^\d$/.test(a[4])||Number(a[4])>3||parseNumber(a[2])*parseNumber(a[3])>100000)return {error:'Ligne '+(index+2)+' invalide. Aucun ajout.'};
  rows.push({month:a[0],kind:a[1],quantity:parseNumber(a[2]),unit:parseNumber(a[3]),delay:Number(a[4])});
 }
 return {rows};
}
