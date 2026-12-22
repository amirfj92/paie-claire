import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseSchedule} from '../src/forecast-schedule.js';

const planning=`Planning novembre
Sem Jour Date Horaire Abs Affectation Durée
45 lun 02-novembre 06:00-14:00
mar 03-novembre OFF
mer 04-novembre 04:30 10:30 SUSP SUSP 06:00
dim 08-novembre 05:00-12:00
sam 14-novembre 22:00-04:00
dim 01-décembre 06:00-14:00`;
test('planning: absences, repos, dimanche et postes traversant minuit',()=>{
 const r=parseSchedule(planning,{year:2026,month:11});
 assert.equal(r.kind,'planning');assert.equal(r.workedDays,3);assert.equal(r.workedHours,21);assert.equal(r.absenceHours,6);assert.equal(r.sundayHours,11);assert.equal(r.nightHours,7);
 assert.match(r.warnings.join(' '),/hors mois/);
});
test('planning: date invalide, doublon, chevauchement et restriction',()=>{
 const r=parseSchedule(`Sem Jour Date Horaire Abs Affectation Durée
lun 30-novembre 06:00-14:00
lun 30-novembre 06:00-14:00
lun 30-novembre 10:00-18:00
mar 31-novembre 06:00-14:00
mar 03-novembre CP
mer 04-novembre 08:00`,{year:2026,month:'2026-11'});
 assert.equal(r.workedHours,8);assert.equal(r.workedDays,1);assert.equal(r.absenceHours,0);
 assert.match(r.warnings.join(' '),/double/);assert.match(r.warnings.join(' '),/chevauchent/);assert.match(r.warnings.join(' '),/invalide/);assert.match(r.warnings.join(' '),/restriction/);
});
const gtp=`01/11/2026 AU 30/11/2026
Date Prev HPRE Vac HW
05/11/2026 06:00 14:00 06:00 14:00 8
8 FST 8
10/11/2026 05:30 13:00 12:00 19:30 7.5
04/11/2026 04:30 10:30 04:30 10:30 6
6 SUSP
14/11/2026 05:00 12:00 05:00 12:00 6.867
05:00 11:52
11:52 12:00
DANA
15/11/2026 05:00 12:00 06:00 13:00 7
01/12/2026 06:00 14:00 06:00 14:00 8`;
test('GTP: Vac et HW prioritaires, SUSP, DANA partition exacte, hors mois',()=>{
 const r=parseSchedule(gtp);
 assert.equal(r.kind,'prepaie');assert.equal(r.month,'2026-11');
 assert.equal(r.workedDays,4);assert.equal(r.workedHours,29.367);assert.equal(r.nightHours,1);assert.equal(r.sundayHours,7);assert.equal(r.absenceHours,6);
 assert.match(r.warnings.join(' '),/DANA/);assert.match(r.warnings.join(' '),/hors mois/);
 assert.equal(r.rows.find(x=>x.date==='2026-11-10').nightHours,0);
});
test('GTP: durée inférieure à la plage sans ventilation; aucun taux inventé',()=>{
 const r=parseSchedule(`01/11/2026 AU 30/11/2026
Date Prev HPRE Vac HW
01/11/2026 05:00 12:00 05:00 12:00 6.5
02/11/2026 06:00 14:00
03/11/2026 06:00 14:00 06:00 14:00 9`);
 assert.equal(r.workedDays,1);assert.equal(r.workedHours,6.5);assert.equal(r.sundayHours,6.5);assert.equal(r.nightHours,.5);
 assert.match(r.warnings.join(' '),/minimum certain/);assert.match(r.warnings.join(' '),/durée HW/);assert.match(r.warnings.join(' '),/incompatible/);
});
test('quota de nuit paramétrable et parsing prudent des formats inconnus',()=>{
 assert.ok(parseSchedule('Texte sans planning',{year:2026,month:11}).error);
 assert.ok(parseSchedule(planning,{year:2026,month:11,nightStart:6,nightEnd:6}).error);
 assert.ok(parseSchedule(gtp,{year:2026,month:12}).error);
 const r=parseSchedule(planning,{year:2026,month:11,nightStart:22,nightEnd:5});
 assert.equal(r.nightHours,6);
});
test('GTP: Vac détaillé sur deux subdivisions sous ligne avec seul Prev; répétitions de l’en-tête',()=>{
 const raw=`01/08/2025 AU 31/08/2025
Date Prev HPRE Vac HW
09/08/2025 04:15 11:15 6.75
04:15 11:00
11:00 11:15
7 DANA 6.75
01/08/2025 AU 31/08/2025
Date Prev HPRE Vac HW
10/08/2025 06:00 12:00 5
06:00 08:00
09:00 12:00
6 DANA 5`;
 const r=parseSchedule(raw);
 assert.equal(r.workedDays,1);assert.equal(r.workedHours,6.75);assert.equal(r.nightHours,1.75);
 assert.match(r.warnings.join(' '),/segment unique/);
 assert.match(r.warnings.join(' '),/ambiguës/);
 assert.equal(r.rows.length,1);
});
test('segment PDF au-dessus de la ligne datée, uniquement si couverture et HW exacts',()=>{
 const x=parseSchedule(`01/08/2025 AU 31/08/2025
Date Prev HPRE Vac HW
08/08/2025 06:00 13:00 06:00 13:00 7
7 7
04:15 10:45
09/08/2025 04:15 11:15 6.5
10:45 11:15
DANA
7 DANA 6.5`);
 assert.equal(x.workedDays,2);assert.equal(x.workedHours,13.5);assert.equal(x.nightHours,1.75);
});
test('feuille de présence : colonnes explicites, pauses, signatures, nuits à minimum certain',()=>{
 const raw=`Feuille d’émargement
01/04/2025 au 30/04/2025
Date Entrée Sortie Pause Durée Signature
06/04/2025 05:00 13:00 00:30 07:30 signé
07/04/2025 08:00 16:00 00:20 07:40 20:00 signature
08/04/2025 08:00 16:00 00:30 08:00 signature
09/04/2025 08:00 16:00 0.5 07:30 signature`;
 const r=parseSchedule(raw,{year:2025,month:4});
 assert.equal(r.kind,'presence');assert.equal(r.workedDays,2);assert.equal(r.workedHours,15.167);assert.equal(r.sundayHours,7.5);assert.equal(r.nightHours,.5);
 assert.match(r.warnings.join(' '),/ambiguës/);
});
test('présence : unités explicites et en-tête début-fin, inférence de mois si unique',()=>{
 const r=parseSchedule(`Date;Début;Fin;Pause (min);Durée (h);Émargement
2025-03-01;08:00;14:00;30;5.5;XX
2025-03-02;22:00;04:00;0;6;XX`);
 assert.equal(r.month,'2025-03');assert.equal(r.workedDays,2);assert.equal(r.workedHours,11.5);assert.equal(r.sundayHours,2);assert.equal(r.nightHours,6);
 assert.ok(parseSchedule('Date Horaire Signature\n2025-03-01 08:00 14:00 XX').error);
 assert.ok(parseSchedule('Date Entrée Sortie Pause\n2025-03-01 08:00 14:00 30').error);
 assert.ok(parseSchedule('Date Entrée Sortie\n2025-03-01 08:00 14:00\n2025-04-01 08:00 14:00').error);
});
