# -*- coding: utf-8 -*-
"""
Générateur statique de « L'Écosystème patrimonial ».
Importé par build.py :  import ecosysteme.build_ecosysteme as eco ; eco.build_all()

Produit, dans le DA du site (classes existantes) :
  /ecosysteme-patrimonial/index.html                      (hub)
  /ecosysteme-patrimonial/<categorie>/index.html          (annuaire)
  /ecosysteme-patrimonial/<categorie>/<institution>/index.html  (fiche)
  /sitemap-ecosysteme.xml                                 (pages publiques)

SEO complet par page : <title>, meta description, canonical, robots, Open Graph,
JSON-LD (CollectionPage/ItemList/WebPage/Organization/BreadcrumbList), fil d'Ariane.
Les valeurs peuvent être surchargées par page via le champ `seo` des données
(éditable en administration / export data.json).
"""
import os, re, html, json
import build  # réutilise header/footer/cta/brand du site
from . import data as DATA

ROOT = build.ROOT
SITE = "https://lafinancierederochechouart.com"
BASE = "/ecosysteme-patrimonial"
OUTDIR = os.path.join(ROOT, "ecosysteme-patrimonial")

# ----------------------------------------------------------------------------
def esc(s): return html.escape(s or "")

def _abs(markup):
    """Rend absolus les liens/sources relatifs du header/footer pour les sous-dossiers."""
    markup = re.sub(r'(href|src)="(?!https?:|/|#|mailto:|tel:|data:)', r'\1="/', markup)
    return markup

HEADER = _abs(build.render_header())
FOOTER = _abs(build.render_footer())
try:
    CTA = _abs(build.cta_band())
except Exception:
    CTA = ""

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">')

def head(title, desc, canonical, robots="index,follow", og_image=None, jsonld=None, seo=None):
    seo = seo or {}
    title = seo.get("title") or title
    desc = seo.get("description") or desc
    canonical = seo.get("canonical") or canonical
    robots = seo.get("robots") or robots
    ogt = seo.get("og_title") or title
    ogd = seo.get("og_description") or desc
    ogi = seo.get("og_image") or og_image or (SITE + "/assets/img/paris-colonnade.jpg")
    jl = ""
    for obj in (jsonld or []):
        jl += '<script type="application/ld+json">%s</script>' % json.dumps(obj, ensure_ascii=False)
    return ("<!doctype html><html lang=\"fr\"><head><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            "<title>%s</title><meta name=\"description\" content=\"%s\">"
            "<link rel=\"canonical\" href=\"%s\"><meta name=\"robots\" content=\"%s\">"
            "<meta property=\"og:type\" content=\"website\"><meta property=\"og:site_name\" content=\"La Financière de Rochechouart\">"
            "<meta property=\"og:title\" content=\"%s\"><meta property=\"og:description\" content=\"%s\">"
            "<meta property=\"og:url\" content=\"%s\"><meta property=\"og:image\" content=\"%s\">"
            "<link rel=\"icon\" href=\"/assets/img/monogram.svg\">%s"
            "<link rel=\"stylesheet\" href=\"/assets/css/styles.css\">"
            "<link rel=\"stylesheet\" href=\"/assets/css/ecosysteme.css\">%s"
            "</head><body>%s<main>"
            % (esc(title), esc(desc), esc(canonical), esc(robots), esc(ogt), esc(ogd),
               esc(canonical), esc(ogi), FONTS, jl, HEADER))

TAIL = ("</main>%s<script src=\"/assets/js/main.js\"></script>"
        "<script src=\"/assets/js/supabase-config.js\"></script>"
        "<script src=\"/assets/js/ecosysteme.js\"></script></body></html>") % FOOTER

