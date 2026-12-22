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

// Les données du bulletin déjà vérifié servent de point de départ, pas de nouveau barème.
import {norm,parseNumber} from './engine.js';
import {identifyConvention} from './conventions.js';
export function profileFromSlip(values,recognized=[],raw=''){
 if(!values)return null;
 const fixed=[],suggestions=[],daily={meal:[],dress:[],transport:[],night:[],sunday:[]};
 const effect=(r,kind)=>{
  const candidates=(r.detail??[]).filter(s=>s.startsWith(kind+' : ')||s.startsWith(kind+': '));
  return candidates.length===1?parseNumber(candidates[0].slice(candidates[0].indexOf(':')+1)):null;
 };
 const dateCandidates=[...raw.matchAll(/(?:p[ée]riode\s+(?:de paie\s*)?[:\s]*(?:du\s+)?)(\d{2})[/.\-](\d{2})[/.\-](20\d{2})\s*(?:au|à|[-–])\s*(\d{2})[/.\-](\d{2})[/.\-](20\d{2})/gi)].filter(m=>m[2]===m[5]&&m[3]===m[6]).map(m=>m[3]+'-'+m[2]);
 const month=new Set(dateCandidates).size===1&&validMonth(dateCandidates[0])?dateCandidates[0]:null;
 for(const r of recognized){
  const line=norm(r.line),lag=line.match(/^rap (20\d{2})(0[1-9]|1[0-2]) /),label=line.replace(/^rap 20\d{4} /,'');
  const gross=effect(r,'Effet sur le brut'), net=effect(r,'Effet sur le net');
  if(!lag&&/^(?:salaire de base|salaire mensuel|heures normales)\b/.test(label)&&!/cumul|annuel/.test(label)){
   let amount=gross;
   if(amount===null){
    const nums=[...r.line.matchAll(/(?<![\d.,])[-−]?(?:\d{1,3}(?:[ \u00a0\u202f.]\d{3})+|\d+)[,.]\d{2,4}(?![\d.,])/g)].map(m=>parseNumber(m[0]));
    if(nums.length===1)amount=nums[0];
    else if(nums.length===3&&Math.abs(nums[0]*nums[1]-nums[2])<=0.05)amount=nums[2];
   }
   if(valid(amount,0.01,100000))fixed.push(amount);
   continue;
  }
  let kind,amount;
  if(Number.isFinite(gross)){
   if(gross>0&&/^majoration|^majo\.?\s|^prime\b/.test(label)){kind='prime';amount=gross;}
   else if(gross>0&&/^heures supp|^heures complement/.test(label)){kind='extra';amount=gross;}
   else if(gross<0&&/^heures absences|^absence/.test(label)){kind='absence';amount=-gross;}
  }else if(Number.isFinite(net)){
   if(net>0&&/^(?:ind\.? ?(?:de )?(?:transport|repas|nettoyage)|indemnite|panier|titre.restaurant)/.test(label)){kind='refund';amount=net;}
   else if(net<0&&/^(?:acompte|avance|titre.restaurant)/.test(label)){kind='deduction';amount=-net;}
  }
  if(kind&&valid(amount,0.01,100000)&&suggestions.length<40){
   suggestions.push({kind,amount,sourceMonth:lag?lag[1]+'-'+lag[2]:null,label:r.line.slice(0,160)});
   const unit=(r.detail??[]).find(x=>/^(?:Valeur unitaire(?: imprimée)?|Taux \/ valeur unitaire imprimée) : /.test(x));
   const u=unit?parseNumber(unit.slice(unit.indexOf(':')+1)):null;
   if(kind==='prime'&&/habillage/.test(label)&&valid(u,0,10000))daily.dress.push(u);
   if(kind==='refund'&&/panier|repas/.test(label)&&valid(u,0,10000))daily.meal.push(u);
   if(kind==='refund'&&/transport/.test(label))daily.transport.push(amount);
   if(kind==='prime'&&/^maj(?:oration|o)\.?\s|^prime\b/.test(label)&&valid(u,0,1000)){if(/dimanche/.test(label))daily.sunday.push(u);if(/nuit/.test(label))daily.night.push(u);}
  }
 }
 const ratio=valid(values.gross,0.01,100000)&&valid(values.employee,0,values.gross-0.01)?100*values.employee/values.gross:null;
 const weeklyCandidates=[...raw.matchAll(/dur[ée]e\s+hebdo\.?\s*(?:contr\.?)?\s*[:\s]+(\d{1,2}[,.]\d{1,4})/gi)].map(m=>parseNumber(m[1])).filter(n=>valid(n,1,48));
 const unique=xs=>new Set(xs).size===1?xs[0]:null;
 const weekly=unique(weeklyCandidates),base=fixed.length===1?fixed[0]:null;
 const hourly=valid(values.hourly,0.01,1000)?values.hourly:valid(base,0.01,100000)&&weekly!==null?base/(weekly*52/12):null;
 const lags=suggestions.map(v=>v.sourceMonth&&month?monthIndex(month)-monthIndex(v.sourceMonth):null).filter(n=>Number.isInteger(n)&&valid(n,0,3));
 const sector=detectPayrollSector(raw,month);
 const unitPercent=xs=>{const u=unique(xs);return u!==null&&hourly!==null&&valid(100*u/hourly,0,300)?100*u/hourly:null;};
 const observedSunday=unitPercent(daily.sunday),observedNight=unitPercent(daily.night);
 return {base,ratio,tax:valid(values.tax,0,100000)?values.tax:null,hourly,hourlyDerived:!valid(values.hourly,0.01,1000)&&hourly!==null,month,suggestions,delay:unique(lags),meal:unique(daily.meal),dress:unique(daily.dress),transport:unique(daily.transport),airportSuggested:sector.rule==='airport',sector,observedSunday,observedNight};
}
const monthIndex=m=>validMonth(m)?Number(m.slice(0,4))*12+Number(m.slice(5))-1:null;
export function carryVariable(candidate,referenceMonth,target,delayOverride=null){
 const a=monthIndex(referenceMonth),b=monthIndex(target),source=monthIndex(candidate.sourceMonth);
 if(a===null||b===null||a>=b||!Object.hasOwn(kinds,candidate.kind)||!valid(candidate.amount,0.01,100000))return null;
 const delay=delayOverride??(source===null?0:a-source);
 if(!Number.isInteger(delay)||!valid(delay,0,3))return null;
 const p=b-delay,month=String(Math.floor(p/12))+'-'+String(p%12+1).padStart(2,'0');
 return {month,kind:candidate.kind,quantity:1,unit:candidate.amount,delay,label:candidate.label};
}

