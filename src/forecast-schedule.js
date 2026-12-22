// Local, deliberately conservative text parsing of dated planning / GTP prepaie.
// Time values are aggregated in minutes, then converted to hours. No rates here.
const frenchMonths=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const roundHours=m=>Math.round(m/60*1000)/1000;
const clock=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec(s||'');if(!m)return null;const h=+m[1],min=+m[2];return h<=24&&min<60&&(h<24||min===0)?h*60+min:null;};
const dateKey=(year,month,day)=>{const d=new Date(Date.UTC(year,month-1,day));return d.getUTCFullYear()===year&&d.getUTCMonth()+1===month&&d.getUTCDate()===day?d:null;};
const isoDate=d=>d.toISOString().slice(0,10);
const number=s=>/^\d+(?:[.,]\d+)?$/.test(s||'')?Number(s.replace(',','.')):null;
const interval=(start,end)=>{let a=clock(start),b=clock(end);if(a===null||b===null||a===1440||a===b)return null;if(b<a)b+=1440;return [a,b];};
const timePair=/\b(\d{1,2}:\d{2})\s*(?:[-–—]\s*|\s+)(\d{1,2}:\d{2})\b/g;
const nightMinute=(m,start,end)=>start>end?(m>=start||m<end):(m>=start&&m<end);
function categories(date,[a,b],nightStart,nightEnd){
 let night=0,sunday=0;
 for(let min=a;min<b;min++){
  const d=new Date(date.getTime()+Math.floor(min/1440)*86400000);
  if(d.getUTCDate()&&d.getUTCDay()===0)sunday++;
  if(nightMinute(min%1440,nightStart,nightEnd))night++;
 }
 return {night,sunday,total:b-a};
}
function monthValue(y,m){
 if(typeof m==='string'&&/^\d{4}-\d{2}$/.test(m)){const parts=m.split('-').map(Number);if(y&&Number(y)!==parts[0])return null;[y,m]=parts;}
 y=Number(y);m=Number(m);
 return Number.isInteger(y)&&y>=1900&&y<=2200&&Number.isInteger(m)&&m>=1&&m<=12?{year:y,month:m,key:`${y}-${String(m).padStart(2,'0')}`}:null;
}
// Attendance forms: only explicit date + entry/exit headers, with optional
// pause/duration and optional final signature. Never infer columns from values.
function presenceHeader(line){
 const clean=line.replace(/[;|,]/g,' ').replace(/\bheure(?:s)?\s+d(?:e |['’])(?=entree|sortie|debut|fin)/g,'').trim().replace(/\s+/g,' ');
 const m=/^date(?: de presence)? (?:(entree) (sortie)|(debut) (fin))(.*)$/.exec(clean);
 if(!m)return null;
 let rest=m[5].trim(),columns=[];
 for(let i=0;i<3&&rest;i++){
  const token=/^(pause|duree(?: travail(?:lee)?| effective)?|signature(?:s)?|emargement)(?:\s*\(?(min(?:utes)?|h(?:eures)?)\)?)?(?:\s+|$)/.exec(rest);
  if(!token)return null;
  const name=token[1].startsWith('duree')?'duration':token[1]==='pause'?'pause':'signature';
  if(columns.some(c=>c.name===name)||columns.some(c=>c.name==='signature')||(name==='signature'&&token[2]))return null;
  columns.push({name,unit:token[2]?.startsWith('min')?'min':token[2]?'h':null});
  rest=rest.slice(token[0].length);
 }
 return rest?null:columns;
}
function presenceDate(line){
 const m=/^(?:(\d{4})[-/](\d{1,2})[-/](\d{1,2})|(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4}))(?:[;| ]+)(.*)$/.exec(line);
 if(!m)return null;
 return {date:m[1]?dateKey(+m[1],+m[2],+m[3]):dateKey(+m[6],+m[5],+m[4]),tail:m[7]};
}
function presenceDuration(value,unit){
 if(/^\d{1,2}:\d{2}$/.test(value||''))return clock(value);
 const n=number(value);
 if(n===null||!unit)return null;
 const min=unit==='min'?n:n*60;
 return Number.isFinite(min)&&min>=0&&min<=1440&&Number.isInteger(min)?min:null;
}
const error=message=>({error:message});
export function parseSchedule(text,{year,month,nightStart=21,nightEnd=6}={}){
 if(typeof text!=='string'||!text.trim()||text.length>250000)return error('Texte absent ou trop volumineux.');
 if(!Number.isFinite(nightStart)||!Number.isFinite(nightEnd)||nightStart<0||nightStart>=24||nightEnd<0||nightEnd>=24||nightStart===nightEnd||!Number.isInteger(nightStart*60)||!Number.isInteger(nightEnd*60))return error('Période de nuit invalide.');
 const start=nightStart*60,end=nightEnd*60;
 const lines=normalize(text).split(/\r?\n/).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean);
 const prepaie=lines.some(l=>/\bdate\s+prev\s+hpre\s+vac\s+hw\b/.test(l));
 const planning=lines.some(l=>/\bsem\s+jour\s+date\s+horaire\s+abs\s+affectation\s+duree\b/.test(l));
 const presenceHeaders=lines.map(presenceHeader).filter(x=>x!==null);
 const presence=presenceHeaders.length>0;
 if(Number(prepaie)+Number(planning)+Number(presence)!==1)return error('Format ambigu ou non reconnu : utilisez un planning, une prépaie GTP ou une feuille de présence datée identifiable.');
 let activePresence=null;
 const warnings=new Set();
 const warn=s=>warnings.add(s);
 let period=monthValue(year,month);
 if(prepaie){
  const found=normalize(text).match(/\b(\d{2})\/(\d{2})\/(\d{4})\s+au\s+(\d{2})\/(\d{2})\/(\d{4})\b/);
  if(found){
   const [,day1,m1,y1,day2,m2,y2]=found;
   if(y1!==y2||m1!==m2||!dateKey(+y1,+m1,+day1)||!dateKey(+y2,+m2,+day2)||+day2<+day1)return error('Période GTP sur plusieurs mois ou invalide.');
   const doc=monthValue(+y1,+m1);
   if(period&&doc.key!==period.key)return error('Le mois indiqué ne correspond pas à la prépaie.');
   period=doc;
  }
 }
 if(presence&&!period){
  const months=new Set(lines.map(presenceDate).filter(r=>r?.date).map(r=>isoDate(r.date).slice(0,7)));
  if(months.size===1)period=monthValue(null,[...months][0]);
 }
 if(!period)return error('Mois et année du document à confirmer.');
 const records=[],seen=new Set();let group=null;
 function push(date,working,absence,{status='worked',worked=null,notes=[]}={}){
  if(isoDate(date).slice(0,7)!==period.key){warn('Lignes hors mois ignorées.');return;}
  if(working===null&&status==='worked'){warn('Horaire incomplet : ligne ignorée.');return;}
  const c=working?categories(date,working,start,end):{total:0,night:0,sunday:0};
  const real=worked??c.total;
  if(real>c.total||real<0){warn('Durée réalisée incompatible avec les heures Vac : ligne ignorée.');return;}
  const delta=c.total-real;
  if(delta>0)warn('Durée réalisée inférieure à la plage : nuit et dimanche comptés au minimum certain, faute de ventilation.');
  let night=Math.max(0,c.night-delta),sunday=Math.max(0,c.sunday-delta);
  for(const s of notes)warn(s);
  const key=[isoDate(date),working?.join('-'),absence,status,real].join('|');
  if(seen.has(key)){warn('Ligne identique en double ignorée.');return;}seen.add(key);
  records.push({date:isoDate(date),status,start:working?working[0]:null,end:working?working[1]:null,workedMinutes:real,sundayMinutes:sunday,nightMinutes:night,absenceMinutes:absence});
 }
 function flush(){
  if(!group)return;const {date,main,continuations}=group;group=null;
  const pairs=[...main.matchAll(timePair)].map(m=>interval(m[1],m[2]));
  const tail=main.trim().split(' ').at(-1),hw=number(tail);
  const hasSusp=/\bsusp\b/.test([main,...continuations].join(' '));
  const hasOff=/\boff\b/.test(main);
  const restricted=/\b(?:conges?|cp|maladie|repos|rtt|formation|dana)\b/.test(main);
  if(hasSusp){
   // An explicit SUSP sub-line quantifies the absence, not hours worked.
   const susp=continuations.map(l=>l.match(/^([\d.,]+)\s+susp\b/)).find(Boolean);
   const hours=susp?number(susp[1]):hw;
   if(hours===null||hours<0||hours>24){warn('Suspension sans durée fiable.');push(date,null,0,{status:'susp'});}
   else push(date,null,Math.round(hours*60),{status:'susp'});
   return;
  }
  if(hasOff){push(date,null,0,{status:'off'});return;}
  if(restricted){warn('Code d’absence ou restriction non interprété : ligne exclue.');push(date,null,0,{status:'restricted'});return;}
  if(hw===null||hw>24){warn('Ligne GTP sans couple Vac ou durée HW fiable : ignorée.');return;}
  const real=Math.round(hw*60),actual=pairs.length===2?pairs[1]:null;
  const hasDana=continuations.some(l=>/\bdana\b/.test(l));
  if(!actual&&pairs.length===1&&pairs[0]&&hasDana){
   // GTP may omit Vac on the dated row when it is detailed underneath.
   // Require contiguous subdivisions covering the preceding span, and one
   // unambiguous segment whose duration exactly matches the explicit HW.
   const span=pairs[0],parts=continuations.flatMap(l=>[...l.matchAll(timePair)].map(m=>interval(m[1],m[2]))).filter(Boolean);
   const covered=parts.length>=2&&parts[0][0]===span[0]&&parts.at(-1)[1]===span[1]&&parts.every((p,i)=>i===0||parts[i-1][1]===p[0]);
   const exact=parts.filter(([a,b])=>b-a===real);
   if(covered&&exact.length===1){warn('Code DANA : plage Vac réalisée reconstruite à partir du segment unique correspondant à HW.');push(date,exact[0],0,{worked:real});return;}
   warn('Sous-lignes DANA ambiguës : plage réalisée non confirmée, journée ignorée.');return;
  }
  if(!actual){warn('Ligne GTP sans couple Vac ou durée HW fiable : ignorée.');return;}
  if(hasDana){
   warn('Code DANA sur sous-ligne : non assimilé à une absence SUSP ; durée HW retenue.');
   const splits=continuations.flatMap(l=>[...l.matchAll(timePair)].map(m=>interval(m[1],m[2]))).filter(Boolean);
   // Only accept a single unambiguous exact subdivision of Vac matching HW.
   const candidates=splits.filter(([a,b])=>a>=actual[0]&&b<=actual[1]&&b-a===real);
   const covered=splits.length===2&&splits[0][0]===actual[0]&&splits[0][1]===splits[1][0]&&splits[1][1]===actual[1];
   if(covered&&candidates.length===1){push(date,candidates[0],0,{worked:real});return;}
  }
  push(date,actual,0,{worked:real});
 }
 for(const line of lines){
  if(presence){
   const header=presenceHeader(line);
   if(header!==null){activePresence=header;continue;}
   if(activePresence===null)continue; // period/title/signature dates before table are not rows.
   if(/\b\d{1,2}[/.\-]\d{1,2}[/.\-]\d{4}\s+(?:au|a)\s+\d{1,2}[/.\-]\d{1,2}[/.\-]\d{4}\b/.test(line))continue;
   const row=presenceDate(line);if(!row)continue;
   if(!row.date){warn('Date de présence invalide ignorée.');continue;}
   const tail=row.tail.trim().replace(/[;|]/g,' ').split(/\s+/);
   const hours=interval(tail[0],tail[1]);
   if(!hours){warn('Entrée ou sortie non confirmée : ligne de présence ignorée.');continue;}
   const total=hours[1]-hours[0];let pause=null,duration=null,valid=true,cursor=2;
   for(const col of activePresence){
    if(col.name==='signature'){cursor=tail.length;continue;} // only final column; no hours mined from signatures.
    const n=presenceDuration(tail[cursor++],col.unit);
    if(n===null){valid=false;break;}
    if(col.name==='pause')pause=n;else duration=n;
   }
   if(!valid||cursor!==tail.length||pause>total||duration>total||(pause!==null&&duration!==null&&Math.abs(total-pause-duration)>1)){
    warn('Pause, durée ou colonnes de présence ambiguës : ligne ignorée.');continue;
   }
   if(pause===null&&duration===null)warn('Pause non renseignée : durée de présence brute uniquement.');
   push(row.date,hours,0,{worked:duration??(total-(pause??0))});
   continue;
  }
  if(prepaie){
   if(/\b\d{2}\/\d{2}\/\d{4}\s+au\s+\d{2}\/\d{2}\/\d{4}\b/.test(line)||/\bdate\s+prev\s+hpre\s+vac\s+hw\b/.test(line)){flush();continue;}
   const m=/^(\d{2})\/(\d{2})\/(\d{4})\s+(.*)$/.exec(line);
   if(m){
    // PDF row order can place the first split segment above the dated row.
    // Preserve it only after a fully specified previous row, then require
    // exact contiguous subdivision and HW match inside flush().
    const prevLast=group?.continuations.at(-1),prevComplete=group&&[...group.main.matchAll(timePair)].length===2&&!group.continuations.some(x=>/\bdana\b|\bsusp\b/.test(x));
    const candidate=prevComplete&&prevLast&&/^\d{1,2}:\d{2}\s+\d{1,2}:\d{2}$/.test(prevLast)&&[...m[4].matchAll(timePair)].length===1?prevLast:null;
    flush();const date=dateKey(+m[3],+m[2],+m[1]);if(!date){warn('Date GTP invalide ignorée.');continue;}group={date,main:m[4],continuations:candidate?[candidate]:[]};
   }
   else if(group&&/^(?:\d{1,2}:\d{2}|\d+(?:[.,]\d+)?\s+\w+|dana\b|susp\b)/.test(line))group.continuations.push(line);
   continue;
  }
  const m=/^(?:\d{1,2}\s+)?(?:lun|mar|mer|jeu|ven|sam|dim)\.?\s+(\d{1,2})[- /]([a-z]+)\s+(.*)$/.exec(line);
  if(!m)continue;
  const docMonth=frenchMonths.indexOf(m[2])+1;if(!docMonth){warn('Mois de ligne non reconnu.');continue;}
  // Year is supplied by the user; adjacent-month rows are excluded without inferring rollover.
  if(docMonth!==period.month){warn('Lignes hors mois ignorées.');continue;}
  const date=dateKey(period.year,docMonth,+m[1]);if(!date){warn('Date planning invalide ignorée.');continue;}
  const tail=m[3],pairs=[...tail.matchAll(timePair)].map(x=>interval(x[1],x[2]));
  if(/\boff\b/.test(tail)){push(date,null,0,{status:'off'});continue;}
  if(/\bsusp\b/.test(tail)){
   const duration=tail.match(/\b(\d{1,2}:\d{2})$/),mins=duration?clock(duration[1]):null;
   const abs=mins!==null?mins:pairs[0]?pairs[0][1]-pairs[0][0]:null;
   if(abs===null){warn('Suspension sans durée fiable.');push(date,null,0,{status:'susp'});}
   else push(date,null,abs,{status:'susp'});
   continue;
  }
  if(/\b(?:conges?|cp|maladie|repos|rtt|formation|dana)\b/.test(tail)){warn('Code d’absence ou restriction non interprété : ligne exclue.');push(date,null,0,{status:'restricted'});continue;}
  if(pairs.length!==1||!pairs[0]){warn('Horaire de planning ambigu : ligne ignorée.');continue;}
  push(date,pairs[0],0);
 }
 flush();
 if(!records.length)return error('Aucune journée exploitable pour ce mois ; vérifiez le texte extrait.');
 // Overlapping rows for the same date cannot safely be summed.
 const kept=[];
 for(const r of records){
  if(r.workedMinutes>0&&kept.some(k=>k.date===r.date&&k.workedMinutes>0&&r.start<k.end&&r.end>k.start)){warn('Horaires qui se chevauchent sur une même journée : seconde plage ignorée.');continue;}
  kept.push(r);
 }
 const sum=key=>roundHours(kept.reduce((n,r)=>n+r[key],0));
 return {month:period.key,kind:prepaie?'prepaie':presence?'presence':'planning',workedDays:new Set(kept.filter(r=>r.workedMinutes>0).map(r=>r.date)).size,sundayHours:sum('sundayMinutes'),nightHours:sum('nightMinutes'),absenceHours:sum('absenceMinutes'),workedHours:sum('workedMinutes'),warnings:[...warnings],rows:kept.map(r=>({date:r.date,status:r.status,workedHours:roundHours(r.workedMinutes),sundayHours:roundHours(r.sundayMinutes),nightHours:roundHours(r.nightMinutes),absenceHours:roundHours(r.absenceMinutes)}))};
}
