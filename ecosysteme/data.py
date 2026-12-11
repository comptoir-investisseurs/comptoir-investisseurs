# -*- coding: utf-8 -*-
"""
Données de génération de « L'Écosystème patrimonial ».

Source de vérité à l'exécution = Supabase (voir supabase-ecosysteme.sql).
Ce module fournit la MÊME structure pour la génération statique (build.py) :
l'admin exporte un ecosysteme/data.json qui remplace ces valeurs par défaut.
Tant qu'aucun export n'est présent, on génère la taxonomie + des fiches
BROUILLON non indexables (fixtures de test), jamais de fausses fiches publiées.
"""
import json, os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))

def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    s = s.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s

# Réglages de la page principale (dupliqués dans eco_settings.main)
MAIN = {
    "eyebrow": "LA FINANCIÈRE DE ROCHECHOUART — RESEARCH",
    "h1": "L’Écosystème patrimonial",
    "description": "Découvrez les institutions, maisons et professionnels qui composent "
                   "l’écosystème financier, juridique et patrimonial, en France et à l’international.",
    "intro": "La structuration, la gestion et la transmission d’un patrimoine mobilisent une "
             "pluralité d’expertises. La Financière de Rochechouart propose un répertoire "
             "documentaire des différents acteurs de la place, permettant d’appréhender la "
             "diversité des institutions et des savoir-faire qui composent cet environnement.",
    "hero_image": "ecosysteme-hero.jpg",
    "seo": {},
}

LEGAL = ("Les informations présentées dans cette rubrique sont fournies à titre documentaire "
         "et informatif, sur la base de sources publiques. Le référencement d’une institution "
         "ne constitue ni une recommandation, ni une validation de ses services, et n’implique "
         "pas nécessairement l’existence d’une relation commerciale, contractuelle ou de "
         "partenariat avec La Financière de Rochechouart.")

# (nom de famille, description courte)
FAMILIES = [
    ("Institutions financières et gestion d’actifs",
     "Assureurs, banques, sociétés de gestion et acteurs de l’investissement."),
    ("Expertises juridiques, fiscales et comptables",
     "Avocats, notaires, experts-comptables et conseils spécialisés."),
    ("Entrepreneuriat et transmission d’entreprise",
     "M&A, banques d’affaires, conseil en cession, acquisition et financement."),
    ("Immobilier et actifs de prestige",
     "Immobilier d’exception, art, collection et actifs tangibles."),
    ("Recherche, données et institutions professionnelles",
     "Données, notation, médias, associations et technologies patrimoniales."),
]

