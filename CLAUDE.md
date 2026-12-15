# Sentia — règles du projet (M291)

Application mobile d'actualité financière suisse : chaque actualité est résumée en Fait → Impact → Analyse.
Version finale = à la RACINE du dépôt (copie de `Projet Finance/site-final/`, qui reste le dossier de travail ; `release/` en est la copie figée pour le rendu). Les trois pistes de `Projet Finance/Réalisations/` sont des archives de comparaison.

## 1. Technologies : « utilise X, PAS Y »
- HTML5 sémantique, CSS3 et JavaScript natif, PAS de framework (React, Vue, Tailwind, Bootstrap…). Raison : exigence du module ICT 291.
- Polices locales (dossier `fonts/`), PAS de Google Fonts ni de CDN. Raison : aucune dépendance externe.
- Typographie (version Après) : **police du système** seule (`system-ui`), PAS Newsreader ni Montserrat (paire jugée « IA » le 2026-12-01). Texte de lecture à 16 px (critère « texte ≥ 16 px » du prof) ; tailles principales : 16, 17, 22, 28 px (petits textes 12–15 px tolérés pour les libellés), deux graisses, casse de phrase, pas de capitales espacées ni d'italique. La version Avant garde Newsreader + Montserrat pour la comparaison.
- Un seul accent : `#023564` (12,4:1 avec du blanc), réservé à ce qui se clique. La hausse s'affiche en noir (flèche + signe), seule la baisse est en rouge. Pas de cadres, filets ni pastilles à initiales : la hiérarchie vient de l'espace. PAS de vert ni d'orange (couleurs de la Piste B, écartées).

## 2. Variables CSS (noms imposés par la fiche e3-1)
`--color-bg`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-primary`, `--color-primary-hover`, `--font-sans`, `--space-1` à `--space-4` (4 / 8 / 16 / 24 px), `--radius-card` (12 px).
Les variables supplémentaires gardent le même préfixe (`--color-*`, `--space-*`, `--text-*`, `--radius-*`). Ne jamais mettre une couleur ou un espacement en dur dans une règle : passer par une variable.

## 3. Emplacements (ne rien inventer)
- Site final : `Projet Finance/site-final/` (`index.html`, `style.css`, `app.js`, `data.json`, `fonts/`, `logos/`).
- Les actualités vivent dans `data.json` (étiquettes en français, `"statut": "demo"`), PAS dans `app.js`. Le site se teste avec `lancer-sentia.bat` (double-clic, sans VS Code) ou Live Server (`http://127.0.0.1`), PAS en double-cliquant (`file://` bloque le `fetch`).
- La racine du dépôt contient le site rendu : `index.html`, `style.css`, `app.js`, `data.json`, `fonts/`, `logos/`, plus `README.md`, `UX.md`, `TESTS.md` et `release/` (voir le pack d'évaluation). Après chaque modification de `site-final/`, copier `index.html`, `style.css`, `app.js`, `data.json` à la racine ET dans `release/` pour qu'ils restent identiques.
- Avant le 2026-12-15, la racine contenait la version « cours » (cartes générées par `afficherLieux`) : elle reste dans l'historique git.
- Ateliers : `exercices/s09/`.
- Documents de conception : `Projet Finance/Design/` (brief, critique, matrice, piste hybride, audits, wireframes).
- Logo : l'icône seule (pas le mot « Sentia » à côté), en haut à gauche.

## 4. Zones protégées
- Ne jamais modifier ni supprimer `Projet Finance/Réalisations/` (les 3 pistes d'origine) ni `Projet Finance/Design/Wireframes/`.
- Ne jamais modifier `.git/`.

## 5. Façon de travailler
- Plus de 3 fichiers touchés, ou une suppression : proposer un plan d'abord et attendre l'accord.
- Pas de commit automatique : l'utilisateur commit lui-même (messages donnés par les fiches).
- Distinguer ce qui est vérifié dans le code de ce qui exige un test manuel (clavier, lecteur d'écran, pipette).
- Ne pas présenter du contenu fictif comme de vraies actualités.

## 6. Leçons apprises (corrections de l'utilisateur)
- La variation (▲ +1,1 %) se place au-dessus du cercle de l'action, pour que le texte occupe toute la largeur.
- La date du jour s'écrit en petit sous « L'essentiel du jour ». Ne pas écrire « Données de démonstration » en haut de page (seulement en bas, en petit).
- Hausse et baisse se reconnaissent aussi sans la couleur : flèche + signe + texte masqué (« en hausse »).
- Titres de cartes : 38 caractères maximum.
- Fil d'accueil : fil « Éditorial » retenu (carrousel « À la une », mini-courbes, Aujourd'hui / Hier / Cette semaine, brèves). Le 2026-11-05, le retour à la liste « Classique » a été essayé puis annulé (« sans âme ») : garder l'Éditorial.

## 7. Accessibilité (WCAG 2.2 AA)
- Texte normal ≥ 4,5:1 ; bordures et icônes actives ≥ 3:1.
- Focus visible partout (contour ≥ 2 px), jamais de `outline: none` sans remplaçant.
- Cibles tactiles ≥ 24 × 24 px (idéal 48 × 48 px).
- Éléments interactifs = vrais `<button>` / `<a>`, jamais un `<div>` cliquable.
- Après un nouveau rendu, rendre le focus à l'élément actif ; ouvrir une fenêtre modale déplace le focus dedans.

## 8. Style de réponse
- Commencer par le résultat, puis les points à vérifier. Expliquer clairement (le projet sert aussi d'oral).
