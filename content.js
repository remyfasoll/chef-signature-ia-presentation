// Présentation interactive — Chef Signature IA (École Centrale de Lille)
// Construction narrative progressive en 4 actes (12 slides) :
// Acte 1 : L'idée de départ & le terrain -> Acte 2 : Recentrage & produit -> Acte 3 : Plan & chiffres -> Acte 4 : Crash-test & décision
window.DECK = {
  meta: {
    title: 'Chef Signature IA · École Centrale de Lille',
    targetSeconds: 900
  },

  timeline: {
    y: 955,
    events: [
      { id: 'e1',  x: 2560,  date: 'ÉTAPE 1', label: 'Vrai besoin' },
      { id: 'e2',  x: 4960,  date: 'ÉTAPE 2', label: 'Nouvelle cible' },
      { id: 'e3',  x: 7360,  date: 'ÉTAPE 3', label: 'Faille marché' },
      { id: 'e4',  x: 9760,  date: 'ÉTAPE 4', label: 'Le pivot + TTS' },
      { id: 'e5',  x: 12160, date: 'ÉTAPE 5', label: 'Démo produit' },
      { id: 'e6',  x: 14560, date: 'ÉTAPE 6', label: 'Feuille de route' },
      { id: 'e7',  x: 16960, date: 'ÉTAPE 7', label: 'Plan commercial' },
      { id: 'e8',  x: 19360, date: 'ÉTAPE 8', label: 'Modèle & formule' },
      { id: 'e9',  x: 21760, date: 'ÉTAPE 9', label: 'Crash-test 3 ans' },
      { id: 'e10', x: 24160, date: 'ÉTAPE 10', label: 'Test 6 sem. & risques' },
      { id: 'e11', x: 26560, date: 'DÉCISION', label: 'Verdict final' }
    ],
    eras: [
      { currency: 'dollar',  from: 1200,  to: 9760 },
      { currency: 'bitcoin', from: 9760,  to: 21760, style: 'solid' },
      { currency: 'bitcoin', from: 21760, to: 28000, style: 'dashed' }
    ]
  },

  slides: [
    // ── 1. ACTE 1 : LE POINT DE DÉPART (SANS SPOILER LA CONCLUSION)
    {
      id: 'intro', kind: 'intro', label: 'Départ · L\'idée initiale', event: null,
      anchor: [0, 0], minutes: 1.0,
      tips: 'Ne dévoilez pas la conclusion tout de suite ! Posez le point de départ du restaurateur et la question qui va guider toute la présentation.',
      elements: [
        { id: 'i-title', type: 'title', at: [110, 85], w: 1060,
          eyebrow: 'École Centrale de Lille · Management de l\'innovation',
          text: 'Chef Signature IA',
          sub: 'Comment transformer un prototype né en cuisine en une solution commerciale viable ?' },
        { id: 'i-photo', type: 'photo', at: [1230, 70], w: 560, h: 240, tilt: 1.5,
          src: 'img/bistro-salmon.jpg', caption: 'Point de départ : un prototype développé dans un restaurant bistronomique' },
        { id: 'i-ctx', type: 'card', at: [110, 480], w: 940,
          eyebrow: 'Le point de départ', title: 'Une idée issue du terrain, mais pas encore validée',
          body: 'Un restaurateur bistronomique a créé **Chef Signature IA** pour l\'aider à concevoir cartes et recettes, puis a expérimenté des briques **cave, inventaires et pilotage financier**. Son ambition : en faire un produit vendu aux petits indépendants, puis aux plus grands établissements ou multi-sites.', accent: 'ink' },
        { id: 'i-q', type: 'question', at: [1095, 480], w: 705, n: '?',
          text: 'Faut-il lancer ce produit tel quel, le transformer ou y renoncer ?',
          hint: 'Notre démarche : tester 5 questions clés (besoin, cible, concurrence, chiffres, risques) avant de trancher.' }
      ],
      beats: [
        { say: 'Bonjour à tous. Tout commence dans la cuisine d\'un restaurateur bistronomique qui a développé un premier prototype d\'agent IA, **Chef Signature IA**, pour l\'aider à concevoir ses cartes et ses recettes.',
          show: ['i-title', 'i-photo'], cam: { x: 960, y: 500, z: 1.02, r: 0 } },
        { say: 'En parallèle, il a testé des briques de gestion de cave, d\'inventaires et de suivi financier, avec l\'ambition de commercialiser l\'ensemble aux indépendants, puis à des établissements plus grands ou multi-sites.',
          show: ['i-ctx'], cam: { x: 760, y: 530, z: 1.04, r: 0 } },
        { say: 'Face à cette idée de départ, nous nous sommes posé une question simple : **faut-il la lancer telle quelle, la faire évoluer, ou s\'arrêter ?** Suivons étape par étape ce que notre enquête nous a conduits à décider.',
          show: ['i-q'], cam: { x: 960, y: 500, z: 1, r: 0 } }
      ]
    },

    // ── 2. ÉTAPE 1 : CONFRONTER L'IDÉE AU TERRAIN (LE VRAI BESOIN)
    {
      id: 'diagnostic', kind: 'event', label: 'Étape 1 · Le vrai besoin', event: 'e1',
      anchor: [2400, 0], minutes: 1.2,
      tips: 'Montrez le premier déclic du projet : en confrontant l\'idée aux faits, on découvre que le problème n°1 n\'est pas la créativité mais la marge et le temps.',
      elements: [
        { id: 'd-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 1 · Confronter l\'idée au marché français (2024–2026)',
          text: 'Premier constat : les chefs ne manquent pas d\'idées,\nils manquent de marge et de temps' },
        { id: 'd-k1', type: 'stat', at: [110, 265], w: 390,
          value: 3, prefix: '~', suffix: ' %', label: 'Résultat net moyen', sub: 'vs ~11 % en 2023 (Banque de France)', accent: 'red' },
        { id: 'd-k2', type: 'stat', at: [540, 265], w: 390,
          value: 40, prefix: '38–', suffix: '%', label: 'Coût matières premières', sub: 'Cible normale : 28–32 % (UMIH)', accent: 'orange' },
        { id: 'd-k3', type: 'stat', at: [970, 265], w: 390,
          value: 10, prefix: '~', suffix: 'k', label: 'Fermetures / an', sub: 'Secteur sous tension (Altares)', accent: 'red' },
        { id: 'd-photo', type: 'photo', at: [1410, 240], w: 390, h: 130, tilt: 1.5,
          src: 'img/bistro-kitchen.jpg', caption: '~200 000 postes recherchés en saison' },
        { id: 'd-q', type: 'quote', at: [110, 515], w: 940,
          text: 'L\'IA ne goûte pas : les restaurateurs acceptent l\'IA sur la gestion, mais refusent qu\'elle invente leurs recettes.',
          source: 'Études Lightspeed / Zenchef (2024–2026)' },
        { id: 'd-reg', type: 'card', at: [1100, 520], w: 700,
          eyebrow: 'Pression réglementaire', title: '14 allergènes INCO & Loi AGEC',
          body: 'Affichage exact des **14 allergènes** (responsabilité pénale) et objectif **−50 % de gaspillage** d\'ici 2030.', accent: 'blue' },
        { id: 'd-next', type: 'chip', at: [110, 720], w: 1690, tone: 'pos',
          text: 'CE QUE CELA CHANGE POUR LE PROJET : On ne vendra pas un générateur de recettes, mais un outil de rentabilité et de gain de temps' }
      ],
      beats: [
        { say: 'Première étape : confronter le prototype à la réalité de la restauration française. Les chiffres publics montrent une crise avant tout **financière et opérationnelle**.',
          rail: 'e1', show: ['d-title', 'd-k1', 'd-k2', 'd-k3', 'd-photo'], cam: { x: 960, y: 470, z: 0.98, r: 0 } },
        { say: 'Le résultat net moyen est tombé à **3 %**, les ingrédients pèsent **38 à 42 %** des ventes et **10 000 établissements** ferment par an. Côté IA, les études montrent que les chefs refusent qu\'elle invente leurs plats, alors qu\'ils sont sous pression sur les **14 allergènes** et le gaspillage.',
          show: ['d-q', 'd-reg'], cam: { x: 960, y: 540, z: 1.03, r: 0 } },
        { say: 'Première décision structurante : **le projet doit se recentrer sur la rentabilité et le gain de temps**, pas sur la création culinaire.',
          show: ['d-next'], cam: { x: 960, y: 530, z: 0.98, r: 0 } }
      ]
    },

    // ── 3. ÉTAPE 2 : AJUSTER LA CIBLE
    {
      id: 'marche', kind: 'event', label: 'Étape 2 · Élargir la cible', event: 'e2',
      anchor: [4800, 0], minutes: 1.0,
      tips: 'Deuxième évolution du projet : la bistronomie seule est trop petite, donc on élargit la cible pour que le projet puisse vivre.',
      elements: [
        { id: 'm-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 2 · Vérifier la taille de la cible en France',
          text: 'Deuxième constat : la bistronomie seule\nne suffit pas, nous élargissons la cible' },
        { id: 'm-s1', type: 'split', at: [110, 275], w: 620,
          value: 8, decimals: 0, label: 'Part des bistronomiques (~4–8k) sur 102k restaurants tradis',
          rest: 'Dont seulement 668 étoilés Michelin et ~430 Bib Gourmand' },
        { id: 'm-tbl', type: 'tablecard', at: [770, 275], w: 1030,
          title: 'Nouvelle priorisation des clients [Estimations]',
          headers: ['Type d\'établissement', 'Volume FR', 'Besoin & solvabilité', 'Décision retenue'],
          rows: [
            ['1. Gastronomique / Étoilé', '~700–1 500', 'Rejet de l\'IA en cuisine ; niche trop petite', '**Non retenu**'],
            ['2. Bistros & Cuisines de livraison', '~4–8k + livraisons', 'Cartes qui tournent souvent, manque de temps', '**Cible de départ (V1)**'],
            ['3. Brasseries & Traiteurs', '~25–40k', 'Forts volumes, pression marges (CA > 500 k€)', '**Cible prioritaire**'],
            ['4. Petits groupes & Franchises', '~3–5k entités', 'Uniformiser les fiches ; forte fidélité', '**Relais V2 / V3**']
          ] },
        { id: 'm-next', type: 'chip', at: [110, 665], w: 1690, tone: 'pos',
          text: 'ÉVOLUTION DU PROJET : Nous passons d\'une niche étroite (4–8k tables) à une cible élargie (30–50k établissements solvables)' }
      ],
      beats: [
        { say: 'Deuxième étape : à qui vendre cet outil ? Sur **102 000 restaurants traditionnels**, la bistronomie visée au départ ne représente que **4 000 à 8 000 établissements** — trop peu pour faire vivre un éditeur de logiciel.',
          rail: 'e2', show: ['m-title', 'm-s1'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: 'Nous faisons donc évoluer le projet en écartant la haute gastronomie et en ouvrant la cible aux **brasseries, traiteurs et cuisines de livraison**, puis aux **petits groupes et franchises** en V2/V3.',
          show: ['m-tbl', 'm-next'], cam: { x: 960, y: 500, z: 0.98, r: 0 } }
      ]
    },

    // ── 4. ÉTAPE 3 : TROUVER NOTRE PLACE FACE AUX CONCURRENTS
    {
      id: 'concurrence', kind: 'event', label: 'Étape 3 · Faille concurrents', event: 'e3',
      anchor: [7200, 0], minutes: 1.2,
      tips: 'Troisième évolution : en analysant ce qui existe déjà, on identifie la seule faille exploitable (la saisie initiale trop lourde).',
      elements: [
        { id: 'c-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 3 · Observer les solutions déjà en place',
          text: 'Troisième constat : le marché est occupé,\nmais presque tous butent sur la saisie manuelle' },
        { id: 'c-tbl', type: 'tablecard', at: [110, 270], w: 1120,
          title: 'Panorama des 4 familles d\'outils utilisés aujourd\'hui',
          headers: ['Acteurs existants', 'À quoi ils servent', 'Prix / mois', 'Point faible'],
          rows: [
            ['**Excel, ChatGPT, Claude, ChefGPT**', 'Calculs à la main ou idées de plats', '0 – 20 €', 'Aucun lien avec les vraies factures'],
            ['**Koust, Melba, Yokitup, Inpulse**', 'Fiches recettes, stocks, hygiène ou chaînes', '0 – 210 €', '**Saisie initiale très lourde**'],
            ['**Marge+, Coopeo, RestoPilot, Choco**', 'Scan factures IA ou commandes fournisseurs', '0 € / ~60–150 €', 'Concurrents directs, peu différenciés'],
            ['**Lightspeed, Zelty, Pennylane, Qonto**', 'Caisses enregistreuses et trésorerie', '30 – 150 €+', 'Ne descendent pas au coût du plat']
          ] },
        { id: 'c-def', type: 'definition', at: [1265, 270], w: 535,
          term: 'La faille identifiée',
          def: 'Dans les avis clients, la cause n°1 d\'abandon est la lourdeur du paramétrage : créer chaque ingrédient, convertir colis/kg et mettre les prix à jour chaque semaine.' },
        { id: 'c-chip', type: 'chip', at: [1265, 560], w: 535, tone: 'pos',
          text: 'POSITIONNEMENT CHOISI : prix réels (factures) + zéro saisie manuelle' }
      ],
      beats: [
        { say: 'Troisième étape : regarder ce que les restaurateurs utilisent déjà. Entre **Excel/ChatGPT**, les spécialistes fiches et stocks (**Koust, Melba, Yokitup, Inpulse**), les outils de scan de factures (**Marge+, Coopeo, RestoPilot**) et les caisses/banques (**Lightspeed, Pennylane**), le marché est déjà dense.',
          rail: 'e3', show: ['c-title', 'c-tbl'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: 'Mais les retours utilisateurs révèlent une faille majeure : **le mur de la saisie initiale**. C\'est ce déclic qui nous permet maintenant de redessiner complètement l\'offre.',
          show: ['c-def', 'c-chip'], cam: { x: 1360, y: 480, z: 1.07, r: 0.3 } }
      ]
    },

    // ── 5. ÉTAPE 4 : LE PROJET PIVOTE (OFFRE MODULAIRE + TEXT-TO-SPEECH)
    {
      id: 'pivot', kind: 'event', label: 'Étape 4 · Le nouveau concept', event: 'e4',
      anchor: [9600, 0], minutes: 1.25,
      tips: 'Moment pivot de la présentation : tout ce qu\'on vient de voir aux étapes 1–3 aboutit ici à la nouvelle offre modulaire + le mode mains libres Text-to-Speech.',
      elements: [
        { id: 'p-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 4 · Synthèse des constats — le projet se transforme',
          text: 'Notre nouvelle promesse : une carte rentable\nen 5 minutes, sans rien saisir à la main' },
        { id: 'p-cmp', type: 'compare', at: [110, 270], w: 680,
          before: { label: 'Prototype initial', text: 'Générateur de recettes IA + gestion complète dès le départ' },
          after: { label: 'Projet recentré', text: 'Assistant sans saisie de rentabilité de carte, pensé pour la cuisine' } },
        { id: 'p-a1', type: 'card', at: [830, 270], w: 310, tilt: -0.4,
          eyebrow: 'Socle de base (V1)', title: '49–69 € / m',
          body: 'Factures lues auto (photo/mail), fiches dictées + **audio mains libres**, allergènes validés, anti-gaspi & ardoise.', accent: 'green' },
        { id: 'p-a2', type: 'card', at: [1160, 270], w: 310, tilt: 0.4,
          eyebrow: 'Option 1 (V2)', title: '+29–39 € / m',
          body: 'Connexion caisse, stats plats du jour, menu QR temps réel, stock simple, Too Good To Go & Gmail.', accent: 'blue' },
        { id: 'p-a3', type: 'card', at: [1490, 270], w: 310, tilt: -0.4,
          eyebrow: 'Options 2 & 3', title: '+19€ / +49€',
          body: 'Trésorerie simple (ou lien officiel Pennylane/Qonto) & Multi-sites (2–15+ sites en V3).', accent: 'orange' },
        { id: 'p-tts', type: 'chip', at: [110, 595], w: 1690, tone: 'pos',
          text: 'VALEUR AJOUTÉE EN CUISINE (TEXT-TO-SPEECH) : Écouter fiches, alertes prix et idées anti-gaspi mains libres en travaillant (allergènes & finances restent sur écran)' }
      ],
      beats: [
        { say: 'Nos trois constats transforment le projet. Nous avons décidé de ne pas retenir la création automatique de recettes, pour recentrer l\'outil sur **la rentabilité de carte en 5 minutes, sans saisie manuelle**.',
          rail: 'e4', show: ['p-title', 'p-cmp'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: 'Pour coller à notre cible élargie (de la cuisine de livraison aux groupes), l\'offre devient **modulaire** : un **Socle de base (49–69 €/mois)** dès la V1, complété par **3 options payantes** en V2 et V3.',
          show: ['p-a1', 'p-a2', 'p-a3'], cam: { x: 1280, y: 450, z: 1.05, r: 0 } },
        { say: 'Nous ajoutons aussi la **synthèse vocale (Text-to-Speech)** : en cuisine, les chefs ont les mains prises et peuvent écouter leurs fiches ou alertes de prix en faisant autre chose, tandis que les modules critiques (allergènes, factures, finances) restent sur écran. Voyons tout de suite à quoi cela ressemble !',
          show: ['p-tts'], cam: { x: 960, y: 520, z: 0.99, r: 0 } }
      ]
    },

    // ── 6. ÉTAPE 5 : LE PRODUIT PREND VIE (DÉMO INTERACTIVE EN 10 MIN)
    {
      id: 'demo', kind: 'event', label: 'Étape 5 · Le produit en action', event: 'e5',
      anchor: [12000, 0], minutes: 1.25,
      tips: 'Placée juste après le pivot, la démo rend immédiatement concret le nouveau produit ! Cliquez sur Tout / Végétarien / Enfant sur le téléphone.',
      elements: [
        { id: 'dm-title', type: 'title', at: [110, 85], w: 1680,
          eyebrow: 'Étape 5 · Donner vie au nouveau concept (parcours < 10 min)',
          text: 'En pratique : de la facture photo\nà la fiche chiffrée, au menu QR et à l\'ardoise' },
        { id: 'dm-inv', type: 'invoice', at: [110, 275], w: 620,
          vendor: 'METRO FRANCE · FAC-8412', num: 'Min 0–3 · Lue auto',
          lines: [
            { name: 'Beurre doux (10 kg)', price: '10,15 €/kg (+14 %)', warn: true },
            { name: 'Filet de saumon frais (6 kg)', price: '18,40 €/kg', warn: false },
            { name: 'Poireaux frais (5 kg)', price: '2,60 €/kg', warn: false }
          ] },
        { id: 'dm-ard', type: 'ardoise', at: [110, 515], w: 620,
          kicker: 'Dictée & lecture audio mains libres · Ardoise extérieure',
          title: 'Blanquette de Saumon & Poireaux',
          sub: 'Sauce crémée maison, riz pilaf — 19,50 € (marge vérifiée hors IA)' },
        { id: 'dm-qr', type: 'qrmenu', at: [840, 270], w: 290,
          resto: 'Le Comptoir',
          items: [
            { name: 'Pavé de saumon rôti', meta: 'Poissons, Lait • Marge 78 %', price: '24,00 €', img: 'img/bistro-salmon.jpg', tags: ['all'] },
            { name: 'Céleri-rave rôti (Végé)', meta: 'Céleri • De saison', price: '21,00 €', img: 'img/bistro-celeri.jpg', tags: ['all', 'vege'] },
            { name: 'Menu Enfant : Saumon', meta: 'Poissons, Lait • Portion junior', price: '11,50 €', img: 'img/bistro-salmon.jpg', tags: ['all', 'enfant'] },
            { name: 'Blanquette du jour', meta: 'Épuisé en service (1 clic)', price: '19,50 €', img: 'img/bistro-salmon.jpg', off: true, tags: ['all'] }
          ] },
        { id: 'dm-photo', type: 'photo', at: [1200, 275], w: 580, h: 325, tilt: 1.5,
          src: 'img/bistro-celeri.jpg', caption: 'Variante végétarienne + 2 accords vins + validation allergènes sur écran' }
      ],
      beats: [
        { say: 'Voici ce que donne le nouveau produit en moins de 10 minutes. **Minutes 0 à 3 :** le gérant photographie ou transfère ses 5 dernières factures ; l\'outil crée la base de prix réels et alerte sur **+14 % sur le beurre**.',
          rail: 'e5', show: ['dm-title', 'dm-inv'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: '**Minutes 3 à 8 :** le chef dicte ses plats, obtient les fiches chiffrées (par formules exactes hors IA), une variante végétarienne, et valide les allergènes sur écran — qui alimentent aussi le **menu QR temps réel** en V2.',
          show: ['dm-qr', 'dm-photo'], cam: { x: 1060, y: 490, z: 1.03, r: 0 } },
        { say: 'En fin de service, il peut dicter ses restes et **écouter les propositions anti-gaspi en mains libres** pour rédiger l\'ardoise. Maintenant que le produit est clair : comment le construire sans se disperser ?',
          show: ['dm-ard'], cam: { x: 960, y: 500, z: 1.0, r: 0 } }
      ]
    },

    // ── 7. ÉTAPE 6 : COMMENT LE CONSTRUIRE PAR PALIERS (FEUILLE DE ROUTE)
    {
      id: 'roadmap', kind: 'event', label: 'Étape 6 · Feuille de route', event: 'e6',
      anchor: [14400, 0], minutes: 1.3,
      tips: 'Montrez comment on découpe le développement en 4 paliers progressifs et ce qu\'on choisit d\'écarter en V1 pour rester focalisé.',
      elements: [
        { id: 'r-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 6 · Structurer la construction sur 18 mois',
          text: 'Avancer par paliers : prouver la demande\navant d\'investir dans le développement' },
        { id: 'r-0', type: 'card', at: [110, 270], w: 400,
          eyebrow: 'C0 & J0 · S1–S6 | < 5 k€', title: 'Pré-MVP sans code',
          body: '25 entretiens + 10 tests manuels sur vraies factures, conclus par un **jalon GO / NO GO** à S+6.', accent: 'orange' },
        { id: 'r-1', type: 'card', at: [535, 270], w: 405,
          eyebrow: 'C1–C2 · M1–M4 | 35 k€', title: 'V1 Socle de base',
          body: 'Développement en 10–12 sem. (prix réels dès la V1, 0 intégration caisse lourde) + 10–15 pilotes.', accent: 'green' },
        { id: 'r-2', type: 'card', at: [965, 270], w: 405,
          eyebrow: 'C3–C5 · M5–M13', title: 'V2 & Partenaires',
          body: 'Acquisition via comptables/grossistes (150 cl.), caisse, menu QR, options Trésorerie, Gmail & TGTG.', accent: 'blue' },
        { id: 'r-3', type: 'card', at: [1395, 270], w: 405,
          eyebrow: 'C6 · M11–M18', title: 'V3 Multi-sites',
          body: 'Groupes 2–15+ sites, bibliothèque partagée, catalogues fournisseurs en direct et prévisions (600+ cl.).', accent: 'ink' },
        { id: 'r-cut', type: 'chip', at: [110, 610], w: 1690, tone: 'neg',
          text: 'ÉCARTÉ AU DÉMARRAGE (V1) : Recettes 100 % autonomes · Images de dressage IA · Cave complète, inventaires lourds & comptabilité' }
      ],
      beats: [
        { say: 'Pour bâtir ce produit sans disperser les ressources, nous avons inversé l\'ordre initial : les **prix réels des factures arrivent dès la V1**, mais seulement après un **Pré-MVP sans code** de 6 semaines.',
          rail: 'e6', show: ['r-title', 'r-0', 'r-1'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: 'La **V2** déploie ensuite les options Salle/Caisse et Trésorerie, tandis que la **V3** ouvre le produit aux petits groupes et franchises jusqu\'à 600+ clients.',
          show: ['r-2', 'r-3'], cam: { x: 1320, y: 460, z: 1.05, r: 0 } },
        { say: 'Et pour garder une V1 rapide à livrer, nous avons décidé d\'écarter au démarrage la création 100 % autonome, les images IA, ainsi que la gestion complète de cave, d\'inventaires lourds et de comptabilité. Prenons un instant de recul sur le planning complet.',
          show: ['r-cut'], cam: { x: 960, y: 520, z: 1.0, r: 0 } }
      ]
    },

    // ── TRANSITION PANORAMIQUE : ZOOM ARRIÈRE SUR LE DIAGRAMME DE GANTT (18 MOIS)
    {
      id: 'gantt', kind: 'gantt', label: 'Transition · Diagramme de Gantt', event: null,
      anchor: [14550, -1420], minutes: 0.6,
      tips: 'La caméra dézoome pour montrer la vue d\'ensemble du planning sur 18 mois (C0 à C6), puis rezoome directement sur la stratégie commerciale.',
      elements: [
        { id: 'gt-title', type: 'title', at: [60, 35], w: 2200,
          eyebrow: 'Vue d\'ensemble · De la feuille de route à l\'exécution',
          text: 'Diagramme de Gantt prévisionnel sur 18 mois (Pré-MVP → V3)' },
        { id: 'gt-board', type: 'ganttboard', at: [60, 200], w: 2300 }
      ],
      beats: [
        { say: 'En prenant de la hauteur, voici comment s\'enchaînent concrètement les **8 chantiers sur 18 mois** : le test terrain **C0** et son jalon **J0**, puis le développement **V1 (C1)**, les pilotes **(C2)**, l\'accélération par partenaires **(C3)** et les versions **V2 / V3 (C4 à C6)**.',
          show: ['gt-title', 'gt-board'], cam: { x: 1210, y: 580, z: 0.74, r: 0 } }
      ]
    },

    // ── 8. ÉTAPE 7 : COMMENT TROUVER LES CLIENTS (AVANT LES CHIFFRES !)
    {
      id: 'gtm', kind: 'event', label: 'Étape 7 · Plan commercial', event: 'e7',
      anchor: [16800, 0], minutes: 1.2,
      tips: 'Placer le plan commercial juste avant les finances rend le rythme de recrutement (5→10→18→28→40 clients/mois) totalement logique à la slide suivante !',
      elements: [
        { id: 'g-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 7 · Mettre en mouvement la conquête commerciale',
          text: 'Passer par des partenaires de confiance\npour recruter sous 300 € par client' },
        { id: 'g-1', type: 'card', at: [110, 270], w: 540, img: 'img/bistro-terrace.jpg', imgH: 110,
          eyebrow: 'Phase 1 · M1–M3 (→ 5 nouveaux/m)', title: 'Réseau du fondateur',
          body: '10 à 15 pilotes accompagnés en 20 min sur 5 factures réelles (coût < 150 €/client).', accent: 'green' },
        { id: 'g-2', type: 'card', at: [680, 270], w: 540,
          eyebrow: 'Phase 2 · M4–M12 (10 → 18 nouveaux/m)', title: 'Partenaires prescripteurs',
          body: 'Experts-comptables spécialisés, grossistes (Metro, Pomona) et syndicats via ateliers marge.', accent: 'blue' },
        { id: 'g-3', type: 'card', at: [1250, 270], w: 550,
          eyebrow: 'Phase 3 · An 2–3 (28 → 40 nouveaux/m)', title: 'Caisses, salons & groupes',
          body: 'Boutiques des logiciels de caisse (Lightspeed, Zelty), salons (Sirha) et approche directe multi-sites.', accent: 'orange' },
        { id: 'g-hook', type: 'chip', at: [110, 645], w: 1690, tone: 'pos',
          text: 'FIDÉLISATION : Résumé chaque lundi matin (WhatsApp/mail) avec les 3 ingrédients en hausse et l\'impact en euros sur la carte' }
      ],
      beats: [
        { say: 'Une fois le produit cadré, comment aller chercher les clients sans exploser le budget ? Nous avons choisi trois phases progressives : d\'abord le **réseau du fondateur** (5 nouveaux clients/mois), puis les **experts-comptables et grossistes** (10 à 18/mois).',
          rail: 'e7', show: ['g-title', 'g-1', 'g-2'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: 'En An 2 et An 3, les boutiques de caisses, salons et petits groupes permettent de passer à **28 puis 40 nouveaux clients par mois**, avec une alerte prix chaque lundi matin pour les fidéliser. Traduisons maintenant ce plan en chiffres !',
          show: ['g-3', 'g-hook'], cam: { x: 1160, y: 490, z: 1.04, r: 0 } }
      ]
    },

    // ── 9. ÉTAPE 8 : TRADUIRE LE PLAN EN MODÈLE FINANCIER
    {
      id: 'model', kind: 'event', label: 'Étape 8 · Hypothèses & Formule', event: 'e8',
      anchor: [19200, 0], minutes: 1.25,
      tips: 'Faites le lien direct avec la slide précédente : ce sont les rythmes 5→10→18→28→40 qui alimentent notre formule de récurrence.',
      elements: [
        { id: 'mo-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 8 · Chiffrer le plan [Nos hypothèses de travail]',
          text: 'De bonnes marges par client,\nmais 534 clients nécessaires pour l\'équilibre' },
        { id: 'mo-u1', type: 'stat', at: [110, 265], w: 380,
          value: 82.6, decimals: 1, suffix: ' %', label: 'Marge brute An 1', sub: '69 € panier − 12 € coût variable', accent: 'green' },
        { id: 'mo-u2', type: 'stat', at: [520, 265], w: 380,
          value: 3.6, decimals: 1, suffix: 'x', label: 'Valeur client / Acquisition', sub: '1 267 € rapportés / 350 € coût', accent: 'orange' },
        { id: 'mo-u3', type: 'stat', at: [930, 265], w: 380,
          value: 6.1, decimals: 1, suffix: ' m', label: 'Remboursement 1 client', sub: 'Résiliations 4,5 % → 3,5 %/mois', accent: 'blue' },
        { id: 'mo-u4', type: 'stat', at: [1340, 265], w: 460,
          value: 534, label: 'Clients seuil d\'équilibre', sub: 'Atteint au mois 31 en scénario réaliste', accent: 'red' },
        { id: 'mo-list', type: 'list', at: [110, 490], w: 1690,
          title: 'Comment notre simulation calcule le parc et les coûts (36 mois)',
          items: [
            { icon: 'ƒ', text: '**Formule mensuelle :** Clients(m) = Clients(m−1) × (1 − taux de résiliation) + Nouveaux clients(m).' },
            { icon: '→', text: '**Lien avec le plan commercial :** 5 → 10 → 18 → 28 → 40 nouveaux clients/mois en base (153 signés en An 1 → **128 actifs** fin An 1) ; −30 % en pessimiste, +25 % en optimiste.' },
            { icon: '€', text: '**Charges :** **35 000 €** de V1 ; frais fixes **9 k€/m** (An 1) → **16 k€** (An 2) → **24 k€** (An 3) ; panier **69 € → 79 € → 85 €** grâce aux options.' }
          ] }
      ],
      beats: [
        { say: 'Traduisons ce plan commercial en modèle financier mensuel sur 36 mois. Sur un panier moyen de **69 €**, les coûts variables sont faibles (**12 €**), ce qui donne une marge brute de **82,6 %**.',
          rail: 'e8', show: ['mo-title', 'mo-u1', 'mo-u2'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: 'En intégrant un coût d\'acquisition de **350 €** et **4,5 % puis 3,5 % de résiliations mensuelles**, il faut **6,1 mois** pour rembourser un client et **534 clients actifs** pour couvrir l\'ensemble des frais fixes.',
          show: ['mo-u3', 'mo-u4'], cam: { x: 1120, y: 460, z: 1.04, r: 0 } },
        { say: 'En appliquant chaque mois notre formule de récurrence aux rythmes commerciaux de la slide précédente, voyons maintenant ce que donne le **crash-test sur 3 ans**.',
          show: ['mo-list'], cam: { x: 960, y: 540, z: 1.0, r: 0 } }
      ]
    },

    // ── 10. ÉTAPE 9 : LE CRASH-TEST FINANCIER SUR 3 ANS (LES 2 GRAPHIQUES)
    {
      id: 'finances', kind: 'event', label: 'Étape 9 · Crash-test 3 ans', event: 'e9',
      anchor: [21600, 0], minutes: 1.4,
      tips: 'Révélation progressive : d\'abord les 3 scénarios (clients, prix, résiliations), puis le CA, puis la trésorerie cumulée (pic -286 k€), puis le déclic financier.',
      elements: [
        { id: 'f-title', type: 'title', at: [110, 55], w: 1680,
          eyebrow: 'Étape 9 · Le verdict des chiffres (3 scénarios sur 36 mois)',
          text: 'Un besoin de 286 000 € en scénario réaliste\net une rentabilité très sensible' },
        { id: 'f-scen', type: 'scenariostrip', at: [110, 215], w: 1690 },
        { id: 'f-ca', type: 'chart_ca', at: [110, 345], w: 825 },
        { id: 'f-cash', type: 'chart_cash', at: [965, 345], w: 835 },
        { id: 'f-concl', type: 'chip', at: [110, 680], w: 1690, tone: 'neg',
          text: 'DÉCLIC FINANCIER : Prix −20 %, acquisition 500 € ou arrêts 6 %/m → pertes > 400 k€ | Trop risqué pour engager 286 k€ sans preuve terrain' }
      ],
      beats: [
        { say: 'Voici nos **3 scénarios sur 3 ans** : en **Pessimiste** (49→65 €, arrêts 6,5 %, −30 % de ventes), on plafonne à **361 clients** ; en **Réaliste**, on passe de **128 à 633 clients** ; en **Optimiste**, on atteint **887 clients**.',
          rail: 'e9', show: ['f-title', 'f-scen', 'f-ca'], cam: { x: 860, y: 465, z: 0.98, r: 0 } },
        { say: 'À gauche le **chiffre d\'affaires** atteint **529 k€ en An 3** en base, mais à droite la **trésorerie cumulée** révèle le vrai risque : il faut avancer jusqu\'à **286 000 €** (M30) avant l\'équilibre au mois 31, et le scénario pessimiste plonge à **−660 k€**.',
          show: ['f-cash'], cam: { x: 1080, y: 465, z: 0.98, r: 0 } },
        { say: 'Ce constat change notre approche d\'investisseur : **il serait imprudent d\'engager 286 000 € sur de simples hypothèses**. Comment lever le doute à moindre coût ? C\'est notre dernière étape avant la décision.',
          show: ['f-concl'], cam: { x: 960, y: 490, z: 0.95, r: 0 } }
      ]
    },

    // ── 11. ÉTAPE 10 : SÉCURISER LE PROJET (TEST 6 SEMAINES & 6 RISQUES)
    {
      id: 'validation', kind: 'event', label: 'Étape 10 · Test & 6 Risques', event: 'e10',
      anchor: [24000, 0], minutes: 1.25,
      tips: 'Présentez le test à 5 000 € comme la réponse directe au risque de 286 000 € découvert à la slide précédente.',
      elements: [
        { id: 'v-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Étape 10 · Réduire le risque avant d\'investir',
          text: 'Remplacer un pari à 286 k€ par un test terrain\nde 6 semaines à moins de 5 000 €' },
        { id: 'v-jalons', type: 'tablecard', at: [110, 275], w: 960,
          title: 'Protocole de validation en 3 étapes (zéro entretien inventé)',
          headers: ['Étape', 'Action concrète sur le terrain', 'Critère de validation (GO)'],
          rows: [
            ['**S1–S2**', '25 entretiens (sans présenter l\'outil) : bistros, brasseries, groupes', '≥ 60 % classent coûts/fiches/allergènes dans leur top 3'],
            ['**S3–S4**', 'Test manuel (« Magicien d\'Oz ») sur 10 restos (5 factures + 5 plats)', '≥ 7/10 jugent les fiches utiles et signent à **≥ 69 € HT/mois**'],
            ['**S5–S6**', 'Page web + pub (1 000 €) + contact 15 comptables / grossistes', 'Inscrits ≥ 3 %, contact < 40 € et ≥ 2 partenaires engagés']
          ] },
        { id: 'v-risks', type: 'list', at: [1105, 275], w: 695,
          title: 'Sécuriser les 6 risques majeurs',
          items: [
            { icon: '1', text: '**Allergènes (Loi INCO — Critique) :** validation humaine et case cochée obligatoires par le chef avant export.' },
            { icon: '2', text: '**Calculs & unités :** formules mathématiques exactes codées hors IA + alerte sur prix anormaux.' },
            { icon: '3', text: '**Fermetures & concurrents :** prise en main 10 min, cible brasseries (> 500 k€) et partenaires comptables.' },
            { icon: '4', text: '**RGPD & dépendance IA :** données isolées en Europe (non réentraînées) et V1 indépendante des caisses.' }
          ] }
      ],
      beats: [
        { say: 'Plutôt que de risquer 286 000 € à l\'aveugle, nous avons conçu un **protocole de validation sur 6 semaines pour moins de 5 000 €** — sans écrire une ligne de code et sans inventer d\'entretiens.',
          rail: 'e10', show: ['v-title', 'v-jalons'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: 'En parallèle, nous avons verrouillé les **6 risques majeurs** : validation humaine obligatoire sur les allergènes, calculs codés hors IA, hébergement européen et V1 indépendante des caisses.',
          show: ['v-risks'], cam: { x: 1320, y: 470, z: 1.05, r: 0 } }
      ]
    },

    // ── 12. CONCLUSION GÉNÉRALE : NOTRE DÉCISION FINALE
    {
      id: 'verdict', kind: 'event', label: 'Décision · Investir ou non ?', event: 'e11',
      anchor: [26400, 0], minutes: 1.1,
      tips: 'Aboutissement logique de tout votre parcours : NON à 286 k€ aujourd\'hui, OUI uniquement sur 5 000 € de test sous 4 conditions cumulatives.',
      elements: [
        { id: 'vr-title', type: 'title', at: [110, 80], w: 1680,
          eyebrow: 'Aboutissement de notre étude · Recommandation d\'investissement',
          text: 'Notre décision : investirions-nous nos propres fonds ?' },
        { id: 'vr-no', type: 'card', at: [110, 225], w: 610,
          eyebrow: 'Aujourd\'hui · 286 k€ (ou 35 k€ de V1)', title: 'NON en l\'état',
          body: 'Concurrence solide déjà en place (Koust, Melba, Marge+, Coopeo), barrière technique faible, nombreuses fermetures et équilibre financier très fragile.', accent: 'red' },
        { id: 'vr-yes', type: 'card', at: [760, 225], w: 1040,
          eyebrow: 'Tranche test · 5 000 € sur 6 semaines', title: 'OUI uniquement sous 4 conditions cumulatives',
          body: '1. **Preuve payante :** ≥ 10 restaurateurs (hors entourage) signent un engagement à ≥ 69 € HT/mois.\n2. **Cible élargie validée :** brasseries, traiteurs ou cuisines de livraison confirment le besoin.\n3. **Distribution :** ≥ 2 partenaires (comptables ou grossistes) engagés par écrit (acquisition < 300 €).\n4. **Cadre sécurisé :** validation manuelle des allergènes, calculs hors IA et cofondateur technique dédié.', accent: 'green' },
        { id: 'vr-stop', type: 'chip', at: [110, 520], w: 610, tone: 'neg',
          text: 'Si 1 condition échoue à S+6 : arrêt propre (perte max 5 k€ au lieu de 286 k€)' },
        { id: 'vr-src', type: 'sources', at: [760, 515], w: 1040,
          items: [
            { outlet: 'INSEE · Banque de France · Altares · UMIH', date: '2024–2026', title: '102k tradis · Résultat net ~3 % · ~10k fermetures/an · Coûts 38–42 %', url: 'https://www.banque-france.fr/fr/publications-et-statistiques/statistiques/defaillances-dentreprises', urlLabel: 'banque-france.fr — Défaillances d\'entreprises' },
            { outlet: 'EUR-Lex (INCO) · Ministère Transition écologique (AGEC) · Lightspeed · Zenchef', date: '2011–2026', title: '14 allergènes · Loi AGEC −50 % gaspillage · Études IA restauration', url: 'https://eur-lex.europa.eu/eli/reg/2011/1169/oj', urlLabel: 'eur-lex.europa.eu — Règlement UE 1169/2011' }
          ],
          credits: 'École Centrale de Lille · Management de l\'innovation — Chef Signature IA' }
      ],
      beats: [
        { say: 'Tout ce cheminement nous amène à une réponse claire à la question finale : **investirions-nous nos propres fonds ?**',
          rail: 'e11', show: ['vr-title'], cam: { x: 960, y: 500, z: 0.96, r: 0 } },
        { say: '**NON** aujourd\'hui pour financer 286 000 € ni même les 35 000 € de développement de la V1 : la concurrence est installée et l\'équilibre reste trop sensible.',
          show: ['vr-no'], cam: { x: 640, y: 470, z: 1.04, r: 0 } },
        { say: '**OUI uniquement** pour une tranche test de **5 000 € sur 6 semaines**, avec **4 conditions cumulatives** avant d\'aller plus loin. Si une seule échoue, on arrête proprement : la perte reste plafonnée à **5 000 €** au lieu d\'exposer **286 000 €**. Merci !',
          show: ['vr-yes', 'vr-stop', 'vr-src'], cam: { x: 960, y: 500, z: 0.98, r: 0 } }
      ]
    }
  ]
};
