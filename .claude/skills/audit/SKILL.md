---
name: audit
description: Monte un mini-audit de prospection ARKT pour une entreprise cible, crée content/audit/{slug}.json et publie la page arkt-conseil.com/audit/{slug}/. À utiliser quand Arthur tape /audit suivi du nom d'une cible.
---

# Mini-audit de prospection ARKT

Page courte envoyée par mail à un dirigeant pour décrocher un rendez-vous.
C'est une lecture de marque de cabinet de conseil : le projet de l'entreprise, ce qui le freine côté marque, l'ambition d'ARKT.
Les constats techniques ou opérationnels (site, réseaux, outils) servent de preuves. Ils ne font jamais le titre d'une partie.
Toute la page est aux couleurs d'ARKT. Aucune couleur ni logo de l'entreprise auditée.

## Fichiers

- `content/audit/mathieu-pharma-v1mz6.json` : structure exacte d'un audit.
- `content/audit/_reglages.json` : `rdv_url`, lien Calendly commun à tous les audits (`https://calendly.com/arthur-arkt-conseil/echange`). Vide : le bouton ouvre un mail. `signature` : nom, rôle, mail, téléphone et adresse affichés en fin de page avec la photo d'Arthur.
- `arkt/audit/AuditPage.jsx` et `arkt/audit/audit.css` : gabarit React de la page, rendu au build comme les devis. La mention de fin d'audit y est fixée (`MENTION_DEFAUT`).
- `public/audit-assets/{slug}/` : captures d'écran.
- `netlify/functions/audit-mesure.mjs` : mesure des visites (durée de lecture, parties atteintes, clics). Alerte mail à l'adresse de la variable Netlify `AUDIT_NOTIFY_EMAIL` à l'ouverture, puis bilan en fin de visite. Ouvrir une page d'audit avec `?moi` exclut ce navigateur des mesures.
- `arkt/data.js` : projets, équipe.

## Étapes

1. Lire le projet de l'entreprise dans ses propres mots : interviews, presse, communiqués, annonces de reprise ou de levée. Noter la source et la date.
2. Relever les faits à l'écran, le jour même : site (toutes les pages du menu), LinkedIn, autres réseaux, registre du commerce, revendeurs. Noter la page et la date de chaque fait.
3. `titre` : la question de marque que pose le projet. Elle contient le nom de l'entreprise.
4. `intro` : le mot d'Arthur sous le titre. Première personne. Il commence par le prénom du dirigeant, dit ce qui a été lu et regardé, parle de l'équipe au « nous », finit par sa conviction. La page le signe avec sa photo et la date.
5. `projet` : l'ambition annoncée, les leviers (4 au plus), ce qui ne doit pas changer, la source.
6. `lecture` : la thèse en deux phrases, puis les actifs de la marque (4 au plus).
7. `freins` : trois freins de marque (positionnement, architecture de marques, récit, marque employeur, etc.). Chacun : `faits` vérifiés, `freine` (quel levier du projet est ralenti), `question` (l'arbitrage stratégique). Une capture datée pour le frein le plus fort. Aucune capture d'une interface où Arthur est connecté.
8. `echeance` : la date réelle qui donne un rendez-vous au travail de marque (centenaire, ouverture, salon). C'est la pièce centrale de la page : années, texte, ce qu'elle peut porter, jalons. À omettre s'il n'y en a pas.
9. `ambition` : ce qu'ARKT viserait pour l'entreprise. Puis `proposition` : la direction marketing externalisée, nommée dans le titre de la partie, ce qu'elle comprend, et trois temps alignés sur l'offre (Clarifier, Piloter, Activer) avec leur période.
10. `aparte` : un point technique urgent, hors analyse. Une à deux phrases. Facultatif.
11. `sources` : toutes les sources, avec la date du relevé.
12. `projets` : 3 identifiants de `arkt/data.js`, choisis selon le secteur et la situation. Ils s'affichent en carrousels, comme sur l'accueil et les devis.
13. Slug : nom de la société en kebab-case sans accents + `-` + 5 caractères aléatoires [a-z0-9].
14. `npm run build`, contrôler `dist/audit/{slug}/index.html` sur ordinateur et sur mobile.
15. Pousser sur une branche, ouvrir une PR, montrer l'aperçu à Arthur. Attendre sa validation avant de fusionner dans `master`.
16. Donner l'URL : `https://arkt-conseil.com/audit/{slug}/`. Renseigner la ligne de la cible dans la Sheet « Prospection ARKT ».

## Règles

- Un fait non vérifié à l'écran ne figure pas dans l'audit. Chaque chiffre porte sa source.
- Une citation par source, courte. Le reste est reformulé.
- Formuler « vu de l'extérieur » tout ce qui touche à l'organisation interne de la cible.
- Les mots « direction marketing externalisée » figurent en titre de partie et dans la présentation d'ARKT.
- ARKT est une équipe : « nous avons accompagné », « nous ferions ». Le « je » est réservé au mot d'Arthur et à sa présentation.
- Vouvoiement. Phrases courtes. Une idée par phrase.
- Aucun libellé en capitales espacées dans le bloc audit. Pas de ligne « Préparé pour… » au-dessus du titre.
- Aucun tiret cadratin. Aucune tournure « ce n'est pas X, c'est Y », ni variante.
- Pas de page d'index `/audit/` : la liste des entreprises auditées reste privée.
- Les pages ne sont jamais indexées (meta robots et en-tête Netlify).
