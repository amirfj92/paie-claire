const sp=['Service Public · Fiche de paie','https://www.service-public.gouv.fr/particuliers/vosdroits/F559'];
export const more=[
{
 slug:'salarie-independant-tjm',kind:'pro',short:'Du salaire au tarif freelance',
 title:'Quel tarif journalier pour remplacer son salaire ?',
 desc:'Estimez votre chiffre d’affaires et votre tarif journalier en micro-entreprise à partir du net visé, des frais et du nombre de jours facturés.',
 intro:'Un tarif journalier moyen (TJM) doit financer les jours sans mission et les frais. Partez de ce que vous voulez garder sur une année entière, avant impôt sur le revenu.',
 sources:[['Service Public Entreprendre · Régime micro-social','https://entreprendre.service-public.gouv.fr/vosdroits/F37353'],['Urssaf · Auto-entrepreneur','https://mon-entreprise.urssaf.fr/simulateurs/auto-entrepreneur']],
 action:['pro','Utiliser mon bulletin dans le simulateur'],
 blocks:[
 ['Combien facturer pour garder 2 000 € par mois ?','Pour conserver 24 000 € sur l’année et payer 2 400 € de frais, il faut dégager 26 400 € après cotisations. Avec une hypothèse de 21,2 % du chiffre d’affaires, il reste 78,8 % des encaissements pour couvrir ces deux postes.','26 400 € ÷ 0,788 ≈ 33 502,54 € de CA annuel HT'],
 ['La différence entre jours travaillés et facturés','À 200 jours facturés, cet objectif demande au moins 167,52 € par jour. À 160 jours, le minimum arrondi au centime supérieur passe à 209,40 €. Le temps passé à chercher des clients ou établir des devis réduit le nombre de jours que vous pouvez vendre.'],
 ['Avant de quitter un emploi salarié','Estimez la valeur des avantages perdus, les assurances et les périodes sans contrat. Le calcul ne reproduit ni la protection sociale du salariat ni la fiscalité personnelle. Les dépenses sont soustraites après les cotisations, car le simulateur applique le taux au chiffre d’affaires encaissé.']
 ]},
{
 slug:'calcul-heures-supplementaires',kind:'extra',short:'Calculer ses heures supplémentaires',
 title:'Comment calculer ses heures supplémentaires ?',
 desc:'Saisissez le taux horaire, le nombre d’heures et la majoration applicable pour séparer rémunération de base et supplément brut.',
 intro:'Pour contrôler une ligne de paie, commencez par distinguer le prix complet des heures supplémentaires et la majoration seule.',
 action:['conversion','Ouvrir le convertisseur'],sources:[['Service Public · Heures supplémentaires','https://www.service-public.gouv.fr/particuliers/vosdroits/F2391']],
 blocks:[
 ['Quatre heures à 15 € majorées de 25 %','Les quatre heures valent 60 € au taux normal. La majoration de cet exemple ajoute 15 €. Le total brut est donc de 75 €.','4 × 15 € × 1,25 = 75 €'],
 ['Une seule ligne ou deux lignes ?','Si le bulletin indique déjà 75 € pour ces heures, les 15 € sont compris. Si le bulletin les répartit entre une ligne à 60 € et une ligne à 15 €, additionnez les deux.'],
 ['Vérifier le taux retenu','Consultez les règles applicables dans votre entreprise. Regroupez les heures par taux et calculez chaque tranche séparément. Le compteur mensuel seul ne suffit pas pour décider du droit à majoration. À temps partiel, vérifiez les règles des heures complémentaires.']
 ]},
{
 slug:'calcul-prime-nuit',kind:'night',short:'Estimer une prime de nuit',
 title:'Calcul de la prime de nuit en pourcentage',
 desc:'Estimez le montant brut de votre prime de nuit avec votre taux horaire, les heures éligibles et le pourcentage prévu dans votre entreprise.',
 intro:'Le montant dépend des règles de votre emploi. Ce calcul concerne une prime exprimée en pourcentage du taux horaire brut.',
 action:['advanced','Découvrir les outils de paie'],sources:[['Service Public · Travail de nuit','https://www.service-public.gouv.fr/particuliers/vosdroits/F2212']],
 blocks:[
 ['Comment compter les heures ?','Comparez votre planning aux plages prévues dans votre accord. Si seules six heures sur huit ouvrent droit à une prime, entrez six heures dans le calculateur.'],
 ['Combien rapportent huit heures de nuit ?','Pour un salaire horaire de 15 € et une majoration fictive de 10 %, chaque heure éligible rapporte 1,50 € de plus. Sur huit heures, la prime atteint 12 € brut.','8 × 15 € × 10 % = 12 € de prime'],
 ['Éviter de compter le salaire de base deux fois','Si les heures sont déjà payées dans le salaire mensuel, comparez seulement la prime à la ligne du bulletin. Une indemnité fixe par nuit ou un repos compensateur suivent un autre calcul.']
 ]},
{
 slug:'comparer-deux-salaires',kind:'compare',short:'Comparer deux salaires',
 title:'Comparer deux offres de salaire à horaires différents',
 desc:'Comparez le net mensuel et le net par heure de deux emplois, en tenant compte des différences de temps de travail et des primes.',
 intro:'Pour savoir ce que vous gagnez en changeant de poste, regardez le revenu mensuel puis le nombre d’heures demandées en échange.',
 action:['advanced','Comparer les offres avec primes'],sources:[sp],
 blocks:[
 ['Un meilleur salaire mensuel peut cacher un taux plus faible','Une offre à 1 900 € pour 150 heures vaut environ 12,67 € par heure. À 2 050 € pour 169 heures, le second poste rapporte 150 € de plus chaque mois pour 19 heures de plus. Sa moyenne descend à 12,13 € par heure.'],
 ['Comparer les primes sur la même durée','Ramenez une prime annuelle nette garantie au mois en la divisant par douze. Une prime de 600 € ajoute ainsi 50 € à la moyenne mensuelle. Faites un second calcul sans les primes variables.'],
 ['Et les trajets ?','Pour mesurer votre temps mobilisé, ajoutez les heures de trajet à chaque durée et retranchez les frais non remboursés des montants nets. Cette moyenne personnelle ne correspond plus au taux du bulletin.']
 ]}
];