// Registre local et versionné : ne s'étend qu'aux règles effectivement vérifiées.
// L'IDCC seul ne suffit pas pour l'annexe VIII : il faut une preuve métier/annexe.
export function detectPayrollSector(raw='',month=null){
 const t=norm(raw);
 const ids=[...t.matchAll(/\bidcc\s*[:n°o.\s]*([0-9]{3,4})\b/g)].map(m=>Number(m[1]));
 const unique=[...new Set(ids)];
 const identification=identifyConvention(raw,month);
 const idcc=unique.length===1?unique[0]:identification.status==='libelle-identifie'?Number(identification.code):null;
 const security=idcc===1351||/convention collective(?: nationale)?(?: des entreprises de prevention et de)?\s*securite\b/.test(t)||/prevention et securite/.test(t);
 const aviation=/surete (?:aerienne et )?aeroportuaire|annexe viii/.test(t)||(/\baexp\s*\d{1,2}\b/.test(t)&&/emploi\s*:\s*[^\n]{0,80}(?:operateur|agent) surete(?: qualifie)?/.test(t));
 if(unique.length<=1&&identification.status!=='ambigu'&&(idcc===null||idcc===1351)&&security&&aviation)return {idcc:1351,label:'Sûreté aéroportuaire · profil probable (annexe VIII)',rule:'airport',source:'https://www.legifrance.gouv.fr/conv_coll/article/KALIARTI000037938180/',night:25,sunday:50};
 if(security&&!unique.some(x=>x!==1351))return {idcc:1351,label:'Sécurité / prévention · sous-branche non confirmée',rule:null};
 const entry=identification.entry;
 if(identification.status==='ambigu')return {idcc:null,label:'Plusieurs conventions possibles · à vérifier',rule:null};
 if(entry?.status==='code-technique')return {idcc,label:'Code DSN '+entry.idcc+' · '+entry.title,rule:null};
 if(entry?.status==='hors-periode')return {idcc,label:'IDCC '+entry.idcc+' · référence hors période DSN, à vérifier',rule:null};
 if(entry)return {idcc,label:'IDCC '+entry.idcc+' · '+entry.title+' (règles spécifiques non intégrées)',rule:null,reference:entry.kaliReference??null};
 return {idcc,label:idcc!==null?'Convention IDCC '+String(idcc).padStart(4,'0')+' · règles spécifiques non intégrées':'Convention non identifiée de façon fiable',rule:null};
}
// Préparation des variables d'une seule source : aucun cumul planning/prépaie.
// Un mode provisoire peut afficher les éléments connus, mais doit conserver
// explicitement la liste des postes dont le montant est manquant.
export function variablesFromSchedule(s,{delay,hourly,sunday,night,meal,dress,transport,absenceRate,allowPartial=false}){
 if(!s||s.error||!validMonth(s.month)||!Number.isInteger(delay)||!valid(delay,0,3))return {error:'Vérifiez le mois et le décalage du document.'};
 const rows=[],missing=[];
 const add=(kind,quantity,unit,label)=>{
  if(!Number.isFinite(quantity)||quantity<0){missing.push(label+' (quantité)');return;}
  if(quantity===0)return;
  if(!valid(unit,0,100000)){missing.push(label);return;}
  if(unit>0)rows.push({month:s.month,kind,quantity,unit,delay,label});
 };
 const premium=rate=>valid(rate,0,300)&&(rate===0||valid(hourly,0.01,1000))?rate===0?0:hourly*rate/100:null;
 add('prime',s.sundayHours,premium(sunday),'Dimanche — majoration');
 add('prime',s.nightHours,premium(night),'Nuit — majoration');
 add('prime',s.workedDays,dress,'Habillage');
 add('refund',s.workedDays,meal,'Paniers/repas');
 add('refund',1,transport,'Transport');
 add('absence',s.absenceHours,absenceRate,'Absence — taux de retenue estimé');
 if(missing.length&&!allowPartial)return {error:'Vérifiez les taux et indemnités. Saisissez explicitement 0 si non applicable.',missing};
 return {rows,missing,payMonth:shiftMonth(s.month,delay)};
}
