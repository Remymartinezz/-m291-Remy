/* ==========================================================================
   SENTIA — Piste A · Éditoriale & Sobre
   JavaScript Vanilla, sans dépendance. Données 100 % fictives (démonstration).
   Sommaire : 1 Données · 2 État · 3 Icônes · 4 Vues · 5 Calques · 6 Actions · 7 Init
   ========================================================================== */
(function () {
  'use strict';

  /* 1. DONNÉES ------------------------------------------------------------ */
  const CATEGORIES = [
    { key: 'SMI',             label: 'SMI' },
    { key: 'Banque',          label: 'Banque & Économie' },
    { key: 'Tech',            label: 'Tech' },
    { key: 'Horlogerie',      label: 'Horlogerie' },
    { key: 'Devises',         label: 'Devises' },
    { key: 'Agroalimentaire', label: 'Agroalimentaire' },
    { key: 'Immobilier',      label: 'Immobilier' }
  ];
  const FILTERS = ['Pour vous', 'SMI', 'Banque', 'Tech', 'Devises'];

  // Les actualités viennent de data.json (chargé au démarrage, voir 7. INIT).
  // Titres ≤ 38 caractères. « change » en pourcents (signe conservé).
  let NEWS = [];

  // Typographie française : apostrophe courbe, espace insécable avant % ; : ! ? »
  // (évite « 3,2 » en fin de ligne et « % » seul au début de la suivante)
  function typo(texte) {
    return String(texte || '').replace(/'/g, '’').replace(/ ([%;:!?»])/g, ' $1').replace(/« /g, '« ');
  }

  // Une fiche de data.json (étiquettes en français) → l'objet utilisé par les vues
  function versFiche(item) {
    const date = new Date(item.date);
    return {
      id: String(item.id), ticker: item.ticker, company: typo(item.societe), mono: item.initiales, cats: item.tags,
      title: typo(item.titre), lead: typo(item.chapeau), teaser: typo(item.resume),
      change: item.variation, trust: item.fiabilite, age: item.anciennete, urgent: item.urgent, unread: item.nonLue,
      fait: typo(item.fait), impact: typo(item.impact), analysis: (item.analyse || []).map(typo), image: item.image, tendance: item.tendance || [],
      source: typo(item.source),
      date: isNaN(date) ? item.date : date.toLocaleDateString('fr-CH', { day: 'numeric', month: 'short', year: 'numeric' }),
      dateIso: item.date, ageMin: enMinutes(item.anciennete)
    };
  }

  // « 18 min », « 4 h », « 2 j », « 1 sem. » → minutes, pour départager deux fiches du même jour
  function enMinutes(texte) {
    const m = /^(\d+)\s*(min|h|j|sem)/.exec(texte || '');
    return m ? Number(m[1]) * { min: 1, h: 60, j: 1440, sem: 10080 }[m[2]] : Infinity;
  }

  // Requête coupée après 5 s : sur un réseau lent, l'utilisateur n'attend pas indéfiniment
  const DELAI_MAX_MS = 5000;
  async function chargerActualites() {
    const controleur = new AbortController();
    const minuterie = setTimeout(() => controleur.abort(), DELAI_MAX_MS);
    try {
      const reponse = await fetch(new URLSearchParams(location.search).get('donnees') || 'data.json', { signal: controleur.signal });   // ?donnees=… sert aux tests (fichier absent)
      if (!reponse.ok) throw new Error('Erreur réseau : code HTTP ' + reponse.status);
      const donnees = await reponse.json();
      return Array.isArray(donnees) ? donnees.map(versFiche) : [];
    } finally {
      clearTimeout(minuterie);
    }
  }

  /* 2. ÉTAT --------------------------------------------------------------- */
  // Si le navigateur refuse d'enregistrer (navigation privée…), on le dit une seule fois
  let stockagePrevenu = false;
  function stockageIndisponible() {
    if (stockagePrevenu) return;
    stockagePrevenu = true;
    showToast('Enregistrement impossible : vos choix ne seront pas conservés à la fermeture.');
  }

  const store = {
    get(key, fallback) { try { const v = localStorage.getItem('sentia-a-' + key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
    set(key, val) { try { localStorage.setItem('sentia-a-' + key, JSON.stringify(val)); } catch (e) { stockageIndisponible(); } }
  };
  const params = new URLSearchParams(location.search);
  if (params.has('embed')) document.documentElement.classList.add('embed');

  const state = {
    route: 'home',            // home | search | watchlist | notifs | settings
    filter: 'Pour vous',
    query: params.get('q') || '',
    prefs: store.get('prefs', ['SMI', 'Banque', 'Tech']),
    saved: store.get('saved', []),
    dark: store.get('dark', false),
    notifChips: ['Urgentes', 'Banques'],
    detail: null,             // id de la fiche ouverte
    sheet: null,              // 'broker' | 'about' | null
    onboarding: null,         // 0 | 1 | 2 | null
    onboarded: store.get('onboarded', false),
    chargement: 'en-cours'    // 'en-cours' | 'erreur' | 'lent' | null (données prêtes)
  };
  let draftPrefs = state.prefs.slice();

  const $ = (id) => document.getElementById(id);
  const byId = (id) => NEWS.find((n) => n.id === id);

  /* 3. ICÔNES (SVG en ligne, trait fin) ----------------------------------- */
  const P = {
    bookmark: '<path d="M6 3.5h12v17l-6-4.5-6 4.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    home: '<path d="M4 10.5L12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    external: '<path d="M8 16L17 7M9 7h8v8"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>'
  };
  const icon = (name, extra) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"' + (extra || '') + '>' + P[name] + '</svg>';
  const fmtPct = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',') + ' %';

  // Variation : flèche + signe + couleur (jamais la couleur seule)
  function delta(v) {
    const cls = v > 0 ? 'up' : v < 0 ? 'down' : 'flat';
    const arrow = v > 0 ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1l5 9H1z"/></svg>'
                : v < 0 ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 11L1 2h10z"/></svg>'
                : '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 5h10v2H1z"/></svg>';
    const word = v > 0 ? 'hausse' : v < 0 ? 'baisse' : 'stable';
    return '<span class="delta delta--' + cls + '">' + arrow + fmtPct(v) + '<span class="sr" style="position:absolute;left:-9999px"> ' + word + '</span></span>';
  }

  /* 4. VUES --------------------------------------------------------------- */
  function masthead() {
    const dateline = state.route === 'home' || state.route === 'search'
      ? ''
      : '';
    return '<div class="masthead__row">' +
      '<button class="brand" type="button" data-action="logo" aria-label="Sentia, retour à l’accueil">' + logoMark() + '</button>' +
      '<div class="masthead__actions">' +
        '<button class="icon-btn" data-action="route" data-route="watchlist" aria-label="Favoris"' + (state.route === 'watchlist' ? ' aria-pressed="true"' : '') + '>' + icon('bookmark') + '</button>' +
        '<button class="icon-btn" data-action="route" data-route="search" aria-label="Rechercher">' + icon('search') + '</button>' +
      '</div></div>' + dateline;
  }

  // Marque simplifiée (perchoir + clé) — remplaçable par le vrai logo
  function logoMark() {
    return '<svg class="brand__mark" viewBox="0 0 163.61 147.99" aria-hidden="true" fill="currentColor"><path d="M41.08,100.71l-5.95-.85c-3.12-43.65,35.72-72.85,37.98-74.83,2.27-1.98-21.83-2.27-24.09-3.69-2.27-1.42,2.27-10.77,8.5-12.19C63.76,7.73,82.75.08,82.75.08c30.61-1.98,31.18,36,31.18,36,0,0,7.37,3.68,8.22,11.34.85,7.65-24.09,42.24-24.09,42.24,0,0,1.42,7.65,13.32,16.16,11.91,8.5-19.84,32.6-18.71,21.26,1.13-11.34-6.8-19.84-10.2-11.62-3.4,8.22-17.86,11.34-17.86,11.34,4.25-12.47-4.25-18.43-8.22-17.01-3.97,1.42-2.27,20.13-2.27,20.13l-9.07.85.28,8.5h-17.86c-1.13-3.97,13.61-38.55,13.61-38.55ZM66.38,12.41c-7.94,1.35-11.62,3.33-7.72,4.68,3.9,1.35,14.6-.14,14.6-.14,0,0,1.06-5.88-6.87-4.54ZM78.78,10.78c-4.46,3.33,1.7,3.47,2.41,2.2.71-1.28,7.37-2.06,7.37-2.06-.64-2.41-5.31-3.47-9.78-.14ZM81.33,43.66c2.69-3.05,4.61-6.02,2.62-13.89,0,0-2.06,6.8-3.68,6.73-1.63-.07-2.76,0-2.76,0,0,0,1.13,10.2,3.83,7.16ZM72.5,80.51c-3.21,3.4-7.56,10.96-7.56,10.96,0,0,17.39-2.65,20.6-24,0,0-9.83,9.64-13.04,13.04ZM85.58,19.49c-1.77-1.56-5.17-2.34-4.04.21,1.13,2.55,5.67,6.73,8.01,3.54s2.41-8.65,2.41-8.65c0,0-4.61,6.45-6.38,4.89ZM96.71,37.49c-.28-3.33-.99-8.08-3.83-8.29l-.43,6.09-4.32-6.59-.57,7.65s4.82,9.85,6.17,9.43c1.35-.43,3.26-4.96,2.98-8.29ZM105.57,28.56l-2.69,1.98-5.53-5.46-.21,4.54,8.5,8.15-.07-9.21ZM95.17,114.9c1.32.38,1.13,4.91,3.4,5.86s1.32-5.48,2.46-6.8c1.13-1.32,5.86,1.13,5.86,1.13,1.51-7.37-9.64-6.24-9.64-6.24,0,0-.38-2.27-1.13-3.59-.76-1.32-5.1-12.47-5.1-12.47,0,0-1.7,1.51-2.46,6.05-.76,4.54,5.29,15.69,6.61,16.06ZM91.02,85.61c3.97-6.61,8.69-17.2,8.69-17.2,0,0-7.43,5.76-10.58,11.91-3.78,7.37-7.94,10.96-7.94,10.96,0,0,5.86.94,9.83-5.67ZM60.78,99.41c.19,4.35,7.37,15.69,8.88,16.25,1.51.57-.76,3.59,1.7,3.97,2.46.38,1.51-4.35,2.46-5.86.94-1.51,5.67,1.7,5.67,1.7.76-5.1-3.59-7.18-3.59-7.18,0,0-3.78,4.54-8.31-6.8-4.54-11.34-6.99-6.43-6.8-2.08ZM48.5,85.8s30.05-6.24,29.29-28.16c0,0-17.76,15.87-21.73,16.25-3.97.38,7.94-17.57,10.02-19.46,2.08-1.89,7.94-3.97,6.61-16.63,0,0-29.29,22.3-29.1,44.98l-.38,13.61,5.29-10.58Z"/><path d="M.28,118.69l16.63-.57v-7.28l8.03.19-.45,6.88s99.39.78,100.03,0c.64-.78-.57-2.41-.57-2.41-5.67-8.93,5.17-15.94,5.17-15.94,9.85-3.54,15.94,1.77,19.56,3.83,3.61,2.06,2.48,6.66,5.39,7.09,2.91.43,6.52,7.23,8.22,7.8,1.7.57,2.06,6.73-.71,8.29-2.76,1.56-2.81,6.69-4.13,7.25-1.32.57-4.75,3.3-12.12,11.33-7.37,8.03-22.02-3.12-23.91-6.52-1.89-3.4,3.59-11.53,3.59-11.53H33.45l.47,6.99-8.22-.19-.47-6.99-9.64.09.19,6.99H7.56l-.09-6.52-7.46.19.28-8.98ZM147.33,126.63c2.84.65,2.46.56,3.49-1.34,1.03-1.89-2.28-2.92-1.34-3.11.94-.19,1.6-1.8,1.69-3.31.09-1.51-4.54-1.11-4.54-1.11,0,0-3.76,4.55-3.85,5.12-.09.57,4.55,3.76,4.55,3.76ZM134.05,138.01c1.85,1.11,3.01-2.16,3.16-1.21.15.95,1.74,1.67,3.24,1.82,1.51.15,1.3-4.49,1.3-4.49,0,0-4.4-3.94-4.96-4.06-.56-.11-3.94,4.4-3.94,4.4-.76,2.81-.66,2.43,1.2,3.54ZM132,112.26s4.54,3.78,5.1,3.87c.57.09,3.78-4.54,3.78-4.54.66-2.83.57-2.46-1.32-3.5s-2.93,2.27-3.12,1.32-1.8-1.61-3.31-1.7c-1.51-.09-1.13,4.54-1.13,4.54Z"/></svg>';
  }

  // Pastille de l'action : logo de l'entreprise (champ « image » de data.json) ; sans image,
  // ou si le fichier manque, les lettres restent affichées (voir l'écouteur « error » plus bas).
  // Le cadre du fichier Swiss Re est trop étroit et coupe le nom : on affiche le logo entier
  function logo(n) {
    return n.ticker === 'SREN' && editorial() ? n.image + '#svgView(viewBox(0,0,1510,355))' : n.image;
  }

  function pastille(n) {
    return '<span class="monogram serif" aria-hidden="true">' +
      (n.image ? '<img class="monogram__logo" src="' + logo(n) + '" alt="" width="28" height="28" decoding="async">' : '') +
      '<span class="monogram__lettres">' + n.mono + '</span></span>';
  }

  // Titres de cartes : 38 caractères maximum (règle du brief), pour tenir sur une seule ligne
  const TITRE_MAX = 38;
  function titreCourt(titre) {
    return titre.length > TITRE_MAX ? titre.slice(0, TITRE_MAX - 1).trimEnd() + '…' : titre;
  }

  // Fil de la version Après : une actualité à la une, puis le fil découpé dans le temps
  function editorial() {
    return document.documentElement.dataset.version !== 'avant';
  }

  // Jour de référence du fil : la date la plus récente des données
  function jourDuFil() {
    return NEWS.reduce((max, n) => (n.dateIso > max ? n.dateIso : max), '');
  }
  function libelleJour() {
    const d = new Date(jourDuFil());
    if (isNaN(d)) return '';
    const jour = d.toLocaleDateString('fr-CH', { weekday: 'long' });
    return jour.charAt(0).toUpperCase() + jour.slice(1) + ' ' +
      d.toLocaleDateString('fr-CH', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // Carte de la version Après : une seule colonne, alignée sur le titre de la page.
  // Haut : catégorie et ancienneté · titre · résumé · bas : action, fiabilité, variation.
  // Mini-courbe : les 25 points de « tendance », en trait fin
  function courbe(n) {
    const t = n.tendance; if (!t || t.length < 2) return '';
    const min = Math.min(...t), max = Math.max(...t), e = (max - min) || 1;
    const pts = t.map((v, i) => (i * 64 / (t.length - 1)).toFixed(1) + ',' + (22 - (v - min) / e * 20).toFixed(1)).join(' ');
    const cls = n.change > 0 ? 'up' : n.change < 0 ? 'down' : 'flat';
    return '<svg class="courbe courbe--' + cls + '" viewBox="0 0 64 24" aria-hidden="true"><polyline points="' + pts + '"/></svg>';
  }

  function carteFil(n, alerte) {
    const marque = alerte ? (n.unread ? '<span class="notif__dot" aria-hidden="true"></span><span class="sr-only">Non lue · </span>' : '') : '';
    const quoi = alerte && n.urgent ? 'Urgent' : n.cats[0];
    return '<li' + (alerte && n.unread ? ' class="notif notif--unread"' : '') + '><button class="card carte-fil" data-action="open" data-id="' + n.id + '">' +
      '<span class="carte-fil__tete' + (n.image ? '' : ' carte-fil__tete--sans') + '">' + (n.image ? pastille(n) : '') +
        '<span class="carte-fil__qui"><b>' + n.company + '</b></span>' +
        '<span class="carte-fil__chiffre"><span class="carte-fil__age">' + (alerte && n.urgent ? 'Urgent · ' : '') + n.age + '</span>' + delta(n.change) + '</span></span>' +
      '<h3 class="card__title">' + marque + titreCourt(n.title) + '</h3>' +
    '</button></li>';
  }

  function card(n, opts) {
    if (editorial()) return carteFil(n);
    opts = opts || {};
    const meta = opts.meta || '<b>' + n.trust + ' %</b> fiabilité · ' + n.age;
    return '<li><button class="card" data-action="open" data-id="' + n.id + '">' +
      '<span class="card__side">' + pastille(n) + '<span class="card__ticker">' + n.ticker + '</span>' + '</span>' +
      '<span class="card__body"><span class="kicker">' + n.cats[0] + '</span><h3 class="card__title">' + titreCourt(n.title) + '</h3>' +
        '<span class="card__teaser">' + n.teaser + '</span><span class="card__meta">' + meta + '</span></span>' +
    '<span class="card__delta">' + delta(n.change) + '</span></button></li>';
  }

  function filtered() {
    let list = NEWS.slice();
    if (state.filter === 'Pour vous') {
      if (state.prefs.length) list = list.filter((n) => n.cats.some((c) => state.prefs.indexOf(c) > -1));   // sans préférence : tout le fil
    } else {
      list = list.filter((n) => n.cats.indexOf(state.filter) > -1);
    }
    const q = sansAccent(state.query.trim().replace(/'/g, '’'));   // l'apostrophe tapée = l'apostrophe affichée
    if (q) list = list.filter((n) => sansAccent(n.title + ' ' + n.company + ' ' + n.ticker + ' ' + n.teaser).indexOf(q) > -1);
    return trier(list);
  }

  // Ordre du fil : d'abord les fiches qui touchent le plus de catégories choisies par l'utilisateur,
  // puis la plus récente. Sans catégorie choisie, seul l'ordre chronologique compte.
  // Minuscules et sans accents : « nestle » trouve « Nestlé »
  function sansAccent(texte) {
    return String(texte).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function trier(list) {
    const pertinence = (n) => n.cats.filter((c) => state.prefs.indexOf(c) > -1).length;
    return list.slice().sort((a, b) =>
      (pertinence(b) - pertinence(a)) || b.dateIso.localeCompare(a.dateIso) || (a.ageMin - b.ageMin));
  }

  function filterTabs() {
    return '<div class="filters" role="group" aria-label="Filtres">' + FILTERS.map((f) =>
      '<button class="filter" data-action="filter" data-filter="' + f + '" aria-pressed="' + (state.filter === f) + '">' + f + '</button>').join('') + '</div>';
  }

  // Zone « résultats » : seule cette partie change quand on filtre ou qu'on tape
  // « À la une » : la première actualité du fil, en grand
  // Couleur principale de chaque entreprise (chartes publiques), pour le fond d'À la une
  const MARQUES = { UBSG: '#c4001a', NESN: '#5a4a3c', NOVN: '#0460a9', ABBN: '#d4000d', ROG: '#0b41cd', ZURN: '#2167ae', SREN: '#1f5f4f', LOGN: '#007fa8', SCMN: '#1a2a6c', SIKA: '#b88a00', GIVN: '#a30330', PGHN: '#7a1f2b', LONN: '#0f2f5f', HOLN: '#0a3a6b', UHR: '#2b2b2b', CFR: '#3d3d3d', BNS: '#a11', SMI: '#c8102e' };

  // Dans le fil, le rouge veut dire « baisse » : une marque rouge en hausse ou stable passe en gris neutre
  const MARQUES_ROUGES = ['UBSG', 'ABBN', 'GIVN', 'PGHN', 'BNS', 'SMI'];
  function couleurUne(n) {
    if (n.change >= 0 && MARQUES_ROUGES.indexOf(n.ticker) > -1) return '#3d3d3d';
    return MARQUES[n.ticker] || '#1c2a40';
  }

  // À la une : jusqu'à 3 actualités, à faire glisser (défilement natif, accrochage CSS)
  function carrouselUne(unes) {
    if (!unes.length) return '';
    return '<section class="carrousel" aria-label="À la une" aria-roledescription="carrousel">' +
      '<div class="carrousel__piste" id="carrousel">' + unes.map((n, i) => '<div class="carrousel__page" role="group" aria-label="' + (i + 1) + ' sur ' + unes.length + '">' + carteUne(n) + '</div>').join('') + '</div>' +
      (unes.length > 1 ? '<div class="carrousel__points" aria-hidden="true">' + unes.map((n, i) => '<span' + (i === 0 ? ' class="actif"' : '') + '></span>').join('') + '</div>' : '') +
    '</section>';
  }

  function carteUne(n) {
    return '<button class="une" style="--marque:' + couleurUne(n) + '" data-action="open" data-id="' + n.id + '">' +
      '<span class="une__societe">' + pastille(n) + '<span>' + n.company + ' · ' + n.age + '</span></span>' +
      '<span class="une__grand">' + delta(n.change) + '</span>' +
      courbe(n) +
      '<h2 class="une__titre">' + n.title + '</h2>' +
    '</button>';
  }

  // Brève : une ligne (ticker, titre, variation) pour les actualités plus anciennes
  function breve(n) {
    return '<li><button class="breve" data-action="open" data-id="' + n.id + '">' +
      '<span class="breve__ticker">' + n.ticker + '</span><span class="breve__titre">' + titreCourt(n.title) + '</span>' + delta(n.change) +
    '</button></li>';
  }

  // Fil découpé dans le temps : à la une, puis Aujourd'hui, Hier, Cette semaine (en brèves)
  function filEditorial(list) {
    const ref = new Date(jourDuFil());
    const ecartJours = (n) => Math.round((ref - new Date(n.dateIso)) / 86400000);
    const reste = list.slice();
    // À la une : l'actualité la plus importante pour l'utilisateur (ordre « pertinence puis date »)
    let unes = reste.splice(0, reste.length > 4 ? 3 : 1);   // chaque filtre a ses 3 actualités en tête
    // Swisscom est toujours la carte du milieu du carrousel, quand le filtre l'affiche
    if (unes.length === 3) {
      const sw = unes.find((n) => n.ticker === 'SCMN') || reste.find((n) => n.ticker === 'SCMN');
      if (sw) {
        const autres = unes.filter((n) => n !== sw);
        unes = [autres[0], sw, autres[1]];
        const k = reste.indexOf(sw); if (k > -1) reste.splice(k, 1);
      }
    }
    const periodes = [
      { titre: 'Aujourd’hui', fiches: reste.filter((n) => ecartJours(n) === 0), rendu: (l) => '<ul class="feed">' + l.map((n) => card(n)).join('') + '</ul>' },
      { titre: 'Hier', fiches: reste.filter((n) => ecartJours(n) === 1), rendu: (l) => '<ul class="feed">' + l.map((n) => card(n)).join('') + '</ul>' },
      { titre: 'Cette semaine', fiches: reste.filter((n) => ecartJours(n) > 1), rendu: (l) => '<ul class="breves">' + l.map(breve).join('') + '</ul>' }
    ];
    return carrouselUne(unes) + filterTabs() + periodes.filter((p) => p.fiches.length).map((p) =>
      '<section class="periode"><h2 class="periode__titre">' + p.titre + '<span>' + p.fiches.length + '</span></h2>' + p.rendu(p.fiches) + '</section>').join('');
  }

  function resultsHome() {
    if (!NEWS.length) return emptyBlock('Aucune actualité pour le moment', 'Les nouvelles actualités s’affichent ici dès leur publication.');
    const list = filtered();
    if (list.length && editorial()) return filEditorial(list);
    return list.length ? '<ul class="feed">' + list.map((n) => card(n)).join('') + '</ul>' : emptyBlock('Aucune actualité', 'Aucune actualité ne correspond à ce filtre pour le moment.', '<button class="btn" data-action="prefs">Modifier mes catégories</button>');
  }

  function resultsSearch() {
    const list = filtered();
    return '<p class="result-count" aria-live="polite">' + list.length + ' résultat' + (list.length > 1 ? 's' : '') + '</p>' +
      (list.length ? '<ul class="feed">' + list.map((n) => card(n)).join('') + '</ul>' : emptyBlock('Aucun résultat', 'Essayez un ticker (NESN), une entreprise ou un autre filtre.', '<button class="btn" data-action="clear-search">Effacer la recherche</button>'));
  }

  function viewHome() {
    // Version Après : on arrive directement sur À la une ; le titre reste pour les lecteurs d'écran
    if (editorial()) return '<h1 class="sr-only">L’essentiel du jour</h1><div class="results" id="results">' + resultsHome() + '</div>';
    return '<h1 class="section-title">L’essentiel du jour</h1><p class="dateline">' + libelleJour() + '</p>' + filterTabs() +
      '<div class="results" id="results">' + resultsHome() + '</div>';
  }

  function viewSearch() {
    return '<div class="searchbar">' +
      '<button class="icon-btn" data-action="route" data-route="home" aria-label="Retour">' + icon('back') + '</button>' +
      '<input id="q" type="search" placeholder="Rechercher…" value="' + state.query.replace(/"/g, '&quot;') + '" aria-label="Rechercher une actualité" autocomplete="off">' +
    '</div>' + filterTabs() + '<div class="results" id="results">' + resultsSearch() + '</div>';
  }

  function emptyBlock(title, text, bouton) {
    return '<div class="empty"><div class="rule"></div><h2 class="empty__title">' + title + '</h2><p>' + text + '</p>' + (bouton || '') + '</div>';
  }

  // Pendant le fetch : des cartes « squelettes » qui préfigurent le fil
  function viewChargement() {
    const squelette = '<li><div class="card card--squelette">' +
      '<span class="card__side"><span class="squelette squelette--rond"></span></span>' +
      '<span class="card__body"><span class="squelette squelette--ligne"></span><span class="squelette squelette--ligne squelette--courte"></span></span>' +
      '</div></li>';
    return '<h1 class="section-title">L’essentiel du jour</h1><p class="dateline">Mardi 29 septembre 2026</p>' +
      '<p class="sr-only" role="status">Chargement des actualités…</p>' +
      '<ul class="feed" aria-hidden="true">' + squelette.repeat(4) + '</ul>';
  }

  // Échec du fetch (fichier absent, coupure, délai dépassé) : un message clair et un bouton
  function viewErreur() {
    // Page ouverte en double-clic (file://) : le navigateur interdit de lire data.json, réessayer ne sert à rien
    if (state.chargement === 'fichier') {
      return '<h1 class="section-title">L’essentiel du jour</h1>' +
        '<div role="alert">' + emptyBlock('Ouvrez Sentia avec Live Server',
          'Le navigateur bloque la lecture des actualités quand la page est ouverte comme un fichier. Dans VS Code, faites un clic droit sur index.html, puis choisissez Open with Live Server.') + '</div>';
    }
    // Ton direct : d'abord ce que l'utilisateur veut (voir le fil), puis quoi faire
    const texte = state.chargement === 'lent'
      ? 'La connexion est lente. Pour voir les actualités, réessayez dans un instant.'
      : 'Pour voir les actualités, vérifiez votre connexion puis réessayez.';
    return '<h1 class="section-title">L’essentiel du jour</h1>' +
      '<div role="alert">' + emptyBlock('Le fil n’est pas disponible', texte,
        '<button class="btn" data-action="recharger">Réessayer</button>') + '</div>';
  }

  function viewWatchlist() {
    const list = trier(NEWS.filter((n) => state.saved.indexOf(n.id) > -1));
    return '<h1 class="section-title">Mes favoris</h1>' +
      (list.length
        ? '<ul class="feed">' + list.map((n) => card(n)).join('') + '</ul>'
        : emptyBlock('Rien à lire plus tard', 'Enregistrez une actualité avec le signet pour la retrouver ici.', '<button class="btn" data-action="route" data-route="home">Voir le fil</button>'));
  }

  // Filtres actifs des alertes. Version Après : seulement « Urgentes », sinon les alertes non lues restent cachées
  function filtresAlertes() {
    return editorial() ? state.notifChips.filter((c) => c !== 'Banques') : state.notifChips;
  }
  function alertesAffichees() {
    const filtres = filtresAlertes();
    let list = NEWS.filter((n) => n.urgent || n.unread);
    if (filtres.indexOf('Urgentes') > -1) list = list.filter((n) => n.urgent);
    if (filtres.indexOf('Banques') > -1) list = list.filter((n) => n.cats.indexOf('Banque') > -1);
    // Version Après : la plus récente en premier
    return editorial() ? list.sort((a, b) => b.dateIso.localeCompare(a.dateIso) || (a.ageMin - b.ageMin)) : trier(list);
  }
  // Le badge compte les alertes non lues que l'on trouve vraiment en ouvrant l'écran
  function nbNonLues() {
    return (editorial() ? alertesAffichees() : NEWS).filter((n) => n.unread).length;
  }

  function viewNotifs() {
    const chips = filtresAlertes().map((c) =>
      '<span class="chip">' + c + '<button data-action="chip" data-chip="' + c + '" aria-label="Retirer le filtre ' + c + '" class="icon-btn" style="width:24px;height:24px">' + icon('close') + '</button></span>').join('');
    const list = alertesAffichees();
    return '<h1 class="section-title">Alertes</h1>' +
      '<div class="chips">' + chips + '<button class="link-btn" data-action="route" data-route="settings">Paramètres des alertes</button></div>' +
      (list.length
        ? '<ul class="feed">' + list.map((n) => editorial() ? carteFil(n, true) :
            '<li class="notif ' + (n.unread ? 'notif--unread' : '') + '"><button class="card" data-action="open" data-id="' + n.id + '">' +
            '<span class="card__side">' + pastille(n) + '<span class="card__ticker">' + n.ticker + '</span>' + '</span>' +
            '<span class="card__body">' + (n.urgent ? '<span class="notif__flag">' + icon('alert') + 'Urgent</span>' : '<span class="kicker">' + n.cats[0] + '</span>') +
              '<h3 class="card__title">' + (n.unread ? '<span class="notif__dot" aria-hidden="true"></span><span class="sr-only">Non lue · </span>' : '') + titreCourt(n.title) + '</h3>' +
              '<span class="card__teaser">' + n.teaser + '</span><span class="card__meta">Source officielle · ' + n.age + '</span></span>' +
            '<span class="card__delta">' + delta(n.change) + '</span></button></li>').join('') + '</ul>'
        : emptyBlock('Aucune alerte', 'Retirez un filtre pour afficher plus d’alertes.', '<button class="btn" data-action="chips-clear">Retirer les filtres</button>')) +
      '';
  }

  function viewSettings() {
    const labels = CATEGORIES.filter((c) => state.prefs.indexOf(c.key) > -1).map((c) => c.label.replace(' & Économie', ''));
    const prefLabel = labels.length ? labels.join(' · ') : 'Aucune catégorie';
    return '<h1 class="section-title">Paramètres</h1>' +
      '<section class="group"><h2 class="kicker group__label">Préférences</h2>' +
        '<button class="row" data-action="prefs"><span class="row__main">Mon fil<span class="row__sub">' + prefLabel + '</span></span>' + icon('chevron') + '</button></section>' +
      '<section class="group"><h2 class="kicker group__label">Alertes</h2>' +
        // Reflète les filtres réellement actifs sur l'écran Alertes (plus de texte écrit en dur)
        '<button class="row" data-action="route" data-route="notifs"><span class="row__main">Mes alertes<span class="row__sub">' +
          (filtresAlertes().length ? 'Filtres : ' + filtresAlertes().join(' · ') : 'Toutes les alertes, sans filtre') + '</span></span>' + icon('chevron') + '</button></section>' +
      '<section class="group"><h2 class="kicker group__label">Apparence</h2>' +
        '<div class="row"><span class="row__main">Mode ' + (state.dark || editorial() ? 'sombre' : 'clair') + '</span>' +
        '<button class="switch" role="switch" data-action="theme" aria-checked="' + state.dark + '" aria-label="Mode sombre"></button></div></section>' +
      '<section class="group"><h2 class="kicker group__label">Compte / Données</h2>' +
        '<button class="row" data-action="reset"><span class="row__main">Réinitialiser les préférences</span>' + icon('chevron') + '</button></section>' +
      '<section class="group"><h2 class="kicker group__label">À propos</h2>' +
        '<div class="row"><span class="row__main">Version</span><span class="row__sub" style="margin:0">1.0.0</span></div>' +
        '<button class="row" data-action="about"><span class="row__main">À propos de Sentia</span>' + icon('chevron') + '</button></section>' +
      '<p class="fineprint">Contenu fictif présenté à titre de démonstration. Sentia ne fournit aucun conseil en investissement.</p>';
  }

  function tabbar() {
    const unread = nbNonLues();
    const tab = (route, ic, label, badge, extra) =>
      '<button class="tab' + (extra ? ' tab--extra' : '') + '" data-action="route" data-route="' + route + '"' + (state.route === route ? ' aria-current="page"' : '') + '>' +
      icon(ic) + '<span class="tab__label">' + label + '</span>' + (badge ? '<span class="tab__badge">' + badge + '<span class="sr-only"> non lues</span></span>' : '') + '</button>';
    return tab('home', 'home', 'Fil') + tab('notifs', 'bell', 'Alertes', unread) +
      '<button class="tab tab--plus" data-action="proposer">' + icon('plus') + '<span class="tab__label">Proposer</span></button>' +
      tab('settings', 'sliders', 'Paramètres');
  }

  /* 5. CALQUES ------------------------------------------------------------ */
  function detailHtml(n) {
    const saved = state.saved.indexOf(n.id) > -1;
    return '<div class="sheet-full" role="dialog" aria-modal="true" aria-label="' + n.title + '">' +
      (editorial() ? '<button class="lecture__grip" data-action="close" aria-label="Fermer"><span></span></button>' : '') +
      '<div class="sheet-full__bar"><button class="trust" data-action="fiabilite"><b>' + n.trust + ' %</b> de fiabilité' + icon('info') +
        '<span class="sr-only"> : comment ce score est calculé</span></button>' +
        '<span style="display:flex">' +
          '<button class="icon-btn" data-action="save" data-id="' + n.id + '" aria-pressed="' + saved + '" aria-label="' + (saved ? 'Retirer des favoris' : 'Enregistrer') + '">' + icon('bookmark') + '</button>' +
          '<button class="icon-btn" data-action="close" aria-label="Fermer">' + icon('close') + '</button></span></div>' +
      '<div class="sheet-full__body">' +
        (editorial() ?
          '<h2 class="lecture__titre">' + n.title + '</h2>' +
          
          '<div class="lecture__ligne lecture__ligne--gras"><span>Fait :</span><p>' + n.fait + '</p></div>' +
          '<div class="lecture__ligne"><span>Impact :</span><p>' + n.impact + '</p></div>' +
          '<div class="lecture__ligne"><span>Analyse :</span><div>' + n.analysis.map((p) => '<p>' + p + '</p>').join('') + '</div></div>' +
          '<div class="lecture__ligne lecture__ligne--source"><span>Source :</span><div><p><a href="#" data-action="source">' + n.source + '</a></p><p>' + n.date + '</p></div></div>'
        : '') +
        (editorial() ? '<div hidden>' : '') +
        '<div class="detail__head"><div><span class="kicker">' + n.cats[0] + ' · ' + n.company + '</span>' +
          '<h2 class="detail__title">' + n.title + '</h2><p class="detail__stand">' + n.lead + '</p></div>' +
          '<div class="detail__quote">' + delta(n.change) + '<span class="detail__ticker">' + n.ticker + '</span></div></div>' +
        '<div class="brief"><div class="brief__row"><span class="kicker">Le fait</span><p>' + n.fait + '</p></div>' +
          '<div class="brief__row"><span class="kicker">L’impact</span><p>' + n.impact + '</p></div></div>' +
        '<div class="analysis"><h3>Analyse Sentia</h3>' + n.analysis.map((p) => '<p>' + p + '</p>').join('') + '</div>' +
        '<p class="source">Source : <a href="#" data-action="source">' + n.source + '</a> · ' + n.date + '</p>' +
        (editorial() ? '</div>' : '') +
      '</div>' +
      '<div class="sheet-full__foot"><button class="btn" data-action="broker">Voir les courtiers</button></div></div>';
  }

  function brokerHtml() {
    const b = (name) => '<button class="broker" data-action="external" data-broker="' + name + '"><span><span class="broker__name">' + name + '</span><span class="broker__cta">Ouvrir ' + name + '</span></span>' + icon('external') + '</button>';
    return '<div class="sheet" role="dialog" aria-modal="true" aria-label="Choix du courtier"><div class="sheet__grip"></div>' +
      '<h2 class="sheet__title">Continuer avec un courtier</h2>' +
      '<p class="sheet__lead">Vous allez quitter Sentia pour accéder à un service de courtage externe.</p>' +
      b('Yuh') + b('Swissquote') + '<button class="sheet__cancel" data-action="sheet-close">Annuler</button></div>';
  }

  function resetHtml() {
    return '<div class="sheet" role="alertdialog" aria-modal="true" aria-label="Réinitialiser les préférences"><div class="sheet__grip"></div>' +
      '<h2 class="sheet__title">Réinitialiser les préférences ?</h2>' +
      '<p class="sheet__lead">Vos catégories et vos favoris seront effacés. Cette action est immédiate.</p>' +
      '<button class="btn" data-action="reset-do">Réinitialiser</button>' +
      '<button class="sheet__cancel" data-action="sheet-close">Annuler</button></div>';
  }

  // Le score de fiabilité expliqué : ce qu'il mesure, en trois points
  function fiabiliteHtml() {
    return '<div class="sheet" role="dialog" aria-modal="true" aria-label="Le score de fiabilité"><div class="sheet__grip"></div>' +
      '<h2 class="sheet__title">Le score de fiabilité</h2>' +
      '<p class="sheet__lead">Il indique à quel point vous pouvez vous fier à une actualité. Trois points comptent :</p>' +
      '<ul class="sheet__liste">' +
        '<li><strong>La source.</strong> Un communiqué officiel compte plus qu’un article de presse.</li>' +
        '<li><strong>Le recoupement.</strong> D’autres sources confirment la même information.</li>' +
        '<li><strong>La fraîcheur.</strong> Les chiffres datent de moins de 24 heures.</li></ul>' +
      '<p class="sheet__lead">Dans cette démonstration, les scores sont fictifs.</p>' +
      '<button class="btn btn--ghost" data-action="sheet-close">Fermer</button></div>';
  }

  function aboutHtml() {
    return '<div class="sheet" role="dialog" aria-modal="true" aria-label="À propos"><div class="sheet__grip"></div>' +
      '<h2 class="sheet__title">À propos de Sentia</h2>' +
      '<p class="sheet__lead">L’actualité financière suisse, analysée simplement : chaque information est résumée en Fait, Impact et Analyse. Les contenus de cette maquette sont fictifs.</p>' +
      '<button class="btn btn--ghost" data-action="sheet-close">Fermer</button></div>';
  }

  // Formulaire « Proposer une actualité » (écran 3 du brief) : validé en JavaScript,
  // les erreurs s'écrivent dans la zone #erreurs, jamais dans une fenêtre alert.
  // Pastille blanche avec le logo en couleurs d'origine (ou les initiales)
  function logoPuce(n) {
    return '<span class="form__logo" aria-hidden="true">' + (n.image ? '<img src="' + logo(n) + '" alt="" width="22" height="22">' : '<span>' + n.mono + '</span>') + '</span>';
  }
  function proposerHtml() {
    const noms = NEWS.map((n) => n.company).filter((c, i, t) => t.indexOf(c) === i).sort((x, y) => x.localeCompare(y, 'fr'));
    const societes = noms.map((c) => {
      const n = NEWS.find((x) => x.company === c);
      return '<li role="option" aria-selected="false"><button type="button" class="liste__option" data-societe="' + c + '">' + logoPuce(n) + '<span>' + c + '</span></button></li>';
    }).join('');
    const secteurs = CATEGORIES.map((c) => '<option value="' + c.key + '">' + c.label.replace(' & Économie', '') + '</option>').join('');
    return '<div class="sheet sheet--page" role="dialog" aria-modal="true" aria-label="Proposer une actualité">' +
      '<button class="icon-btn page__retour" type="button" data-action="sheet-close" aria-label="Fermer">' + icon('close') + '</button>' +
      '<h2 class="sheet__title">Proposer une actualité</h2>' +
      '<form id="form-proposer" class="form" novalidate>' +
        '<div class="form__duo">' +
          '<div><label for="champ-secteur">Sujet</label>' +
          '<select id="champ-secteur" name="secteur" aria-describedby="erreurs"><option value="">Choisir</option>' + secteurs + '</select>' +
          '</div><div><label for="champ-impact">Impact</label>' +
          '<select id="champ-impact" name="impact" aria-describedby="erreurs"><option value="">Choisir</option><option value="hausse">Hausse</option><option value="baisse">Baisse</option><option value="stable">Stable</option></select>' +
          '</div></div>' +
        '<label for="champ-societe">Entreprise concernée</label>' +
        '<div class="liste" id="liste-societe">' +
          '<button type="button" id="champ-societe" class="liste__bouton" value="" aria-haspopup="listbox" aria-expanded="false" aria-describedby="erreurs"><span class="liste__texte">Choisir une entreprise</span></button>' +
          '<ul class="liste__choix" role="listbox" aria-label="Entreprise concernée" hidden>' + societes + '</ul></div>' +
        '<label for="champ-titre">Titre (38 caractères au plus)</label>' +
        '<input id="champ-titre" name="titre" type="text" aria-describedby="erreurs">' +
        '<label for="champ-valeur">Variation en %</label>' +
        '<div class="form__bloc">' +
          '<div class="form__ligne">' +
          '<input id="champ-valeur" name="valeur" type="text" inputmode="decimal" autocomplete="off" value="0" aria-describedby="erreurs"></div>' +
          '<input id="champ-pourcent" name="pourcent" type="range" min="-20" max="20" step="0.5" value="0" aria-label="Variation, curseur">' +
          '<div class="form__traits" aria-hidden="true"></div>' +
          '<div class="form__echelle" aria-hidden="true"><span>−20</span><span>−10</span><span>0</span><span>+10</span><span>+20</span></div>' +
        '</div>' +
        '<label for="champ-contenu">Contenu (10 à 500 caractères)</label>' +
        '<textarea id="champ-contenu" name="contenu" rows="6" aria-describedby="erreurs"></textarea>' +
        '<label for="champ-source">Source</label>' +
        '<input id="champ-source" name="source" type="text" aria-describedby="erreurs">' +
        '<div id="erreurs" role="alert" tabindex="-1"></div>' +
        '<button class="btn" type="submit">Envoyer</button>' +
        '<button class="btn btn--ghost" type="button" data-action="sheet-close">Annuler</button>' +
      '</form></div>';
  }

  // Les règles : chacune a son propre message, écrit dans la zone #erreurs
  function verifierProposition(v) {
    const e = [];
    if (v.titre === '') e.push({ champ: 'champ-titre', texte: 'Écrivez un titre.' });
    else if (v.titre.length < 8) e.push({ champ: 'champ-titre', texte: 'Le titre est trop court : 8 caractères au moins (il en a ' + v.titre.length + ').' });
    else if (v.titre.length > 38) e.push({ champ: 'champ-titre', texte: 'Le titre est trop long : 38 caractères au plus (il en a ' + v.titre.length + ').' });
    if (v.societe === '') e.push({ champ: 'champ-societe', texte: 'Choisissez l’entreprise concernée.' });
    if (v.secteur === '') e.push({ champ: 'champ-secteur', texte: 'Choisissez un sujet.' });
    if (v.impact === '') e.push({ champ: 'champ-impact', texte: 'Choisissez un impact : hausse, baisse ou stable.' });
    const variation = Number(v.valeur.replace(',', '.').replace('−', '-'));
    if (v.valeur === '') e.push({ champ: 'champ-valeur', texte: 'Écrivez la variation en pourcents, par exemple 1,5 ou −0,8.' });
    else if (isNaN(variation)) e.push({ champ: 'champ-valeur', texte: 'La variation doit être un nombre, par exemple 1,5 ou −0,8.' });
    else if (variation < -20 || variation > 20) e.push({ champ: 'champ-valeur', texte: 'La variation doit être comprise entre −20 et +20 %.' });
    else {
    if (v.impact === 'hausse' && variation <= 0) e.push({ champ: 'champ-valeur', texte: 'Pour une hausse, poussez le curseur vers le plus (au-dessus de 0).' });
    if (v.impact === 'baisse' && variation >= 0) e.push({ champ: 'champ-valeur', texte: 'Pour une baisse, poussez le curseur vers le moins (sous 0).' });
    if (v.impact === 'stable' && variation !== 0) e.push({ champ: 'champ-valeur', texte: 'Pour un impact stable, remettez le curseur à 0.' });
    }
    if (v.contenu === '') e.push({ champ: 'champ-contenu', texte: 'Écrivez le contenu de l’actualité.' });
    else if (v.contenu.length < 10) e.push({ champ: 'champ-contenu', texte: 'Le contenu est trop court : 10 caractères au moins (il en a ' + v.contenu.length + ').' });
    else if (v.contenu.length > 500) e.push({ champ: 'champ-contenu', texte: 'Le contenu est trop long : 500 caractères au plus (il en a ' + v.contenu.length + ').' });
    if (v.source === '') e.push({ champ: 'champ-source', texte: 'Indiquez la source.' });
    else if (v.source.length < 3) e.push({ champ: 'champ-source', texte: 'La source est trop courte : 3 caractères au moins.' });
    return e;
  }

  function dots(step) { return '<div class="dots" aria-hidden="true">' + [0, 1, 2].map((i) => '<span' + (i === step ? ' aria-current="true"' : '') + '></span>').join('') + '</div>'; }

  function onboardingHtml(step) {
    let body, foot;
    if (step === 0) {
      body = '<span class="kicker">Bienvenue</span><h2 class="onb__title">Bienvenue sur Sentia</h2><div class="onb__rule"></div>' +
        '<p class="onb__lead">L’actualité financière suisse, analysée simplement.</p>' +
        '<p class="sheet__lead" style="margin-top:1.25rem">Sentia transforme les actualités financières en synthèses rapides pour vous aider à comprendre l’essentiel.</p>';
      foot = '<button class="btn" data-action="onb-next">Continuer →</button>' +
        '<button class="sheet__cancel" data-action="onb-passer">Passer l’introduction</button>';
    } else if (step === 1) {
      body = '<span class="kicker">Le principe</span><h2 class="onb__title">Comment fonctionne Sentia ?</h2><div class="onb__rule"></div>' +
        '<p class="sheet__lead">Chaque actualité est synthétisée en trois niveaux pour comprendre rapidement ce qui compte.</p>' +
        '<div class="onb__lignes">' +
          '<div class="lecture__ligne"><span>Fait :</span><p>Novartis relève ses prévisions annuelles.</p></div>' +
          '<div class="lecture__ligne"><span>Impact :</span><p>Le titre progresse après l’annonce.</p></div>' +
          '<div class="lecture__ligne"><span>Analyse :</span><p>Ce que cela change, en quelques lignes.</p></div></div>';
      foot = '<button class="btn" data-action="onb-next">Configurer mon fil →</button>' +
        '<button class="sheet__cancel" data-action="onb-prev">Retour</button>';
    } else {
      body = '<span class="kicker">Votre fil</span><h2 class="onb__title">Personnalisez votre fil</h2><div class="onb__rule"></div>' +
        '<p class="sheet__lead">Quels marchés et secteurs souhaitez-vous suivre ?</p><div class="checks" role="group">' +
        CATEGORIES.map((c) => '<button class="check" role="checkbox" data-action="pref" data-key="' + c.key + '" aria-checked="' + (draftPrefs.indexOf(c.key) > -1) + '">' +
          '<span class="check__box">' + icon('check') + '</span>' + c.label + '</button>').join('') + '</div>' +
        '<button class="link-btn" data-action="pref-all">Tout sélectionner</button>';
      // Depuis les paramètres, on modifie un fil qui existe déjà : « Enregistrer » et « Annuler »
      const desactive = draftPrefs.length ? '' : ' disabled';
      foot = state.editionPrefs
        ? '<button class="btn" data-action="onb-done"' + desactive + '>Enregistrer</button>' +
          '<button class="sheet__cancel" data-action="onb-annuler">Annuler</button>'
        : '<button class="btn" data-action="onb-done"' + desactive + '>Créer mon fil →</button>' +
          '<button class="sheet__cancel" data-action="onb-prev">Retour</button>';
    }
    return '<div class="onb" role="dialog" aria-modal="true" aria-label="Bienvenue"><div class="onb__body">' + body + '</div><div class="onb__foot">' + foot + dots(step) + '</div></div>';
  }

  function splashHtml() {
    return logoMark().replace('class="brand__mark"', 'style="width:104px;height:auto"') +
      '<div class="splash__brand">Sentia</div><div class="splash__tag">L’actualité financière suisse</div>' +
      '<div class="splash__status"><p>Chargement des actualités…</p><div class="progress"><i></i></div></div>';
  }

  /* Messages de confirmation (toast) ---------------------------------------
     Un seul message à la fois, annoncé aux lecteurs d'écran (role="status").
     Un bouton optionnel permet d'annuler l'action qui vient d'être faite. */
  let toastTimer = null;
  function showToast(texte, libelleAction, surAction) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = '';
    const msg = document.createElement('span');
    msg.textContent = texte;
    toast.appendChild(msg);
    if (libelleAction && surAction) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast__action';
      b.textContent = libelleAction;
      b.addEventListener('click', () => { surAction(); masquerToast(); });
      toast.appendChild(b);
    }
    toast.hidden = false;
    toast.classList.remove('toast--out');
    restartAnim(toast, 'toast--in', 450);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(masquerToast, 4500);
  }
  function masquerToast() {
    const toast = document.getElementById('toast');
    if (!toast || toast.hidden) return;
    clearTimeout(toastTimer);
    toast.classList.add('toast--out');
    setTimeout(() => { toast.hidden = true; toast.classList.remove('toast--out'); }, reduceMotion ? 0 : 220);
  }

  // Ouvrir une alerte la marque comme lue (le compteur baisse)
  function marquerLue(id) {
    const n = byId(id);
    if (!n || !n.unread) return;
    n.unread = false;
    const lues = store.get('read', []);
    lues.push(id);
    store.set('read', lues);
    majBadge();
  }

  /* Micro-animations : petits utilitaires ----------------------------------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastRoute = null;      // pour n'animer l'entrée que lors d'un changement d'écran
  let prevOnb = null;        // pour ne pas rejouer l'entrée de la carte d'onboarding à chaque étape

  // Rejoue une animation CSS en ajoutant puis retirant une classe
  function restartAnim(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;                      // force le navigateur à relancer l'animation
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms || 800);
  }

  // Ferme un calque avec une animation de sortie, puis applique le changement d'état
  function closeLayer(id, done) {
    const layer = $(id);
    if (reduceMotion || layer.hidden || layer.classList.contains('is-closing')) { done(); return; }
    layer.classList.add('is-closing');
    setTimeout(() => { layer.classList.remove('is-closing'); done(); }, 210);
  }

  // Transition partagée (carte ⇄ fiche) : disponible sur Chrome, Edge et Safari récents
  function canMorph() { return !reduceMotion && typeof document.startViewTransition === 'function'; }

  function morph(update, apres) {
    const racine = document.documentElement;
    racine.classList.add('vt-active');                 // coupe les animations CSS d'entrée pendant la transition
    const vt = document.startViewTransition(update);
    vt.finished.finally(() => { racine.classList.remove('vt-active'); if (apres) apres(); });
  }

  // Change seulement la liste de résultats (filtre, recherche) : le focus et les onglets restent en place
  function swapFeed(animate) {
    const r = $('results');
    if (!r) return;
    r.innerHTML = state.route === 'search' ? resultsSearch() : resultsHome();
    if (animate) restartAnim(r, 'results--swap', 600);
  }

  // Compteur d'alertes non lues sur l'onglet (suit les lectures en direct)
  function majBadge() {
    const onglet = document.querySelector('#tabs .tab[data-route="notifs"]');
    if (!onglet) return;
    const nb = nbNonLues();
    let badge = onglet.querySelector('.tab__badge');
    if (!nb) { if (badge) badge.remove(); return; }
    if (!badge) { badge = document.createElement('span'); badge.className = 'tab__badge'; onglet.appendChild(badge); }
    badge.innerHTML = nb + '<span class="sr-only"> non lues</span>';
  }

  /* Rendu global */
  function render() {
    document.documentElement.dataset.theme = state.dark ? 'dark' : 'light';
    document.documentElement.dataset.route = state.route;
    document.documentElement.classList.remove('is-scrolled');
    $('masthead').innerHTML = masthead();

    // Barre d'onglets : créée une seule fois, ensuite on déplace l'indicateur (il glisse)
    const tabs = $('tabs');
    if (!tabs.children.length) tabs.innerHTML = tabbar();
    tabs.querySelectorAll('.tab').forEach((b) => {
      if (b.dataset.route === state.route) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    majBadge();
    const slot = { home: 0, notifs: 1, settings: 2 }[state.route];
    const indicator = $('tab-indicator');
    indicator.style.opacity = slot === undefined ? '0' : '1';
    indicator.style.transform = 'translateX(' + (slot || 0) * 100 + '%)';

    const views = { home: viewHome, search: viewSearch, watchlist: viewWatchlist, notifs: viewNotifs, settings: viewSettings };
    $('view').innerHTML = state.chargement === 'en-cours' ? viewChargement()
      : state.chargement ? viewErreur()
      : views[state.route]();
    if (state.route !== lastRoute) {          // nouvel écran : entrée en cascade
      $('view').scrollTop = 0;
      restartAnim($('view'), 'view--enter', 900);
      lastRoute = state.route;
    }

    const det = $('layer-detail'), sh = $('layer-sheet'), ob = $('layer-onboarding');
    if (state.detail && !byId(state.detail)) state.detail = null;   // fiche inconnue (données pas encore chargées)
    det.hidden = !state.detail;
    det.innerHTML = state.detail ? detailHtml(byId(state.detail)) : '';
    det.classList.toggle('layer--detail-open', !!state.detail);
    sh.hidden = !state.sheet;
    sh.innerHTML = state.sheet === 'broker' ? brokerHtml() : state.sheet === 'about' ? aboutHtml() : state.sheet === 'reset' ? resetHtml()
      : state.sheet === 'fiabilite' ? fiabiliteHtml() : state.sheet === 'proposer' ? proposerHtml() : '';
    
    ob.hidden = state.onboarding === null;
    ob.classList.toggle('onb-static', prevOnb !== null && state.onboarding !== null);   // étape suivante : seul le contenu glisse
    ob.innerHTML = state.onboarding === null ? '' : onboardingHtml(state.onboarding);
    prevOnb = state.onboarding;
  }

  /* 6. ACTIONS (délégation d'événements) ---------------------------------- */
  function toggle(list, v) { const i = list.indexOf(v); if (i > -1) list.splice(i, 1); else list.push(v); }

  const actions = {
    route(t) { state.route = t.dataset.route; state.detail = null; state.sheet = null; if (state.route !== 'search') state.query = ''; render(); if (state.route === 'search') { const q = $('q'); q && q.focus(); } },
    // Le logo ramène en haut de l'accueil (glisse doucement si on y est déjà)
    logo() {
      const dejaAccueil = state.route === 'home' && !state.detail && !state.sheet && state.onboarding === null;
      if (dejaAccueil) { $('view').scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); return; }
      state.route = 'home'; state.query = ''; state.detail = null; state.sheet = null;
      render();
    },
    filter(t) {
      state.filter = t.dataset.filter;
      document.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === state.filter)));
      swapFeed(true);
    },
    // Ouverture : la carte « devient » la fiche (View Transitions API, sinon simple glissement)
    open(t) {
      const id = t.dataset.id;
      marquerLue(id);
      const carte = t.closest('.card') || t;
      if (!canMorph()) { state.detail = id; render(); return; }
      carte.style.viewTransitionName = 'carte-fiche';
      morph(() => {
        carte.style.viewTransitionName = '';
        state.detail = id;
        render();
        const fiche = document.querySelector('#layer-detail .sheet-full');
        if (fiche) fiche.style.viewTransitionName = 'carte-fiche';
      }, () => { const f = document.querySelector('#layer-detail .sheet-full'); if (f) f.style.viewTransitionName = ''; });
    },
    // Fermeture : la fiche « redevient » la carte
    close() {
      const id = state.detail;
      const fiche = document.querySelector('#layer-detail .sheet-full');
      const carteAvant = document.querySelector('#view .card[data-id="' + id + '"]');
      if (canMorph() && fiche && carteAvant && !state.sheet) {
        fiche.style.viewTransitionName = 'carte-fiche';
        morph(() => {
          fiche.style.viewTransitionName = '';
          state.detail = null;
          state.sheet = null;
          render();
          const carte = document.querySelector('#view .card[data-id="' + id + '"]');
          if (carte) carte.style.viewTransitionName = 'carte-fiche';
        }, () => { const c = document.querySelector('#view .card[data-id="' + id + '"]'); if (c) c.style.viewTransitionName = ''; });
        return;
      }
      if (state.sheet) closeLayer('layer-sheet', () => {});
      closeLayer('layer-detail', () => { state.detail = null; state.sheet = null; render(); });
    },
    save(t) {
      toggle(state.saved, t.dataset.id);
      store.set('saved', state.saved);
      const on = state.saved.indexOf(t.dataset.id) > -1;
      t.setAttribute('aria-pressed', String(on));
      t.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Enregistrer');
      restartAnim(t, 'is-pop', 500);
      showToast(on ? 'Ajouté aux favoris' : 'Retiré des favoris', 'Annuler', () => {
        const id = t.dataset.id;
        toggle(state.saved, id);
        store.set('saved', state.saved);
        const bouton = document.querySelector('[data-action="save"][data-id="' + id + '"]');
        if (bouton) {
          const actif = state.saved.indexOf(id) > -1;
          bouton.setAttribute('aria-pressed', String(actif));
          bouton.setAttribute('aria-label', actif ? 'Retirer des favoris' : 'Enregistrer');
        }
      });
    },
    broker() { state.sheet = 'broker'; render(); },
    about() { state.sheet = 'about'; render(); },
    proposer() { state.sheet = 'proposer'; render(); const c = $('champ-titre'); if (c) c.focus(); },
    'sheet-close'() { closeLayer('layer-sheet', () => { state.sheet = null; render(); }); },
    external(t) {                                         // maquette : pas de redirection réelle, mais on le dit
      closeLayer('layer-sheet', () => { state.sheet = null; render(); showToast('Démonstration : redirection vers ' + t.dataset.broker); });
    },
    source(t, e) { e.preventDefault(); showToast('Démonstration : la source officielle s’ouvrirait ici.'); },
    theme(t) {
      state.dark = !state.dark;
      store.set('dark', state.dark);
      const racine = document.documentElement;
      racine.classList.add('theme-fade');                      // fondu des couleurs
      racine.dataset.theme = state.dark ? 'dark' : 'light';
      t.setAttribute('aria-checked', String(state.dark));
      t.closest('.row').querySelector('.row__main').textContent = 'Mode ' + (state.dark ? 'sombre' : 'clair');
      setTimeout(() => racine.classList.remove('theme-fade'), 400);
    },
    // Panneau de contrôle (ordinateur) : rejouer l'introduction sans effacer les données
    'demo-intro'() { state.route = 'home'; state.detail = null; state.sheet = null; state.editionPrefs = false; draftPrefs = state.prefs.slice(); state.onboarding = 0; render(); },
    'demo-splash'() {
      const sp = $('splash'); sp.innerHTML = splashHtml(); sp.hidden = false;
      setTimeout(() => { sp.classList.add('splash--out'); setTimeout(() => { sp.hidden = true; sp.classList.remove('splash--out'); }, reduceMotion ? 0 : 450); }, 1700);
    },
    'demo-theme'() {
      state.dark = !state.dark; store.set('dark', state.dark);
      const racine = document.documentElement;
      racine.classList.add('theme-fade'); racine.dataset.theme = state.dark ? 'dark' : 'light';
      setTimeout(() => racine.classList.remove('theme-fade'), 400);
      if (state.route === 'settings') render();
    },
    chip(t) { toggle(state.notifChips, t.dataset.chip); render(); },
    prefs() { draftPrefs = state.prefs.slice(); state.editionPrefs = true; state.onboarding = 2; render(); },
    fiabilite() { state.sheet = 'fiabilite'; render(); },
    'onb-prev'() { state.onboarding -= 1; render(); },
    'onb-passer'() { state.onboarding = 2; render(); },
    'onb-annuler'() { state.editionPrefs = false; state.onboarding = null; render(); },
    reset() { state.sheet = 'reset'; render(); },        // demande confirmation avant d'effacer
    'reset-do'() {
      closeLayer('layer-sheet', () => {
        state.sheet = null;
        state.prefs = ['SMI', 'Banque', 'Tech']; state.saved = [];
        store.set('prefs', state.prefs); store.set('saved', []); store.set('onboarded', false);
        state.onboarding = 0; draftPrefs = state.prefs.slice();
        render();
      });
    },
    recharger() { charger(); },
    'clear-search'() { state.query = ''; const q = $('q'); if (q) q.value = ''; swapFeed(true); },
    'chips-clear'() { state.notifChips = []; render(); },
    'onb-next'() { state.onboarding += 1; render(); },
    pref(t) {
      toggle(draftPrefs, t.dataset.key);
      t.setAttribute('aria-checked', String(draftPrefs.indexOf(t.dataset.key) > -1));
      const cta = document.querySelector('[data-action="onb-done"]');
      if (cta) cta.disabled = !draftPrefs.length;
    },
    'pref-all'() {
      draftPrefs = CATEGORIES.map((c) => c.key);
      document.querySelectorAll('.check').forEach((b) => b.setAttribute('aria-checked', 'true'));
      const cta = document.querySelector('[data-action="onb-done"]');
      if (cta) cta.disabled = false;
    },
    'onb-done'() {
      const edition = state.editionPrefs;
      state.prefs = draftPrefs.slice(); store.set('prefs', state.prefs); store.set('onboarded', true);
      state.onboarding = null; state.editionPrefs = false; state.filter = 'Pour vous';
      render();
      if (edition) showToast('Vos catégories sont enregistrées.');
    }
  };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]');
    if (t && actions[t.dataset.action]) actions[t.dataset.action](t, e);
  });
  // Curseur et champ chiffré sont liés : l'un déplace l'autre
  document.addEventListener('input', (e) => {
    if (e.target.id === 'champ-pourcent') {
      const n = Number(e.target.value);
      $('champ-valeur').value = (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1).replace('.', ',').replace(',0', '');
    } else if (e.target.id === 'champ-valeur') {
      const n = Number(e.target.value.replace(',', '.').replace('−', '-'));
      if (!isNaN(n) && e.target.value.trim() !== '') $('champ-pourcent').value = Math.max(-20, Math.min(20, n));
    }
  });
  // Liste d'entreprises avec logos (un <select> natif ne peut pas afficher d'images)
  function fermerListe() {
    const l = document.querySelector('.liste__choix'), b = $('champ-societe');
    if (l) l.hidden = true;
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  document.addEventListener('click', (e) => {
    const bouton = e.target.closest('#champ-societe'), option = e.target.closest('.liste__option');
    if (bouton) {
      const l = document.querySelector('.liste__choix');
      l.hidden = !l.hidden;
      bouton.setAttribute('aria-expanded', String(!l.hidden));
    } else if (option) {
      const n = NEWS.find((x) => x.company === option.dataset.societe), b = $('champ-societe');
      b.value = n.company;
      b.innerHTML = logoPuce(n) + '<span class="liste__texte">' + n.company + '</span>';
      b.removeAttribute('aria-invalid');
      document.querySelectorAll('.liste__choix [role=option]').forEach((li) => li.setAttribute('aria-selected', String(li.firstChild === option)));
      fermerListe();
      b.focus();
    } else if (!e.target.closest('.liste')) fermerListe();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.liste__choix:not([hidden])')) { e.stopPropagation(); fermerListe(); } }, true);

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'form-proposer') return;
    e.preventDefault();
    const v = {
      titre: $('champ-titre').value.trim(), societe: $('champ-societe').value, secteur: $('champ-secteur').value, impact: $('champ-impact').value,
      valeur: $('champ-valeur').value.trim(), source: $('champ-source').value.trim(), contenu: $('champ-contenu').value.trim()
    };
    const erreurs = verifierProposition(v);
    const zone = $('erreurs');
    e.target.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
    if (erreurs.length) {
      zone.innerHTML = '<ul>' + erreurs.map((x) => '<li>' + x.texte + '</li>').join('') + '</ul>';
      erreurs.forEach((x) => $(x.champ).setAttribute('aria-invalid', 'true'));
      $(erreurs[0].champ).focus();                       // le focus va au premier champ à corriger
      return;
    }
    zone.textContent = '';
    closeLayer('layer-sheet', () => { state.sheet = null; render(); showToast('Merci, « ' + v.titre + ' » est enregistrée. (Démonstration : elle n’est pas publiée.)'); });
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'q') {
      state.query = e.target.value;
      swapFeed(false);                          // seule la liste change : le champ garde le focus
    }
  });
  // La version change (Avant / Après) : on redessine l'écran
  // Le nom de la société tient toujours sur une ligne : on réduit la police (jusqu'à 10 px) s'il est trop long.
  // Si 10 px ne suffit pas, le nom repasse sur deux lignes plutôt que d'être coupé.
  function ajusterNoms() {
    document.querySelectorAll('.carte-fil__qui b').forEach((b) => {
      b.style.fontSize = ''; b.style.whiteSpace = '';
      let taille = parseFloat(getComputedStyle(b).fontSize);
      while (b.scrollWidth > b.clientWidth + 1 && taille > 10) { taille -= 0.5; b.style.fontSize = taille + 'px'; }
      if (b.scrollWidth > b.clientWidth + 1) b.style.whiteSpace = 'normal';
    });
  }
  let ajustagePrevu = false;
  function prevoirAjustage() {
    if (ajustagePrevu) return;
    ajustagePrevu = true;
    requestAnimationFrame(() => { ajustagePrevu = false; ajusterNoms(); });
  }
  new MutationObserver(prevoirAjustage).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', prevoirAjustage);
  if (window.ResizeObserver) new ResizeObserver(prevoirAjustage).observe($('view'));   // la largeur change (animation d'entrée, rotation…)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(prevoirAjustage);

  window.addEventListener('sentia:affichage', () => { if (!state.chargement) render(); });

  // Le geste « glisser vers le bas » demande la fermeture (le panneau est déjà sorti de l'écran)
  window.addEventListener('sentia:fermer', (e) => {
    if (e.detail === 'feuille') state.sheet = null; else { state.detail = null; state.sheet = null; }
    $('layer-detail').style.opacity = ''; $('layer-sheet').style.opacity = '';
    $('layer-detail').style.transition = ''; $('layer-sheet').style.transition = '';
    render();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (state.sheet) actions['sheet-close'](); else if (state.detail) actions.close(); }
  });

  /* 7. INIT --------------------------------------------------------------- */
  // Charge data.json et pilote les 4 états : chargement (squelettes), succès (fil),
  // vide (message dans le fil) et erreur (message + bouton « Réessayer »).
  function charger(ensuite) {
    state.chargement = 'en-cours';
    render();
    chargerActualites()
      .then((liste) => {
        NEWS = liste;
        store.get('read', []).forEach((id) => { const n = byId(id); if (n) n.unread = false; });   // alertes déjà lues
        state.chargement = null;
        lastRoute = null;                         // rejoue l'entrée en cascade des cartes
        if (ensuite) ensuite();
        render();
      })
      .catch((erreur) => {
        console.error('Détail technique :', erreur);
        state.chargement = location.protocol === 'file:' ? 'fichier' : erreur.name === 'AbortError' ? 'lent' : 'erreur';
        render();
      });
  }

  // ?screen=… permet d'ouvrir directement un écran (utilisé pour les captures)
  function boot() {
    // Structure fixe de la barre d'onglets : l'indicateur ne sera jamais recréé
    $('tabbar').innerHTML = '<span class="tab-indicator" id="tab-indicator" aria-hidden="true"></span><div class="tabbar__tabs" id="tabs"></div>';
    // Ombre sous l'en-tête dès que le fil défile
    $('view').addEventListener('scroll', () => $('masthead').classList.toggle('masthead--scrolled', $('view').scrollTop > 4), { passive: true });

    const screen = params.get('screen');
    if (screen) {
      const premier = () => NEWS[0] && NEWS[0].id;
      const s = { welcome: () => { state.onboarding = 0; }, how: () => { state.onboarding = 1; }, prefs: () => { state.onboarding = 2; },
        home: () => {}, search: () => { state.route = 'search'; state.query = state.query || 'nes'; },
        detail: () => { state.detail = premier(); }, broker: () => { state.detail = premier(); state.sheet = 'broker'; },
        watchlist: () => { state.route = 'watchlist'; state.saved = NEWS.slice(0, 3).filter((n, i) => i !== 1).map((n) => n.id); },
        notifs: () => { state.route = 'notifs'; state.notifChips = []; }, settings: () => { state.route = 'settings'; } };
      if (screen === 'splash') { $('splash').innerHTML = splashHtml(); $('splash').hidden = false; }
      charger(s[screen]);
      return;
    }
    charger();
    const sp = $('splash'); sp.innerHTML = splashHtml(); sp.hidden = false;
    setTimeout(() => {
      if (!state.onboarded) { state.onboarding = 0; render(); }
      sp.classList.add('splash--out');          // fondu de sortie, puis on retire le splash
      setTimeout(() => { sp.hidden = true; sp.classList.remove('splash--out'); }, reduceMotion ? 0 : 450);
    }, 1700);
  }
  boot();
})();

