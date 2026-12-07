---
name: audit
description: Monte un mini-audit de prospection ARKT pour une entreprise cible, crée content/audit/{slug}.json et publie la page arkt-conseil.com/audit/{slug}/. À utiliser quand Arthur tape /audit suivi du nom d'une cible.
---

# Mini-audit de prospection ARKT

Page courte envoyée par mail à un dirigeant pour décrocher un rendez-vous.
Le bloc audit prend les couleurs de l'entreprise. Le reste de la page garde celles d'ARKT.

## Fichiers

- `content/audit/mathieu-pharma-v1mz6.json` : structure exacte d'un audit.
- `content/audit/_reglages.json` : `rdv_url`, lien Calendly commun à tous les audits. Vide : le bouton ouvre un mail.
- `scripts/audit-page.mjs` : gabarit de la page. La mention de fin d'audit y est fixée (`MENTION_DEFAUT`).
- `public/audit-assets/{slug}/` : captures d'écran.
- `arkt/data.js` : projets (`featured` et `grid`) pour le bloc « J'ai déjà accompagné ».

## Étapes

1. Relever les faits à l'écran, le jour même : site, page LinkedIn, autres réseaux, registre du commerce. Noter la page et la date de chaque fait.
2. Retenir trois constats, un par poste : site, LinkedIn, prospection (catalogue, lettre d'information, CRM). Adapter le troisième poste au métier de la cible.
3. Chaque constat : `faits` (2 à 3, vérifiés), `cout` (ce que cela coûte à l'entreprise), `action` (ce qu'ARKT ferait).
4. Une capture datée pour le constat le plus fort. Recadrer sur le passage concerné. Aucune capture d'une interface où Arthur est connecté.
5. `echeance` : une date réelle de l'entreprise (anniversaire, ouverture, salon). À omettre s'il n'y en a pas.
6. `plan` : trois périodes d'un mois, deux actions chacune. Il décrit une direction marketing externalisée dans la durée.
7. `couleurs` : relevées sur le site de la cible (`primaire`, `texte`, `fond`, `clair`). Ne pas reprendre son logo.
8. `projets` : 3 identifiants de `arkt/data.js`, choisis selon le secteur et les constats. `phrase` : une phrase tirée des textes du projet.
9. Slug : nom de la société en kebab-case sans accents + `-` + 5 caractères aléatoires [a-z0-9].
10. `npm run build`, contrôler `dist/audit/{slug}/index.html` sur ordinateur et sur mobile.
11. Montrer la page à Arthur. Attendre sa validation avant de pousser sur `master`.
12. Donner l'URL : `https://arkt-conseil.com/audit/{slug}/`. Renseigner la ligne de la cible dans la Sheet « Prospection ARKT ».

## Règles

- Un fait non vérifié à l'écran ne figure pas dans l'audit.
- Formuler « vu de l'extérieur » tout ce qui touche à l'organisation interne de la cible.
- Vouvoiement. Phrases courtes. Une idée par phrase.
- Aucun tiret cadratin. Aucune tournure « ce n'est pas X, c'est Y », ni variante.
- Pas de page d'index `/audit/` : la liste des entreprises auditées reste privée.
- Les pages ne sont jamais indexées (meta robots et en-tête Netlify).
