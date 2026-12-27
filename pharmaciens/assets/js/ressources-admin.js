/* Officine & Patrimoine — rédaction des articles (admin.html)
 *
 * Même mécanique que le CRM du site principal : authentification Supabase par
 * email et mot de passe, jeton conservé en sessionStorage, puis appels REST
 * directs sur la table `articles`. Les politiques RLS (supabase-articles.sql)
 * réservent l'écriture aux comptes authentifiés.
 */
(function () {
  'use strict';

  var API = SUPABASE_URL + '/rest/v1';
  var TOKEN_KEY = 'op_access_token';
  var EMAIL_KEY = 'op_user_email';

  function headers(extra) {
    return Object.assign({
      apikey: SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + (sessionStorage.getItem(TOKEN_KEY) || SUPABASE_ANON_KEY),
      'Content-Type': 'application/json'
    }, extra || {});
  }

  var $ = function (id) { return document.getElementById(id); };

  /* Images disponibles dans assets/img/ — simples suggestions : le champ reste
     libre et accepte aussi une URL complète. */
  var IMAGES = ['ordonnance.jpg', 'capitalisation.jpg', 'molecule.jpg', 'mortier.jpg',
    'croix-verte.jpg', 'facade-officine.jpg', 'armoire-flacons.jpg', 'pilulier.jpg',
    'interieur-pharmacie.jpg', 'rayonnages-pharmacie.jpg', 'officine-geste.jpg',
    'officine-portrait.jpg', 'officine-pharmacienne.jpg', 'piliers.jpg', 'escalier.jpg',
    'coupole.jpg', 'plafond.jpg', 'colonnade.jpg', 'demeure.jpg', 'vendome.jpg',
    'verriere.jpg', 'salon.jpg', 'cour.jpg', 'architecture.jpg', 'pierre.jpg',
    'immobilier.jpg', 'paris.jpg', 'institution.jpg', 'luxembourg.jpg', 'gratte-ciel.jpg',
    'epargne.jpg', 'strategie.jpg', 'foret.jpg', 'ocean.jpg', 'large.jpg', 'retraite.jpg',
    'transmission.jpg', 'famille-champ.jpg', 'pont-transmission.jpg'];

  var articles = [];
  var courant = null;      // article en cours d'édition (null = aucun)
  var estNouveau = false;

  /* ---------- Connexion ---------- */

  function montrerEditeur() {
    $('adm-login').style.display = 'none';
    $('adm').classList.add('is-on');
    $('adm-user').textContent = sessionStorage.getItem(EMAIL_KEY) || '';
    charger();
  }

  function montrerConnexion(message) {
    sessionStorage.removeItem(TOKEN_KEY);
    $('adm').classList.remove('is-on');
    $('adm-login').style.display = 'flex';
    if (message) { $('adm-login-error').textContent = message; }
  }

  $('adm-login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('adm-login-error');
    err.textContent = '';
    fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: $('adm-email').value.trim(), password: $('adm-password').value })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.access_token) {
          sessionStorage.setItem(TOKEN_KEY, data.access_token);
          sessionStorage.setItem(EMAIL_KEY, $('adm-email').value.trim());
          montrerEditeur();
        } else {
          err.textContent = 'Identifiants incorrects.';
        }
      })
      .catch(function () { err.textContent = 'Connexion impossible. Réessayez.'; });
  });

  $('adm-logout').addEventListener('click', function () {
    sessionStorage.removeItem(EMAIL_KEY);
    montrerConnexion('');
  });

  /* ---------- Liste ---------- */

  function charger() {
    fetch(API + '/articles?select=*&order=date_publication.desc,created_at.desc', { headers: headers() })
      .then(function (r) {
        if (r.status === 401) { throw new Error('session'); }
        if (!r.ok) { throw new Error('http'); }
        return r.json();
      })
      .then(function (rows) {
        articles = rows || [];
        rendreListe();
      })
      .catch(function (e) {
        if (e.message === 'session') { montrerConnexion('Session expirée, reconnectez-vous.'); return; }
        $('adm-liste').innerHTML = '<p class="adm-empty">Lecture impossible. '
          + 'Avez-vous exécuté supabase-articles.sql ?</p>';
      });
  }

  function rendreListe() {
    var host = $('adm-liste');
    $('adm-count').textContent = articles.length
      ? articles.filter(function (a) { return a.publie; }).length + ' publié(s) · ' + articles.length + ' au total'
      : '';
    if (!articles.length) {
      host.innerHTML = '<p class="adm-empty">Aucun article pour l’instant.</p>';
      return;
    }
    host.innerHTML = articles.map(function (a) {
      var tag = a.publie
        ? '<span class="adm-tag adm-tag--on">Publié</span>'
        : '<span class="adm-tag adm-tag--off">Brouillon</span>';
      var meta = [a.categorie, window.OPArticles.dateFr(a.date_publication)].filter(Boolean).join(' · ');
      return '<button class="adm-item" type="button" data-id="' + a.id + '">'
        + '<span class="adm-item__t">' + window.OPArticles.esc(a.titre) + '</span>'
        + '<span class="adm-item__m">' + tag + window.OPArticles.esc(meta) + '</span>'
        + '</button>';
    }).join('');
    if (courant) { marquer(courant.id); }
  }

  function marquer(id) {
    document.querySelectorAll('.adm-item').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.id === String(id));
    });
  }

  $('adm-liste').addEventListener('click', function (e) {
    var btn = e.target.closest('.adm-item');
    if (!btn) { return; }
    var a = articles.find(function (x) { return String(x.id) === btn.dataset.id; });
    if (a) { ouvrir(a, false); }
  });

  /* ---------- Formulaire ---------- */

  function slugifier(t) {
    return (t || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }

  function ouvrir(a, nouveau) {
    courant = a;
    estNouveau = nouveau;
    $('adm-vide').hidden = true;
    $('adm-form').hidden = false;
    $('f-titre').value = a.titre || '';
    $('f-slug').value = a.slug || '';
    $('f-categorie').value = a.categorie || '';
    $('f-chapeau').value = a.chapeau || '';
    $('f-image').value = a.image || '';
    $('f-date').value = a.date_publication || '';
    $('f-lecture').value = a.temps_lecture || '';
    $('f-auteur').value = a.auteur || '';
    $('f-contenu').value = a.contenu || '';
    $('f-meta').value = a.meta_description || '';
    $('f-motscles').value = a.mots_cles || '';
    $('f-publie').checked = !!a.publie;
    $('adm-del').hidden = nouveau;
    statut('');
    majSlugEcho();
    majCompteurMeta();
    majLienVoir();
    onglet('ecrire');
    marquer(nouveau ? '' : a.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('adm-new').addEventListener('click', function () {
    ouvrir({
      titre: '', slug: '', categorie: '', chapeau: '', image: 'ordonnance.jpg',
      date_publication: new Date().toISOString().slice(0, 10),
      temps_lecture: 5, auteur: 'Officine & Patrimoine',
      contenu: '', meta_description: '', mots_cles: '', publie: false
    }, true);
    $('f-titre').focus();
  });

  function majSlugEcho() { $('f-slug-echo').textContent = $('f-slug').value || '…'; }
  function majCompteurMeta() { $('f-meta-count').textContent = $('f-meta').value.length; }

  function majLienVoir() {
    var lien = $('adm-voir');
    var slug = $('f-slug').value;
    if (slug) {
      lien.href = 'article.html?a=' + encodeURIComponent(slug);
      lien.removeAttribute('hidden');
    } else {
      lien.setAttribute('hidden', '');
    }
  }

  $('f-titre').addEventListener('input', function () {
    if (estNouveau && !$('f-slug').dataset.touched) {
      $('f-slug').value = slugifier($('f-titre').value);
      majSlugEcho(); majLienVoir();
    }
  });
  $('f-slug').addEventListener('input', function () {
    this.dataset.touched = '1';
    this.value = slugifier(this.value);
    majSlugEcho(); majLienVoir();
  });
  $('f-meta').addEventListener('input', majCompteurMeta);

  /* ---------- Onglets écrire / aperçu ---------- */

  function onglet(nom) {
    document.querySelectorAll('.adm-tab').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.pane === nom);
    });
    $('pane-ecrire').hidden = nom !== 'ecrire';
    $('pane-apercu').hidden = nom !== 'apercu';
    if (nom === 'apercu') {
      $('adm-apercu').innerHTML = window.OPArticles.mdToHtml($('f-contenu').value)
        || '<p class="adm-empty">Rien à afficher pour le moment.</p>';
    }
  }
  document.querySelectorAll('.adm-tab').forEach(function (b) {
    b.addEventListener('click', function () { onglet(b.dataset.pane); });
  });

  /* ---------- Enregistrement ---------- */

  function statut(msg, type) {
    var el = $('adm-status');
    el.textContent = msg;
    el.className = 'adm-status' + (type ? ' is-' + type : '');
  }

  function valeurs() {
    var n = parseInt($('f-lecture').value, 10);
    return {
      titre: $('f-titre').value.trim(),
      slug: $('f-slug').value.trim(),
      categorie: $('f-categorie').value.trim() || null,
      chapeau: $('f-chapeau').value.trim() || null,
      image: $('f-image').value.trim() || null,
      date_publication: $('f-date').value || null,
      temps_lecture: isNaN(n) ? null : n,
      auteur: $('f-auteur').value.trim() || 'Officine & Patrimoine',
      contenu: $('f-contenu').value,
      meta_description: $('f-meta').value.trim() || null,
      mots_cles: $('f-motscles').value.trim() || null,
      publie: $('f-publie').checked
    };
  }

  $('adm-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var data = valeurs();
    if (!data.titre || !data.slug) { statut('Le titre et l’adresse sont obligatoires.', 'err'); return; }
    if (data.publie && !data.date_publication) {
      data.date_publication = new Date().toISOString().slice(0, 10);
      $('f-date').value = data.date_publication;
    }
    statut('Enregistrement…');

    var url = estNouveau ? API + '/articles' : API + '/articles?id=eq.' + encodeURIComponent(courant.id);
    fetch(url, {
      method: estNouveau ? 'POST' : 'PATCH',
      headers: headers({ Prefer: 'return=representation' }),
      body: JSON.stringify(data)
    })
      .then(function (r) {
        if (r.status === 401) { throw new Error('session'); }
        return r.json().then(function (body) {
          if (!r.ok) {
            var m = (body && body.message) || '';
            if (/duplicate key/i.test(m)) { throw new Error('Cette adresse (slug) est déjà utilisée.'); }
            throw new Error(m || 'Enregistrement refusé.');
          }
          return body;
        });
      })
      .then(function (rows) {
        var saved = Array.isArray(rows) ? rows[0] : rows;
        courant = saved || courant;
        estNouveau = false;
        $('adm-del').hidden = false;
        statut(data.publie ? 'Enregistré et publié.' : 'Enregistré comme brouillon.', 'ok');
        majLienVoir();
        charger();
      })
      .catch(function (err) {
        if (err.message === 'session') { montrerConnexion('Session expirée, reconnectez-vous.'); return; }
        statut(err.message, 'err');
      });
  });

  /* ---------- Suppression ---------- */

  $('adm-del').addEventListener('click', function () {
    if (!courant || estNouveau) { return; }
    if (!confirm('Supprimer définitivement « ' + ($('f-titre').value || 'cet article') + ' » ?')) { return; }
    fetch(API + '/articles?id=eq.' + encodeURIComponent(courant.id), {
      method: 'DELETE', headers: headers()
    })
      .then(function (r) {
        if (r.status === 401) { throw new Error('session'); }
        if (!r.ok) { throw new Error('Suppression refusée.'); }
        courant = null;
        $('adm-form').hidden = true;
        $('adm-vide').hidden = false;
        charger();
      })
      .catch(function (err) {
        if (err.message === 'session') { montrerConnexion('Session expirée, reconnectez-vous.'); return; }
        statut(err.message, 'err');
      });
  });

  /* ---------- Démarrage ---------- */

  $('adm-images').innerHTML = IMAGES.map(function (i) { return '<option value="' + i + '"></option>'; }).join('');
  if (sessionStorage.getItem(TOKEN_KEY)) { montrerEditeur(); }
})();
