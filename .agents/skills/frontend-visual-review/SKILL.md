---
name: frontend-visual-review
description: Recetter une interface réelle après conception ou modification (mobile, desktop, Safari/WebKit, accessibilité, régression visuelle, états fonctionnels), produire des preuves et corriger avant livraison.
---
# Recette visuelle avec preuves

- Avant modification : noter SHA, parcours et état initial ; capturer une référence réelle avec données fictives. Identifier le principal problème au lieu de retoucher au hasard.
- Utiliser le serveur et les tests existants, en local ou Preview autorisée et isolée. Ne jamais utiliser un document personnel, un compte client ou une transaction réelle dans les captures/fixtures.
- Parcourir priorité mobile 320×740, 390×844, 430×932 ; tablette 768×1024, desktop 1280×800/1440×900 ; paysage si pertinent. Ajuster à DESIGN.md. Tester Chromium et WebKit si disponibles ; un moteur WebKit automatisé n'est pas Safari sur iPhone physique.
- Capturer l'écran réellement rendu après stabilisation des polices/images. Comparer à la référence à mêmes dimensions et mêmes données ; inspecter chaque capture. Vérifier hiérarchie, respiration, alignement, contraste, tailles tactiles, textes tronqués, débordements horizontaux involontaires, zones sûres et contenu masqué par barres/clavier.
- Tester navigation clavier, tabulation, focus, nom des contrôles, tailles de texte 200 %, mouvement réduit, thème clair/sombre lorsqu'il existe ; validation et erreurs, chargement, vide, succès. Tester les clics et parcours, pas seulement la présence de texte.
- Si l'outillage existe, automatiser vérification des débordements, contrastes/axe, interaction et tests de régression. Pour tableaux, cartes et jeux, le défilement intentionnel bidimensionnel peut être nécessaire : vérifier qu'il est utilisable et identifié.
- Mesurer sur le matériel disponible, préciser navigateur, viewport, build et environnement. Pour un jeu : traces de frame time, triangles/draw calls cumulés, mémoire et chauffe sur appareil réel lorsque possible. Ne pas extrapoler depuis un GPU de bureau ou un rendu headless.
- Dresser la liste des 3 défauts prioritaires, corriger, capturer à nouveau exactement les états concernés et exécuter les tests du dépôt. Bloquer les régressions fonctionnelles, pertes d'information/action, textes hors écran et contrôles illisibles.
- Livrer SHA + liens vers captures/PR + tests passés/échoués + limites de la recette + prochaine décision. Pas de score esthétique inventé ni validation mobile physique non réalisée.
