export const money = n => Number.isFinite(n) ? new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n) : 'Non renseigné';
export const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
export const fields = [
 ['gross','Salaire brut','Avant les cotisations et l’impôt',/^(?:total (?:du )?)?(?:salaire |remuneration |montant )?brut\b/],
 ['before','Net avant impôt','Somme à recevoir avant prélèvement à la source',/^(?:montant )?(?:net (?:a payer|a verser)(?: en euros)? avant|net avant (?:impot|prelevement)|net a payer avant impot)/],
 ['after','Net à payer','Montant final à verser',/^(?:montant )?(?:net (?:a payer|a verser)(?: en euros)?|net paye|net apres impot)(?!.*avant)/],
 ['taxable','Net imposable','Base fiscale mensuelle (hors cumul)',/^(?:montant )?(?:net imposable|net fiscal|revenu net imposable)\b/],
 ['social','Montant net social','Montant utilisé notamment pour certaines prestations',/^(?:montant )?net social\b/],
 ['tax','Impôt prélevé','Montant du prélèvement à la source (pas le taux)',/^(?:impot sur le revenu|prelevement a la source|pas\b)/],
 ['adjustments','Remboursements et autres ajustements','Somme nette ajoutée ou retranchée après cotisations',/^total (?:des )?(?:remboursements et deductions|ajustements nets)\b/],
 ['employee','Cotisations salariales','Total à la charge du salarié',/^(?:total (?:des )?)?(?:cotisations|retenues) salariales\b/],
 ['employer','Cotisations patronales','Total à la charge de l’employeur',/^(?:total (?:des )?)?(?:cotisations|charges) patronales\b/],
 ['cost','Coût total employeur','Total versé par l’employeur',/^(?:total verse par l.employeur|cout total employeur|cout employeur)\b/],
 ['hours','Heures rémunérées','Nombre d’heures indiqué sur le bulletin',/^(?:heures remunerees|nombre d.heures|heures payees)\b/],
 ['hourly','Taux horaire brut','Montant brut d’une heure normale',/^taux horaire brut\b/],
 ['taxRate','Taux de prélèvement (%)','Taux affiché sur la ligne impôt',/^taux (?:(?:du|de) )?(?:prelevement|pas)\b/],
];
export const glossary = [
 [/salaire de base|salaire mensuel/,'Salaire de base','La rémunération prévue au contrat, avant primes, heures en plus ou absences.'],
 [/heures supp|h\.s\.|heures complement/,'Heures en plus','Heures payées en plus de la durée habituelle. Le taux et les règles dépendent du contrat et des accords applicables.'],
 [/majoration nuit|majoration dimanche|majoration jour ferie/,'Majoration horaire','Montant supplémentaire lié aux heures de nuit, du dimanche ou d’un jour férié. Vérifiez le nombre d’heures et le taux prévu.'],
 [/prime|majoration|bonus/,'Prime ou majoration','Une somme ajoutée au salaire pour un motif précis : ancienneté, nuit, dimanche, performance…'],
 [/securite sociale - maladie|securite sociale maladie/,'Assurance maladie','Cotisation de protection sociale liée notamment à la santé, la maternité et l’invalidité. Vérifiez la colonne employeur.'],
 [/absence|retenue absence|maladie|ijss/,'Absence ou indemnités','Peut modifier le salaire. Comparez les dates, les heures et les indemnités éventuelles avec votre situation.'],
 [/conges payes|indemnite de conges|cp acquis|cp pris/,'Congés payés','Repos rémunéré ; les lignes peuvent montrer le retrait du salaire et son remplacement par une indemnité.'],
 [/csg|crds/,'CSG / CRDS','Contributions finançant la protection sociale. Une partie peut être non déductible pour les impôts.'],
 [/vieillesse|retraite|agirc|arrco|ceg|cet/,'Retraite','Contribue à financer la retraite de base ou complémentaire. Les bases peuvent différer selon les tranches.'],
 [/mutuelle|complementaire sante|frais de sante/,'Mutuelle santé','Participation à la couverture santé complémentaire ; une part peut être payée par l’employeur.'],
 [/prevoyance|incapacite|invalidite|deces/,'Prévoyance','Protection complémentaire en cas d’incapacité, invalidité ou décès.'],
 [/accidents? du travail|maladies? professionnelles?/,'Accidents du travail','Cotisation de protection contre les risques professionnels, généralement patronale.'],
 [/chomage|ags/,'Chômage / garantie des salaires','Financement de protections liées à la perte d’emploi ou aux difficultés de l’entreprise.'],
 [/panier|restaurant|repas/,'Indemnité ou participation repas','Une indemnité de repas peut être versée en plus du net social, selon les conditions applicables. Vérifiez le sens du montant.'],
 [/transport|navigo|mobilite/,'Transport','Remboursement ou contribution liée aux déplacements. Vérifiez la nature exacte de la ligne.'],
 [/restaurant|repas|panier/,'Repas','Participation, prime panier ou retenue pour titres-restaurant : les effets sur le net varient.'],
 [/acompte|avance|saisie/,'Retenue sur versement','Somme susceptible de réduire le montant payé : par exemple une avance déjà reçue.'],
 [/avantage en nature/,'Avantage en nature','Un avantage non versé en espèces, comme un véhicule ou un repas, pouvant entrer dans les bases de calcul.'],
 [/allegement|exoneration|reduction/,'Allègement','Réduction de certaines cotisations ou contributions, souvent à la charge de l’employeur.'],
 [/formation|apprentissage|famille/,'Financement social','Contribution liée à la formation ou aux prestations familiales ; vérifiez la colonne employeur.'],
 [/\brap \d{6}/,'Rappel de paie','La ligne se rapporte à une autre période de paie, indiquée par son année et son mois.'],
 [/taux horaire brut/,'Taux horaire brut','Le salaire brut payé pour une heure au taux normal, hors primes ou majorations.'],
 [/taux (?:(?:du|de) )?(?:prelevement|pas)/,'Taux de prélèvement','Le pourcentage appliqué à la base fiscale pour calculer la retenue.'],
 [/brut/,'Salaire brut','Somme avant déduction des cotisations salariales et de l’impôt.'],
 [/net social/,'Net social','Montant de référence pour certaines déclarations de prestations sociales, différent du net bancaire.'],
 [/net imposable|net fiscal/,'Net imposable','Montant fiscal utilisé pour calculer l’impôt, pas forcément égal au net versé.'],
 [/prelevement a la source|impot sur le revenu/,'Impôt prélevé','Impôt sur le revenu retenu par l’employeur.'],
 [/net a payer|net avant|net paye/,'Net à payer','Somme avant ou après impôt selon l’intitulé : vérifiez la distinction.'],
 [/patronal|employeur/,'Part employeur','Ce que l’employeur paie en plus ; ce n’est pas à soustraire une nouvelle fois au salaire brut.'],
 [/salarial|cotisation/,'Cotisation salariale','Somme retenue au salarié pour financer sa protection sociale.'],
];
const decimal = /(?<![\d.,])[-−]?(?:\d{1,3}(?:[ \u00a0\u202f.]\d{3})+|\d+)[,.]\d{2,4}(?![\d.,])/g;
export function parseNumber(s) {
 if (typeof s !== 'string' || !s.trim()) return null;
 const v=s.trim().replace(/[\s\u00a0\u202f€]/g,'').replace(/−/g,'-');
 if (!/^-?(?:\d+(?:[.,]\d+)?|\d{1,3}(?:\.\d{3})+,\d+)$/.test(v)) return null;
 const n=Number(v.includes(',')?v.replace(/\./g,'').replace(',','.'):v);
 return Number.isFinite(n)?n:null;
}
// Calendar cells on this known layout (days followed by a month label) are not monetary values.
const calendarSuffix = /\s+\d{1,2}\s+(?:janv?|fevr?|mars?|avr|mai|juin|juil|aout|sept?|oct|nov|dec)\.?$/i;
const amountsOf = line => [...line.matchAll(decimal)].map(m=>parseNumber(m[0]));
function recognizeColumnLayout(lines) {
  const keys=lines.map(norm);
  const known=keys.some(s=>s.startsWith('elements de revenu brut')&&s.includes('quantite')&&s.includes('employeur'))
    && keys.some(s=>s.startsWith('cotisations et contributions sociales obligatoires')&&s.includes('salarie')&&s.includes('employeur'))
    && keys.some(s=>s.startsWith('impot sur le revenu')&&s.includes('base')&&s.includes('taux')&&s.includes('cumul annuel'))
    && keys.some(s=>s==='du mois cumule du mois cumule');
  if(!known)return null;
  const clean=lines.map(l=>l.replace(calendarSuffix,''));
  const unique=(pattern,count)=> {
    const rows=clean.filter(l=>pattern.test(norm(l))&&amountsOf(l).length===count);
    return rows.length===1?{line:rows[0],amounts:amountsOf(rows[0])}:null;
  };
  const values={},matches={},structured=[];
  const set=(id,r,index=0,abs=false)=>{
    if(!r)return;
    const value=r.amounts[index];
    if(!Number.isFinite(value))return;
    values[id]=abs?Math.abs(value):value;
    matches[id]=[{line:r.line,amounts:r.amounts.map(String)}];
  };
  set('gross',unique(/^montant brut\b/,1));
  set('before',unique(/^montant net a payer avant impot sur le revenu\b/,1));
  set('after',unique(/^montant net a payer \(en euros\)/,1));
  set('taxable',unique(/^montant net imposable\b/,4),2);
  set('social',unique(/^montant net social\b/,1));
  set('cost',unique(/^total verse par l.employeur\b/,1));
  const tax=unique(/^impot sur le revenu preleve a la source\b/,4);
  set('tax',tax,2,true);set('taxRate',tax,1);
  // Only use the designated monthly/cumulative block, never the gross payroll charges before reductions.
  const footer=keys.indexOf('du mois cumule du mois cumule');
  for(const [id,re] of [['employee',/cotisations salariales\b/i],['employer',/cotisations patronales\b/i]]){
    const row=clean.slice(footer+1).find(l=>re.test(norm(l)));
    if(row){
      const offset=row.search(re);
      const part=row.slice(offset), amounts=amountsOf(part);
      if(amounts.length===2)set(id,{line:part,amounts},0,true);
    }
  }
  // Classify amounts only for rows whose column positions are defined by the recognized headers.
  let section='';
  let adjustmentSum=0,adjustmentRows=0,adjustmentUnknown=false,adjustmentLines=[];
  for(const line of clean){
    const key=norm(line), a=amountsOf(line);
    if(key.startsWith('elements de revenu brut')){section='gross';continue;}
    if(key.startsWith('cotisations et contributions sociales obligatoires')){section='contribution';continue;}
    if(key.startsWith('montant net social')){section='';continue;}
    if(key.startsWith('remboursements et deductions diverses')){section='adjustments';continue;}
    if(key.startsWith('montant net a payer avant')){section='';continue;}
    if(!section||!a.length)continue;
    const label=key.replace(/^rap \d{6} /,'');
    const g=glossary.find(x=>x[0].test(label));
    const period=key.match(/^rap (\d{4})(\d{2}) /);
    const notes=period?['Rappel de la période '+period[2]+'/'+period[1]]:[];
    if(section==='gross'){
      if(/^(?:salaire de base|majoration|prime|heures absences|heures supp|heures complement)/.test(label)&&[1,2,3].includes(a.length)){
        if(a.length>=2)notes.push('Quantité : '+a[0].toLocaleString('fr-FR')+(label.startsWith('heures')||label.startsWith('majoration')?' h':' unité(s)'));
        if(a.length===3)notes.push('Valeur unitaire imprimée : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' €');
        notes.push('Effet sur le brut : '+money(a.at(-1)));
      }else continue;
    }else if(section==='contribution'){
      if(/^total des cotisations|^exonerations/.test(key))continue;
      if(a.length===4 && a[2]<=0 && a[3]>=0)notes.push('Base : '+money(a[0]),'Taux salarié : '+a[1].toLocaleString('fr-FR')+' %','Part salarié : '+money(a[2]),'Part employeur : '+money(a[3]));
      else if(a.length===2 && a[0]<0 && a[1]>=0)notes.push('Part salarié : '+money(a[0]),'Part employeur : '+money(a[1]));
      else if(a.length===2 && a[0]>=0 && a[1]>=0 && /securite sociale.*maladie|accidents? du travail|^famille|^chomage/.test(key))notes.push('Base : '+money(a[0]),'Part employeur : '+money(a[1]));
      else if(a.length===1 && /^autres charges dues par l.employeur/.test(key))notes.push('Part employeur : '+money(a[0]));
      else continue;
    }else{
      if(/^(?:ind de transport|indemnite de transport|panier|titre.restaurant|acompte|avance)/.test(label)&&[1,3].includes(a.length)){
        const val=a.at(-1); notes.push('Effet sur le net : '+money(val));adjustmentSum+=val;adjustmentRows++;adjustmentLines.push(line);
        if(a.length===3)notes.push('Quantité : '+a[0].toLocaleString('fr-FR'),'Valeur unitaire : '+money(a[1]));
      } else {adjustmentUnknown=true;continue;}
    }
    structured.push({line,title:g?.[1]??'Ligne de paie',explanation:g?.[2]??'Montant lu dans la colonne indiquée.',detail:notes});
  }
  if(adjustmentRows&&!adjustmentUnknown)set('adjustments',{line:adjustmentLines.join(' / '),amounts:[Math.round(adjustmentSum*100)/100]});
  return {values,matches,structured,clean};
}
export function extract(text) {
 const values={}, matches={}, recognized=[];
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const layout=recognizeColumnLayout(lines);
 for(const raw of layout?.clean??lines){
   const line=raw.trim(); if(!line)continue;
   const key=norm(line); const amounts=[...line.matchAll(decimal)].map(m=>m[0]);
   const f=fields.find(x=>x[3].test(key));
   if(f && amounts.length){
     (matches[f[0]]??=[]).push({line,amounts});
   }
   const g=glossary.find(x=>x[0].test(key));
   if(g && amounts.length && recognized.length<100) recognized.push({line, title:g[1], explanation:g[2]});
 }
 for(const [k,m] of Object.entries(matches)){
   // Only single-amount unique lines, with no explicit annual/cumulative wording.
   if(m.length===1 && m[0].amounts.length===1 && !/cumul|annuel|annee/.test(norm(m[0].line))) {
     const n=parseNumber(m[0].amounts[0]);
     if(n!==null)values[k]=k==='tax'||k==='employee'||k==='employer'?Math.abs(n):n;
   }
 }
 if(layout){
  Object.assign(values,layout.values); Object.assign(matches,layout.matches);
  const detailed=new Map(layout.structured.map(r=>[r.line,r]));
  return {values,matches,recognized:[...layout.structured,...recognized.filter(r=>!detailed.has(r.line))]};
 }
 return {values,matches,recognized};
}
export function calculate(v){
 const has=(...keys)=>keys.every(k=>Number.isFinite(v[k]));
 const out={checks:[],metrics:[]};
 if(has('before','tax','after')){
 const expected=v.before-v.tax, delta=v.after-expected;
 out.checks.push({ok:Math.abs(delta)<=.02,title:'Versement après impôt',message:Math.abs(delta)<=.02?'Le net avant impôt moins le prélèvement correspond au net à payer.':`Écart de ${money(delta)} : net avant impôt − impôt = ${money(expected)}. Vérifiez les arrondis, retenues et remboursements.`});
 }
 if(has('taxable','taxRate','tax') && v.taxable>=0 && v.taxRate>=0 && v.taxRate<=100){
 const expected=v.taxable*v.taxRate/100;
 out.checks.push({ok:Math.abs(expected-v.tax)<=.02,title:'Calcul du prélèvement',message:`Net imposable × taux = ${money(expected)}. ${Math.abs(expected-v.tax)<=.02?'Correspond au montant saisi.':'Vérifiez que le net imposable est bien la base mensuelle de cette retenue ; régularisation possible.'}`});
 }
 if(has('gross','before','employee')){
 const knownAdjustments=Number.isFinite(v.adjustments);
 const gap=v.before-(v.gross-v.employee+(knownAdjustments?v.adjustments:0));
 out.checks.push({ok:Math.abs(gap)<=.02,title:'Passage du brut au net avant impôt',message:Math.abs(gap)<=.02?'Brut moins cotisations salariales, plus les ajustements renseignés, correspond au net avant impôt.':`Différence de ${money(gap)} après cotisations et ajustements renseignés : transport, titres-restaurant, acompte, avantages ou autres ajustements peuvent l’expliquer.`});
 }
 if(has('adjustments'))out.metrics.push(['Ajustements nets',money(v.adjustments),'Remboursements et éventuelles retenues après cotisations, si renseignés.']);
 if(has('gross','before')&&v.gross>0)out.metrics.push(['Écart brut → net avant impôt',money(v.gross-v.before), 'Ce n’est pas nécessairement le total des cotisations.']);
 if(has('gross','employee')&&v.gross>0)out.metrics.push(['Part des cotisations salariales', (v.employee/v.gross*100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' %','Calculée sur les montants saisis, pas un taux légal.']);
 if(has('gross','after')&&v.gross>0)out.metrics.push(['Part du brut reçue',(v.after/v.gross*100).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %','Après prélèvement et autres ajustements éventuels.']);
 if(has('before','hours')&&v.hours>0)out.metrics.push(['Net moyen par heure rémunérée',money(v.before/v.hours),'Moyenne avant impôt, primes incluses ; pas votre taux contractuel.']);
 if(has('after','hours')&&v.hours>0)out.metrics.push(['Net moyen après impôt par heure',money(v.after/v.hours),'Moyenne sur les heures saisies.']);
 if(has('hourly'))out.metrics.push(['Taux horaire brut déclaré',money(v.hourly),'Valeur du bulletin, pas une conversion estimée.']);
 return out;
}
