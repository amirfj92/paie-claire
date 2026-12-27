# NovaFact Paie — guide de travail

- Lire [README](README.md), [DESIGN.md](DESIGN.md), [référentiel France](docs/france/README.md) et tests existants. Préserver le traitement des documents sur l'appareil et l'usage sans compte. Aucune vraie fiche dans les tests, les captures, la CI ou les outils externes.
- Vérifier les périodes de travail et de versement ; ne pas déduire une convention du seul métier ni appliquer un barème non validé, et étiqueter les absences de données. Le calcul est pédagogique, pas une certification de paie.
- Exécuter npm test et npm run build, ainsi que les parcours navigateur pertinents avec fixtures synthétiques (dont OCR partiel, mois distinct et comparaison).
## Méthode
Lire README et DESIGN.md, les tests et changements actifs. Définir résultat observable et tests, travailler sur une branche dédiée. Utiliser uniquement des fixtures synthétiques, sans documents personnels. Sélectionner des références d'interaction et documenter les choix ; conserver les composants et les tokens existants, sans installer d'outil ou kit par défaut. Recetter l'interface réelle sur mobile et desktop, clavier, focus, mouvement réduit, erreurs et rechargement. Indiquer SHA, résultats, limites et décision attendue. Ne pas fusionner, déployer ou modifier des données sans autorisation explicite.

— Dot
