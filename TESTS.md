# TESTS — Sentia

## 1. Plan de tests (6 cas, exécutés le 15 décembre 2026, navigateur à 375 px)

| # | Cas | Résultat attendu | Résultat obtenu |
|---|-----|------------------|-----------------|
| 1 | Recherche « Nestlé » | 1 carte | 1 résultat ✔ |
| 2 | Recherche « zzzqx » | message « Aucun résultat » et bouton pour effacer | message affiché ✔ |
| 3 | Formulaire vide, clic sur Envoyer | 6 messages dans `#erreurs`, focus sur le premier champ à corriger, pas de `alert` | ✔ |
| 4 | Titre 39 caractères, puis variation « 25 » ou « abc » | message « trop long », puis « entre −20 et +20 % » ou « doit être un nombre » | ✔ |
| 5 | Formulaire valide | la feuille se ferme, message de confirmation | ✔ |
| 6 | `data.json` absent | message « Le fil n'est pas disponible » et bouton Réessayer | ✔ |

Pour les rejouer d'un clic : ouvrir `tests.html` avec un serveur (Live Server ou `lancer-sentia.bat`), puis « Rejouer les 6 tests ». Résultat du 15 décembre 2026 : les 6 cas passent.

Aussi vérifié : aucune erreur dans la console, aucune requête en 404, pas de défilement de côté à 375 px.

## 2. Test croisé reçu d'un·e camarade

Testeur : Davin Burkhardt (camarade). Ce qui est écrit ici vient de ce que j'ai retenu de son test et de ce que j'ai changé ensuite ; je n'ai pas gardé ses phrases exactes.

- Hiérarchie visuelle : à revoir → hiérarchie retravaillée avec une seule typographie.
- Boutons : la place du bouton « Proposer une actualité » n'était pas bonne → il est dans la barre du bas. Les boutons du haut passent de part et d'autre de l'île dynamique, à sa hauteur.
- Les nombres d'actualités en pastille : idée à moi, pas de Davin.
- Typographie : une seule police (celle du système) dans la version Après.

## 3. Corrections

- Après le test croisé : hiérarchie visuelle, boutons (voir partie 2) — commits du 15 décembre 2026 (`git log`).
- `420c2b2` — la recherche ignore les accents et les majuscules (« nestle » trouve Nestlé).
- `f15f5fd` — ajout du formulaire « Proposer une actualité » avec la zone `#erreurs`.

## 4. Nouveau test avant / après

- Avant : « nestle » → 0 résultat, message vide.
- Après : « nestle » → 1 résultat (Nestlé).
- À refaire avec la personne du test croisé une fois ses remarques reçues.
