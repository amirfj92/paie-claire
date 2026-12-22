import {norm,parseNumber} from './engine.js';
const finite=Number.isFinite;
// The monthly average uses explicitly confirmed paid hours, never contractual hours.
export function inferContractRate(raw=''){
 const lines=raw.split(/\r?\n/).map(x=>norm(x.trim()));
 const base=lines.filter(x=>/^salaire de base\b/.test(x)&&!/rappel|cumul|annuel/.test(x));
 if(base.length!==1)return null;
 const numbers=x=>[...x.matchAll(/(?<![\d.,])(?:\d{1,3}(?:[ .]\d{3})+|\d+)[,.]\d{2,4}(?![\d.,])/g)].map(m=>parseNumber(m[0]));
 const a=numbers(base[0]);
 if(a.length===3&&a.every(x=>finite(x)&&x>0)&&a[0]<=250&&a[1]<=1000&&Math.abs(a[0]*a[1]-a[2])<=.1)return {value:a[1],source:'Ligne salaire de base : quantité × valeur unitaire vérifiée.'};
 const weekly=lines.filter(x=>/^duree hebdo\.?\s*(?:contr\.?)?\s*:/.test(x)).map(x=>numbers(x)).filter(x=>x.length===1).map(x=>x[0]);
 const printed=printedContractInfo(raw);
 const candidate=weekly.length===1?weekly[0]:weekly.length===0?printed?.weekly:null;
 if(a.length===1&&a[0]>0&&candidate>0&&candidate<=48){
  const value=a[0]/(candidate*52/12);
  // A positive displayed rate which disagrees with the base-derived estimate
  // is ambiguous. Retain the printed rate alone, without deriving a gross rate.
  if(printed?.rate>0&&Math.abs(printed.rate-value)>.02)return null;
  if(value>0&&value<=1000)return {value,source:'Estimation : salaire de base ÷ (durée hebdomadaire contractuelle × 52 ÷ 12). Pas le nombre d’heures payées du mois.'};
 }
 return null;
}
// A contract header may give a rate without specifying gross/net. Display it as
// printed, but do not use it as a gross rate or calculate averages from it.
export function printedContractInfo(raw=''){
 const lines=raw.split(/\r?\n/).map(x=>norm(x.trim()));
 const rows=lines.map(x=>x.match(/^taux horaire\s*:\s*(\d+(?:[,.]\d{1,4})?)\s+duree hebdo\.\s*contr\.\s*:\s*(\d+(?:[,.]\d{1,4})?)\s*$/)).filter(Boolean);
 if(rows.length!==1)return null;
 const [rate,weekly]=rows[0].slice(1).map(parseNumber);
 return rate>=0&&rate<=1000&&weekly>0&&weekly<=48?{rate,weekly}:null;
}
export function hourlyBreakdown(v,raw=''){
 const hours=finite(v.hours)&&v.hours>0?v.hours:null;
 const rate=finite(v.gross)&&v.gross>0&&finite(v.employee)&&v.employee>=0&&v.employee<=v.gross?v.employee/v.gross:null;
 const average=(k)=>hours&&finite(v[k])?v[k]/hours:null;
 const explicit=finite(v.hourly)&&v.hourly>0;
 const derived=explicit?null:inferContractRate(raw);
 const contract=explicit?v.hourly:derived?.value??null;
 const printed=printedContractInfo(raw);
 return {hours,rate,contract,printed,contractSource:explicit?'Taux saisi ou confirmé sur le bulletin.':derived?derived.source+(printed?.rate===0?' Le taux figurant dans l’en-tête est à zéro et n’a pas été utilisé.':''):null,gross:average('gross'),netBefore:average('before'),netAfter:average('after'),
  netWithoutAdjustments:hours&&finite(v.before)&&finite(v.adjustments)?(v.before-v.adjustments)/hours:null,
  estimatedContractNet:contract&&rate!==null?contract*(1-rate):null};
}
// Pure arithmetic, not a payroll rules engine: the percentage is supplied by the user.
export function convertSalary({amount,direction,period,hours,rate}){
 if(!finite(amount)||amount<0||!finite(hours)||hours<=0||!finite(rate)||rate<0||rate>=100||!['gross','net'].includes(direction)||!['hour','month','year'].includes(period))return null;
 const multiplier=period==='hour'?hours:period==='year'?1/12:1;
 const factor=1-rate/100;
 const gross=direction==='gross'?amount*multiplier:amount*multiplier/factor;
 const net=gross*factor;
 if(!finite(gross)||!finite(net))return null;
 return {gross:{hour:gross/hours,month:gross,year:gross*12},net:{hour:net/hours,month:net,year:net*12}};
}
export function overtime({hourly,hours,bonus,rate}){
 if(!finite(hourly)||hourly<0||!finite(hours)||hours<0||!finite(bonus)||bonus<0||!finite(rate)||rate<0||rate>=100)return null;
 const grossHourly=hourly*(1+bonus/100),gross=grossHourly*hours;
 if(!finite(gross))return null;
 return {grossHourly,gross,net:gross*(1-rate/100)};
}