def hero(eyebrow, h1, lede, crumbs, img=None):
    items = []
    for i, (t, h) in enumerate(crumbs):
        if h:
            items.append('<a href="%s">%s</a>' % (h, esc(t)))
        else:
            items.append('<span style="color:#fff;opacity:.95">%s</span>' % esc(t))
        if i < len(crumbs) - 1:
            items.append('<span>/</span>')
    crumb = "".join(items)
    cls = "page-hero page-hero--photo" if img else "page-hero"
    style = (' style="background-image:url(\'%s\')"' % img) if img else ""
    return ('<section class="%s"%s><div class="container"><div class="page-hero__inner">'
            '<nav class="breadcrumb" aria-label="Fil d’Ariane">%s</nav>'
            '<p class="eyebrow" style="color:var(--gold-light);margin-bottom:14px" data-reveal>%s</p>'
            '<h1 data-reveal>%s</h1>'
            '<p class="lede" data-reveal data-delay="1" style="margin-top:18px">%s</p>'
            '</div></div></section>'
            % (cls, style, crumb, esc(eyebrow), esc(h1), esc(lede)))

def legal_block():
    return ('<section class="section--tight"><div class="container">'
            '<p class="eco-legal" data-reveal>%s</p>'
            '<p style="margin-top:14px"><a class="link-arrow" href="/contact.html">Demander une rectification</a></p>'
            '</div></section>' % esc(DATA.LEGAL))

def write(path, content):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(content)
    print("wrote", path)

def org_jsonld(name, url=None):
    o = {"@context": "https://schema.org", "@type": "Organization", "name": name}
    if url: o["url"] = url
    return o

def breadcrumb_jsonld(crumbs):
    items = []
    for i, (t, h) in enumerate(crumbs):
        it = {"@type": "ListItem", "position": i + 1, "name": t}
        if h: it["item"] = SITE + h if h.startswith("/") else h
        items.append(it)
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}

