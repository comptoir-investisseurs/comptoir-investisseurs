/* « L'Écosystème patrimonial » — recherche, filtres, tri, et modale de contact (leads).
   Progressive enhancement : les fiches et liens restent accessibles sans JS. */
(function () {
  "use strict";
  var norm = function (s) {
    return (s || "").toString().normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  };

  /* ---------------- Page principale : filtrage des catégories ---------------- */
  var catSearch = document.getElementById("eco-cat-search");
  if (catSearch) {
    var cards = [].slice.call(document.querySelectorAll(".eco-cat-card"));
    var emptyC = document.getElementById("eco-cat-empty");
    var fams = [].slice.call(document.querySelectorAll(".eco-family"));
    catSearch.addEventListener("input", function () {
      var q = norm(catSearch.value), shown = 0;
      cards.forEach(function (c) {
        var hit = !q || norm(c.getAttribute("data-name") + " " + c.textContent).indexOf(q) >= 0;
        c.style.display = hit ? "" : "none";
        if (hit) shown++;
      });
      fams.forEach(function (f) {
        var any = f.querySelector('.eco-cat-card:not([style*="display: none"])');
        f.style.display = any ? "" : "none";
      });
      if (emptyC) emptyC.hidden = shown !== 0;
    });
  }

  /* ---------------- Annuaire de catégorie : filtres ---------------- */
  var dataEl = document.getElementById("eco-data");
  if (dataEl) {
    var DATA = {};
    try { DATA = JSON.parse(dataEl.textContent); } catch (e) { DATA = { items: [], expertises: [] }; }
    var grid = document.getElementById("eco-grid");
    var q = document.getElementById("eco-q");
    var fCountry = document.getElementById("eco-f-country");
    var fCity = document.getElementById("eco-f-city");
    var sortSel = document.getElementById("eco-sort");
    var chipsWrap = document.getElementById("eco-expertise-chips");
    var countEl = document.getElementById("eco-result-count");
    var noRes = document.getElementById("eco-no-result");
    var resetBtn = document.getElementById("eco-reset");
    var items = DATA.items || [];
    var activeExp = {};

    // index des cartes par slug
    var cardBySlug = {};
    [].slice.call(document.querySelectorAll(".eco-card")).forEach(function (el) {
      cardBySlug[el.getAttribute("data-slug")] = el;
    });

    // peupler pays
    function fill(select, values, label) {
      if (!select) return;
      var cur = select.value;
      select.innerHTML = '<option value="">' + label + "</option>";
      values.forEach(function (v) {
        var o = document.createElement("option"); o.value = v; o.textContent = v; select.appendChild(o);
      });
      if (values.indexOf(cur) >= 0) select.value = cur;
    }
    function uniq(arr) { return arr.filter(function (v, i) { return v && arr.indexOf(v) === i; }).sort(); }

    fill(fCountry, uniq(items.map(function (i) { return i.country; })), "Tous les pays");
    function refreshCities() {
      var c = fCountry ? fCountry.value : "";
      var cities = uniq(items.filter(function (i) { return !c || i.country === c; }).map(function (i) { return i.city; }));
      fill(fCity, cities, "Toutes les villes");
    }
    refreshCities();

    // chips expertises
    (DATA.expertises || []).forEach(function (e) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "eco-chip"; b.textContent = e;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        var on = b.getAttribute("aria-pressed") === "true";
        b.setAttribute("aria-pressed", on ? "false" : "true");
        if (on) delete activeExp[e]; else activeExp[e] = 1;
        apply();
      });
      if (chipsWrap) chipsWrap.appendChild(b);
    });

    function matches(it) {
      var text = norm([it.name, it.spec, it.city, it.country, (it.expertises || []).join(" ")].join(" "));
      if (q && q.value && text.indexOf(norm(q.value)) < 0) return false;
      if (fCountry && fCountry.value && it.country !== fCountry.value) return false;
      if (fCity && fCity.value && it.city !== fCity.value) return false;
      var exps = Object.keys(activeExp);
      if (exps.length) {
        for (var k = 0; k < exps.length; k++) {
          if ((it.expertises || []).indexOf(exps[k]) < 0) return false;
        }
      }
      return true;
    }

    function apply() {
      var shown = items.filter(matches);
      var mode = sortSel ? sortSel.value : "az";
      shown.sort(function (a, b) {
        if (mode === "za") return norm(b.name) < norm(a.name) ? -1 : 1;
        if (mode === "recent") return 0; // ordre d'ajout (déjà fourni)
        return norm(a.name) < norm(b.name) ? -1 : 1;
      });
      // masquer tout, puis ré-ordonner/afficher
      items.forEach(function (it) { var el = cardBySlug[it.slug]; if (el) el.style.display = "none"; });
      shown.forEach(function (it) {
        var el = cardBySlug[it.slug];
        if (el) { el.style.display = ""; grid.appendChild(el); }
      });
      if (countEl) countEl.textContent = shown.length + (shown.length > 1 ? " institutions" : " institution");
      if (noRes) noRes.hidden = shown.length !== 0;
    }

    if (q) q.addEventListener("input", apply);
    if (fCountry) fCountry.addEventListener("change", function () { refreshCities(); apply(); });
    if (fCity) fCity.addEventListener("change", apply);
    if (sortSel) sortSel.addEventListener("change", apply);
    if (resetBtn) resetBtn.addEventListener("click", function () {
      if (q) q.value = ""; if (fCountry) fCountry.value = ""; refreshCities();
      if (fCity) fCity.value = ""; if (sortSel) sortSel.value = "az";
      activeExp = {};
      [].slice.call(document.querySelectorAll(".eco-chip")).forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
      apply();
    });
    apply();
  }

  /* ---------------- Modale de contact (leads) ---------------- */
  var modal;
  function buildModal() {
    modal = document.createElement("div");
    modal.className = "eco-modal";
    modal.innerHTML =
      '<div class="eco-modal__ov" data-close></div>' +
      '<div class="eco-modal__box" role="dialog" aria-modal="true" aria-labelledby="eco-m-title">' +
        '<button class="eco-modal__close" data-close aria-label="Fermer">×</button>' +
        '<h2 id="eco-m-title">Être accompagné dans votre démarche</h2>' +
        '<p class="intro">Vous souhaitez échanger au sujet de cette institution ou identifier ' +
        'les interlocuteurs adaptés à votre situation ? La Financière de Rochechouart se tient ' +
        'à votre disposition pour étudier votre demande.</p>' +
        '<form class="eco-form" novalidate>' +
          '<div class="row"><div><label>Prénom</label><input name="prenom" autocomplete="given-name" required></div>' +
          '<div><label>Nom</label><input name="nom" autocomplete="family-name" required></div></div>' +
          '<div class="row"><div><label>E-mail</label><input type="email" name="email" autocomplete="email" required></div>' +
          '<div><label>Téléphone</label><input type="tel" name="telephone" autocomplete="tel"></div></div>' +
          '<div><label>Votre demande (facultatif)</label><textarea name="message"></textarea></div>' +
          '<p class="eco-form__status" role="status" aria-live="polite"></p>' +
          '<button type="submit" class="btn btn--solid">Transmettre ma demande</button>' +
          '<p class="eco-form__note">Votre demande est adressée à La Financière de Rochechouart, ' +
          'et non à l’institution référencée ; aucune donnée n’est transmise automatiquement ' +
          'à celle-ci. Responsable du traitement : La Financière de Rochechouart. Finalité : traitement ' +
          'de votre demande. Base légale : votre consentement. Conservation limitée à la gestion de la ' +
          'demande. Vous disposez de droits d’accès, de rectification et de suppression ' +
          '(contact@lfd-rochechouart.com).</p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close")) close();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    modal.querySelector("form").addEventListener("submit", submit);
  }
  var ctx = {};
  function open(c) {
    if (!modal) buildModal();
    ctx = c || {};
    var f = modal.querySelector("form");
    f.style.display = ""; f.reset();
    var st = modal.querySelector(".eco-form__status"); st.textContent = ""; st.className = "eco-form__status";
    modal.classList.add("open");
    var first = modal.querySelector('input[name="prenom"]'); if (first) first.focus();
  }
  function close() { if (modal) modal.classList.remove("open"); }

  function submit(e) {
    e.preventDefault();
    var f = e.target, st = f.querySelector(".eco-form__status");
    var v = function (n) { var el = f.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ""; };
    var re = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!v("prenom") || !v("nom") || !re.test(v("email"))) {
      st.textContent = "Merci de renseigner votre prénom, nom et un e-mail valide.";
      st.className = "eco-form__status err"; return;
    }
    var btn = f.querySelector('button[type="submit"]');
    if (btn.disabled) return; btn.disabled = true;
    var payload = {
      first_name: v("prenom"), last_name: v("nom"), email: v("email"),
      phone: v("telephone"), message: v("message"),
      institution_id: ctx.inst || null, institution_name: ctx.name || null,
      category: ctx.cat || null, source_url: location.href, consent: true
    };
    var done = function (ok) {
      btn.disabled = false;
      if (ok) {
        f.style.display = "none";
        st.textContent = "Nous vous remercions pour votre demande. Les équipes de La Financière de Rochechouart reviendront vers vous dans les meilleurs délais.";
        st.className = "eco-form__status ok";
      } else {
        st.textContent = "Une erreur est survenue. Vous pouvez nous écrire à contact@lfd-rochechouart.com.";
        st.className = "eco-form__status err";
      }
    };
    var sent = false;
    // 1) Supabase (si configuré) — table eco_leads
    try {
      if (typeof SUPABASE_URL !== "undefined" && SUPABASE_URL && typeof SUPABASE_ANON_KEY !== "undefined" && SUPABASE_ANON_KEY) {
        sent = true;
        fetch(SUPABASE_URL + "/rest/v1/eco_leads", {
          method: "POST",
          headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY,
            "Authorization": "Bearer " + SUPABASE_ANON_KEY, "Prefer": "return=minimal" },
          body: JSON.stringify(payload)
        }).then(function (r) { done(r.ok); }).catch(function () { fallback(done); });
      }
    } catch (err) {}
    // 2) Repli e-mail (FormSubmit) si Supabase absent
    if (!sent) fallback(done);
  }
  function fallback(done) {
    try {
      fetch("https://formsubmit.co/ajax/contact@lfd-rochechouart.com", {
        method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ _subject: "Écosystème — demande de contact", _captcha: "false",
          Institution: ctx.name || "—", Catégorie: ctx.cat || "—", Page: location.href })
      }).then(function (r) { done(r.ok); }).catch(function () { done(false); });
    } catch (e) { done(false); }
  }

  [].slice.call(document.querySelectorAll(".eco-card__contact")).forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      open({ inst: b.getAttribute("data-inst"), name: b.getAttribute("data-inst-name"), cat: b.getAttribute("data-cat") });
    });
  });
})();
