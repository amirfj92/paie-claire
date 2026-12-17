export const money = n => Number.isFinite(n) ? new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n) : 'Non renseigné';
export const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
export const fields = [
 ['gross','Salaire brut','Avant les cotisations et l’impôt',/^(?:total (?:du )?)?(?:salaire |remuneration )?brut\b/],
 ['before','Net avant impôt','Somme à recevoir avant prélèvement à la source',/^(?:net (?:a payer|a verser)(?: en euros)? avant|net avant (?:impot|prelevement)|net a payer avant impot)/],
 ['after','Net à payer','Montant final à verser',/^(?:net (?:a payer|a verser)(?: en euros)?|net paye|net apres impot)(?!.*avant)/],
 ['taxable','Net imposable','Base fiscale mensuelle (hors cumul)',/^(?:montant )?(?:net imposable|net fiscal|revenu net imposable)\b/],
 ['social','Montant net social','Montant utilisé notamment pour certaines prestations',/^(?:montant )?net social\b/],
 ['tax','Impôt prélevé','Montant du prélèvement à la source (pas le taux)',/^(?:impot sur le revenu|prelevement a la source|pas\b)/],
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
 [/prime|majoration|bonus/,'Prime ou majoration','Une somme ajoutée au salaire pour un motif précis : ancienneté, nuit, dimanche, performance…'],
 [/absence|retenue absence|maladie|ijss/,'Absence ou indemnités','Peut modifier le salaire. Comparez les dates, les heures et les indemnités éventuelles avec votre situation.'],
 [/conges payes|indemnite de conges|cp acquis|cp pris/,'Congés payés','Repos rémunéré ; les lignes peuvent montrer le retrait du salaire et son remplacement par une indemnité.'],
 [/csg|crds/,'CSG / CRDS','Contributions finançant la protection sociale. Une partie peut être non déductible pour les impôts.'],
 [/vieillesse|retraite|agirc|arrco|ceg|cet/,'Retraite','Contribue à financer la retraite de base ou complémentaire. Les bases peuvent différer selon les tranches.'],
 [/mutuelle|complementaire sante|frais de sante/,'Mutuelle santé','Participation à la couverture santé complémentaire ; une part peut être payée par l’employeur.'],
 [/prevoyance|incapacite|invalidite|deces/,'Prévoyance','Protection complémentaire en cas d’incapacité, invalidité ou décès.'],
 [/accident du travail|maladie professionnelle/,'Accidents du travail','Cotisation de protection contre les risques professionnels, généralement patronale.'],
 [/chomage|ags/,'Chômage / garantie des salaires','Financement de protections liées à la perte d’emploi ou aux difficultés de l’entreprise.'],
 [/transport|navigo|mobilite/,'Transport','Remboursement ou contribution liée aux déplacements. Vérifiez la nature exacte de la ligne.'],
 [/restaurant|repas|panier/,'Repas','Participation, prime panier ou retenue pour titres-restaurant : les effets sur le net varient.'],
 [/acompte|avance|saisie/,'Retenue sur versement','Somme susceptible de réduire le montant payé : par exemple une avance déjà reçue.'],
 [/avantage en nature/,'Avantage en nature','Un avantage non versé en espèces, comme un véhicule ou un repas, pouvant entrer dans les bases de calcul.'],
 [/allegement|exoneration|reduction/,'Allègement','Réduction de certaines cotisations ou contributions, souvent à la charge de l’employeur.'],
 [/formation|apprentissage|famille/,'Financement social','Contribution liée à la formation ou aux prestations familiales ; vérifiez la colonne employeur.'],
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
export function extract(text) {
 const values={}, matches={}, recognized=[];
 for(const raw of text.split(/\r?\n/)){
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
 const gap=v.before-(v.gross-v.employee);
 out.checks.push({ok:Math.abs(gap)<=.02,title:'Passage du brut au net avant impôt',message:Math.abs(gap)<=.02?'Brut moins cotisations salariales correspond au net avant impôt.':`Différence de ${money(gap)} après cotisations : transport, titres-restaurant, acompte, avantages ou autres ajustements peuvent l’expliquer.`});
 }
 if(has('gross','before')&&v.gross>0)out.metrics.push(['Écart brut → net avant impôt',money(v.gross-v.before), 'Ce n’est pas nécessairement le total des cotisations.']);
 if(has('gross','employee')&&v.gross>0)out.metrics.push(['Part des cotisations salariales', (v.employee/v.gross*100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' %','Calculée sur les montants saisis, pas un taux légal.']);
 if(has('gross','after')&&v.gross>0)out.metrics.push(['Part du brut reçue',(v.after/v.gross*100).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %','Après prélèvement et autres ajustements éventuels.']);
 if(has('before','hours')&&v.hours>0)out.metrics.push(['Net moyen par heure rémunérée',money(v.before/v.hours),'Moyenne avant impôt, primes incluses ; pas votre taux contractuel.']);
 if(has('after','hours')&&v.hours>0)out.metrics.push(['Net moyen après impôt par heure',money(v.after/v.hours),'Moyenne sur les heures saisies.']);
 if(has('hourly'))out.metrics.push(['Taux horaire brut déclaré',money(v.hourly),'Valeur du bulletin, pas une conversion estimée.']);
 return out;
}