/* ==========================================================================
   COMPARATEUR AVANT / APRÈS
   Pose data-version="avant" ou "apres" sur <html> ; le CSS fait le reste.
   ?version=avant dans l'adresse ouvre directement la version « avant ».
   ========================================================================== */
(function () {
  'use strict';
  const racine = document.documentElement;
  const params = new URLSearchParams(location.search);
  const boutons = document.querySelectorAll('button[data-version]');

  function choisir(version) {
    racine.dataset.version = version;
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.version === version)));
    window.dispatchEvent(new CustomEvent('sentia:affichage'));
  }

  boutons.forEach((b) => b.addEventListener('click', () => choisir(b.dataset.version)));
  choisir(params.get('version') === 'avant' ? 'avant' : 'apres');
})();

/* ==========================================================================
   GESTE : GLISSER VERS LE BAS POUR FERMER (fiche détail et feuilles)
   Fonctionne au doigt et à la souris (Pointer Events). Les boutons de
   fermeture restent disponibles : le geste est un plus, pas une obligation.
   Zones de départ : barre du haut de la fiche, poignée et textes des feuilles.
   ========================================================================== */
(function () {
  'use strict';
  const SEUIL_DISTANCE = 110;      // px à dépasser pour fermer
  const SEUIL_VITESSE = 0.55;      // px/ms : un petit coup sec suffit aussi
  let drag = null;

  document.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const panneau = e.target.closest('.sheet-full, .sheet');
    if (!panneau || e.target.closest('button, a, input, [role="checkbox"], [role="switch"]')) return;
    if (panneau.classList.contains('sheet-full') && !e.target.closest('.sheet-full__bar')) return;   // fiche : seulement la barre du haut
    drag = { panneau, calque: panneau.parentElement, y0: e.clientY, t0: e.timeStamp, dy: 0, actif: false, id: e.pointerId };
  });

  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y0;
    if (!drag.actif) {
      if (dy < 6) return;                                   // ignore les micro-mouvements
      drag.actif = true;
      try { drag.panneau.setPointerCapture(e.pointerId); } catch (err) { /* pointeur synthétique : sans effet */ }
      drag.panneau.style.animation = 'none';
      drag.panneau.style.transition = 'none';
    }
    drag.dy = Math.max(0, dy);
    // Un léger effet élastique : plus on tire, plus la résistance augmente
    const y = drag.dy < 200 ? drag.dy : 200 + (drag.dy - 200) * 0.5;
    drag.panneau.style.transform = 'translateY(' + y + 'px)';
    drag.calque.style.opacity = String(Math.max(0.25, 1 - y / 500));
  });

  function relacher(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { panneau, calque, actif, dy, t0 } = drag;
    drag = null;
    if (!actif) return;
    const vitesse = dy / Math.max(1, e.timeStamp - t0);
    if (dy > SEUIL_DISTANCE || (dy > 40 && vitesse > SEUIL_VITESSE)) {   // 40 px minimum : un frôlement ne ferme pas
      // Ferme : le panneau finit sa course vers le bas (ease-in : il accélère en partant)
      panneau.style.transition = 'transform 240ms cubic-bezier(.4, 0, 1, 1)';
      panneau.style.transform = 'translateY(110%)';
      calque.style.transition = 'opacity 240ms cubic-bezier(.4, 0, 1, 1)';
      calque.style.opacity = '0';
      setTimeout(() => window.dispatchEvent(new CustomEvent('sentia:fermer', { detail: panneau.classList.contains('sheet-full') ? 'fiche' : 'feuille' })), 240);
    } else {
      // Revient : ease-out façon iOS (arrivée douce)
      panneau.style.transition = 'transform 380ms cubic-bezier(.32, .72, 0, 1)';
      panneau.style.transform = 'translateY(0)';
      calque.style.transition = 'opacity 380ms cubic-bezier(.32, .72, 0, 1)';
      calque.style.opacity = '1';
    }
  }
  document.addEventListener('pointerup', relacher);
  document.addEventListener('pointercancel', relacher);
})();

