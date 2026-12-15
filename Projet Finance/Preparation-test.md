# Préparation test + entretien — Sentia

Test théorique : semaine 13, 45 min, papier, sans IA ni téléphone, matière des semaines 3 à 12, 36 points (note = total ÷ 6).
Entretien : 13 min (démo 3 min, structure 5 min, un morceau expliqué 5 min).

## A. Théorie : ce qu'il faut savoir par cœur

**JavaScript de base**
- `let x = 1; x = x + 1;` → x vaut 2. `const` ne se réassigne pas ; `let` oui.
- `===` compare valeur ET type (`1 === "1"` est faux). `==` convertit.
- Tableau : `liste[0]` premier élément, `liste.length` taille. Objet : `fiche.titre`.
- `.filter(f)` garde les éléments où f renvoie vrai. `.map(f)` transforme chaque élément. `.find` renvoie le premier. `.indexOf(x) > -1` = « x est dans la liste ».
- Fonction : `function nom(a) { return a + 1; }` ; flèche : `(a) => a + 1`.
- `if / else`, `for`, `forEach`.

**JSON**
- Clés et textes entre guillemets doubles. Virgule entre éléments, **pas** après le dernier. Pas de commentaires. Faute classique : virgule manquante ou en trop → `JSON.parse` plante.
- Un tableau `[ ... ]` d'objets `{ ... }` : c'est `data.json` (30 fiches).

**fetch / async / await**
- `fetch('data.json')` demande le fichier ; ça prend du temps, donc il renvoie une promesse.
- `await` = « attends le résultat avant de passer à la ligne suivante » (seulement dans une fonction `async`).
- `reponse.ok` est faux si le code HTTP est 404 ou 500 → on lance une erreur. `reponse.json()` lit le contenu en objets JS.
- `try / catch` attrape l'erreur → on affiche un message au lieu de planter. `finally` s'exécute dans tous les cas.
- Chemin `'data.json'` sans `/` au début : relatif au dossier du site (sinon ça casse sous `/sentia/`).

