# La Financière de Rochechouart — Site vitrine

Site institutionnel d'un cabinet de **gestion privée et de placement de trésorerie**.
Statique (HTML/CSS/JS, sans dépendance), confidentiel et haut de gamme, dans une palette
**vert `#001B00`** rehaussée de tons or/automne. Atmosphère sobre et rassurante, avec des
animations modernes (révélations au défilement, transitions de page, effets de boutons).

## Aperçu

- **Accueil** — `index.html` : hero plein écran (palais classique parisien aux teintes
  d'automne), panneau vitré sur fond vert, lignes guides dorées, et présentation sobre.
- **Vos besoins** — `vos-besoins.html` + 5 sous-pages :
  Épargner & Investir · Optimiser votre fiscalité · Céder ou transmettre votre entreprise ·
  Préparer votre retraite · S'expatrier à l'étranger.
- **Nos solutions** — `nos-solutions.html` + 6 sous-pages :
  Placements financiers · Trésorerie d'entreprise · Solutions non cotées & Private Equity ·
  Placements immobiliers · Structuration juridique et fiscale · Accès à notre Family Office.
- **Nous contacter** — `contact.html` : formulaire fonctionnel (mailto), coordonnées et plan.
- `mentions-legales.html`.
- **Bilan patrimonial (outil conseiller)** — `bilan-patrimonial.html` : entretien de découverte
  guidé (une question par écran, scripts conseiller, listes de biens / crédits / placements),
  calculs automatiques (impôt & TMI, mensualités et capital restant dû, endettement brut et
  différentiel, rentabilités, capacité d'épargne, capital retraite) et **synthèse type
  présentation** imprimable en PDF (charte LFDR) avec graphiques, verbatims et fiche
  « points d'attention » pour l'équipe commerciale (constats chiffrés, sans préconisation de
  produit). Données conservées dans le navigateur, export / import `.json`, bouton « Copier
  la fiche sales ». Fichiers : `assets/js/bilan.js` (questions, calculs, rendu) et
  `assets/css/bilan.css`. Le barème de l'impôt et les hypothèses sont dans l'objet `PARAMS`
  en tête de `bilan.js` (à actualiser chaque année).
  **Lien CRM** : le bouton « Enregistrer au CRM » crée ou met à jour la fiche prospect dans
  Supabase (table `clients`, étape « R0 ») et archive le bilan complet dans la table
  `bilans` (scripts `supabase-bilans.sql` puis `supabase-pipeline-r0-r3.sql`, à exécuter une
  fois chacun). Depuis le CRM (`admin.html`), la fiche contact a un onglet « Bilans » pour
  rouvrir un bilan (`?bilan=<id>`) ou en démarrer un nouveau pré-rempli (`?client=<id>`). Les
  indicateurs chiffrés (patrimoine financier, immobilier, revenus, capacité d'épargne…) sont
  transmis en nombres bruts, sans mise en forme, pour rester exploitables (tri, export,
  calculs) ; le CRM les formate lui-même à l'affichage.
  **Pipeline (réservé aux prospects déjà engagés)** : R0 (bilan patrimonial réalisé) → R1
  (objectifs et difficultés du patrimoine, présentés en rouvrant le bilan) → R2 (solutions
  proposées) → R3 (rendez-vous de décision). On change d'étape en glissant la carte dans une
  autre colonne. Chaque carte affiche une pastille d'activité en haut à droite (cliquer dessus
  ouvre directement l'onglet Activités de la fiche pour en programmer une) : grise si rien
  n'est programmé, verte si une prochaine activité est prévue à temps, rouge si elle est en
  retard ou si aucune activité n'a été faite depuis 2 semaines (cette dernière règle est
  prioritaire, même si quelque chose est programmé plus tard). Depuis la fiche contact, deux
  boutons « Gagné » / « Perdu » sortent le prospect du pipeline à tout moment : Gagné bascule
  automatiquement la fiche en client (avec une petite animation façon bowling) et elle apparaît
  dans l'onglet Clients (triable par patrimoine) ; Perdu la retire du tableau mais reste
  consultable via le bouton « Prospects perdus » de la barre d'outils du Pipeline, avec un
  bouton pour la remettre au pipeline. Un client remis en prospect par erreur (ou qui se
  rétracte) peut être renvoyé au pipeline (étape R3) via « ↩ Remettre en prospect » dans sa
  fiche ; le **Cockpit client** (portefeuille 360°) s'ouvre depuis cette même fiche plutôt que
  depuis la navigation générale.
  **Onglet Documentation** (fiche contact) : archive et permet d'envoyer les bilans patrimoniaux
  (« Ouvrir / modifier », « Envoyer ») ainsi que la présentation commerciale R1
  (`assets/docs/lfdr-presentation-r1.pptx`), dont la couverture est personnalisée à la volée
  (nom + date) via `assets/js/documents.js` (JSZip, 100 % navigateur, aucun serveur). « Envoyer »
  télécharge le document puis ouvre un brouillon d'email pré-rempli après confirmation — un lien
  mailto ne pouvant pas joindre de fichier automatiquement, il faut l'attacher à la main dans la
  fenêtre qui s'ouvre (rappel inclus dans le message). La présentation R2 et « Les Bulletins de
  Rochechouart » n'y figurent pas encore, faute de fichiers sources.
  **Onglet « À rappeler »** : les prospects créés manuellement (avant tout bilan patrimonial,
  ex. leads entrants) via « + Ajouter un prospect » y apparaissent, avec leur provenance
  (Rappel, Recommandation, Réseau personnel, Lead site, ou une valeur libre — utile pour de
  futurs apporteurs d'affaires). Un bouton « Ajouter au pipeline (R0) » les fait basculer dans
  le Pipeline une fois leur bilan patrimonial réalisé. Les clients peuvent être ajoutés
  directement via « + Ajouter un client » dans l'onglet Clients, et l'onglet Actifs d'une fiche
  affiche la répartition Financier / Immobilier / Disponible déclarée au dernier bilan tant
  qu'aucune enveloppe réelle n'a été saisie côté Cockpit.
- **Suivi des produits structurés** — `structures.html` : book, fiches produit, calendrier de
  coupons/autocalls et cours réels des sous-jacents (Yahoo Finance). Les cours passent par
  `server/` (petit relais Node/Express, à déployer séparément sur Render en tant que **Web
  Service**, pas Static Site — build command `npm install`, start command `npm start`, racine
  `server`), plus fiable que les proxys CORS publics utilisés en secours. Une fois déployé,
  renseignez son adresse dans `assets/js/quotes-config.js` (`QUOTES_PROXY_URL`).
  **Outil réservé au réseau interne** : `bilan-patrimonial.html` et ses fichiers propres
  (`assets/js/bilan.js`, `assets/js/drive.js`, `assets/js/drive-config.js`,
  `assets/css/bilan.css`, `assets/css/fonts.css`, `assets/fonts/`, `assets/vendor/`,
  `supabase-bilans.sql`) sont explicitement exclus du déploiement GitHub Pages
  (`.github/workflows/pages.yml`) : ils ne sont jamais publiés sur le site public, même si
  cette branche est fusionnée. Ouvrez le fichier en local (double-clic, ou
  `python3 -m http.server` puis `http://localhost:8000/bilan-patrimonial.html`) ou servez-le
  uniquement sur votre réseau interne.
  **Enregistrement dans Google Drive** : le bouton « Enregistrer dans le Drive » (en haut de
  l'entretien et sur la synthèse) crée un dossier `<Nom> <Prénom>` dans un dossier Drive que
  vous choisissez, avec deux sous-dossiers : « Pièces justificatives » (vide, à remplir plus
  tard par le client) et « Bilan patrimonial », qui reçoit un extrait Excel de toutes les
  informations saisies et un PDF de la synthèse générée. Un dossier client déjà existant est
  réutilisé (pas de doublon) si vous ré-enregistrez le même nom. Configuration à faire une
  seule fois, dans `assets/js/drive-config.js` :
  1. Dans [Google Cloud Console](https://console.cloud.google.com/), créez un projet (ou
     réutilisez celui de votre Workspace), puis **APIs & Services → Bibliothèque** : activez
     « Google Drive API ».
  2. **APIs & Services → Écran de consentement OAuth** : type d'utilisateur **Interne** (si
     vous avez un Google Workspace) — évite toute procédure de vérification Google, l'outil
     n'étant utilisé que par vos conseillers.
  3. **APIs & Services → Identifiants → Créer des identifiants → ID client OAuth**, type
     « Application Web ». Dans « Origines JavaScript autorisées », ajoutez l'URL exacte
     depuis laquelle vous ouvrirez l'outil (ex. `http://localhost:8000` si vous le lancez
     avec `python3 -m http.server`, ou l'adresse de votre serveur interne — pas de `file://`,
     Google OAuth exige une origine http(s)). Copiez l'ID client obtenu
     (`....apps.googleusercontent.com`) dans `GOOGLE_CLIENT_ID`.
  4. Dans Google Drive, créez (ou choisissez) le dossier racine qui contiendra tous les
     dossiers clients, ouvrez-le et copiez l'identifiant présent dans l'URL
     (`drive.google.com/drive/folders/<CET_IDENTIFIANT>`) dans `DRIVE_PARENT_FOLDER_ID`.
  5. Au premier clic sur « Enregistrer dans le Drive », une fenêtre Google demande
     l'autorisation d'accéder à votre Drive (droits complets, nécessaires pour écrire dans un
     dossier existant que l'outil n'a pas créé lui-même) ; elle n'apparaît qu'une fois par
     session de navigateur.
  Sans cette configuration, le bouton affiche un message et n'envoie rien.

Les sujets demandés sont traités en détail : **assurance-vie de droit luxembourgeois**
(triangle de sécurité, FID/FAS, neutralité fiscale), **produits structurés sur-mesure**,
ainsi que les autres classes de placements. Un appel au contact figure sur chaque page.

**Adresse :** 58 rue de Monceau, 75008 Paris — **Email :** contact@lfdr.fr

## Lancer en local

Ouvrez simplement `index.html` dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000   # puis http://localhost:8000
```

## Modifier le contenu

Les pages HTML sont **générées** par `build.py` à partir d'un gabarit unique
(en-tête, navigation, pied de page et bandeau de contact partagés). Pour modifier un
texte, la navigation ou ajouter une page, éditez `build.py` puis régénérez :

```bash
python3 build.py
```

> Vous pouvez aussi éditer directement les fichiers `.html` ; pensez alors à reporter
> les changements communs (menu, pied de page) sur chaque page.

## Images

Le site mêle des **photographies** (identité réelle de la maison) et quelques
**graphiques SVG** conceptuels (qui sont des schémas, pas de fausses photos).

Photographies (`assets/img/`) :

| Fichier | Utilisation |
|---|---|
| `logo.png` / `logo-light.png` | Logo — version foncée (en-tête clair) / version crème (sur photo & pied de page), générée automatiquement |
| `hero.jpg` | Photo plein écran de la page d'accueil (Palais-Royal) |
| `paris-courtyard.jpg` | Accueil, immobilier, Family Office |
| `paris-colonnade.jpg` | Cession / transmission, Private Equity |
| `mansion.jpg` | Optimisation fiscale, structuration |
| `retraite.jpg` | Préparer votre retraite |
| `serenite.jpg` | S'expatrier à l'étranger |

Graphiques conservés : `img-markets.svg` (marchés), `img-luxembourg.svg`
(triangle de sécurité), `img-texture.svg` (texture de fond).

**Favicons** : `favicon.png`, `favicon-16.png`, `favicon-32.png` et `apple-touch-icon.png`
reprennent la croix d'officine, marque partagée avec le site pharmaciens. Ils sont produits
par `build-pharmaciens-assets.py`, qui les écrit dans les deux sites à la fois (voir la
section « Logo » plus bas). Les pages y pointent avec un paramètre de version
(`?v=3`) : après un changement de favicon, incrémentez-le dans le gabarit `LAYOUT` de
`build.py`, puis relancez `python3 build.py` — sans quoi les navigateurs servent l'ancienne
icône depuis leur cache.

Pour remplacer une image, déposez le fichier dans `assets/img/` (même nom) puis
relancez `python3 build.py`. Le logo et le hero sont aussi paramétrables via les
constantes `BRAND_LOGO`, `BRAND_LOGO_LIGHT` et `HERO_IMG` en haut de `build.py`.
Pensez à optimiser les photos pour le web (largeur ~1100–1920 px, JPEG qualité ~80).

## Officine & Patrimoine — site pharmaciens (`pharmaciens/`)

Site dédié aux **pharmaciens titulaires qui viennent de céder leur officine**, avec sa
propre identité : palette « vert officine » (croix verte de pharmacie, blanc menthé) et
visuels propres à l'univers de l'officine. Il est **calqué sur le site LFDR** : même
design system, mêmes composants, mêmes mentions légales.

À la demande du client, la marque ne s'affiche plus comme adossée à La Financière de
Rochechouart : la mention « une marque de La Financière de Rochechouart » a été retirée
du logo, du pied de page, de l'image de partage et des métadonnées. L'identification de
l'éditeur subsiste uniquement dans `mentions-legales.html`, où la loi l'impose.

**40 pages**, générées par `build-pharmaciens.py` dans `pharmaciens/` :

- **Accueil** — `pharmaciens/index.html` : hero « Vous venez de céder votre officine »,
  méthode en quatre rendez-vous, situations, solutions.
- **Votre situation** — `votre-situation.html` + 9 pages : vous venez de vendre ·
  que faire du produit de la cession · fiscalité de la cession · apport-cession et
  holding · retraite · revenus complémentaires · transmission · murs de l'officine ·
  expatriation.
- **Nos solutions** — `nos-solutions.html` + 6 pages chapeau et 19 sous-pages :
  placements financiers (assurance-vie, contrat luxembourgeois, capitalisation,
  compte-titres/PEA, produits structurés, obligataire) · trésorerie de holding ·
  private equity · immobilier (SCPI, immobilier de santé, nue-propriété, club deals) ·
  structuration (holding/SPFPL, SCI, donation avant cession) · family office.
- **Le guide de la cession d'officine** — `guide-cession-officine.html` : page de
  référence (étapes, fiscalité comparée fonds/titres, erreurs fréquentes, glossaire, FAQ).
- **Ressources** — `ressources.html` (liste) et `article.html` (lecture) : des articles
  stockés dans Supabase et rédigés depuis `pharmaciens/admin.html`. Voir la section
  « Section Ressources » plus bas.
- `contact.html` et `mentions-legales.html` (marque adossée à LFDR).

### Référencement

Chaque page porte un `<title>` unique, une méta-description de moins de 160 caractères,
des mots-clés, les balises Open Graph / Twitter, un lien canonique et des données
structurées JSON-LD (`FinancialService`, `BreadcrumbList`, `FAQPage` sur les pages à
questions). S'y ajoutent `pharmaciens/sitemap.xml`, `pharmaciens/robots.txt`, un maillage
interne dense (blocs « À explorer aussi », index complet dans le guide) et des nuages de
**recherches fréquentes** en longue traîne (« que faire après la vente de son officine »,
« placer le produit de la cession », « apport-cession pharmacien », « retraite CAVP »…).
L'adresse de production est définie par `SITE_URL` en tête de `build-pharmaciens.py` :
**à mettre à jour avant mise en ligne** (elle alimente les liens canoniques, le plan du
site et les métadonnées de partage).

### Section Ressources (articles)

Les articles ne sont pas générés : ils vivent dans la table `articles` de la **même
instance Supabase que le CRM**, et se rédigent depuis une page d'administration bâtie sur
le même mécanisme que `admin.html` du site principal — authentification par email et mot
de passe, jeton en `sessionStorage`, puis appels REST directs sur PostgREST, sans SDK.

| Fichier | Rôle |
|---|---|
| `supabase-articles.sql` | Table, règles d'accès (RLS) et index — à exécuter une fois |
| `supabase-articles-seed.sql` | Trois articles de départ — facultatif, une fois |
| `pharmaciens/ressources.html` | Liste publique, filtrable par catégorie |
| `pharmaciens/article.html` | Lecture d'un article (`article.html?a=<slug>`) |
| `pharmaciens/admin.html` | Rédaction, prévisualisation, publication, suppression |
| `pharmaciens/assets/js/ressources.js` | Lecture publique et rendu du markdown |
| `pharmaciens/assets/js/ressources-admin.js` | Connexion et CRUD |
| `pharmaciens/assets/css/admin.css` | Styles de la page de rédaction |

Les trois pages HTML sont générées par `build-pharmaciens.py` ; `admin.html`, les deux
scripts et `admin.css` sont écrits à la main, comme côté LFDR. La configuration Supabase
n'est pas dupliquée : `build_css()` recopie `assets/js/supabase-config.js` dans
`pharmaciens/assets/js/`, pour que le site reste autonome une fois déployé seul.

**Accès rédacteur** : les comptes se créent dans Supabase > Authentication. Il n'y a pas
d'inscription depuis le site. Les règles RLS laissent sortir les articles publiés en
anonyme et réservent brouillons et écriture aux comptes authentifiés : un article non
publié est donc invisible du public au niveau de la base, pas seulement à l'affichage.

**Mise en forme** : le corps d'un article est en markdown allégé (`##`, `###`, `-`, `>`,
`**gras**`, `*italique*`, `[texte](lien)`). Le texte est échappé avant toute mise en
forme : du HTML saisi dans le corps s'affiche tel quel et ne s'exécute jamais. L'aperçu de
la page de rédaction passe par la même fonction que le site public (`window.OPArticles`).

**Limite assumée** : les articles sont rendus par le navigateur, pas écrits dans des
fichiers. Google sait lire ce type de page — `article.html` renseigne à l'exécution son
titre, sa méta-description, son lien canonique, ses balises Open Graph et un bloc JSON-LD
`Article` — mais le référencement y reste plus faible que celui des 42 pages statiques, et
les articles ne figurent pas au `sitemap.xml`. Si la section prend de l'ampleur, l'étape
suivante est de faire lire la table par `build-pharmaciens.py` au moment de la génération
pour produire de vraies pages.

**Tester sans Supabase** : un faux serveur PostgREST/GoTrue suffit à exercer la liste, la
lecture, la connexion et le CRUD hors ligne ; c'est ainsi que la section a été validée.

### Régénérer

```bash
python3 build-pharmaciens.py            # pages + feuille de style
python3 build-pharmaciens-assets.py     # visuels (seulement si palette ou photos changent)
```

`build-pharmaciens.py` dérive `pharmaciens/assets/css/styles.css` de la charte LFDR en
substituant la palette (table `HEX_MAP` / `RGB_MAP`), puis ajoute les composants propres
au site (encadrés, étapes numérotées, chiffres-clés, nuages de mots-clés). Le script
d'interactions est partagé avec le site principal (`../assets/js/main.js`) ; les polices
sont en revanche recopiées dans `pharmaciens/assets/webfonts/` (avec la feuille
`typographie.css`), car le workflow GitHub Pages exclut `assets/fonts` — un motif rsync
qui s'appliquerait aussi à un sous-dossier portant le même nom.

### Logo

La marque (croix d'officine formée de deux lobes) vient de `Marque-source.webp`, à la
racine : un aplat de deux verts sur fond blanc. `recolor_mark()` la relit comme un mélange
entre le blanc du fond et l'un des deux verts, en déduit l'opacité de chaque pixel — ce qui
préserve l'antialiasing — et la repeint dans la palette du site. Trois déclinaisons, réglées
en tête du script :

| Constante | Usage | Couleurs |
|---|---|---|
| `MARK_DARK` | fonds clairs (`logo.png`, `marque.png`) | vert profond + sauge |
| `MARK_LIGHT` | fonds sombres (`logo-light.png`, `marque-light.png`, image de partage) | vert pharmacie + menthe |
| `MARK_ICON` | favicons | sauge + menthe, plus contrastées pour rester lisibles à 16 px |

Pour changer de marque, remplacez `Marque-source.webp` et ajustez les deux verts sources
(`_SRC_DARK`, `_SRC_BRIGHT`) s'ils diffèrent, puis relancez le script.

`build-pharmaciens-assets.py` produit les visuels dans `pharmaciens/assets/img/` :
photographies du dépôt étalonnées dans la palette, illustrations de l'univers officine
(comptoir, croix verte, mortier, molécule, façade…) composées en SVG et rendues via
Chromium, logo, favicons, image de partage et texture de fond.

Les photographies d'officine sont à la racine du dépôt (`Pharmacienne-officine.jpg`,
`Pharmacie-armoire.jpg`, `Pharmacie-pilulier.jpg`, `Pharmacie-interieur.jpg`,
`Pharmacie-rayonnages.jpg`). La première sert de hero sur l'accueil ; le script en tire
trois recadrages — rayonnages, geste, portrait — pour les pages liées au métier.
`hero-officine.jpg` est l'ancien hero illustré, conservé comme variante : pour le
remettre, changez le `src` du hero dans `build_home()`.

Le dictionnaire `BLUR` de `build-pharmaciens-assets.py` applique un flou à un recadrage
donné. Il sert pour `rayonnages-pharmacie.jpg`, dont la photo d'origine porte des marques
tierces et des étiquettes de prix en devise étrangère : le flou la ramène à une matière
d'arrière-plan où rien n'est lisible.

Pour ajouter d'autres photos : déposez-les à la racine du dépôt, ajoutez une ligne dans
`PHOTOS` (source, nom de sortie, largeur, saturation, intensité du virage vert) ou dans
`CROPS` (source, nom de sortie, géométrie de recadrage), puis relancez le script.

**Chaque page porte une image différente** : 39 visuels pour 39 emplacements, aucun
doublon. Pour le vérifier après une modification :

```bash
cd pharmaciens && grep -oh '<img src="assets/img/[a-z0-9._-]*"' *.html | sort | uniq -c | sort -rn | head
```

Les visuels de l'univers officine (photographies et recadrages) vont aux pages qui parlent
du métier et de la cession ; les pages de placement et de structuration reprennent la
photographie d'architecture du site LFDR. Trois photos du dépôt restent disponibles pour
de futurs arbitrages : `coupole-lafayette.jpg`, `opera-garnier.jpg` et
`detail-raffinement.jpg`.

### Contenu et prudence rédactionnelle

Les pages décrivent les régimes fiscaux **par leur logique et leurs références d'articles**,
sans reproduire seuils, taux ni montants : ceux-ci changent à chaque loi de finances et
seraient périmés avant d'être lus. Chaque page renvoie vers un chiffrage à réaliser avec
l'expert-comptable, l'avocat fiscaliste et le notaire du client. Le pied de page et les
mentions légales portent les avertissements correspondants.

## Personnaliser le design

Tout est centralisé dans `assets/css/styles.css` via des variables CSS (`:root`) :
couleurs (`--green`, `--gold`, `--cream`…), typographies, rythme. Les polices
(Cormorant Garamond + Jost) sont chargées depuis Google Fonts, avec repli système.

## Déploiement

Site 100 % statique, publié en ligne sur **GitHub Pages** (`.github/workflows/pages.yml`,
déclenché à chaque push sur la branche déployée) et sur **Render** (site statique).
Le relais de cours (`server/`) est un service à part, également sur Render — voir
`server/package.json`. Reste déployable tel quel sur tout hébergeur statique classique
si besoin ; pour GitHub Pages, servez la racine du dépôt.

## Structure

```
index.html, vos-besoins.html, …      Pages générées (site LFDR)
assets/css/styles.css                Design system
assets/js/main.js                    Interactions (menu, reveals, transitions, formulaire)
assets/img/*.svg                     Logo, hero et visuels (remplaçables)
build.py                             Générateur du site LFDR

pharmaciens/                         Site « Officine & Patrimoine » (marque LFDR)
  index.html, votre-situation.html…  42 pages générées
  admin.html                         Rédaction des articles (écrite à la main)
  assets/js/ressources*.js           Section Ressources (lecture et rédaction)
  assets/css/styles.css              Charte LFDR en palette « vert officine »
  assets/img/                        Visuels de la marque
  sitemap.xml, robots.txt            Référencement
build-pharmaciens.py                 Générateur du site pharmaciens
build-pharmaciens-assets.py          Générateur des visuels du site pharmaciens
pharmaciens-LISEZ-MOI.txt            Notice de mise en ligne, jointe à l'archive
supabase-articles.sql                Table des articles (section Ressources)
supabase-articles-seed.sql           Trois articles de départ
```
