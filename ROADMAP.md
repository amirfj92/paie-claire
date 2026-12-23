# 🗺️ Roadmap NovaFact Paie (paie-claire)

Mise à jour du 23 décembre 2026 (passation). Outil pédagogique de décryptage de bulletins de salaire (https://paie.novafact.fr/), sans compte ni API.

## Fait

- #2 Prévoir sa prochaine paie : V1 gratuite et locale.
- #3 Référentiel paie France + synthèse grand public et PDF compact.
- #4 Explication automatique de la variation entre deux bulletins.
- #5 Accessibilité : indications reliées à chaque champ.
- #6 PWA : mises à jour appliquées automatiquement.

## En cours

Aucune PR ni issue ouverte.

## Prochaines étapes

1. Aucune étape n'est encore définie dans le dépôt : ouvrir une issue de cadrage avec Amir avant tout nouveau chantier.
2. Maintenir le référentiel paie à jour (barèmes de l'année) et vérifier `npm test` avant chaque PR.

## Consignes de passation pour ChatGPT/Codex

- Toujours travailler sur une branche dédiée puis ouvrir une PR ; ne jamais pousser directement sur `main` (seule exception : commits de documentation).
- Fusionner en **squash merge** après vérification.
- GitHub Actions est bloqué (problème de facturation du compte) : les checks ne tournent pas. **Lancer les tests et le build en local** avant chaque PR et indiquer les résultats dans la description.
- Vercel déploie automatiquement la production depuis `main` : toute fusion part en prod.
- Les commits doivent être signés de l'identité `amirfj92` / `81756378+amirfj92@users.noreply.github.com` (Vercel bloque les autres auteurs).
- Ne rien inventer : s'appuyer sur le code, les PR et ce document.
- Tests locaux : `npm ci && npm test`, build : `npm run build`.