# ----------------------------------------------------------------------------
def build_all():
    d = DATA.load()
    main = d["main"]; fams = d["families"]; cats = d["categories"]; insts = d["institutions"]

    cat_by_slug = {c["slug"]: c for c in cats}
    fam_by_slug = {f["slug"]: f for f in fams}

    # index institutions par catégorie (principale + secondaires)
    def inst_cats(inst):
        s = set([inst.get("primary_category")])
        s.update(inst.get("categories", []) or [])
        return [x for x in s if x]
    pub_count = {c["slug"]: 0 for c in cats}
    cat_insts = {c["slug"]: [] for c in cats}
    for ins in insts:
        for cs in inst_cats(ins):
            if cs in cat_insts:
                cat_insts[cs].append(ins)
                if ins.get("status") == "published":
                    pub_count[cs] += 1

    sitemap = [BASE + "/"]

    # ---------- PAGE PRINCIPALE ----------
    crumbs = [("Accueil", "/"), ("L’Écosystème patrimonial", None)]
    cards_by_fam = {f["slug"]: [] for f in fams}
    for c in sorted(cats, key=lambda x: x["sort"]):
        n = pub_count[c["slug"]]
        if n == 0 and c.get("empty_mode") == "hide":
            continue
        badge = ('<span class="eco-count">%d</span>' % n if n else
                 '<span class="eco-soon">Prochainement</span>')
        cards_by_fam[c["family_slug"]].append(
            '<a class="eco-cat-card" href="%s/%s/" data-reveal data-name="%s">'
            '<div class="eco-cat-card__top"><h3>%s</h3>%s</div>'
            '<p>%s</p><span class="link-arrow">Découvrir les acteurs %s</span></a>'
            % (BASE, c["slug"], esc(c["name"].lower()), esc(c["name"]), badge,
               esc(c["short_desc"]), build.arrow()))
    fam_sections = []
    for f in sorted(fams, key=lambda x: x["sort"]):
        cc = cards_by_fam[f["slug"]]
        if not cc:
            continue
        fam_sections.append(
            '<div class="eco-family" data-reveal><p class="eyebrow">%s</p>'
            '<h2 class="title-md">%s</h2><p class="muted" style="max-width:70ch">%s</p>'
            '<div class="eco-cat-grid">%s</div></div>'
            % ("Famille", esc(f["name"]), esc(f["description"]), "".join(cc)))

    HERO_IMG = "/assets/img/" + main.get("hero_image", "ecosysteme-hero.jpg")
    body = hero(main["eyebrow"], main["h1"], main["description"], crumbs, img=HERO_IMG)
    body += ('<section class="section"><div class="container">'
             '<div style="max-width:72ch" data-reveal><p>%s</p></div>'
             '<div class="eco-search" data-reveal data-delay="1">'
             '<input type="search" id="eco-cat-search" placeholder="Rechercher une catégorie…" '
             'aria-label="Rechercher une catégorie">'
             '</div>'
             '<div id="eco-families">%s</div>'
             '<p class="eco-empty" id="eco-cat-empty" hidden>Aucune catégorie ne correspond à votre recherche.</p>'
             '</div></section>' % (esc(main["intro"]), "".join(fam_sections)))
    body += legal_block() + CTA

    jl = [breadcrumb_jsonld(crumbs),
          {"@context": "https://schema.org", "@type": "CollectionPage",
           "name": main["h1"], "description": main["description"],
           "url": SITE + BASE + "/", "isPartOf": {"@type": "WebSite", "name": "La Financière de Rochechouart", "url": SITE}}]
    doc = head(main["h1"], main["description"], SITE + BASE + "/",
               og_image=SITE + "/assets/img/" + main.get("hero_image", "paris-colonnade.jpg"),
               jsonld=jl, seo=main.get("seo")) + body + TAIL
    write("ecosysteme-patrimonial/index.html", doc)

    # ---------- PAGES DE CATÉGORIES ----------
    for c in cats:
        fam = fam_by_slug.get(c["family_slug"], {})
        url = "%s/%s/" % (BASE, c["slug"])
        n = pub_count[c["slug"]]
        indexable = n > 0
        robots = "index,follow" if indexable else "noindex,follow"
        if indexable:
            sitemap.append(url)
        ccrumbs = [("Accueil", "/"), ("L’Écosystème patrimonial", BASE + "/"), (c["name"], None)]
        h1 = c.get("h1") or c["name"]
        intro = c.get("intro") or c["short_desc"]
        these = cat_insts[c["slug"]]

        # données embarquées pour le filtrage client
        def inst_json(ins):
            return {
                "slug": ins["slug"], "name": ins["name"],
                "cat": c["slug"], "canonical": "%s/%s/%s/" % (BASE, ins.get("primary_category", c["slug"]), ins["slug"]),
                "spec": ins.get("short_spec", ""),
                "city": ins.get("hq_city", ""), "country": ins.get("hq_country", ""),
                "region": ins.get("hq_region", ""),
                "expertises": ins.get("expertises", []),
                "status": ins.get("status", "draft"),
                "year": ins.get("year_founded"),
            }
        payload = {
            "category": c["slug"],
            "expertises": c.get("expertises", []),
            "items": [inst_json(i) for i in these],
        }

        def card(ins):
            canonical = "%s/%s/%s/" % (BASE, ins.get("primary_category", c["slug"]), ins["slug"])
            logo = ('<div class="eco-card__logo"><img src="%s" alt="%s" loading="lazy"></div>'
                    % (ins["logo_url"], esc(ins.get("logo_alt") or ins["name"]))) if ins.get("logo_url") else \
                   ('<div class="eco-card__logo eco-card__logo--txt"><span>%s</span></div>' % esc(ins["name"][:2].upper()))
            exps = "".join('<span class="eco-tag">%s</span>' % esc(e) for e in (ins.get("expertises") or [])[:3])
            loc = esc(", ".join([x for x in [ins.get("hq_city"), ins.get("hq_country")] if x]))
            draft = '<span class="eco-draft">Brouillon</span>' if ins.get("status") != "published" else ""
            return ('<article class="eco-card" data-slug="%s">%s'
                    '<a class="eco-card__link" href="%s"><h3>%s %s</h3>'
                    '<p class="eco-card__spec">%s</p>'
                    '<p class="eco-card__loc">%s</p>'
                    '<div class="eco-card__tags">%s</div>'
                    '<span class="link-arrow">Découvrir l’institution %s</span></a>'
                    '<button type="button" class="btn btn--ghost eco-card__contact" '
                    'data-inst="%s" data-inst-name="%s" data-cat="%s">Contacter</button>'
                    '</article>'
                    % (ins["slug"], logo, canonical, esc(ins["name"]), draft, esc(ins.get("short_spec","")),
                       loc or "—", exps, build.arrow(), esc(ins["slug"]), esc(ins["name"]), esc(c["name"])))

        cards_html = "".join(card(i) for i in these)
        empty_state = ('<div class="eco-empty-state"><p>Cette catégorie sera prochainement '
                       'enrichie. La Financière de Rochechouart peut néanmoins vous orienter '
                       'vers les interlocuteurs adaptés.</p>'
                       '<button type="button" class="btn btn--solid eco-card__contact" '
                       'data-cat="%s">Être accompagné</button></div>' % esc(c["name"])) if not these else ""

        filters = (
            '<div class="eco-filters" data-reveal>'
            '<div class="eco-filters__row">'
            '<input type="search" id="eco-q" placeholder="Nom, ville, expertise…" aria-label="Rechercher">'
            '<select id="eco-f-country" aria-label="Pays"><option value="">Tous les pays</option></select>'
            '<select id="eco-f-city" aria-label="Ville"><option value="">Toutes les villes</option></select>'
            '<select id="eco-sort" aria-label="Trier"><option value="az">A → Z</option>'
            '<option value="za">Z → A</option><option value="recent">Récemment ajoutées</option></select>'
            '</div>'
            '<div class="eco-chips" id="eco-expertise-chips"></div>'
            '<div class="eco-filters__meta"><span id="eco-result-count"></span>'
            '<button type="button" id="eco-reset" class="eco-reset">Réinitialiser les filtres</button></div>'
            '</div>')

        cat_img = "/assets/img/" + (c.get("hero_image") or main.get("hero_image", "ecosysteme-hero.jpg"))
        body = hero("La Financière de Rochechouart — Écosystème", h1, intro, ccrumbs, img=cat_img)
        body += ('<section class="section"><div class="container">'
                 + (filters if these else "")
                 + '<div class="eco-grid" id="eco-grid">%s</div>' % cards_html
                 + '<p class="eco-empty" id="eco-no-result" hidden>Aucune institution ne correspond à vos critères.</p>'
                 + empty_state
                 + '<script type="application/json" id="eco-data">%s</script>' % json.dumps(payload, ensure_ascii=False)
                 + '</div></section>')
        body += legal_block() + CTA

        jl = [breadcrumb_jsonld(ccrumbs),
              {"@context": "https://schema.org", "@type": "CollectionPage",
               "name": h1, "description": intro, "url": SITE + url},
              {"@context": "https://schema.org", "@type": "ItemList",
               "itemListElement": [
                   {"@type": "ListItem", "position": i + 1, "name": ins["name"],
                    "url": SITE + "%s/%s/%s/" % (BASE, ins.get("primary_category", c["slug"]), ins["slug"])}
                   for i, ins in enumerate([x for x in these if x.get("status") == "published"])]}]
        doc = head("%s — Écosystème patrimonial" % h1, intro, SITE + url, robots=robots,
                   jsonld=jl, seo=c.get("seo")) + body + TAIL
        write("ecosysteme-patrimonial/%s/index.html" % c["slug"], doc)

        # ---------- FICHES ----------
        for ins in these:
            # une seule URL canonique = catégorie principale
            if ins.get("primary_category", c["slug"]) != c["slug"]:
                continue
            furl = "%s/%s/%s/" % (BASE, c["slug"], ins["slug"])
            published = ins.get("status") == "published"
            frobots = "index,follow" if published else "noindex,follow"
            if published:
                sitemap.append(furl)
            fcrumbs = [("Accueil", "/"), ("L’Écosystème patrimonial", BASE + "/"),
                       (c["name"], "%s/%s/" % (BASE, c["slug"])), (ins["name"], None)]
            logo = ('<div class="eco-fiche__logo"><img src="%s" alt="%s"></div>'
                    % (ins["logo_url"], esc(ins.get("logo_alt") or ins["name"]))) if ins.get("logo_url") else \
                   ('<div class="eco-fiche__logo eco-fiche__logo--txt"><span>%s</span></div>' % esc(ins["name"][:2].upper()))
            site_link = ('<a class="link-arrow" href="%s" target="_blank" rel="noopener nofollow">Site officiel %s</a>'
                         % (esc(ins["website"]), build.arrow())) if ins.get("website") else ""
            exps = "".join('<span class="eco-tag">%s</span>' % esc(e) for e in (ins.get("expertises") or []))
            sections = ""
            if ins.get("full_desc"):
                sections += ('<div class="eco-fiche__sec" data-reveal><p class="eyebrow">Présentation</p>%s</div>'
                             % ins["full_desc"])
            if ins.get("expertises"):
                sections += ('<div class="eco-fiche__sec" data-reveal><p class="eyebrow">Expertises et services</p>'
                             '<div class="eco-fiche__tags">%s</div></div>' % exps)
            loc = esc(", ".join([x for x in [ins.get("hq_address"), ins.get("hq_city"), ins.get("hq_country")] if x]))
            if loc:
                sections += ('<div class="eco-fiche__sec" data-reveal><p class="eyebrow">Implantation</p>'
                             '<p class="muted">%s</p></div>' % loc)

            body = hero("La Financière de Rochechouart — Écosystème", ins["name"],
                        ins.get("short_spec", c["name"]), fcrumbs, img=cat_img)
            body += ('<section class="section"><div class="container">'
                     '<div class="eco-fiche__head" data-reveal>%s'
                     '<div class="eco-fiche__meta"><p class="eyebrow">%s</p>'
                     '<p class="eco-fiche__spec">%s</p>%s '
                     '<button type="button" class="btn btn--solid eco-card__contact" '
                     'data-inst="%s" data-inst-name="%s" data-cat="%s">Contacter</button></div></div>'
                     '%s</div></section>'
                     % (logo, esc(c["name"]), esc(ins.get("short_spec","")), site_link,
                        esc(ins["slug"]), esc(ins["name"]), esc(c["name"]), sections))
            body += legal_block() + CTA

            jl = [breadcrumb_jsonld(fcrumbs),
                  {"@context": "https://schema.org", "@type": "WebPage",
                   "name": ins["name"], "url": SITE + furl,
                   "about": org_jsonld(ins["name"], ins.get("website")),
                   "publisher": org_jsonld("La Financière de Rochechouart", SITE)}]
            doc = head("%s — %s" % (ins["name"], c["name"]),
                       ins.get("short_spec") or ("%s — %s" % (ins["name"], c["name"])),
                       SITE + furl, robots=frobots, jsonld=jl, seo=ins.get("seo")) + body + TAIL
            write("ecosysteme-patrimonial/%s/%s/index.html" % (c["slug"], ins["slug"]), doc)

    # ---------- SITEMAP ----------
    urls = "".join('<url><loc>%s%s</loc></url>' % (SITE, u) for u in sitemap)
    sm = ('<?xml version="1.0" encoding="UTF-8"?>'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">%s</urlset>' % urls)
    write("sitemap-ecosysteme.xml", sm)
    print("ecosysteme: %d catégories, %d fiches, %d URLs publiques" % (len(cats), len(insts), len(sitemap)))
