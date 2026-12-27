/* Officine & Patrimoine — section Ressources (liste et lecture d'articles)
 *
 * Les articles vivent dans la table `articles` de Supabase (voir
 * supabase-articles.sql) et sont rédigés depuis admin.html. Cette page les lit
 * en anonyme : la politique RLS ne laisse sortir que les articles publiés.
 *
 * Même approche que le CRM du site principal : appels REST directs, sans SDK.
 */
(function () {
  'use strict';

  if (typeof SUPABASE_URL === 'undefined') { return; }
  var API = SUPABASE_URL + '/rest/v1';
  var HEADERS = { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY };

  var SITE = 'https://www.officine-patrimoine.fr';

  /* ---------- Utilitaires ---------- */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function imgSrc(name) {
    if (!name) { return 'assets/img/ordonnance.jpg'; }
    return /^https?:\/\//i.test(name) ? name : 'assets/img/' + name;
  }

  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
              'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function dateFr(iso) {
    if (!iso) { return ''; }
    var d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
    if (isNaN(d)) { return ''; }
    return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* Markdown allégé. Le texte est échappé AVANT toute mise en forme : le corps
     d'un article ne peut donc pas injecter de HTML, même rédigé depuis l'admin. */
  function inline(t) {
    return t
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, href) {
        if (!/^(https?:\/\/|\/|[a-z0-9._-]+\.html)/i.test(href)) { return label; }
        var ext = /^https?:\/\//i.test(href);
        return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + label + '</a>';
      });
  }

  function mdToHtml(src) {
    var lines = esc(src || '').split(/\r?\n/);
    var out = [], para = [], list = [], quote = [];

    function flushPara() { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } }
    function flushList() {
      if (list.length) {
        out.push('<ul class="checklist">' + list.map(function (i) { return '<li>' + inline(i) + '</li>'; }).join('') + '</ul>');
        list = [];
      }
    }
    function flushQuote() {
      if (quote.length) { out.push('<blockquote class="art-quote"><p>' + inline(quote.join(' ')) + '</p></blockquote>'); quote = []; }
    }
    function flushAll() { flushPara(); flushList(); flushQuote(); }

    lines.forEach(function (raw) {
      var line = raw.trim();
      if (!line) { flushAll(); return; }

      var m;
      if ((m = line.match(/^###\s+(.*)$/))) { flushAll(); out.push('<h3>' + inline(m[1]) + '</h3>'); return; }
      if ((m = line.match(/^##\s+(.*)$/)))  { flushAll(); out.push('<h2 class="title-md">' + inline(m[1]) + '</h2><hr class="rule">'); return; }
      if ((m = line.match(/^&gt;\s*(.*)$/))) { flushPara(); flushList(); quote.push(m[1]); return; }
      if ((m = line.match(/^[-*]\s+(.*)$/))) { flushPara(); flushQuote(); list.push(m[1]); return; }

      flushList(); flushQuote(); para.push(line);
    });
    flushAll();
    return out.join('');
  }

  function get(path) {
    return fetch(API + path, { headers: HEADERS }).then(function (r) {
      if (!r.ok) { throw new Error('HTTP ' + r.status); }
      return r.json();
    });
  }

  function fail(el, msg) {
    el.innerHTML = '<p class="art-empty">' + esc(msg) + '</p>';
  }

  /* ---------- Page liste ---------- */

  function initListe(root) {
    var filtres = document.getElementById('art-filtres');

    get('/articles?select=slug,titre,chapeau,categorie,image,temps_lecture,date_publication'
        + '&publie=eq.true&order=date_publication.desc,created_at.desc')
      .then(function (rows) {
        if (!rows.length) {
          fail(root, 'Les premiers articles paraîtront prochainement.');
          return;
        }
        render(rows, '');
        if (filtres) { buildFiltres(rows, filtres, render); }
      })
      .catch(function () {
        fail(root, 'Les articles ne sont pas disponibles pour le moment. Réessayez dans quelques instants.');
      });

    function render(rows, cat) {
      var list = cat ? rows.filter(function (a) { return a.categorie === cat; }) : rows;
      root.innerHTML = list.map(carte).join('');
    }

    function buildFiltres(rows, host, redraw) {
      var cats = [];
      rows.forEach(function (a) { if (a.categorie && cats.indexOf(a.categorie) < 0) { cats.push(a.categorie); } });
      if (cats.length < 2) { return; }
      cats.sort();
      host.innerHTML = '<button class="art-filtre is-on" data-cat="">Tout</button>'
        + cats.map(function (c) { return '<button class="art-filtre" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
      host.hidden = false;
      host.addEventListener('click', function (e) {
        var btn = e.target.closest('.art-filtre');
        if (!btn) { return; }
        host.querySelectorAll('.art-filtre').forEach(function (b) { b.classList.toggle('is-on', b === btn); });
        redraw(rows, btn.dataset.cat);
      });
    }
  }

  function carte(a) {
    var meta = [a.categorie, dateFr(a.date_publication),
                a.temps_lecture ? a.temps_lecture + ' min de lecture' : '']
      .filter(Boolean).map(esc).join(' · ');
    return '<a class="art-carte" href="article.html?a=' + encodeURIComponent(a.slug) + '">'
      + '<span class="art-carte__media"><img src="' + esc(imgSrc(a.image)) + '" alt="" loading="lazy"></span>'
      + '<span class="art-carte__body">'
      + '<span class="art-carte__meta">' + meta + '</span>'
      + '<h3>' + esc(a.titre) + '</h3>'
      + '<span class="art-carte__chapeau">' + esc(a.chapeau || '') + '</span>'
      + '<span class="link-arrow">Lire l’article <svg width="16" height="16" viewBox="0 0 24 24" fill="none" '
      + 'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M5 12h14M13 6l6 6-6 6"/></svg></span>'
      + '</span></a>';
  }

  /* ---------- Page article ---------- */

  function setMeta(sel, attr, val) {
    var el = document.head.querySelector(sel);
    if (el) { el.setAttribute(attr, val); }
  }

  function initArticle(root) {
    var slug = new URLSearchParams(location.search).get('a');
    if (!slug) { notFound(root); return; }

    get('/articles?select=*&publie=eq.true&slug=eq.' + encodeURIComponent(slug) + '&limit=1')
      .then(function (rows) {
        if (!rows.length) { notFound(root); return; }
        var a = rows[0];
        paint(a, root);
        head(a);
        suite(a);
      })
      .catch(function () {
        fail(root, 'Cet article ne peut pas être affiché pour le moment. Réessayez dans quelques instants.');
      });
  }

  function notFound(root) {
    setMeta('meta[name="robots"]', 'content', 'noindex, follow');
    root.innerHTML = '<p class="art-empty">Cet article n’existe pas ou n’est plus publié. '
      + '<a class="link-arrow" href="ressources.html">Revenir aux ressources</a></p>';
  }

  function paint(a, root) {
    var meta = [a.categorie, dateFr(a.date_publication),
                a.temps_lecture ? a.temps_lecture + ' min de lecture' : '']
      .filter(Boolean).map(esc).join(' · ');

    var fil = document.getElementById('art-fil');
    if (fil) { fil.textContent = a.titre; }

    var h1 = document.getElementById('art-titre');
    if (h1) { h1.textContent = a.titre; }

    var ch = document.getElementById('art-chapeau');
    if (ch) { ch.textContent = a.chapeau || ''; }

    var mt = document.getElementById('art-meta');
    if (mt) { mt.innerHTML = meta; }

    root.innerHTML =
      '<div class="media-frame art-media"><img src="' + esc(imgSrc(a.image)) + '" alt=""></div>'
      + '<div class="art-corps">' + mdToHtml(a.contenu) + '</div>'
      + '<p class="art-signature">' + esc(a.auteur || 'Officine & Patrimoine') + '</p>';
  }

  function head(a) {
    var titre = a.titre + ' · Officine & Patrimoine';
    document.title = titre;
    var url = SITE + '/article.html?a=' + encodeURIComponent(a.slug);
    var desc = a.meta_description || a.chapeau || '';
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[name="keywords"]', 'content', a.mots_cles || '');
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:title"]', 'content', titre);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:type"]', 'content', 'article');
    setMeta('meta[name="twitter:title"]', 'content', titre);
    setMeta('meta[name="twitter:description"]', 'content', desc);

    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: a.titre,
      description: desc,
      datePublished: a.date_publication || undefined,
      dateModified: (a.updated_at || '').slice(0, 10) || undefined,
      articleSection: a.categorie || undefined,
      author: { '@type': 'Organization', name: a.auteur || 'Officine & Patrimoine' },
      publisher: { '@type': 'Organization', name: 'Officine & Patrimoine' },
      mainEntityOfPage: url
    });
    document.head.appendChild(ld);
  }

  /* Trois autres articles, pour ne pas laisser le lecteur en bout de page. */
  function suite(a) {
    var host = document.getElementById('art-suite');
    if (!host) { return; }
    get('/articles?select=slug,titre,chapeau,categorie,image,temps_lecture,date_publication'
        + '&publie=eq.true&slug=neq.' + encodeURIComponent(a.slug)
        + '&order=date_publication.desc&limit=3')
      .then(function (rows) {
        if (!rows.length) { return; }
        host.innerHTML = '<div class="container">'
          + '<p class="eyebrow" data-reveal>À lire également</p>'
          + '<div class="grid grid-3 art-grille" style="margin-top:28px">' + rows.map(carte).join('') + '</div>'
          + '</div>';
        host.hidden = false;
      })
      .catch(function () { /* la page reste lisible sans ce bloc */ });
  }

  /* Partagé avec la page d'administration, pour que l'aperçu de rédaction
     passe exactement par le même rendu que le site public. */
  window.OPArticles = { mdToHtml: mdToHtml, esc: esc, imgSrc: imgSrc, dateFr: dateFr };

  /* ---------- Démarrage ---------- */

  document.addEventListener('DOMContentLoaded', function () {
    var liste = document.getElementById('art-liste');
    if (liste) { initListe(liste); }
    var article = document.getElementById('art-contenu');
    if (article) { initArticle(article); }
  });
})();
