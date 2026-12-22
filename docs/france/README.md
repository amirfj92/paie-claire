# Référentiel NovaFact Paie — couverture nationale France
Date de contrôle des sources : 22 décembre 2026. **Ne pas confondre nomenclature, documentation, reconnaissance du bulletin et moteur de paie juridiquement validé.** Les données de cette branche ne modifient pas les taux de production. Les bulletins des utilisateurs restent traités dans leur navigateur ; aucune transmission aux organismes cités.

## 1. Socle documentaire et données ouvertes

| Ressource primaire | Utilisation | Précaution |
|---|---|---|
| [DILA KALI – conventions, avenants, salaires et extension](https://www.data.gouv.fr/datasets/kali-conventions-collectives-nationales) · [accès XML](https://echanges.dila.gouv.fr/OPENDATA/KALI/) | épisodes et titres conventionnels, versions, arrêtés | Licence ouverte ; la dernière version n'est pas nécessairement celle de la période traitée |
| [DILA BOCC](https://www.data.gouv.fr/datasets/bocc-bulletin-officiel-des-conventions-collectives) | surveiller la publication des nouvelles grilles | publication ≠ entrée en vigueur ou extension |
| [DILA ACCO](https://www.data.gouv.fr/datasets/acco-accords-dentreprise) | accords locaux disponibles depuis 2017 | accord public éventuel ; pas de déduction d'applicabilité au salarié |
| [DSN P26V01](https://www.net-entreprises.fr/nomenclatures-dsn-p26v01/) · [IDCC CSV exact](https://portail.net-entreprises.fr/nmcl/telechargeFichierCsv/NEODESP26-IDCC-P26V01.csv) · [P27V01 IDCC CSV](https://portail.net-entreprises.fr/nmcl/telechargeFichierCsv/NEODESP27-IDCC-P27V01.csv) | nomenclature officielle DARES, identification de code/libellé, millésimes 2026/27 | les deux fichiers étaient identiques au contrôle (25/11/2026) ; la validité DSN n'est pas l'applicabilité juridique |
| [Documentation DSN](https://www.net-entreprises.fr/declaration/norme-et-documentation-dsn/) · [Tables](https://www.net-entreprises.fr/declaration/tables-de-nomenclatures/) | nomenclatures PCS, NAF, contrats et rubriques, référentiel de vocabulaire | DSN ≠ bulletin ; aucune collecte de déclarations |
| [INSEE / DARES : portraits de branches](https://dares.travail-emploi.gouv.fr/donnees/les-portraits-statistiques-de-branches-professionnelles) · [portraits de métiers](https://dares.travail-emploi.gouv.fr/donnees/portraits-statistiques-des-metiers) | prioriser le produit et contextualiser salaire moyen/médian par branche/métier | statistiques d'effectifs et de revenus, pas règles de calcul individuelles |
| [Conventions déclarées par SIRET — Ministère du Travail](https://www.data.gouv.fr/datasets/liste-des-conventions-collectives-par-entreprise-siret) · [identification CDTN](https://code.travail.gouv.fr/integration/convention-collective) | lien externe facultatif si IDCC ambigu | pas d'envoi automatique du SIRET ni de bulletin ; APE et métier seuls ne déterminent pas la CCN |
| [Code du travail numérique](https://code.travail.gouv.fr/) · [minima](https://code.travail.gouv.fr/contribution/quel-est-le-salaire-minimum) | explications ministérielles, liens sources par IDCC | vérifier le texte en vigueur, assiette de comparaison, entreprise |
| [Urssaf bibliothèque Publicodes](https://mon-entreprise.urssaf.fr/d%C3%A9veloppeur/biblioth%C3%A8que-de-calcul) · [dépôt et licence MIT modèle social](https://github.com/betagouv/mon-entreprise/blob/master/modele-social/package.json) · [simulateur salarié](https://mon-entreprise.urssaf.fr/simulateurs/salaire-brut-net) | moteur de cotisations privé à évaluer **localement**, oracles des tests | dépendances épinglées ; cas non couverts, date et données manquantes explicites, pas d'appel REST avec bulletin |
| [BOSS](https://boss.gouv.fr/portail/accueil.html) · [montant SMIC historique Urssaf](https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/montant-smic.html) | assiettes, plafonds, frais, cotisations et périodes | barèmes datés et distinction Mayotte/régimes spécifiques |
| [Service Public : contenu du bulletin privé](https://www.service-public.gouv.fr/particuliers/vosdroits/F559) · [Ministère du Travail](https://travail-emploi.gouv.fr/droit-du-travail/remuneration-et-participation-financiere/remuneration/article/le-bulletin-de-paie) · [Urssaf : cotisations](https://www.urssaf.fr/accueil/salarie/cotisations-urssaf-bulletin-paie.html) | champs et compréhension des retenues | net social, net imposable et net versé distincts |
| [Heures supplémentaires](https://code.travail.gouv.fr/contribution/heures-supplementaires) · [dimanche privé](https://code.travail.gouv.fr/fiche-service-public/travail-le-dimanche-dun-salarie-du-secteur-prive) · [travail de nuit](https://code.travail.gouv.fr/fiche-ministere-travail/le-travail-de-nuit) | décompte et majorations | heures supplémentaires selon semaine/cycle et accord ; aucune majoration dimanche/nuit universelle |

**Référentiel effectivement acquis.** La table IDCC 2026/2027 comporte 786 entrées uniques, dont 584 dans leur fenêtre administrative de validité au 22/12/2026 (y compris les codes techniques et certaines références agricoles locales). Ce ne sont pas 584 conventions légalement validées par NovaFact Paie. La correspondance [DILA 2023](https://echanges.dila.gouv.fr/OPENDATA/KALI/Dila_Kali_Liste_correspondances_conventions-idcc-20230306.xlsx), fournie sous le jeu KALI à licence ouverte, donne des liens historiques univoques pour 306 références de la table (229 parmi les entrées administrativement valides). Vérifier chaque lien et arrêté avant d'encoder un taux. Le JSON local `src/data/idcc-reference.json` contient uniquement les métadonnées de nomenclature normalisées avec provenance et empreintes SHA-256, pas les textes complets ni les grilles prétendument applicables ; la ligne DSN brute n'est pas republiée. `scripts/build-idcc-catalog.py` reproduit le catalogue à partir des deux fichiers sources (Python + openpyxl). L'outil peut identifier davantage de libellés, mais **seul le profil sûreté aéroportuaire possède actuellement les majorations sectorielles intégrées**.

**PoC Urssaf séparé** : `publicodes@1.10.4`, `modele-social@12.0.0`, licences MIT déclarées, 659 règles exposées lors du test. Calcul d'un brut fictif en Node 24 sans réseau applicatif réussi techniquement ; avertissements de cycles et nombreuses variables manquantes avec situation incomplète. Ne pas prendre la sortie par défaut pour un bulletin exact, ne pas intégrer ce moteur en production avant recettes multi-statut/date et contrôle des valeurs par défaut. La prévision existante (taux observé) n'est pas substituée à ce stade.

## 2. Couverture privée : matrice de grilles à intégrer
Prioriser par effectif DARES 2024 (champ : 19,0 millions de salariés des branches privées hors agriculture/statuts/particuliers employeurs). Les cinq plus grandes branches citées totalisent environ 5,46 millions de salariés : métallurgie 1,612 M, bureaux d'études 1,403 M, transports routiers 0,871 M, HCR 0,823 M, commerce alimentaire 0,754 M. Ce chiffre n'est ni notre audience ni une mesure de la couverture calculatoire.

Tous les liens ci-dessous sont des points d'entrée officiels vérifiés ; les règles de chaque colonne constituent **des travaux à tester**, sauf profil aviation déjà existant.

| Branche / IDCC | Source grille ou convention | Champs et scénarios nécessaires |
|---|---|---|
| Métallurgie 3248 | [minima](https://code.travail.gouv.fr/contribution/3248-quel-est-le-salaire-minimum) | groupes/classes, minima annuels, dispositions transitoires, territoires |
| Bureaux d'études / Syntec 1486 | [minima](https://code.travail.gouv.fr/contribution/1486-quel-est-le-salaire-minimum) | position/coefficient, forfait jours, horaires et catégories |
| Transport routier 0016 | [minima](https://code.travail.gouv.fr/contribution/16-quel-est-le-salaire-minimum) | roulant/non roulant, base d'équivalence, déplacement, ancienneté |
| Hôtels cafés restaurants 1979 | [minima](https://code.travail.gouv.fr/contribution/1979-quel-est-le-salaire-minimum) | niveau/échelon, 35/39h, repas, repos et majorations |
| Commerce alimentaire 2216 | [minima](https://code.travail.gouv.fr/contribution/2216-quel-est-le-salaire-minimum) | niveau, nuit/dimanche, temps partiels, pauses et primes |
| Restauration rapide 1501 | [minima](https://code.travail.gouv.fr/contribution/1501-quel-est-le-salaire-minimum) | catégorie/échelon, repas, amplitudes |
| Propreté 3043 | [minima](https://code.travail.gouv.fr/contribution/3043-quel-est-le-salaire-minimum) | classification, contrats multisites, temps partiel, primes |
| Sécurité 1351 | [minima](https://code.travail.gouv.fr/contribution/1351-quel-est-le-salaire-minimum) · [annexe VIII](https://www.legifrance.gouv.fr/conv_coll/article/KALIARTI000037938180/) | branche générale et sûreté aérienne séparées |
| Service automobile 1090 | [minima](https://code.travail.gouv.fr/contribution/1090-quel-est-le-salaire-minimum) | classification et assiettes de comparaison selon primes |
| Bâtiment ≤10 salariés 1596 | [minima](https://code.travail.gouv.fr/contribution/1596-quel-est-le-salaire-minimum) | région, position/coefficient, indemnités; autres BTP séparés |
| Aide/accompagnement/soins à domicile 2941 | [minima](https://code.travail.gouv.fr/contribution/2941-quel-est-le-salaire-minimum) | filière/catégorie/échelon/coefficient, ECR, déplacements et coupures |
| Hospitalisation privée 2264 | [minima](https://code.travail.gouv.fr/contribution/2264-quel-est-le-salaire-minimum) | secteur d'établissement, filières et primes |
| Hospitalisation non lucrative 0029 (FEHAP) | [minima](https://code.travail.gouv.fr/contribution/29-smic-grille-de-remuneration-conventionnelle-quel-doit-etre-votre-salaire-minimum) | branche distincte, qualification et indemnités |
| Pharmacie d'officine 1996 | [minima](https://code.travail.gouv.fr/contribution/1996-quel-est-le-salaire-minimum) | deux grilles, catégorie/coefficient, ancienneté, dimanche/férié |
| Commerce habillement 1483 | [minima](https://code.travail.gouv.fr/contribution/1483-quel-est-le-salaire-minimum) | catégories, différentes grilles, dimanches |
| Banque 2120 | [minima](https://code.travail.gouv.fr/contribution/2120-quel-est-le-salaire-minimum) | catégories, minima annuels, accords entreprise |
| Agriculture / CUMA 7024 | [convention](https://code.travail.gouv.fr/convention-collective/7024-production-agricole-et-cuma) · [MSA TESA](https://tesa.msa.fr/mode-emploi/tesa-simplifie/realiser-un-bulletin-de-salaire-tesa-simplifie/) |classification, accords territoriaux, régime MSA |
| Emploi à domicile 3239 | [minima](https://code.travail.gouv.fr/contribution/3239-quel-est-le-salaire-minimum) · [paie domicile](https://www.service-public.gouv.fr/particuliers/vosdroits/F142) | particulier employeur, CESU/Pajemploi, assiettes et congés spécifiques |

**Règle générale de prudence :** distinguer taux du contrat, minimum légal, minimum conventionnel, assiette, éléments exclus et accord local. Un minimum n'est jamais substitué automatiquement au salaire déclaré. Les conventions qui ne sont pas encore couvertes doivent rester identifiées mais sans taux inventé. Pour chaque branche : retrouver les périodes, accords et annexes; normaliser plusieurs niveaux réels de grille et unités; valider sur exemples fictifs; prévoir la maintenance des changements.

## 3. Contrats, régimes et cas particuliers

| Profil | Documentation de référence |
|---|---|
| CDI/CDD mensuel, cadre/non-cadre, temps partiel | [CDTN heures supplémentaires](https://code.travail.gouv.fr/contribution/heures-supplementaires), [temps partiel](https://www.service-public.gouv.fr/particuliers/vosdroits/F32428), [SMIC](https://code.travail.gouv.fr/fiche-service-public/smic-salaire-minimum-de-croissance) |
| Fin de CDD | [Service Public F803](https://www.service-public.gouv.fr/particuliers/vosdroits/F803), [simulateur de précarité CDTN](https://code.travail.gouv.fr/outils/indemnite-precarite) |
| Travail temporaire | [SP intérim F11215](https://www.service-public.gouv.fr/particuliers/vosdroits/F11215), [ministère rémunération intérimaire](https://code.travail.gouv.fr/fiche-ministere-travail/la-remuneration-de-linterimaire), [CDI intérimaire F34803](https://www.service-public.gouv.fr/particuliers/vosdroits/F34803) ; IFM/ICCP, exceptions, intermissions séparées |
| Apprentissage | [SP F2918](https://www.service-public.gouv.fr/particuliers/vosdroits/F2918), [Urssaf apprentissage](https://www.urssaf.fr/accueil/employeur/embaucher-gerer-salaries/embaucher/contrat-apprentissage.html) ; date de conclusion avant/après mars 2025, âge, année de contrat, avantages plus favorables |
| Professionnalisation | [SP F15478](https://www.service-public.gouv.fr/particuliers/vosdroits/F15478), [simulateur alternance](https://www.service-public.gouv.fr/particuliers/vosdroits/R63645) ; âge, diplôme, statut |
| CESU et particuliers employeurs | [SP F142](https://www.service-public.gouv.fr/particuliers/vosdroits/F142), [CDTN droits et obligations](https://code.travail.gouv.fr/fiche-ministere-travail/les-droits-et-obligations-des-salaries-du-particulier-employeur) |
| MSA / agricole | [format TESA simplifié](https://tesa.msa.fr/question/faq-tesa-simplifie/declaration-des-remunerations/quelle-est-la-difference-entre-un-bulletin-de-paie-classique-et-le-bulletin-de-paie-produit-par-le-tesa-simplifie/), [TESA+](https://tesa.msa.fr/mode-emploi/tesa-plus/volets-sociaux-et-bulletin-de-paie/) |
| Associations / petites structures | [CEA Urssaf](https://www.urssaf.fr/accueil/services/services-employeurs/service-cea.html), [TESE Urssaf](https://www.urssaf.fr/accueil/services/services-employeurs/service-tese.html) |
| Autres cas à documenter séparément | intermittents, régimes spéciaux, VRP, marins, portage salarial, stagiaires, salariés à multi-employeurs, handicap, IJSS/subrogation, régularisations, cotisations historiques/locales (Alsace-Moselle, outre-mer dont Mayotte), primes annuelles/13e mois et particularités d'entreprise |

## 4. Fonction publique : État, territoriale, hospitalière
La fonction publique n'est pas une CCN privée générale. Identifier statut titulaire/contractuel, versant, corps/cadre d'emploi, grade, échelon et quotité; puis distinguer régime général + Ircantec de pension + RAFP (exceptions de durée de service/affiliation à contrôler). Congés et cycles ne suivent pas forcément les règles du privé.

| Ressource officielle | Utilisation |
|---|---|
| [DGAFP : comprendre un bulletin de paie](https://www.fonction-publique.gouv.fr/etre-agent-public/ma-remuneration/comprendre-ma-fiche-de-paie) · [SP F34231](https://www.service-public.gouv.fr/particuliers/vosdroits/F34231) | bulletin pédagogique et mentions propres au secteur |
| [Valeur du point DGAFP](https://www.fonction-publique.gouv.fr/etre-agent-public/ma-remuneration/connaitre-le-point-dindice) · [décret 85-1148](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006064738) · [décret 82-1105 correspondance IB/IM](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006063655) · [SP traitement F461](https://www.service-public.gouv.fr/particuliers/vosdroits/F461) | indices, traitement indiciaire et périodes |
| [Référentiels RH CISIRH État juillet 2026](https://www.data.gouv.fr/datasets/offre-de-referentiels-pour-la-gestion-de-la-chaine-ressources-humaines-rh-de-letat-gestion-administrative-paye-et-post-paye-juillet-2026) · [dépôt noyau](https://github.com/CISIRH/espace-noyau) · [publication juillet 2026](https://cisirh.github.io/portail-barri/fr/blog/Publication-noyau-juil26/) | référentiels métier État, nomenclatures et échelons |
| [API INGRÈS noyau](https://www.data.gouv.fr/dataservices/api-ingres-noyau) · [nomenclatures](https://www.data.gouv.fr/dataservices/api-ingres-nomenclatures) | documenter disponibilité (accès RIE/restrictions à vérifier ; préférer fichiers publics) |
| [FPT CDG11](https://www.cdg11.fr/gestion-du-personnel/carrieres/les-cadres-demploi/) · [CDG66](https://cdg66.fr/grilles-indiciaires/) · [CDG77](https://www.cdg77.fr/ressource-documentaire/ressources-documentaires-grilles-indiciaires/) | grilles par cadre d'emploi/grade/échelon ; contrôler avec le décret |
| [FPH infirmiers décret 2021-1262](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000044126441) · [aides-soignants décret 2021-1267](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000044126512/) | filières hospitalières distinctes |
| [Enseignants certifiés](https://www.data.gouv.fr/datasets/grilles-indiciaires-grilles-davancement-dechelon-et-grilles-de-reclassement-des-professeurs-certifies-de-leducation-nationale) · [professeurs des écoles](https://www.data.gouv.fr/datasets/grilles-indiciaires-grilles-davancement-dechelon-et-grilles-de-reclassement-des-professeurs-des-ecoles-de-leducation-nationale) | grilles historiques CSV avec date de validité, à contrôler |
| [SP résidence F32511](https://www.service-public.gouv.fr/particuliers/vosdroits/F32511) · [NBI F32515](https://www.service-public.gouv.fr/particuliers/vosdroits/F32515) · [SFT F32513](https://www.service-public.gouv.fr/particuliers/vosdroits/F32513) · [RIFSEEP F465](https://www.service-public.gouv.fr/particuliers/vosdroits/F465) | primes/indemnités, contexte individuel; IFSE régulière ≠ CIA ponctuel |
| [SP temps partiel F486](https://www.service-public.gouv.fr/particuliers/vosdroits/F486) · [IHTS F32787](https://www.service-public.gouv.fr/particuliers/vosdroits/F32787) · [cycles F595](https://www.service-public.gouv.fr/particuliers/vosdroits/F595) | quotité, cycles et heures de service |
| [SP fonctionnaire F468](https://www.service-public.gouv.fr/particuliers/vosdroits/F468) · [contractuel F469](https://www.service-public.gouv.fr/particuliers/vosdroits/F469) · [CNRACL](https://www.cnracl.retraites.fr/actif/ma-carriere-mes-droits/la-cotisation-cnracl-obligatoire/les-taux-de-cotisation) · [RAFP](https://www.rafp.fr/employeur/calcul-et-versement-des-cotisations) · [Ircantec](https://www.ircantec.retraites.fr/employeur/calcul-cotisations) | cotisations/régime d'affiliation, exceptions temps non complet |
| [Salaires publics par catégorie](https://www.data.gouv.fr/datasets/salaires-dans-la-fonction-publique-par-categorie-socioprofessionnelle-detaillee) | statistiques de comparaison, jamais un barème individuel |

## 5. Exemples publiés et jeux de tests à fabriquer

Une publication sur Internet ne donne pas une permission générale de copier un bulletin identifiable. Se limiter aux modèles officiels, démonstrations explicitement fictives et sources pédagogiques dont droits et anonymisation sont établis. Même un bulletin où le nom a disparu peut contenir adresse, SIRET, NIR, IBAN, matricule et parcours ré-identifiants. Ne pas constituer une base de salariés réels. [CNIL anonymisation](https://www.cnil.fr/fr/lanonymisation-des-donnees-un-traitement-cle-pour-lopen-data) · [CNIL données publiées en ligne](https://www.cnil.fr/sites/cnil/files/2024-06/recommandations_reutilisateurs_donnees_publiees_sur_internet.pdf).

| Source pédagogique publique | Usage / limite |
|---|---|
| [DGAFP bulletin expliqué](https://www.fonction-publique.gouv.fr/etre-agent-public/ma-remuneration/comprendre-ma-fiche-de-paie) | lecture de rubriques État, recréer un exemple synthétique |
| [Ministère du Travail modèle 2017](https://travail-emploi.gouv.fr/sites/travail-emploi/files/files-spip/pdf/dp_bulletin_paie_-_20_fev.pdf#page=11) | modèle historique, mise en page seulement; pas oracle de taux 2026 |
| [Circulaire bulletin simplifié 2005](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000604169) | cas OCR/format historique uniquement |
| [Adecco, exemple fictif intérim 2016](https://www.adecco.com/-/jssmedia/e30e9278a158411f80d8451ace423d95.ashx#page=1) | IFM, congés et colonnes; pas de redistribution PDF ni taux actuels |
| [MSA TESA formulaire officiel vierge](https://www.formulaires.service-public.gouv.fr/cerfas/13455/annexe/1#page=4) · [aide MSA en détail](https://aide.msa.fr/lfp/le-formulaire-bulletin-de-salaires-en-detail) | contrat agricole, déclarations, colonnes et effets |
| [Modèle fictif éditeur](https://bulletinfacile.fr/modele-fiche-de-paie) | analyse de structure seulement ; pas une source réglementaire ni licence de reproduction confirmée |
| [Décompte temps article D3171-8](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000018533970) · [Cerfa 13704 vierge](https://www.formulaires.service-public.gouv.fr/cerfas/13704#page=1) | feuille de relevé horaire sectorielle, pas universelle; construire des plannings fictifs |

Matrice minimale de fixtures synthétiques (montants artificiels, aucune identité réelle) :
1. CDI privé mensualisé temps plein, cadre/non-cadre, mutuelle, PAS, titres restaurant, remboursement et cotisations aux assiettes distinctes.
2. CDD et fin de contrat avec/sans indemnité selon motif ; intérim plusieurs missions, IFM et ICCP, CDII sans IFM et intermission.
3. Apprentissage avant/après 01/03/2025, âge, année du contrat, minima et professionnalisation.
4. Temps partiel, heures complémentaires, heures supplémentaires, forfait jours, cycles et semaines traversant deux mois.
5. CESU/Pajemploi, MSA TESA, TESE/CEA.
6. Fonctionnaire d'État, territorial, hospitalier; contractuel public; IB/IM, quotité et primes individuelles; régimes retraite séparés.
7. IJSS/subrogation, régularisation rétroactive, acompte, solde, variables décalées, paie zéro/négative, prime exceptionnelle, plusieurs employeurs.
8. Planning / présence : heures décimales vs hh:mm, changement d'heure, nuit minuit, pauses non payées, fériés/dimanche, doublons, horaires réels vs prévus.
9. PDF texte multicolonnes, scan, image inclinée, séparation colonne patronale/salariale, montants français/point, pages multiples, cumulé vs période, retenues négatives.
10. Trois nets séparés et rapprochement arithmétique. Si un statut, une règle, une date ou une assiette est inconnue, résultat partiel et champs manquants.

## 6. Urgence 2027, maintenance et ordre de réalisation
[Service Public, 18/12/2026](https://entreprendre.service-public.gouv.fr/actualites/A19192) : à compter des rémunérations payées le 01/01/2027, le montant net social change de périmètre (notamment financement patronal de protections complémentaires) et NAF 2025 remplace NAF 2008. Sources : [DSN P27V01](https://www.net-entreprises.fr/nomenclatures-dsn-p27v01/) · [changement NAF](https://www.net-entreprises.fr/nouvelle-nomenclature-naf-a-compter-de-janvier-2027/). Il faut préserver les valeurs lues sur les bulletins anciens et ne pas recalculer le MNS à partir du ratio brut/net. Tester les deux périodes. Pas de nouveau taux appliqué ici.

Ordre recommandé :
- **A — identification nationale** : IDCC/nom exact, statut, métier/contextes explicites, code technique/hors période marqué, diagnostic du document sans inventer d'accord. Catalogue local à rafraîchir.
- **B — moteur socle privé** : preuve Publicodes pour situation complète et version, comparaison aux simulations officielles, cotisations séparées du PAS, oracles synthétiques. Ne pas extrapoler aux régimes non modélisés.
- **C — cas contractuels** : intérim/CDII, CDD, alternance, temps partiel et multi-employeurs ; vérifier calculs et exceptions et alimenter le registre des contrats.
- **D — secteurs privés** : grilles complètes et règles versionnées des cinq branches DARES les plus peuplées, puis toutes celles de la matrice et les autres. Séparer lecture de grille, contrôle du minimum et prévision.
- **E — agents publics et régime agricole/domicile** : moteurs spécifiques indépendants. Distinguer affichage d'indice et calcul de traitement; primes propres à l'administration non inférées.
- **F — validation puis acquisition nationale** : pages utiles et sourcées par profil et problème réel, maquettes de bulletins fictifs, accessibilité Safari/Android/ordinateur; aucun trafic payé avant preuves d'usage et d'exactitude. Ne pas générer automatiquement une page SEO creuse par IDCC.
- Pour chaque règle : IDCC/statut, période début/fin, territoire, classification, source officielle référence + article, date de signature/extension/effet/dernière vérification, assiette, conditions/exception, unités, cas de recette et état (documentation / vérifiée / testée / activée). Actualiser périodiquement depuis BOCC/KALI et Urssaf ; une nouvelle publication doit ouvrir une revue, jamais activer automatiquement une règle.

Pas de prospection ni démarchage ni publicité déclenchés par ce travail documentaire. Aucun document nominatif, aucun changement de production.