# (nom de catégorie, index famille, description courte)
CATEGORIES = [
    # Famille A
    ("Compagnies d’assurance-vie françaises", 0, "Porteurs de contrats d’assurance-vie de droit français."),
    ("Compagnies d’assurance-vie luxembourgeoises", 0, "Assureurs luxembourgeois et architecture du triangle de sécurité."),
    ("Banques privées", 0, "Gestion privée, gestion sous mandat et services patrimoniaux."),
    ("Banques dépositaires", 0, "Conservation des actifs et services dépositaires."),
    ("Banques d’investissement", 0, "Marchés de capitaux, financement et conseil."),
    ("Sociétés de gestion d’actifs", 0, "Gérants de fonds et mandats d’investissement."),
    ("Sociétés de Private Equity", 0, "Capital-investissement et prises de participation."),
    ("Sociétés de Private Debt", 0, "Dette privée et financement désintermédié."),
    ("Sociétés de gestion immobilière", 0, "Gestion d’actifs et de véhicules immobiliers."),
    ("Sociétés de gestion de SCPI", 0, "Sociétés de gestion de parts de SCPI."),
    ("Émetteurs de produits structurés", 0, "Banques émettrices de produits structurés."),
    ("Plateformes de produits structurés", 0, "Plateformes de structuration et de distribution."),
    ("Courtiers et plateformes d’investissement", 0, "Intermédiation et accès aux marchés."),
    ("Établissements de financement spécialisé", 0, "Financements dédiés et crédits spécialisés."),
    ("Acteurs du crédit lombard", 0, "Financements adossés à un patrimoine financier."),
    # Famille B
    ("Cabinets d’avocats fiscalistes", 1, "Fiscalité patrimoniale et internationale."),
    ("Cabinets d’avocats en droit des affaires", 1, "Droit des sociétés et opérations."),
    ("Cabinets d’avocats en droit patrimonial", 1, "Transmission, succession et organisation du patrimoine."),
    ("Cabinets d’avocats spécialisés en mobilité internationale", 1, "Expatriation, résidence et mobilité."),
    ("Études notariales", 1, "Actes authentiques, transmission et immobilier."),
    ("Cabinets d’expertise comptable", 1, "Comptabilité, obligations et conseil."),
    ("Cabinets d’audit", 1, "Audit, commissariat aux comptes et attestation."),
    ("Cabinets de conseil fiscal international", 1, "Structuration fiscale transfrontalière."),
    ("Fiduciaires", 1, "Administration et structuration fiduciaire."),
    ("Administrateurs et mandataires judiciaires", 1, "Procédures et mandats judiciaires."),
    ("Cabinets spécialisés en évaluation d’entreprise", 1, "Valorisation et expertise financière."),
    # Famille C
    ("Cabinets de fusion-acquisition (M&A)", 2, "Conseil en cession, acquisition et rapprochement."),
    ("Banques d’affaires", 2, "Conseil financier et opérations de haut de bilan."),
    ("Conseils en cession et acquisition d’entreprise", 2, "Accompagnement des opérations de transmission."),
    ("Plateformes de transmission d’entreprise", 2, "Mise en relation et transmission."),
    ("Fonds de capital-transmission", 2, "LBO, MBO, OBO et capital-transmission."),
    ("Conseils en levée de fonds", 2, "Structuration et levée de capitaux."),
    ("Cabinets de conseil en stratégie", 2, "Stratégie d’entreprise et transformation."),
    ("Acteurs du financement d’entreprise", 2, "Financement et dette d’entreprise."),
    ("Cabinets spécialisés en restructuration", 2, "Retournement et restructuration."),
    # Famille D
    ("Agences immobilières de prestige", 3, "Immobilier d’exception et biens rares."),
    ("Chasseurs immobiliers", 3, "Recherche de biens pour le compte d’acquéreurs."),
    ("Experts immobiliers", 3, "Expertise et évaluation immobilière."),
    ("Conseils en immobilier d’entreprise", 3, "Bureaux, commerces et actifs professionnels."),
    ("Maisons de ventes aux enchères", 3, "Ventes publiques d’œuvres et d’objets."),
    ("Experts en œuvres d’art", 3, "Expertise, authentification et conseil."),
    ("Galeries d’art", 3, "Marché de l’art et accompagnement des collectionneurs."),
    ("Experts automobiles de collection", 3, "Expertise d’automobiles de collection."),
    ("Spécialistes des automobiles de prestige", 3, "Acquisition et gestion d’automobiles d’exception."),
    ("Experts en horlogerie et joaillerie", 3, "Expertise horlogère et joaillière."),
    ("Acteurs du financement d’actifs de collection", 3, "Financement d’actifs tangibles de collection."),
    ("Spécialistes des investissements viticoles", 3, "Vignobles, grands crus et actifs viticoles."),
    ("Acteurs du yachting et de l’aviation privée", 3, "Yachts et aviation privée."),
    # Famille E
    ("Fournisseurs de données financières", 4, "Données de marché et information financière."),
    ("Agences de notation", 4, "Notation de crédit et d’émetteurs."),
    ("Médias financiers spécialisés", 4, "Presse et médias économiques et financiers."),
    ("Associations professionnelles", 4, "Fédérations et associations de place."),
    ("Organisations patronales", 4, "Représentation des entreprises."),
    ("Chambres de commerce", 4, "Appui aux entreprises et aux territoires."),
    ("Instituts de recherche économique", 4, "Recherche et analyse économiques."),
    ("Organismes de formation financière", 4, "Formation et certification financières."),
    ("Éditeurs de logiciels patrimoniaux", 4, "Outils de gestion et d’agrégation patrimoniale."),
    ("Fintechs et Wealthtechs", 4, "Technologies financières et patrimoniales."),
]

