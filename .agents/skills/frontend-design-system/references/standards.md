# Références (consultées le 26 décembre 2026)

Ces sources apportent des règles de composition, pas une identité graphique à copier. Les licences de code, icônes, photos, modèles et polices sont distinctes : vérifier avant réutilisation.

- [Apple Human Interface Guidelines — Layout](https://developer.apple.com/design/human-interface-guidelines/layout) : ordre de lecture, alignement, groupements, adaptation à la place réelle et zones sûres. Les valeurs natives en points ne sont pas automatiquement des exigences CSS.
- [Material Design 3 — Canonical layouts](https://m3.material.io/foundations/layout/canonical-examples/overview) et [Android adaptive layout](https://developer.android.com/design/ui/mobile/guides/layout-and-content/adapt-layout) : listes/détails, contenu de soutien, repli ou dévoilement selon la largeur. Les classes de taille Android en dp ne dictent pas les seuils du web.
- [Fluent 2 — Layout](https://fluent2.microsoft.design/layout) : échelle de 4, exceptions optiques, marges/gouttières, cibles tactiles confortables.
- [IBM Carbon — Spacing](https://carbondesignsystem.com/building-blocks/foundations/spacing/overview) : grille et échelle progressive (2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160), densité adaptée aux données et groupements.
- [Atlassian — Spacing](https://atlassian.design/foundations/spacing/) : rythme 8, subdivisions et exceptions optiques, proximité fonctionnelle et cohérence des espaces.
- [Ant Design — Layout](https://ant.design/docs/spec/layout/) : hiérarchie des tableaux de bord, contenus flexibles, marges et gouttières structurées ; grille 24 colonnes surtout pertinente au desktop.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) : texte courant 4,5:1, texte large 3:1, éléments graphiques et contrôles significatifs 3:1 lorsque requis ; minimum cible 24 CSS px avec exceptions au niveau AA. Objectif de confort interne 44×44 CSS px, pas une obligation AA. Reflow à 320 CSS px sauf contenu intrinsèquement bidimensionnel ; zoom/texte 200 %, focus visible/non masqué, clavier et réduction de mouvement. Une capture ou un audit automatique seul ne prouve pas la conformité.

Inspiration de méthode : [Jack, 24/12/2026](https://x.com/jackmudr/status/2136139188940710142) ; les recommandations ci-dessus s'appuient sur les sources officielles, pas sur les affirmations du post.
