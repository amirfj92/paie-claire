---
name: frontend-design-system
description: Concevoir ou refondre une page, une interface, un composant ou une expérience interactive en respectant la direction artistique du projet, ses tokens, sa hiérarchie, son accessibilité et son adaptation mobile. Utiliser avant toute modification UI.
---
# Concevoir à partir du produit

1. Lire `DESIGN.md`, les décisions validées et le composant/CSS existant. Identifier utilisateur, parcours prioritaire, action et contrainte. Si le style est ambigu, proposer deux directions avec exemples concrets avant de bouleverser la charte.
2. Choisir les principes utiles dans [les référentiels](references/standards.md). Ne jamais fusionner les palettes ou kits de plusieurs marques. Une grille ou échelle existante cohérente prime sur l'importation d'un framework.
3. Définir hiérarchie de lecture, largeur utile, typographie, couleurs sémantiques, rythmes et états. Réutiliser les tokens et composants ; ajouter les manquants de manière locale et documentée. Pas de cascade de cartes, badges, dégradés, ombres ou animations décoratives sans fonction.
4. Penser d'abord au parcours compact, puis élargir en dévoilant les informations utiles ou en organisant les panneaux. Même capacité sur mobile/desktop ; tenir compte des zones sûres, clavier, textes longs, orientation, zoom.
5. Un CTA principal par décision, libellé précis ; montrer les états vide, chargement, erreur, succès et indisponibilité, sans inventer des données ou promesses. Découper les informations complexes en niveaux. Respecter les contraintes de données, droits, monétisation et sécurité.
6. Éléments interactifs réellement fonctionnels, sans composant factice. Animation courte et utile, option mouvement réduit, contraste mesuré, focus visible, ordre logique et sémantique HTML.
7. Appeler `frontend-visual-review` après implémentation ; corriger le défaut visuel et fonctionnel principal avant livraison. Comparer à l'état initial et aux références validées. Pas de changement global, dépendance, fusion ou production implicite.