# Expertises filtrables par slug de catégorie (exemples du prompt).
CATEGORY_EXPERTISES = {
    "cabinets-d-avocats-fiscalistes": ["Fiscalité patrimoniale","Fiscalité internationale","Droit des sociétés",
        "Fusion-acquisition","Transmission d’entreprise","Droit successoral","Droit immobilier",
        "Mobilité internationale","Contentieux fiscal"],
    "cabinets-de-fusion-acquisition-m-a": ["Cession","Acquisition","Levée de fonds","LBO","MBO","OBO",
        "Small Cap","Mid Cap","Large Cap","Spécialisation sectorielle"],
    "compagnies-d-assurance-vie-luxembourgeoises": ["Assurance-vie luxembourgeoise","Contrat de capitalisation",
        "PER","FID","FAS","Clientèle internationale"],
    "compagnies-d-assurance-vie-francaises": ["Assurance-vie française","Contrat de capitalisation","PER"],
    "banques-privees": ["Gestion privée","Gestion sous mandat","Banque dépositaire","Crédit lombard",
        "Financement immobilier","Banque d’affaires","Clientèle internationale"],
}

def build_families():
    out = []
    for i, (name, desc) in enumerate(FAMILIES):
        out.append({"slug": slugify(name), "name": name, "description": desc, "sort": i})
    return out

def build_categories():
    fam = build_families()
    out = []
    for i, (name, fidx, desc) in enumerate(CATEGORIES):
        slug = slugify(name)
        out.append({
            "slug": slug, "name": name, "family_slug": fam[fidx]["slug"],
            "short_desc": desc, "sort": i,
            "expertises": CATEGORY_EXPERTISES.get(slug, []),
            "empty_mode": "coming_soon",
        })
    return out

# Fiches BROUILLON (fixtures de test, status=draft → noindex, hors sitemap).
# Aucune donnée chiffrée inventée ; descriptions neutres et génériques.
DRAFT_INSTITUTIONS = [
    {
        "slug": "exemple-banque-privee",
        "name": "Exemple — Maison de gestion privée",
        "primary_category": "banques-privees",
        "status": "draft",
        "short_spec": "Fiche de démonstration (brouillon, non indexée).",
        "hq_city": "Paris", "hq_country": "France", "hq_region": "Île-de-France",
        "expertises": ["Gestion privée","Gestion sous mandat","Crédit lombard"],
        "full_desc": "<p>Fiche d’exemple générée pour la recette de l’interface. "
                     "Elle n’est pas indexée et sera remplacée par des fiches réelles "
                     "saisies en administration.</p>",
    },
    {
        "slug": "exemple-assureur-luxembourgeois",
        "name": "Exemple — Compagnie d’assurance-vie luxembourgeoise",
        "primary_category": "compagnies-d-assurance-vie-luxembourgeoises",
        "status": "draft",
        "short_spec": "Fiche de démonstration (brouillon, non indexée).",
        "hq_city": "Luxembourg", "hq_country": "Luxembourg",
        "expertises": ["Assurance-vie luxembourgeoise","FID","FAS"],
        "full_desc": "<p>Fiche d’exemple non indexée, destinée à la recette de l’annuaire "
                     "et des fiches individuelles.</p>",
    },
]

def load():
    """Retourne la structure complète, en privilégiant un export admin si présent."""
    jpath = os.path.join(HERE, "data.json")
    if os.path.exists(jpath):
        with open(jpath, encoding="utf-8") as f:
            return json.load(f)
    return {
        "main": MAIN,
        "legal": LEGAL,
        "families": build_families(),
        "categories": build_categories(),
        "institutions": DRAFT_INSTITUTIONS,
    }
