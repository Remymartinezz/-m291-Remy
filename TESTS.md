# TESTS — Sentia

## 1. Plan de tests (6 cas, exécutés le 15 décembre 2026, navigateur à 375 px)

| # | Cas | Résultat attendu | Résultat obtenu |
|---|-----|------------------|-----------------|
| 1 | Recherche « Nestlé » | 1 carte | 1 résultat ✔ |
| 2 | Recherche « zzzqx » | message « Aucun résultat » et bouton pour effacer | message affiché ✔ |
| 3 | Formulaire vide, clic sur Envoyer | 5 messages dans `#erreurs`, focus sur le titre, pas de `alert` | ✔ |
| 4 | Titre 39 caractères, puis 38 + variation 20,1 % | message « trop long », puis message « entre 0 et 20 % » | ✔ |
| 5 | Formulaire valide | la feuille se ferme, message de confirmation | ✔ |
| 6 | `data.json` absent | message « Le fil n'est pas disponible » et bouton Réessayer | ✔ |

Aussi vérifié : aucune erreur dans la console, aucune requête en 404, pas de défilement de côté à 375 px.

## 2. Test croisé reçu d'un·e camarade

*À remplir par moi : nom de la personne, ce qu'elle a essayé, ce qui l'a bloquée. Rien n'est inventé ici.*

## 3. Corrections

- `420c2b2` — la recherche ignore les accents et les majuscules (« nestle » trouve Nestlé).
- `f15f5fd` — ajout du formulaire « Proposer une actualité » avec la zone `#erreurs`.

## 4. Nouveau test avant / après

- Avant : « nestle » → 0 résultat, message vide.
- Après : « nestle » → 1 résultat (Nestlé).
- À refaire avec la personne du test croisé une fois ses remarques reçues.
