const finite=Number.isFinite;
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
export const comparisonKeys=['gross','employee','adjustments','before','tax','after','taxable','social','employer','cost','hours','hourly'];
export function compareMonths(a,b){
 const changes=Object.fromEntries(comparisonKeys.map(k=>[k,finite(a[k])&&finite(b[k])?round(b[k]-a[k]):null]));
 const contributions=[];
 for(const [k,sign] of [['gross',1],['employee',-1],['adjustments',1],['tax',-1]])if(finite(changes[k]))contributions.push({key:k,value:round(changes[k]*sign)});
 const all=contributions.length===4;
 const residual=all&&finite(changes.after)?round(changes.after-contributions.reduce((sum,c)=>sum+c.value,0)):null;
 return {changes,contributions,residual,complete:all&&finite(changes.after)};
}
export function annualSummary(entries,year){
 const months=entries.filter(e=>e.month.startsWith(year+'-'));
 if(new Set(months.map(e=>e.month)).size!==months.length)throw Error('Mois en double');
 const totals={};
 for(const k of comparisonKeys.filter(k=>!['hourly'].includes(k))){
  const values=months.map(e=>e.values[k]).filter(finite);
  totals[k]={value:values.length?round(values.reduce((a,b)=>a+b,0)):null,count:values.length};
 }
 return {months:months.length,totals,missing:Array.from({length:12},(_,i)=>year+'-'+String(i+1).padStart(2,'0')).filter(m=>!months.some(e=>e.month===m))};
}
// Insee, France hors Mayotte, publication du 03/12/2026.
// Deliberately bounded: future months must not silently use outdated amounts.
export const smicRates=[['2022-01',10.57],['2022-05',10.85],['2022-08',11.07],['2023-01',11.27],['2023-05',11.52],['2024-01',11.65],['2024-11',11.88],['2026-01',12.02],['2026-06',12.31],['2026-12',12.51]];
export function smicCheck({month,hourly}){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month<'2022-01'||month>'2026-12')return null;
 const minimum=smicRates.filter(([start])=>start<=month).at(-1)[1];
 if(!finite(hourly)||hourly<0)return {minimum,difference:null};
 return {minimum,difference:round(hourly-minimum)};
}
export function raiseEstimate({gross,percent,rate,hours}){
 if(!finite(gross)||gross<0||!finite(percent)||percent<=-100||!finite(rate)||rate<0||rate>=100||!finite(hours)||hours<=0)return null;
 const next=gross*(1+percent/100),factor=1-rate/100;
 if(!finite(next))return null;
 return {gross:next,net:next*factor,oldNet:gross*factor,gain:(next-gross)*factor,annualGain:(next-gross)*factor*12,hourly:next/hours,netHourly:next*factor/hours};
}
export function leaveEstimate({referenceGross,acquired,taken,maintained}){
 if(![referenceGross,acquired,taken,maintained].every(finite)||referenceGross<0||acquired<=0||taken<0||taken>acquired||maintained<0||(taken===0&&maintained!==0))return null;
 const tenth=referenceGross/10*taken/acquired;
 return {tenth,maintained,best:Math.max(tenth,maintained)};
}
export function publicLeave(daysPerWeek){
 return finite(daysPerWeek)&&daysPerWeek>0&&daysPerWeek<=7?daysPerWeek*5:null;
}
export function premium({hourly,hours,percent,rate}){
 if(![hourly,hours,percent,rate].every(finite)||hourly<0||hours<0||percent<0||rate<0||rate>=100)return null;
 const bonus=hourly*hours*percent/100;
 if(!finite(bonus))return null;
 return {bonus,netBonus:bonus*(1-rate/100),total:hourly*hours+bonus};
}