/* ==========================================================================
   LOGOS DES ACTIONS : bascule logo ↔ lettres selon que le fichier existe.
   Les événements load/error ne « remontent » pas : on les écoute en phase de capture.
   Ordre d'essai : logos/<id>.svg puis logos/<id>.png ; sinon lettres.
   ========================================================================== */
(function () {
  'use strict';
  document.addEventListener('load', (e) => {
    const img = e.target;
    if (img.classList && img.classList.contains('monogram__logo')) img.parentElement.classList.add('has-logo');
  }, true);

  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img.classList || !img.classList.contains('monogram__logo')) return;
    if (img.src.endsWith('.svg') && !img.dataset.png) {          // 2e essai : PNG
      img.dataset.png = '1';
      img.src = img.src.replace(/\.svg$/, '.png');
    }                                                             // sinon : les lettres restent visibles
  }, true);
})();
// Glisser à la souris (ordinateur) : carrousel « À la une » et barre de filtres défilent comme au doigt
(function () {
  let el = null, x0 = 0, s0 = 0, deplace = false;
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    el = e.target.closest && e.target.closest('.carrousel__piste, .filters');
    if (!el) return;
    x0 = e.clientX; s0 = el.scrollLeft; deplace = false;
  });
  document.addEventListener('pointermove', (e) => {
    if (!el) return;
    const dx = e.clientX - x0;
    if (!deplace && Math.abs(dx) > 5) { deplace = true; el.style.scrollSnapType = 'none'; el.classList.add('glisse'); }
    if (deplace) el.scrollLeft = s0 - dx;
  });
  function fin() {
    if (!el) return;
    const piste = el, avait = deplace;
    el = null;
    piste.classList.remove('glisse');
    if (avait) {
      piste.style.scrollSnapType = '';
      if (piste.classList.contains('carrousel__piste')) {    // on termine sur la carte la plus proche
        piste.scrollTo({ left: Math.round(piste.scrollLeft / piste.clientWidth) * piste.clientWidth, behavior: 'smooth' });
      }
    }
  }
  document.addEventListener('pointerup', fin);
  document.addEventListener('pointercancel', fin);
  // Un glissé ne doit pas ouvrir la carte sous la souris
  document.addEventListener('click', (e) => { if (deplace) { e.stopPropagation(); e.preventDefault(); deplace = false; } }, true);
})();

