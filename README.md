# Sentia

Sentia est une appli mobile pour Sophie, 34 ans, qui veut savoir en moins de 5 minutes par jour si l'actualité économique touche ses placements, sans jargon.

Site : https://rmartinez.eleves.mediamatique.ch/sentia/

## Écarts avec la maquette

- La maquette avait 3 écrans (fil, favoris, proposer). Le fil a aussi une recherche, des filtres par secteur, une carte « À la une » et une lecture plein écran : le brief les demandait sans les dessiner.
- « Proposer une actualité » est une page plein écran ouverte par le bouton + de la barre du bas, avec une liste d'entreprises (logos), un curseur de variation de −20 à +20 % et un champ « Contenu ».
- Le fond est presque noir au lieu de blanc et gris clair (le thème clair existe dans Paramètres). Le vert de la hausse est devenu un gris sobre : la hausse est dite par une flèche et le signe +.
- Une seule police dans la version Après (celle du système) au lieu de deux : une seule typographie rend la hiérarchie plus claire. Les fichiers de `fonts/` servent à la version Avant.
- Le bouton « Proposer une actualité » est dans la barre du bas (un +), et les boutons du haut sont placés de part et d'autre de l'île dynamique, à sa hauteur.
- Le Trust Score en pourcentage a été retiré des cartes : un chiffre de fiabilité précis sans méthode de calcul était trompeur.

## Ce que j'ai ajouté

- **Fait / Impact / Analyse** dans la lecture : Sophie a dit qu'elle veut savoir « si ça change quelque chose pour son portefeuille » sans lire 4 pages. Trois lignes, toujours dans le même ordre.
- **Une variation en % sur chaque carte, et une courbe sur les cartes « À la une »** : elle voit d'un coup d'œil si le titre monte ou baisse, sans ouvrir.
- **Mes favoris et la recherche sans accent** (« nestle » trouve Nestlé) : elle lit dans le train, au pouce, et tape vite.
- **Alternative écartée :** un fil « Classique » en liste dense avec tous les détails sur chaque ligne. Écarté parce que Sophie ferme l'onglet devant un mur de texte ; la version « Après » garde une idée par carte.

## Micro-interactions

- Le signet d'une carte fait un petit rebond quand on l'active. Il dit : « c'est enregistré, vous pouvez le retrouver dans Mes favoris ».
- Les cartes rétrécissent et s'estompent quand elles s'éloignent du centre de l'écran. Elles disent : « celle-ci est la carte que vous lisez ».
- Un message (toast) apparaît en haut après une action (enregistrer, envoyer une proposition). Il dit : « votre action a bien été prise en compte ».
- Dans le formulaire, un champ faux se met en rouge et le curseur saute dessus. Il dit : « c'est ici qu'il faut corriger ».

Toutes ces animations sont coupées si l'appareil demande moins de mouvement (`prefers-reduced-motion`).

## Sources des icônes

Les icônes de l'interface (loupe, cloche, signet, plus, croix, flèches, réglages) sont des SVG simples dessinés à la main dans `app.js` : pas de source externe, pas de licence à citer.

Les logos d'entreprises sont dans `logos/`. Ce sont des marques de leurs propriétaires, affichées pour identifier la société dont parle l'actualité. Source : Wikimedia Commons, fichier indiqué par la mention « Public domain » sur Commons.

- ABB : `ABB_logo.svg` · Givaudan : `Givaudan_Logo.svg` · Holcim : `LogoHolcim2021.svg` · Logitech : `Logitech_logo.svg`
- Novartis : `Novartis-Logo.svg` (recadré) · Partners Group : `Partners_Group_Logo_2024.svg` · Roche : `F._Hoffmann-La_Roche_2021_logo.svg`
- Swisscom : `Swisscom_Logo_2025.svg` · Sika : `Logo_Sika_AG.svg` · SIX : `SIX_Swiss_Exchange_logo.svg` (recadré)
- Swiss Re : `Swiss_Re_2013_logo.svg` (recadré) · Swatch Group : `Swatch_Group.svg` · Zurich : `Zurich_Insurance_Group_logo.svg`
- Lonza : redessiné à la main d'après `Lonza_Logo.svg` · BNS : `SNB-Logo-positiv-blau.svg`
- **Nestlé** (`nesn.svg`) : logo officiel tel que publié sur Wikipédia en français, fichier `Logo_Nestle.svg`, indiqué « marque déposée » ; le même groupe a aussi un `Nestlé_textlogo.svg` sur Wikimedia Commons, « Public domain », marque déposée.
- **UBS** (`ubsg.svg`) : logo officiel, version publiée sur Wikimedia Commons sous le nom `UBS_Logo.png` (auteur : UBS, « Public domain », marque déposée).
- Pour ces deux logos, mes fichiers SVG sont des copies converties : je n'ai pas pu prouver qu'ils sont identiques octet par octet aux fichiers de Commons, d'où le mot « version publiée ».

Polices : Montserrat et Newsreader (version Avant), fichiers dans `fonts/`, licence SIL Open Font.

## Ce que le test croisé a changé

Davin Burkhardt a testé Sentia. Ce qui a été modifié ensuite : la hiérarchie visuelle (retravaillée, avec une seule typographie), la place des boutons (le + dans la barre du bas ; favoris et recherche d'un côté de l'île dynamique, le logo de l'autre, à sa hauteur) et les nombres d'actualités en pastille. Détail dans `TESTS.md`.

## Journal IA

### 1. Le logo du fil
- Prompt : « mets le logo de chaque société sur sa carte, sur fond sombre ».
- Rendu : des logos inversés en blanc par un filtre CSS, certains devenus illisibles.
- Correction demandée : retirer l'inversion automatique ; chaque logo garde ses couleurs.
- Vérifié : les 11 logos visibles sur le fil se chargent, aucune erreur 404.

### 2. Le design « sans traits »
- Prompt : « fais un design plus épuré, comme Finary, sans slop IA ».
- Rendu : des filets, des petits repères et du gras coloré partout.
- Correction demandée : les enlever ; les zones se séparent par l'espace et le fond, pas par des traits.
- Vérifié : sur 375 px et sur ordinateur, rien ne se chevauche.

### 3. La source dans la lecture
- Prompt : « ajoute la source de l'actualité dans la lecture ».
- Rendu : un gros bouton « Source » qui ressemblait à une action principale.
- Correction demandée : la source est devenue un lien souligné, en fin de ligne ; il affiche seulement un message de démonstration, car les actualités sont des fiches de démo.
- Vérifié : le bouton principal reste « Voir les courtiers ».

### 4. La recherche sans accent
- Prompt : « teste la recherche avec des cas limites ».
- Rendu : le test a montré que « nestle » ne trouvait rien.
- Correction : une fonction `sansAccent` qui compare sans accents ni majuscules (commit 420c2b2).
- Vérifié : « nestle », « NESTLÉ » et « ubsg » donnent 1 résultat, « zzzqx » donne le message vide.

## État du projet

- Fonctionne : fil de 30 fiches chargé depuis `data.json`, filtres, recherche avec message si rien, favoris (localStorage), lecture Fait / Impact / Analyse, formulaire « Proposer une actualité » validé en JavaScript, thèmes clair et sombre, version Avant / Après.
- Les actualités sont des fiches de démonstration (`statut: "demo"`) : elles ne sont pas de vraies dépêches.
- Faible : quelques petits textes (nom de société 13 px, âge 12 px, barre du bas 13 px) restent sous 16 px (voir `UX.md`). Le texte de lecture est à 16 px.
- Le formulaire n'envoie rien : il valide puis affiche un message de démonstration.
