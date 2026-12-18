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
 ['hours','Heures indiquées','Nombre d’heures travaillées ou rémunérées indiqué sur le bulletin',/^(?:heures remunerees|nombre d.heures|heures payees)\b/],
 ['hourly','Taux horaire brut','Montant brut d’une heure normale',/^taux horaire brut\b/],
 ['taxRate','Taux de prélèvement (%)','Taux affiché sur la ligne impôt',/^taux (?:(?:du|de) )?(?:prelevement|pas)\b/],
];
export const glossary = [
 [/indemn\. fin mission|indemnite de fin de mission/,'Indemnité de fin de mission','Indemnité versée en fin de mission, selon les conditions applicables.'],
 [/heures normales/,'Heures normales','Heures rémunérées au taux de base.'],
 [/salaire de base|salaire mensuel/,'Salaire de base','La rémunération prévue au contrat, avant primes, heures en plus ou absences.'],
 [/heures supp|h\.s\.|heures complement/,'Heures en plus','Heures payées en plus de la durée habituelle. Le taux et les règles dépendent du contrat et des accords applicables.'],
 [/(?:majoration|prime|majo\.?) (?:de |du |des )?(?:nuit|dimanche|jours? feries?)/,'Majoration horaire','Montant supplémentaire lié aux heures de nuit, du dimanche ou d’un jour férié. Vérifiez le nombre d’heures et le taux prévu.'],
 [/prime|majoration|bonus/,'Prime ou majoration','Une somme ajoutée au salaire pour un motif précis : ancienneté, nuit, dimanche, performance…'],
 [/securite sociale - maladie|securite sociale maladie/,'Assurance maladie','Cotisation de protection sociale liée notamment à la santé, la maternité et l’invalidité. Vérifiez la colonne employeur.'],
 [/absence|retenue absence|maladie|ijss/,'Absence ou indemnités','Peut modifier le salaire. Comparez les dates, les heures et les indemnités éventuelles avec votre situation.'],
 [/conges payes|indemnite de conges|cp acquis|cp pris/,'Congés payés','Repos rémunéré ; les lignes peuvent montrer le retrait du salaire et son remplacement par une indemnité.'],
 [/csg|crds/,'CSG / CRDS','Contributions finançant la protection sociale. Une partie peut être non déductible pour les impôts.'],
 [/ircantec/,"Ircantec — retraite complémentaire","Régime de retraite complémentaire des agents contractuels de droit public concernés."],
 [/traitement brut|traitement indiciaire/,"Traitement brut","Rémunération de base de l’agent public, distincte du brut total avec indemnités."],
 [/indem\.? residence|indemnite de residence/,"Indemnité de résidence","Complément de rémunération associé à la zone géographique d’affectation."],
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
      if(a.length===4 && a[2]<=0 && a[3]>=0)notes.push('Base : '+money(a[0]),'Taux salarié : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part salarié : '+money(a[2]),'Part employeur : '+money(a[3]));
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
// Alternate templates: require several independent headers before assigning columns.
function recognizeOtherLayouts(lines) {
  const clean=lines.map(l=>l.trim());
  const keys=clean.map(norm);
  const has=re=>keys.some(k=>re.test(k));
  const interim=has(/^elements du revenu base taux gains retenues$/)&&has(/^impot sur le revenu taux periode cumul$/)&&has(/^brut cotisations val\. hrs\. sup\. imposable non soumis a deduire gains retenues total employeur$/)&&has(/^heures n e t a p a y e r allegements employeur$/);
  const twoPage=has(/^elements de revenu brut quantite valeur unitaire montant part employeur$/)&&has(/^autres elements de paie quantite valeur unitaire montant part employeur$/)&&has(/^totaux brut net impos\. av\. nat\.$/)&&has(/^impot sur le revenu base taux montant$/);
  const dot=has(/^elements de paie base taux a deduire a payer charges patronales$/)&&has(/^heures heures suppl\. brut plafond s\.s\. net imposable ch\. patronales cout global total verse allegements$/)&&has(/^impot sur le revenu preleve a la source - pas/);
  if(!interim&&!twoPage&&!dot)return null;
  const values={},matches={},structured=[];
  // Handle separated minus signs, percentage labels and printed contract references.
  const nums=l=>amountsOf(l.replace(/\s+contrat\s*:.*$/i,'').replace(/[-−]\s+(?=\d)/g,'-').replace(/\d+(?:[.,]\d+)?\s*%/g,''));
  const unique=(re,counts)=>{
    const rows=clean.filter(l=>re.test(norm(l))&&counts.includes(nums(l).length));
    return rows.length===1?{line:rows[0],amounts:nums(rows[0])}:null;
  };
  const set=(id,r,index=0,absolute=false)=>{
    if(!r||!Number.isFinite(r.amounts[index]))return;
    values[id]=absolute?Math.abs(r.amounts[index]):r.amounts[index];
    matches[id]=[{line:r.line,amounts:r.amounts.map(String)}];
  };
  const put=(id,value,line)=>set(id,{line,amounts:[value]});
  const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=.02;
  set('gross',unique(/^(?:total brut|salaire brut)\b/,[1]));
  set('before',unique(/^net a payer avant impot sur le revenu\b/,[1]));
  set('social',unique(/^(?:montant )?net social\b/,[1]));
  const total=unique(/^total des cotisations et contributions\b/,[2]);
  set('employee',total,0,true);set('employer',total,1,true);
  const tax=unique(/^impot sur le revenu preleve a la source\b/,[3]);
  set('tax',tax,interim?1:2,true);set('taxRate',tax,interim?0:1,true);
  if(interim){
    const row=unique(/^per\b/,[7,8]);
    if(row&&near(row.amounts[0],values.gross)&&near(row.amounts.at(-2),values.employee)&&near(row.amounts.at(-3)-row.amounts.at(-2),values.before)){
      set('taxable',row,row.amounts.length-5);
      set('cost',row,row.amounts.length-1);
      const normal=unique(/^\d+ heures normales\b/,[3]);
      if(normal){set('hours',normal,0);set('hourly',normal,1);}
      const footer=keys.indexOf('heures n e t a p a y e r allegements employeur');
      const end=clean.slice(footer+1,footer+3);
      if(end.length===2&&end.every(l=>nums(l).length===2)&&near(nums(end[0])[0],nums(end[1])[0])&&near(nums(end[1])[1],values.before-values.tax)){
        set('after',{line:end[1],amounts:nums(end[1])},1);
      }
    }
  }else if(twoPage){
    const monthly=unique(/^mensuel\b/,[2]);
    if(monthly&&near(monthly.amounts[0],values.gross))set('taxable',monthly,1);
    set('hours',unique(/^heures travaillees\b/,[1]));
    const i=keys.indexOf('net paye en euros');
    if(i>=0&&/^[-\d\s,.]+$/.test(clean[i+1]??'')&&nums(clean[i+1]).length===1)set('after',{line:clean[i]+' '+clean[i+1],amounts:nums(clean[i+1])});
    const cost=unique(/^l.employeur\b/,[1]);
    if(cost&&has(/^total verse par$/))set('cost',cost);
    const relief=unique(/^cotisations employeur\b/,[1]);
    if(total&&relief&&near(values.gross+Math.abs(total.amounts[1])-Math.abs(relief.amounts[0]),values.cost)){
      put('employer',Math.round((Math.abs(total.amounts[1])-Math.abs(relief.amounts[0]))*100)/100,total.line+' / '+relief.line+' (part après allègement, calculée)');
    }
  }else{
    const monthly=unique(/^mensuel\b/,[8,9]);
    if(monthly&&near(monthly.amounts.at(-7),values.gross)&&near(monthly.amounts.at(-4),values.employer)){
      set('hours',monthly,0);set('taxable',monthly,monthly.amounts.length-5);set('cost',monthly,monthly.amounts.length-2);
    }
    const base=unique(/^salaire de base\b/,[3]);set('hourly',base,1);
    const afterRows=clean.filter(l=>/^net paye(?:\s*:)?\b/.test(norm(l))&&nums(l).length===1);
    if(afterRows.length&&afterRows.every(l=>near(nums(l)[0],nums(afterRows[0])[0])))put('after',nums(afterRows[0])[0],afterRows[0]);
  }
  // Detailed reading of clearly labelled earnings and expense reimbursements; never include hour counters as pay.
  let section='',adjustments=0,expenseLines=[];
  for(const line of clean){
    const key=norm(line),a=nums(line);
    if(/^elements (?:du revenu|de revenu brut|de paie)\b/.test(key)){section='earnings';continue;}
    if(/^(?:cotisations et contributions sociales|sante)$/.test(key)||key.startsWith('cotisations et contributions sociales base')){section='contribution';continue;}
    if(/^(?:salaire brut|total brut)\b/.test(key)){section=interim?'expenses':'contribution';continue;}
    if(/^total des cotisations et contributions\b/.test(key)){section=dot?'expenses':'';continue;}
    if(/^autres elements de paie\b/.test(key)){section='expenses';continue;}
    if(/^(?:net a payer avant|totaux brut|montant net social|net social)\b/.test(key)){section='';continue;}
    if(!section||!a.length)continue;
    const label=key.replace(/^(?:ev|\d{3})\s+/,'');
    const g=glossary.find(x=>x[0].test(label));
    const notes=[];
    let title=g?.[1],explanation=g?.[2];
    if(section==='earnings'&&/^(?:salaire (?:de base|mensuel)|heures normales|majoration|majo\.?\s|prime|absence|indemn\. fin mission|conges payes)/.test(label)&&[1,2,3].includes(a.length)){
      const absence=/^absence/.test(label);
      if(a.length>=2)notes.push('Quantité : '+a[0].toLocaleString('fr-FR'));
      if(a.length===3)notes.push('Taux / valeur unitaire imprimée : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4}));
      notes.push('Effet sur le brut : '+money(absence?-Math.abs(a.at(-1)):a.at(-1)));
      if(/fin mission/.test(label)){title='Indemnité de fin de mission';explanation='Indemnité liée à la fin de la mission, intégrée ici au brut.';}
      if(/majo/.test(label)){title='Majoration';explanation='Supplément de rémunération associé aux heures ou périodes indiquées.';}
      if(/heures normales/.test(label)){title='Heures normales';explanation='Heures de base rémunérées au taux indiqué.';}
    }else if(section==='expenses'&&/^(?:indemnite kms|ind\. repas|ind\. de nettoyage|indemnite panier|indemnite de panier|indemnite d.entretien)/.test(label)&&[1,3].includes(a.length)){
      const val=a.at(-1);notes.push('Effet sur le net : '+money(val));adjustments+=val;expenseLines.push(line);
      if(a.length===3)notes.push('Quantité : '+a[0].toLocaleString('fr-FR'),'Valeur unitaire imprimée : '+money(a[1]));
      title=title??'Indemnité';explanation=explanation??'Indemnité ajoutée au montant reçu, selon les conditions de la fiche.';
    }else if(section==='contribution'&&g&&!/^exoneration/.test(label)){
      // For the 6-column layout, each side has its own base and rate. For ambiguous 3-number rows leave untranslated.
      if(dot&&a.length===6)notes.push('Base salarié : '+money(a[0]),'Taux salarié : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part salarié : '+money(a[2]),'Base employeur : '+money(a[3]),'Taux employeur : '+a[4].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part employeur : '+money(a[5]));
      else if(!dot&&a.length===4)notes.push('Base : '+money(a[0]),'Taux salarié : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part salarié : '+money(a[2]),'Part employeur : '+money(a[3]));
      else if(a.length===3&&/^csg/.test(label))notes.push('Base : '+money(a[0]),'Taux salarié : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part salarié : '+money(a[2]));
      else continue;
    }else continue;
    structured.push({line,title:title??'Ligne de paie',explanation:explanation??'Montant lu sur le bulletin.',detail:notes});
  }
  if(expenseLines.length&&near(values.gross-values.employee+adjustments,values.before))put('adjustments',Math.round(adjustments*100)/100,expenseLines.join(' / '));
  return {values,matches,structured,clean};
}

const publicSummaryHeader=/brut\s+cot\.?\s*sociales\s+brut fiscal\s+net imposable\s+charges employeur\s+nb\.?\s*heures/;
export function isPublicPayroll(text){
 const k=norm(text);
 return /rubriques\s+activites/.test(k)&&/part patronale/.test(k)&&publicSummaryHeader.test(k)&&/net a payer avant pas/.test(k);
}
function publicMonthlyRows(text){
 return text.split(/\r?\n/).map(x=>x.trim()).filter(x=>/^[^a-z\d]*mois\b/.test(norm(x))&&amountsOf(x).length===6);
}
export function needsPublicTableOCR(text){return isPublicPayroll(text)&&!publicMonthlyRows(text).length;}
export function mergePublicTableOCR(original,tableText){
 if(!needsPublicTableOCR(original))return original;
 const rows=publicMonthlyRows(tableText);
 // Do not insert conflicting OCR readings or duplicate the original totals.
 if(rows.length!==1)return original;
 return original+'\n'+rows[0];
}
function recognizePublicLayout(lines){
 const text=lines.join('\n');
 if(!isPublicPayroll(text))return null;
 const values={},matches={},structured=[];
 const set=(id,line,idx=0)=>{
  if(!line)return;
  const a=amountsOf(line);
  if(!Number.isFinite(a[idx]))return;
  values[id]=a[idx];matches[id]=[{line,amounts:a.map(String)}];
 };
 const unique=re=>{const r=lines.filter(x=>re.test(norm(x))&&amountsOf(x).length===1);return r.length===1?r[0]:null;};
 set('before',unique(/net a payer avant pas\b/));
 set('after',unique(/net a payer\s*:/));
 set('social',unique(/montant net social\b/));
 set('tax',unique(/montant pas\b/));
 set('taxRate',unique(/taux pas\b/));
 const rows=publicMonthlyRows(text);
 if(rows.length===1){
  const r=rows[0],a=amountsOf(r);
  // Brute salary, employee contributions and net before PAS must agree before reading the other columns.
  if(a[0]>=0&&a[1]>=0&&Number.isFinite(values.before)&&Math.abs(a[0]-a[1]-values.before)<=.02){
   for(const [id,index] of [['gross',0],['employee',1],['taxable',3],['employer',4],['hours',5]])set(id,r,index);
  }
 }
 for(const line of lines){
  const key=norm(line).replace(/^[^a-z\d]*/,'').replace(/^(?:[a-z][a-z\d]{1,4})\s+[—_|-]*\s*/,'');
  const a=amountsOf(line);
  const notes=[];let title,explanation;
  if(/^traitement brut\b/.test(key)&&a.length===1){title='Traitement brut';explanation='Rémunération de base de l’agent public, distincte du brut total avec indemnités.';notes.push('Effet sur le brut : '+money(a[0]));}
  else if(/^indem\.? residence\b/.test(key)&&a.length===1){title='Indemnité de résidence';explanation='Complément de rémunération associé à la zone géographique d’affectation.';notes.push('Effet sur le brut : '+money(a[0]));}
  else if(/^indem\.? diff\b/.test(key)&&a.length===1){title='Indemnité différentielle';explanation='Complément de rémunération affiché sur le bulletin.';notes.push('Effet sur le brut : '+money(a[0]));}
  else if(/^(?:ircantec|vieillesse)\b/.test(key)&&a.length===5){title=key.startsWith('ircantec')?'Ircantec — retraite complémentaire':'Assurance vieillesse — retraite de base';explanation=key.startsWith('ircantec')?'Régime de retraite complémentaire des agents contractuels de droit public concernés.':'Cotisation de retraite de base.';notes.push('Base : '+money(a[0]),'Taux salarié : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part salarié : '+money(a[2]),'Taux employeur : '+a[3].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part employeur : '+money(a[4]));}
  else if(/^(?:csg|rds|crds)\b/.test(key)&&a.length===3){title='CSG / CRDS';explanation='Contributions sociales ; le libellé indique si une partie est déductible ou non.';notes.push('Base : '+money(a[0]),'Taux salarié : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part salarié : '+money(a[2]));}
  else if(/^(?:maladie|alloc fam|sol\. autonomie|chomage|fnal|taxe transport|taxe salaire)/.test(key)&&a.length===3){title='Contribution employeur';explanation='Une cotisation payée par l’employeur, distincte de vos retenues salariales.';notes.push('Base : '+money(a[0]),'Taux employeur : '+a[1].toLocaleString('fr-FR',{maximumFractionDigits:4})+' %','Part employeur : '+money(a[2]));}
  else continue;
  structured.push({line,title,explanation,detail:notes});
 }
 return {values,matches,structured,clean:lines};
}

export function extract(text) {
 const values={}, matches={}, recognized=[];
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const layout=recognizeColumnLayout(lines)??recognizeOtherLayouts(lines)??recognizePublicLayout(lines);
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
 if(has('gross','employee')&&v.gross>0&&(v.employee<0||v.employee>v.gross))out.checks.push({ok:false,title:'Cotisations salariales inhabituelles',message:'Le total est négatif ou supérieur au brut. Vérifiez le signe, la période et les éventuelles régularisations.'});
 if(has('gross','employer','cost')){
 const expected=v.gross+v.employer, gap=v.cost-expected;
 out.checks.push({ok:Math.abs(gap)<=.02,title:'Coût employeur',message:Math.abs(gap)<=.02?'Brut plus cotisations patronales correspond au coût affiché.':`Écart de ${money(gap)} par rapport au brut plus cotisations patronales. Allègements, remboursements et autres éléments peuvent expliquer cet écart.`});
 }
 if(has('adjustments'))out.metrics.push(['Ajustements nets',money(v.adjustments),'Remboursements et éventuelles retenues après cotisations, si renseignés.']);
 if(has('gross','before')&&v.gross>0)out.metrics.push(['Écart brut → net avant impôt',money(v.gross-v.before), 'Ce n’est pas nécessairement le total des cotisations.']);
 if(has('gross','employee')&&v.gross>0)out.metrics.push(['Part des cotisations salariales', (v.employee/v.gross*100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' %','Calculée sur les montants saisis, pas un taux légal.']);
 if(has('gross','after')&&v.gross>0)out.metrics.push(['Part du brut reçue',(v.after/v.gross*100).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %','Après prélèvement et autres ajustements éventuels.']);
 if(has('before','hours')&&v.hours>0)out.metrics.push(['Net moyen par heure indiquée',money(v.before/v.hours),'Moyenne avant impôt, primes et indemnités éventuelles incluses ; pas votre taux contractuel.']);
 if(has('after','hours')&&v.hours>0)out.metrics.push(['Net moyen après impôt par heure',money(v.after/v.hours),'Moyenne sur les heures saisies.']);
 if(has('before','adjustments','hours')&&v.hours>0)out.metrics.push(['Net moyen hors ajustements par heure',money((v.before-v.adjustments)/v.hours),'Avant impôt, hors ajustements identifiés ; primes brutes incluses.']);
 if(has('hourly'))out.metrics.push(['Taux horaire brut déclaré',money(v.hourly),'Valeur du bulletin, pas une conversion estimée.']);
 return out;
}