// Carrousel « À la une » : le point actif suit la carte visible
document.addEventListener('scroll', (e) => {
  const piste = e.target;
  if (!piste.classList || !piste.classList.contains('carrousel__piste')) return;
  const i = Math.round(piste.scrollLeft / piste.clientWidth);
  const points = piste.parentElement.querySelectorAll('.carrousel__points span');
  points.forEach((p, k) => p.classList.toggle('actif', k === i));
  // On ne reste jamais entre deux cartes : après le geste, la piste va à la carte la plus proche
  clearTimeout(piste._calage);
  piste._calage = setTimeout(() => {
    const cible = Math.round(piste.scrollLeft / piste.clientWidth) * piste.clientWidth;
    if (Math.abs(piste.scrollLeft - cible) > 1) piste.scrollTo({ left: cible, behavior: 'smooth' });
  }, 140);
}, true);

// Filtres : après un clic, la pastille active reste visible dans la barre qui défile
document.addEventListener('click', (e) => {
  if (!e.target.closest || !e.target.closest('.filter')) return;
  requestAnimationFrame(() => {
    const actif = document.querySelector('.filter[aria-pressed="true"]');
    if (actif) actif.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
  });
});


// Défilement : le haut se range, favoris et recherche passent dans la barre du bas
document.addEventListener('scroll', (e) => {
  const el = e.target;
  if (!el || el === document || !el.classList || el.classList.contains('carrousel__piste') || el.classList.contains('filters')) return;
  if (el.scrollHeight <= el.clientHeight) return;
  document.documentElement.classList.toggle('is-scrolled', el.scrollTop > 36);
}, true);
