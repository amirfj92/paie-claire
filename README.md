# NovaFact Paie

[Ouvrir NovaFact Paie](https://paie.novafact.fr/)

Outil pédagogique de décryptage de bulletins de salaire français, principalement du secteur privé. Accessible sur téléphone et ordinateur, sans compte ni API.

## Démarrer

Node.js 22+ (ou 24) :

```sh
npm ci
npm test
npm run dev
```

Ouvrir l'adresse locale affichée. Pour un hébergement statique : `npm run build`, puis servir le répertoire `dist/`. Les fichiers OCR (moteur et langue française) sont copiés localement lors du build, sans CDN.

## Fonctionnement

- PDF texte (jusqu'à 8 pages), PDF numérisé, image JPG/PNG/WebP/BMP (15 Mo max.), texte copié, saisie manuelle.
- Extraction heuristique : seules les lignes ayant un libellé identifié et un montant unique sont proposées automatiquement ; les autres restent à confirmer. Les tableaux PDF, scans et mises en page particulières peuvent entraîner des erreurs de lecture.
- Montants distincts : brut, net avant/après impôt, net fiscal, net social, cotisations salarié/employeur, coût total, taux horaire et heures.
- Calculs et explications simples, glossaire des lignes reconnues, FAQ recherchable, exemple fictif, impression PDF.
- Les contrôles sont arithmétiques, pas un audit légal. Aucun taux de cotisations universel ni prétention de certifier la paie.
- Confidentialité : données uniquement en mémoire du navigateur, pas de serveur de traitement, pas d'analytics, de cookie applicatif ou de stockage de bulletin. L'hébergeur peut journaliser les requêtes de chargement des ressources, mais le document n'est pas transmis. Effacer les données ou fermer l'onglet. L'impression génère une copie locale qui peut contenir des données sensibles.

## Recherche des besoins

Échantillon qualitatif de discussions publiques et guides consultés le 17/12/2026, sans classement statistique ni données privées.

- [Reddit r/vosfinances — guide de lecture](https://www.reddit.com/r/vosfinances/comments/15ivkz9/guide_pour_bien_comprendre_sa_fiche_de_paie/) : brut, cotisations, net fiscal et déclaration.
- [Reddit r/vosfinances — comprendre ma fiche](https://www.reddit.com/r/vosfinances/comments/17jr3yt/) : net imposable, heures supplémentaires, mutuelle et part patronale.
- [Reddit r/emploi — question sur ma fiche](https://www.reddit.com/r/emploi/comments/1xjnztr/question_sur_ma_fiche_de_paie/) : heures, proratisation, retenue et différence entre attendu et reçu.
- [Reddit r/VosSous — fiche de paie](https://www.reddit.com/r/VosSous/comments/1u8za1a/fiche_de_paie/) : net imposable, net versé et acompte.
- [PayFit — erreurs courantes](https://payfit.com/fr/fiches-pratiques/erreur-fiche-de-paie/) : rémunération, congés, heures et saisie.

Sources de référence pour les explications (consultées le 17/12/2026) :
- [Service Public — fiche de paie](https://www.service-public.gouv.fr/particuliers/vosdroits/F559)
- [Service Public — cotisations salariales](https://www.service-public.gouv.fr/particuliers/vosdroits/F2302)
- [Service Public — heures supplémentaires](https://www.service-public.gouv.fr/particuliers/vosdroits/F2391)
- [Service Public — indemnité de congés payés](https://www.service-public.gouv.fr/particuliers/vosdroits/F33359)
- [Urssaf — simulateur officiel brut/net](https://mon-entreprise.urssaf.fr/simulateurs/salaire-brut-net)

## Limites / pistes

L'application ne prend pas en charge l'intégralité des conventions collectives, salariés publics, particularités d'intérim, cotisations, cumuls annuels ou régularisations. Vérifiez toutes les extractions. La comparaison s’appuie sur les champs confirmés, sans identification automatique des causes détaillées ligne par ligne. Les règles versionnées restent limitées au repère SMIC. Aucun document réel n'est inclus.

Dépendances : PDF.js, Tesseract.js, Vite et données OCR françaises. Leurs licences propres s'appliquent. Aucune licence générale de redistribution du code original n'a été choisie à ce stade.

### Reconnaissance de bulletins à colonnes
Certains bulletins comportent un calendrier latéral, une ligne de prélèvement à quatre colonnes et un récapitulatif « du mois / cumulé ». Lorsque l’ensemble des en-têtes attendus est présent, le lecteur sépare le montant du mois du cumul, les parts employeur/salarié et les remboursements. Les montants des lignes reconnues sont détaillés. Un test de régression utilise exclusivement des chiffres fictifs. Sans signature de mise en page suffisante, la lecture reste prudente et les champs ambigus restent à confirmer.

### Formats supplémentaires
Le lecteur reconnaît aussi trois familles de mises en page si leurs en-têtes concordent : bulletins d'intérim avec récapitulatif de période et indemnités de fin de mission, bulletins sur plusieurs pages avec montants séparés de leurs libellés, et bulletins à séparateur décimal point avec charges patronales et récapitulatif mensuel. Les compteurs et cumuls ne sont pas assimilés à du salaire. L'ancienneté des bulletins peut expliquer l'absence de certains champs ; le moteur ne les invente pas. Tous les exemples de tests sont synthétiques.

### Bulletins du secteur public et scans
Un format de tableau mensuel « Brut / Cot. sociales / Brut fiscal / Net imposable / Charges employeur / Nb. heures » est reconnu avec d'autres en-têtes concordants. Pour certains scans dont le tableau n'est pas reconnu au premier passage, une seconde OCR locale retire les longs traits du tableau du bas de page. La ligne mensuelle (jamais le cumul annuel) est retenue après vérification de la cohérence avec le net avant PAS. L'outil explique aussi le traitement brut, l'indemnité de résidence et l'Ircantec. Aucun taux légal historique n'est reconstitué automatiquement.

Références : [cotisations d’un agent contractuel](https://www.service-public.gouv.fr/particuliers/vosdroits/F469), [indemnité de résidence](https://www.service-public.gouv.fr/particuliers/vosdroits/F32511), [traitement indiciaire](https://www.service-public.gouv.fr/particuliers/vosdroits/F461). Ces pages actuelles servent au glossaire, pas à l'audit rétroactif des taux d'un bulletin ancien.

### Rémunération horaire et simulateurs
Le tableau horaire distingue le taux brut normal **déclaré**, son équivalent net **indicatif** (part salariale observée), et les moyennes calculées à partir des heures du bulletin. Les moyennes peuvent inclure des primes, indemnités ou ajustements. Un calculateur séparé convertit un montant horaire, mensuel ou annuel dans les deux sens brut/net sur 12 mois identiques, avant impôt, avec un taux de cotisations explicite et modifiable. Le bouton d'import reprend les valeurs confirmées du bulletin. Le simulateur de majoration applique le pourcentage fourni par l'utilisateur sans modéliser les exonérations. Les calculs restent locaux et les valeurs importées sont effacées au reset.

### Outils avancés
- Comparaison de deux mois : écarts pour chaque champ disponible et réconciliation du net versé (brut, cotisations salariales, ajustements, impôt) avec résidu explicite.
- Bilan annuel : somme des montants mensuels confirmés et couverture par champ ; aucun montant absent traité comme zéro, aucune extrapolation. Un total par mois, un même emploi pour le bilan. Les entrées restent en mémoire, effacées à la fermeture ou au reset.
- Contrôles supplémentaires : cohérence du coût employeur et cotisations inhabituelles, sans diagnostic légal.
- Repère SMIC horaire brut France hors Mayotte de janvier 2022 à décembre 2026 ; pas de projection hors période ni calcul de cas particuliers. [Insee – historique](https://www.insee.fr/fr/statistiques/1375188), [Service Public – SMIC](https://www.service-public.gouv.fr/particuliers/vosdroits/F2300).
- Simulation d’augmentation, de primes de nuit, dimanche et jours fériés, et congés payés. Hypothèses réglables, sans calcul réglementaire des cotisations. Le maintien de salaire doit être fourni par l’utilisateur, puis comparé au dixième proratisé. Pour le public, repère de congés annuels d’une année complète.
- Comparaison pédagogique des statuts privé, contractuel et fonctionnaire, sans taux universel.
- Références : [nuit](https://www.service-public.gouv.fr/particuliers/vosdroits/F2212), [dimanche](https://www.service-public.gouv.fr/particuliers/vosdroits/F13887), [jours fériés](https://www.service-public.gouv.fr/particuliers/vosdroits/F2405), [congés privés](https://www.service-public.gouv.fr/particuliers/vosdroits/F33359), [congés publics](https://www.service-public.gouv.fr/particuliers/vosdroits/F488), [contractuels](https://www.service-public.gouv.fr/particuliers/vosdroits/F469), [fonctionnaires](https://www.service-public.gouv.fr/particuliers/vosdroits/F468). Vérifié le 18/12/2026.

### Analyse visuelle et calculs détaillés
Le diagramme de flux et le graphique en anneau réconcilient le brut, les ajustements nets positifs ou négatifs, les cotisations salariales, le prélèvement et le net versé. Les largeurs sont proportionnelles aux montants. Les champs absents restent signalés et les écarts sont représentés séparément, sans attribution inventée. Les cotisations patronales sont montrées à part. La ventilation par grandes familles de cotisations est indicative et limitée aux colonnes reconnues ; elle est masquée si le total est incompatible, des signes sont mixtes ou des doublons sont détectés. Les lignes reconnues avec une base, un taux et un montant explicites montrent la multiplication et l'écart de calcul. Le calcul des cotisations reste arithmétique et non réglementaire. Un vérificateur manuel est disponible pour les formats inconnus. Le graphique utilise uniquement le navigateur, sans service tiers.

### Navigation et bilan
Import, vérification, synthèse et détails sont séparés. Les lignes sont recherchables. Le bilan propose une moyenne des nets connus et un export CSV annuel local limité aux chiffres et aux mois. Les exemples et les données personnelles sont séparés dans le bilan. Les montants ne sont pas conservés après rechargement. Le CSV téléchargé reste sur votre appareil.

### Prévoir sa prochaine paie (première version gratuite)
Depuis « Prévoir ma paie » : mois payé, salaire fixe de référence hors variables, quantités et montants unitaires de primes, heures supplémentaires, absences et ajustements nets, décalage par variable. Import CSV au format du modèle, ou extraction locale du texte d'un PDF planning / prépaie (report manuel des lignes, pas d'interprétation automatique). Les bulletins confirmés de « Comparaison & bilan » peuvent suggérer le taux effectif minimum, médian et maximum des trois derniers mois antérieurs disponibles, seulement du même emploi et après confirmation. Le prélèvement à la source reste un montant estimé saisi. Le résultat détaille les variables incluses et hors mois, la fourchette de cotisations (pas une probabilité), et la différence avec le net payé du même mois. Le reset et le rechargement effacent les données. Ne pas cumuler planning et prépaie pour les mêmes éléments. Pas de calcul conventionnel automatique, de compte, de stockage, de transfert de document ni de paiement. Les règles de paie, les hypothèses, les montants et leur période doivent être vérifiés. Les exemples sont exclusivement fictifs.

Recette navigateur (facultative, Playwright et Chromium installés localement) : démarrer `npm run build` puis un serveur statique sur `dist` ; lancer `FORECAST_URL=http://127.0.0.1:8765/ node scripts/forecast-browser.mjs`, éventuellement avec `CHROMIUM_PATH` configuré. Le script teste des données fictives en 320/390/1280 px, la lecture PDF locale et le reset, sans envoi réseau externe.

Parcours simplifié : « Importer mon bulletin » ouvre le lecteur existant, puis les montants confirmés sont repris dans la prévision (salaire de base identifié séparément du brut total, taux effectif de cotisations, dernier prélèvement). Le texte du bulletin peut proposer son mois de référence et les variables détaillées reconnues. Sélection explicite des anciennes primes et remboursements à reporter, avec un décalage imprimé lorsqu'il existe ; un mois identique n'est jamais présumé. Les anciennes absences et acomptes ne sont pas repris d'office. Les données non reconnues restent vides et vérifiables.

### Parcours guidé et calcul des variables datées
La prévision comporte trois étapes distinctes (bulletin, planning/prépaie, estimation), avec les hypothèses détaillées repliées et une alerte si un document ne correspond pas au mois de versement compte tenu du décalage. Le lecteur local détecte les formats textuels à colonnes planning et prépaie GTP pris en charge, distingue horaires prévus/réalisés, dimanches, nuit (21h–6h), jours travaillés et suspensions explicites, et signale les lignes ambiguës plutôt que d'inventer une durée. Le mois du document doit être vérifié. Les variables déjà importées doivent être retirées avant une nouvelle source pour éviter le doublon. Le salaire horaire peut être estimé à partir du salaire fixe et de la durée hebdomadaire contractuelle reconnue ; les taux de panier/habillage et transport peuvent être proposés depuis un bulletin reconnu. Sélection explicite des hypothèses applicables (dont repères de l'annexe VIII sûreté aéroportuaire sur Légifrance), variables ajustables. Couverture non exhaustive : jours fériés, autres primes, congés, accords et retenues spécifiques doivent être contrôlés. Sans variable confirmée, le résultat est clairement une estimation incomplète du fixe seul. Aucun rapprochement forcé avec une autre estimation, aucune transmission.

### Catégorisation et estimation provisoire automatiques
Lecture locale des mentions métier/convention/IDCC : l'annexe VIII sûreté aéroportuaire est proposée uniquement lorsque la convention de sécurité et le métier/annexe concordent. Les taux directement observés sur une ligne détaillée du bulletin priment sur les hypothèses proposées ; le registre de règles vérifiées reste volontairement limité, d'autres IDCC sont affichés comme non couverts. Aucune valeur légale universelle. Une feuille de présence/émargement à colonnes explicites Date et Entrée/Sortie (ou Début/Fin) est acceptée ; les signatures ne sont jamais interprétées comme des heures, pauses et durées ambiguës signalées. Après import du bulletin et d'une source compatible avec le mois/décalage, une prévision provisoire est proposée sans sélection de convention ni validation supplémentaire lorsque les paramètres sont détectés. Les montants non identifiés sont affichés comme manquants et rendent l'estimation partielle ; ils ne sont pas assimilés à zéro. Les hypothèses, corrections de période et les paramètres restent modifiables. Les mois utilisent un contrôle texte et des boutons précédent/suivant, sans roulette native.

### Couverture France : référentiel de recherche
Voir [sources, grilles et matrice de recette nationale](docs/france/README.md). Le catalogue DSN local facilite l’identification des IDCC et de certains libellés, mais n’autorise pas à appliquer une convention ou des taux non vérifiés. Les sources KALI/DSN et leurs dates/empreintes sont documentées ; les nouvelles règles doivent rester versionnées et testées séparément.

### Lecture grand public : besoins observés
[Recherche d'usage et témoignages publics](docs/france/USAGES-SALARIES.md) : le net à payer en premier, une explication en langage simple, puis les détails et contrôles à la demande. Les comparaisons ou estimations ne sont pas un contrôle exhaustif du respect du contrat ou de la convention. La satisfaction propre à NovaFact Paie reste à mesurer ; aucune donnée extraite des bulletins n'est utilisée à cet effet.

### Pourquoi mon salaire a changé ?
Le parcours `#comparison` importe deux bulletins successivement, en traitant chaque PDF sur l'appareil. Le mois est proposé seulement si une période de paie explicite, valide et non ambiguë se rapporte à un seul mois (jamais d'après la date du virement), et reste à confirmer. Le net à payer et les variations des quatre composantes (brut, cotisations salariales, ajustements, prélèvement à la source) apparaissent dès les deux mois confirmés. Le rapprochement des lignes utilise uniquement les montants d'effet brut/net explicitement reconnus, par libellé et nature identiques et uniques ; rappels/cumuls et doublons exclus. Une ligne non appariée n'est jamais assimilée à zéro. Les détails de lignes ne doivent pas être additionnés aux variations des totaux. Un écart ne prouve pas une erreur ni ne certifie les droits. Les bulletins et valeurs ne quittent pas le navigateur ; l'historique de session et les exemples sont séparés et disparaissent au rechargement. Comparer des emplois différents n'est pas un contrôle de conformité ; pour le bilan annuel, conserver le même emploi.

Recette fictive (Playwright facultatif) : compiler puis ouvrir un serveur statique local sur `dist`, lancer `COMPARISON_URL=http://127.0.0.1:8790/ node scripts/comparison-browser.mjs`, éventuellement avec `CHROMIUM_PATH`. Contrôles automatisés : 320/390/1280 px, deux PDF, variation et ligne, mois invalides/ambiguës, doublons, séparation des exemples, reset et réseau.
