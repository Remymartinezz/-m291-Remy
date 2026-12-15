# UX — Sentia

## 1. Pour qui, pour quoi

Sophie, 34 ans, employée de commerce à Lausanne, lit dans le train, au pouce. Elle veut comprendre en moins de 5 minutes si l'actualité touche ses placements. Fiche complète : `Projet Finance/S-05/Persona.md`. Sa tâche : voir le fil, filtrer par secteur, ouvrir une fiche, la mettre en favoris (`Projet Finance/S-05/user-flow.md`).

## 2. Du brief au site

Brief : `Projet Finance/Design/brief.md`. Trois écrans du brief :

- **Fil** : cartes avec titre, secteur, variation en %, recherche et filtres. Dans le site : l'écran d'accueil (`index.html`, fonctions `viewHome` et `carteFil`).
- **Mes favoris** : les cartes enregistrées avec le signet (`viewWatchlist`, `localStorage`).
- **Proposer une actualité** : page avec sujet, impact, entreprise (liste avec logos), titre, variation (curseur −20 à +20 %), source, contenu (`proposerHtml`, bouton + de la barre du bas).

## 3. Les cinq critères

Mesures faites dans le navigateur à 375 px de large, thème sombre et clair identiques.

- **Texte lisible (≥ 16 px)** : titre de carte 16 px ; variation 17 px ; titre « À la une » 22 px ; titre de la lecture 25 px ; texte de la lecture (Fait, Impact, Analyse, Source) 16 px. **Pas atteint** : nom de la société sur les cartes 13 px, âge des cartes 12 px, étiquettes de la barre du bas 13 px, libellés du formulaire 14 px.
- **Contraste (≥ 4,5:1, calcul WebAIM)** : titre de carte 18,47:1 ; filtre 15,97:1 ; variation en baisse 8,91:1 ; âge (petit gris) 6,85:1 ; étiquette de la barre 21:1. Tout dépasse 4,5:1.
- **Rien dit par la couleur seule** : la baisse est dite par la flèche ▼ et le signe −, la hausse par ▲ et +. Dans le formulaire, chaque erreur est écrite dans `#erreurs` avec un texte, pas seulement un champ rouge.
- **Feedback visible** : le signet rebondit, un message apparaît après chaque action, la recherche vide dit « Aucun résultat » avec un bouton « Effacer la recherche ».
- **Sans défilement de côté** : `scrollWidth` ≤ largeur de l'écran à 375 px.

## 4. Ce que le test a changé

- Test du 15 décembre 2026 : la recherche « nestle » (sans accent) ne trouvait rien alors que « Nestlé » existe. Corrigé dans le commit `420c2b2` ; « nestle » donne maintenant 1 résultat.
- Test croisé (Davin Burkhardt) : hiérarchie visuelle à revoir → retravaillée, avec une seule typographie ; bouton « Proposer » déplacé dans la barre du bas ; boutons du haut de part et d'autre de l'île dynamique. Détail dans `TESTS.md`.

## 5. Ce qui reste faible

- Les petits textes (nom de société 13 px, âge 12 px, barre du bas 13 px, libellés du formulaire 14 px) sont sous les 16 px : lisibles pour moi, plus durs pour un public âgé. Le texte de lecture, lui, est à 16 px.
- Les actualités sont des fiches de démonstration.
- Un seul test croisé a été fait ; il en faudrait un autre après les dernières modifications.
