import {more} from './more-guides.mjs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const root='https://paie.novafact.fr';
const sp=['Service Public · Fiche de paie','https://www.service-public.gouv.fr/particuliers/vosdroits/F559'];
const urssaf=['Urssaf · Simulateur de salaire','https://mon-entreprise.urssaf.fr/simulateurs/salaire-brut-net'];
const caf=['Caf · Montant net social','https://caf.fr/allocataires/caf-du-nord/actualites-departementales/rsa-prime-d-activite-je-declare-le-montant-net-social'];
export const guides=[
{
 slug:'lire-fiche-de-paie', short:'Lire une fiche de paie',
 title:'Comment lire une fiche de paie ligne par ligne ?',
 desc:'Repérez les heures, les primes, la base des cotisations et le net versé sur un bulletin de salaire français avec un exemple de calcul.',
 intro:'Commencez par le montant à verser, en bas du bulletin. Remontez ensuite jusqu’au salaire brut pour comprendre chaque retenue. Gardez votre contrat et le relevé de vos heures à portée de main.',
 action:['analyse','Analyser ma fiche de paie'],sources:[sp,urssaf],
 blocks:[
 ['1. Retrouver la bonne période','Vérifiez le mois, la date de paiement et l’emploi. Si deux colonnes portent les titres « Mois » et « Cumul », utilisez la première pour contrôler le virement. Le cumul peut additionner plusieurs mois.'],
 ['2. Reconstituer le brut','Cherchez le salaire de base, puis les lignes qui augmentent ou réduisent le brut. Dans notre exemple fictif, 2 300 € de salaire de base et 200 € de prime donnent 2 500 € brut. Une absence peut apparaître avec un signe moins.','2 300 € + 200 € = 2 500 € brut'],
 ['3. Lire une ligne de cotisation','La base est la somme sur laquelle le pourcentage est appliqué. Elle peut différer du brut. Pour une base de 2 000 € et un taux salarié fictif de 3 %, on retient 60 €. Vérifiez la colonne « Part salarié ». La part employeur ne se déduit pas une deuxième fois du brut.','2 000 € × 3 ÷ 100 = 60 €'],
 ['4. Comparer avec le virement','Repérez le net avant impôt, le prélèvement à la source puis le net payé. En cas d’écart, recherchez un acompte, des titres-restaurant ou un remboursement de transport. Contrôlez les montants lus sur le document original avant de demander une explication au service paie.']
 ]},
{
 slug:'salaire-brut-en-net',kind:'gross',short:'Passer du brut au net',
 title:'2 500 € brut, combien en net ?',
 desc:'Exemple de conversion de 2 500 € brut en net avant et après impôt. Adaptez les cotisations et les ajustements aux chiffres de votre bulletin.',
 intro:'Avec 500 € de cotisations salariales et aucun autre ajustement, 2 500 € brut donnent 2 000 € avant impôt. Si le prélèvement est de 110 €, le virement atteint 1 890 €. Ces chiffres sont fictifs.',
 action:['conversion','Convertir mon salaire brut en net'],sources:[urssaf,sp],
 blocks:[
 ['Calculer le net avant impôt','Retirez les cotisations salariales du brut. Ajoutez les remboursements et retranchez les retenues qui interviennent ensuite, sans les compter deux fois. Dans cet exemple, les cotisations représentent 500 ÷ 2 500, soit 20 % du brut. Ce pourcentage varie selon le bulletin.','2 500 € − 500 € = 2 000 € avant impôt'],
 ['Retrouver le net versé','Utilisez le montant prélevé indiqué sur la ligne de l’impôt. Pour vérifier ce montant à partir du taux, utilisez la base fiscale de cette ligne. Avec une base fictive de 2 200 € et un taux de 5 %, le prélèvement vaut 110 €.','2 000 € − 110 € = 1 890 € versés'],
 ['Et avec 40 € de remboursement ?','Si le bulletin ajoute 40 € de frais remboursés au net, à prélèvement et cotisations inchangés, le virement passe à 1 930 €. Le brut reste à 2 500 €. C’est une raison pour laquelle deux mois de même salaire brut peuvent produire des virements différents.'],
 ['Estimer une offre sans bulletin','Dans le convertisseur, modifiez le pourcentage de cotisations pour tester plusieurs hypothèses. Pour une estimation affinée selon votre contrat, utilisez le simulateur de l’Urssaf.']
 ]},
{
 slug:'taux-horaire-net',kind:'hourly',short:'Calculer son taux horaire net',
 title:'Comment calculer son taux horaire net ?',
 desc:'Calculez le salaire horaire moyen brut, net avant impôt et net versé à partir du nombre d’heures rémunérées et des montants du mois.',
 intro:'Divisez le net du mois par le nombre d’heures rémunérées sur la même période. Le choix du net dépend de la question que vous vous posez.',
 action:['saisie','Saisir mes montants et mes heures'],sources:[sp,urssaf],
 blocks:[
 ['Quel nombre d’heures utiliser ?','Reprenez les heures payées du mois, y compris les heures supplémentaires rémunérées si leur montant figure dans le total. Utilisez votre propre volume à temps partiel. Si le bulletin ne donne que des jours, ne supposez pas une durée de sept heures par jour.'],
 ['Comparer trois montants pour 151,67 heures','Prenons un exemple fictif avec 2 500 € brut, 2 000 € net avant impôt et 1 890 € versés. Les moyennes horaires sont respectivement de 16,48 €, 13,19 € et 12,46 €. On arrondit seulement à la fin du calcul.','1 890 € ÷ 151,67 h ≈ 12,46 € par heure'],
 ['Pourquoi la moyenne diffère-t-elle du contrat ?','Une prime ou une majoration augmente la moyenne du mois sans changer le taux horaire de base. Un remboursement de frais peut aussi gonfler le montant versé. Pour vérifier le tarif d’une heure normale, regardez la ligne du salaire de base.'],
 ['Comparer deux postes à horaires différents','À 1 600 € net avant impôt pour 125 h, la moyenne atteint 12,80 €/h. À 1 800 € pour 150 h, elle tombe à 12 €/h. Le deuxième poste paie davantage par mois et le premier davantage par heure.']
 ]},
{
 slug:'net-social-net-imposable-net-a-payer',short:'Distinguer les trois nets',
 title:'Net social, net imposable et net à payer',
 desc:'Quel montant comparer au virement, retrouver pour la Caf ou utiliser pour vérifier le prélèvement à la source ? Repérez les trois nets du bulletin.',
 intro:'Le montant reçu sur votre compte, la base utilisée pour l’impôt et le montant net social répondent à trois questions différentes. Ils peuvent être différents sans que votre bulletin comporte une erreur.',
 action:['analyse','Repérer les montants sur mon bulletin'],sources:[sp,caf],
 blocks:[
 ['Quel montant comparer au virement ?','Cherchez le « net à payer » après prélèvement, parfois appelé « net payé ». Si vous lisez « net à payer avant impôt », il reste à déduire le prélèvement à la source indiqué sur la fiche.','Exemple fictif • 2 000 € avant impôt − 110 € = 1 890 € payés'],
 ['Pourquoi le net imposable est-il plus élevé ?','Le net imposable, aussi appelé net fiscal, suit les règles fiscales. Une fraction de la CSG peut être retenue sur le salaire tout en restant imposable. Pour contrôler le prélèvement, repérez la base mensuelle imprimée sur la ligne correspondante et distinguez-la du cumul annuel.'],
 ['Quel montant regarder pour la Caf ?','Pour les salaires de votre déclaration trimestrielle de RSA ou de prime d’activité, repérez la ligne « Montant net social ». Comparez-la aux données préremplies pour le mois concerné. Si la ligne manque, demandez-la au service paie avant de remplacer ce montant par un autre net.'],
 ['Que faire si deux chiffres diffèrent ?','Vérifiez d’abord le nom de la ligne, le mois de versement et l’employeur. Si vous avez plusieurs bulletins, comparez chaque source de revenu séparément avant de vérifier les totaux.']
 ]},...more
];
export const pathFor=g=>'/guides/'+g.slug+'/';
const links=items=>items.map(g=>`<a href="${pathFor(g)}">${g.short} <span aria-hidden="true">→</span></a>`).join('');
const image=root+'/novafact-paie.png';
export function render(g){
 const url=root+pathFor(g);
 const title=g.title+' | NovaFact Paie';
 const data={'@context':'https://schema.org','@type':'Article',headline:g.title,description:g.desc,inLanguage:'fr-FR',mainEntityOfPage:url,author:{'@type':'Organization',name:'NovaFact',url:'https://novafact.fr/'}};
 return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${g.desc}"><link rel="canonical" href="${url}">
<link rel="icon" href="/novafact.svg"><link rel="stylesheet" href="/guides/lecture.css">
<meta property="og:type" content="article"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="NovaFact Paie">
<meta property="og:title" content="${title}"><meta property="og:url" content="${url}"><meta property="og:description" content="${g.desc}">
<meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(data)}</script></head>
<body><header><a href="/"><img src="/novafact.svg" width="32" height="32" alt="">NovaFact Paie</a><a href="/#analyse">Analyser ma paie</a></header>
<main><article><a href="/#guides">← Guides pratiques</a><h1>${g.title}</h1><p class="lead">${g.intro}</p>
${g.kind?`<div id="calculator" data-kind="${g.kind}"></div><script type="module" src="/guides/sim.js"></script>`:''}
${g.blocks.map(([heading,body,eq])=>`<h2>${heading}</h2><p>${body}</p>${eq?`<div class="formula">${eq}</div>`:''}`).join('\n')}
<a class="cta" href="/#${g.action[0]}">${g.action[1]} →</a>
<p>Analyse locale sans compte. Les calculs sont indicatifs.</p>
<h2>Sources officielles</h2><ul>${g.sources.map(([label,href])=>`<li><a href="${href}">${label}</a></li>`).join('')}</ul></article>
<aside><h2>À lire aussi</h2>${links(guides.filter(x=>x!==g))}</aside></main></body></html>`;
}
export async function buildGuides(dir){
 await mkdir(dir+'/guides',{recursive:true});
 const css=await readFile(new URL('../src/lecture.css',import.meta.url),'utf8');
 const simCss=await readFile(new URL('../src/sim.css',import.meta.url),'utf8');
 const sim=await readFile(new URL('../src/sim.js',import.meta.url),'utf8');
 await writeFile(dir+'/guides/lecture.css',css+'\n'+simCss);
 await writeFile(dir+'/guides/sim.js',sim+'\nconst el=document.getElementById("calculator");mount(el,el.dataset.kind);');
 for(const g of guides){
  await mkdir(dir+pathFor(g),{recursive:true});
  await writeFile(dir+pathFor(g)+'index.html',render(g));
 }
 await writeFile(dir+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['/',...guides.map(pathFor)].map(p=>'<url><loc>'+root+p+'</loc></url>').join('\n')+'\n</urlset>\n');
 await writeFile(dir+'/robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+root+'/sitemap.xml\n');
}