**DOM et événements**
- `document.getElementById('id')`, `querySelector('.classe')`.
- `createElement` + `textContent` : sûr (le texte reste du texte). `innerHTML` : interprète le HTML, donc dangereux si le texte vient de l'extérieur (injection de `<script>`).
- `addEventListener('click', fonction)`. `event.preventDefault()` empêche le comportement par défaut (ex. un formulaire qui recharge la page).
- Délégation : un seul écouteur sur `document`, qui lit `data-action` (c'est ce que fait Sentia).

**Formulaire et erreurs**
- Valider en JS : lire `.value`, `.trim()`, tester des règles, écrire un message par règle dans `#erreurs`.
- Pourquoi pas `alert` : il bloque la page, disparaît au clic, n'est pas lié au champ, mauvais pour l'accessibilité. Une zone `#erreurs` reste visible, se relit, et `role="alert"` l'annonce aux lecteurs d'écran.
- `aria-invalid="true"` sur le champ faux ; le focus va au premier champ à corriger.

**CSS**
- Variables : `:root { --color-text: #111; }` puis `var(--color-text)`.
- Flex (une ligne ou colonne : `display:flex; gap; align-items; justify-content`), Grid (lignes ET colonnes : `grid-template-columns`).
- Responsive : mobile d'abord, `@media (min-width: 768px) { … }`. Pas de défilement de côté.
- `prefers-reduced-motion: reduce` : couper les animations pour qui le demande.
- `:focus-visible` : anneau de focus au clavier.

**SVG** : image vectorielle en code, nette à toute taille ; `alt=""` si purement décorative, sinon un `alt` qui décrit.

**UX (5 critères avec preuve mesurée)**
1. Texte ≥ 16 px. 2. Contraste ≥ 4,5:1 (WebAIM Contrast Checker). 3. Rien dit par la couleur seule (ajouter icône ou mot). 4. Feedback / retour visible (message, état). 5. Pas de défilement de côté à 390 px.
- Contraste WCAG : texte normal 4,5:1 ; grand texte 3:1.

**Git** : `add` (préparer), `commit -m` (enregistrer une version), `push` (envoyer). Un bon message dit ce qui a changé. L'historique prouve le travail semaine après semaine.

## B. Questions d'entraînement (réponses de tête, puis vérifie)

1. Que vaut `x` après `let x = 5; x = x * 2;` ? → 10.
2. Trouve la faute : `[{"id":1,"titre":"A"} {"id":2,"titre":"B"}]` → virgule manquante entre les deux objets.
3. À quoi sert `await` dans `await fetch('data.json')` ? → attendre la réponse avant de continuer.
4. `.filter` ou `.map` pour ne garder que les fiches Tech ? → `.filter`.
5. Pourquoi `textContent` plutôt que `innerHTML` ? → pas d'exécution de HTML ou de script injecté.
6. Pourquoi `alert` est un mauvais message d'erreur ? → voir plus haut (4 raisons).
7. Une carte « baisse » est rouge. Quel critère UX manque si c'est la seule indication ? → « rien dit par la couleur seule » : ajouter ▼ et le signe −.
8. Que se passe-t-il si `data.json` est absent ? → `reponse.ok` est faux, l'erreur est attrapée, l'écran affiche « Le fil n'est pas disponible » et un bouton Réessayer.
9. Différence flex / grid ? → flex = un axe, grid = deux axes.
10. Pourquoi des variables CSS ? → changer une couleur à un seul endroit (c'est ce qui fait marcher le thème clair/sombre).

## C. Entretien : démo (3 min, sans chercher)

Tâche de Sophie, dans cet ordre, sans hésiter :
1. Ouvrir Sentia → le fil s'affiche.
2. Filtrer par un secteur (ex. « Banque »).
3. Ouvrir une carte → Fait / Impact / Analyse.
4. Appuyer sur le signet → le signet rebondit.
5. Aller dans Mes favoris → la fiche est là.
Dis : « Sophie veut savoir en 5 minutes si l'actualité touche ses placements. »
Prévoir : un cas vide (taper « zzzqx » → message « Aucun résultat »).

## D. Entretien : le trajet des données (5 min)

`data.json` (30 fiches) → `chargerActualites()` (app.js ~l. 52) fait `fetch('data.json')`, vérifie `reponse.ok`, lit `reponse.json()` → chaque fiche passe par `versFiche` et devient un objet de la liste `NEWS` en mémoire → `charger()` (~l. 872) pilote les états (chargement avec squelettes, erreur avec Réessayer) puis appelle `render()` → `viewHome()` appelle `filtered()` (filtre + recherche) → `carteFil(n)` construit le HTML de chaque carte → insérées dans `#view` → l'écran.
Les clics passent par `actions` (objet de fonctions), choisies avec `data-action` sur le bouton cliqué. Les favoris sont gardés dans `localStorage` (`store.get / store.set`).
À savoir dire : « les données ne sont jamais écrites dans le HTML : elles viennent du JSON ».

## E. Entretien : un morceau à expliquer ligne par ligne (5 min)

Choix conseillé : `chargerActualites()` (court, 10 lignes) ou le formulaire (`verifierProposition`).

`chargerActualites` :
- `AbortController` + `setTimeout` : coupe la requête après 5 s. *Sans ça : un réseau lent laisse l'écran de chargement indéfiniment.*
- `await fetch('data.json', { signal })` : demande le fichier. *Sans `await` : on aurait une promesse, pas les données.*
- `if (!reponse.ok) throw` : un 404 n'est pas une erreur réseau, il faut la lancer soi-même. *Sans ça : on essaierait de lire une page d'erreur comme du JSON.*
- `await reponse.json()` : transforme le texte en tableau d'objets.
- `finally { clearTimeout }` : nettoie la minuterie dans tous les cas.

`verifierProposition(v)` :
- Un tableau `e` ; chaque règle qui échoue y ajoute `{champ, texte}`. Le titre vérifie vide / < 8 / > 38 ; le sujet et l'impact ne doivent pas être vides ; la variation doit être un nombre entre 0 et 20 ; la source ≥ 3 caractères.
- Le `submit` écoute le formulaire, fait `preventDefault`, écrit les `<li>` dans `#erreurs`, met `aria-invalid` et le focus sur le 1er champ faux. *Sans `preventDefault` : la page se recharge et tout disparaît.*

Pour chaque ligne, prépare la phrase : « Cette ligne fait … ; si on l'enlevait, … ».

## F. Fiche d'architecture (à recopier à la main pour l'entretien)

- Nom : Sentia. Adresse : https://rmartinez.eleves.mediamatique.ch/sentia/ — Repo : GitHub, dépôt `-m291-Remy`.
- `index.html` : la page, un conteneur vide `#view` + couches (feuilles, onboarding).
- `style.css` : tout l'aspect (variables, thèmes clair/sombre, cartes).
- `app.js` : toute la logique (chargement, filtre, rendu, favoris, formulaire).
- `data.json` : 30 fiches d'actualité de démonstration.
- `fonts/`, `logos/` : polices locales et logos d'entreprises.
- Trajet : `data.json` → `fetch` → `NEWS` (mémoire JS) → `carteFil` (cartes) → écran.
- 3 micro-interactions : signet qui rebondit ; cartes qui rétrécissent hors centre ; message de confirmation après action.
- Écarts maquette → code : proposer = feuille (pas écran) ; fond noir ; Trust Score retiré.
- 3 titres de prompts du journal IA : « le logo du fil », « le design sans traits », « la source dans la lecture ».

## G. Pièges à connaître (sois honnête, c'est mieux noté)

- Les actualités sont des fiches de démo, pas de vraies dépêches.
- Le petit texte de la lecture fait 13 px (< 16 px) : point faible connu, déjà dans UX.md.
- Le test croisé d'un·e camarade n'est pas encore fait : à faire avant le rendu et à écrire dans TESTS.md.
- Les logos Nestlé et UBS n'ont pas de source notée : à retrouver ou à remplacer.
