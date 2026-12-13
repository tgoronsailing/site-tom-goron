/* Carnet de bord – tomgoron.com
   Lit carnet-data.json, généré automatiquement par Netlify à partir de ce que
   Tom publie dans l'admin (tomgoron.com/admin). Rien à modifier ici pour publier. */
(function () {
  var RAW_IMG = "https://raw.githubusercontent.com/tgoronsailing/site-tom-goron/main/";
  var MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var MOIS_LONG = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  function parseDate(s) {
    if (!s) return null;
    var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
    if (m) return new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)); // heure locale (Paris)
    var d = new Date(s);
    return isNaN(d) ? null : d;
  }
  function fmtDate(d, withTime) {
    if (!d) return "";
    var s = d.getDate() + " " + MOIS[d.getMonth()] + " " + d.getFullYear();
    if (withTime && (d.getHours() || d.getMinutes())) s += " · " + d.getHours() + "h" + String(d.getMinutes()).padStart(2, "0");
    return s;
  }
  function moisLabel(v) {
    var m = String(v || "").match(/^(\d{4})-(\d{2})/);
    if (!m) return String(v || "");
    var l = MOIS_LONG[+m[2] - 1] || "";
    return l.charAt(0).toUpperCase() + l.slice(1) + " " + m[1];
  }

  /* Petit lecteur Markdown (gras, italique, liens, listes, intertitres) */
  function inline(s) {
    var out = esc(s)
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, function (_, t, u) { return '<a href="' + u + '"' + (/^http/.test(u) ? ' target="_blank" rel="noopener"' : "") + ">" + t + "</a>"; })
      .replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/__(.+?)__/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, "$1<em>$2</em>")
      .replace(/(^|[\s(])_([^_\s][^_]*?)_/g, "$1<em>$2</em>")
      .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, "$1");
    return out;
  }
  function rich(txt, heads) {
    var blocks = String(txt || "").replace(/\r/g, "").split(/\n\s*\n/), html = "";
    blocks.forEach(function (b) {
      b = b.replace(/^\n+|\n+$/g, "");
      if (!b.trim()) return;
      var lines = b.split("\n");
      if (lines.every(function (l) { return /^\s*([-*+]|\d+\.)\s+/.test(l); })) {
        html += "<ul>" + lines.map(function (l) { return "<li>" + inline(l.replace(/^\s*([-*+]|\d+\.)\s+/, "")) + "</li>"; }).join("") + "</ul>";
        return;
      }
      var h = b.match(/^#{1,6}\s+(.*)$/);
      if (h && lines.length === 1) { html += heads ? "<h3>" + inline(h[1]) + "</h3>" : "<p><strong>" + inline(h[1]) + "</strong></p>"; return; }
      html += "<p>" + lines.map(inline).join("<br>") + "</p>";
    });
    return html;
  }
  function plain(txt) {
    return String(txt || "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_#>`\\]/g, "").replace(/^\s*[-+]\s+/gm, "").replace(/\s+/g, " ").trim();
  }
  function excerpt(txt, n) { var p = plain(txt); return p.length > n ? p.slice(0, n).replace(/\s+\S*$/, "") + "…" : p; }

  function imgUrl(u) {
    u = String(u || "").trim();
    if (/^\/?img\/carnet\//.test(u)) return RAW_IMG + u.replace(/^\//, ""); // photos envoyées depuis l'admin
    if (/^https?:\/\//.test(u) || /^\/[^/]/.test(u)) return u;
    if (/^img\//.test(u)) return "/" + u;
    return "";
  }
  function videoHtml(u) {
    u = String(u || "").trim();
    if (!u) return "";
    var m;
    if ((m = u.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/)))
      return '<div class="cb-video"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '" title="Vidéo" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
    if ((m = u.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/)))
      return '<div class="cb-video insta"><iframe src="https://www.instagram.com/' + m[1] + "/" + m[2] + '/embed/" title="Post Instagram" loading="lazy" scrolling="no"></iframe></div>';
    if ((m = /google\.com/.test(u) && u.match(/\/d\/([\w-]{20,})/)))
      return '<div class="cb-video"><iframe src="https://drive.google.com/file/d/' + m[1] + '/preview" title="Vidéo" loading="lazy" allow="autoplay; fullscreen" allowfullscreen></iframe></div>';
    if (/^https?:\/\//.test(u)) return '<p><a class="cb-link" href="' + esc(u) + '" target="_blank" rel="noopener">Voir la vidéo →</a></p>';
    return "";
  }

  function shape(raw) {
    raw = raw || {};
    var posts = (raw.posts || []).filter(function (p) { return p.publier !== false; }).map(function (p, i) {
      return {
        titre: p.titre || "", texte: p.texte || "", date: p.date || "", d: parseDate(p.date), i: i,
        photo: imgUrl(p.photo), photos: [p.photo].concat(p.photos || []).map(function (x) { return imgUrl(typeof x === "string" ? x : x && x.photo); }).filter(Boolean),
        video: p.video || "", course: (p.course || "").trim(), signe: p.signe || "", fil: p.fil !== false
      };
    }).sort(function (a, b) { return (b.d ? +b.d : 0) - (a.d ? +a.d : 0) || a.i - b.i; });
    var lettres = (raw.lettres || []).filter(function (l) { return l.publier !== false; }).map(function (l) {
      var photos = (l.photos || []).map(function (x) { return imgUrl(typeof x === "string" ? x : x && x.photo); }).filter(Boolean);
      return {
        id: "lettre-" + (slug(l.mois) || slug(l.titre) || "sans-titre"), cle: l.mois || "",
        mois: moisLabel(l.mois), titre: l.titre || "", chapo: l.chapo || "", texte: l.texte || "", une: imgUrl(l.une), photos: photos
      };
    }).sort(function (a, b) { return b.cle.localeCompare(a.cle); });
    var courses = (raw.courses || []).map(function (c) {
      var st = norm(c.statut);
      return {
        slug: c.slug || slug(c.nom), nom: (c.nom || "").trim(), etape: c.etape || "", depart: parseDate(c.depart),
        statut: /cours/.test(st) ? "live" : /termin/.test(st) ? "fini" : "avenir",
        tracker: /^https?:\/\//.test(c.tracker || "") ? c.tracker : "", carte: c.carte !== false,
        resultat: (c.resultat || "").trim(), photo: imgUrl(c.photo), trace: imgUrl(c.trace), resume: c.resume || "",
        format: c.format || "", bateau: c.bateau || "", parcours: c.parcours || "", distance: c.distance || "",
        duree: c.duree || "", concurrents: c.concurrents || "", carteParcours: imgUrl(c.carte_parcours), explication: c.explication || ""
      };
    }).filter(function (c) { return c.nom; })
      .sort(function (a, b) { return (b.depart ? +b.depart : 0) - (a.depart ? +a.depart : 0); });
    var bySlug = {};
    courses.forEach(function (c) { c.nb = 0; bySlug[c.slug] = c; });
    posts.forEach(function (p) {
      var c = bySlug[p.course];
      p.courseSlug = c ? c.slug : "";
      p.course = c ? c.nom : (p.course && !/^[a-z0-9-]+$/.test(p.course) ? p.course : "");
      if (c) c.nb++;
    });
    var live = courses.filter(function (c) { return c.statut === "live"; })[0] || null;
    var next = courses.filter(function (c) { return c.statut === "avenir" && c.depart && c.depart > new Date(); })
      .sort(function (a, b) { return a.depart - b.depart; })[0] || null;
    var messages = (raw.messages || []).filter(function (m) { return m.publier !== false && m.texte; }).map(function (m) {
      var c = bySlug[m.course];
      return { texte: String(m.texte).trim(), d: parseDate(m.date), courseSlug: c ? c.slug : "", course: c ? c.nom : "" };
    }).sort(function (a, b) { return (b.d ? +b.d : 0) - (a.d ? +a.d : 0); });
    var presse = (raw.presse || []).filter(function (a) { return a.publier !== false && a.titre; }).map(function (a) {
      return { titre: a.titre, media: a.media || "", d: parseDate(a.date), date: a.date || "", lien: /^https?:\/\//.test(a.lien || "") ? a.lien : "",
        une: !!a.une, langue: a.langue || "", note: a.note || "", image: imgUrl(a.image) };
    }).sort(function (a, b) { return (b.d ? +b.d : 0) - (a.d ? +a.d : 0); });
    var k = raw.kit || {};
    var kit = { bio: k.bio_courte || "", bioLongue: k.bio_longue || "", palmares: k.palmares || [], contact: k.contact || "",
      photos: (k.photos || []).map(function (x) { return { src: imgUrl(x.photo), credit: x.credit || "", legende: x.legende || "" }; }).filter(function (x) { return x.src; }) };
    // « fil » = les nouvelles du carnet : toutes celles sans course, + celles de course cochées « aussi dans le carnet »
    var fil = posts.filter(function (p) { return !p.courseSlug || p.fil; });
    return { posts: posts, fil: fil, messages: messages, lettres: lettres, courses: courses, bySlug: bySlug, live: live, next: next, presse: presse, kit: kit };
  }

  // Le contenu est lu directement sur GitHub : publier un post ne redéploie pas le site
  // (aucun crédit Netlify consommé). Repli sur la copie du site si GitHub ne répond pas.
  var RAW = "https://raw.githubusercontent.com/tgoronsailing/site-tom-goron/main/";
  function getJSON(u) {
    return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  // On demande d'abord à GitHub le numéro de la dernière version (1 petite requête, gardée 1 minute),
  // puis on lit cette version précise : toujours à jour, sans attendre le cache de GitHub.
  var REPO = "tgoronsailing/site-tom-goron";
  function latestSha() {
    try {
      var c = JSON.parse(sessionStorage.getItem("cb-sha") || "null");
      if (c && Date.now() - c.t < 60000) return Promise.resolve(c.sha);
    } catch (e) {}
    return fetch("https://api.github.com/repos/" + REPO + "/commits/main", { headers: { Accept: "application/vnd.github.sha" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (sha) {
        sha = sha.trim(); if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("sha");
        try { sessionStorage.setItem("cb-sha", JSON.stringify({ sha: sha, t: Date.now() })); } catch (e) {}
        return sha;
      });
  }
  function load() {
    if (window.CARNET_MOCK) return Promise.resolve(shape(window.CARNET_MOCK));
    return latestSha()
      .then(function (sha) { return getJSON("https://raw.githubusercontent.com/" + REPO + "/" + sha + "/carnet-data.json"); })
      .catch(function () { return getJSON(RAW + "carnet-data.json?v=" + Math.floor(Date.now() / 60000)); })
      .catch(function () { return getJSON("/carnet-data.json"); })
      .then(shape);
  }

  function withCache(render, onError) {
    load().then(render).catch(function (e) { if (onError) onError(e); });
  }

  function countdown(d) {
    var ms = d - new Date();
    if (ms <= 0) return null;
    return { j: Math.floor(ms / 864e5), h: Math.floor(ms % 864e5 / 36e5), m: Math.floor(ms % 36e5 / 6e4) };
  }

  function courseUrl(c) { return "/courses/" + encodeURIComponent(c.slug) + "/"; }

  /* ---------- Affichages partagés (carnet, fiches courses, accueil) ---------- */
  var JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  function hm(d) { return d.getHours() + "h" + String(d.getMinutes()).padStart(2, "0"); }
  function timeAgo(d) {
    if (!d) return "";
    var s = (new Date() - d) / 1000;
    if (s < 60) return "à l'instant";
    if (s < 3600) return "il y a " + Math.floor(s / 60) + " min";
    var today = new Date(); today.setHours(0, 0, 0, 0);
    if (d >= today) return "aujourd'hui à " + hm(d);
    if (d >= new Date(+today - 864e5)) return "hier à " + hm(d);
    if (s < 6 * 864e5) return JOURS[d.getDay()] + " à " + hm(d);
    return fmtDate(d, true);
  }
  function messagesHtml(list, opts) {
    opts = opts || {};
    return '<ul class="cb-msgs">' + list.map(function (m) {
      return '<li class="cb-msg"><p>' + inline(m.texte) + '</p><span class="cb-msg-meta">' + esc(timeAgo(m.d)) +
        (opts.course !== false && m.course ? ' · <a href="' + courseUrl({ slug: m.courseSlug }) + '">' + esc(m.course) + '</a>' : '') + '</span></li>';
    }).join("") + '</ul>';
  }
  function galleryHtml(photos, alt) {
    if (!photos.length) return "";
    var n = photos.length, show = photos.slice(0, 4);
    return '<div class="cb-gal n' + Math.min(n, 4) + '">' + show.map(function (u, i) {
      var more = i === 3 && n > 4 ? '<span class="cb-more">+' + (n - 4) + '</span>' : '';
      return '<button type="button" class="cb-ph" data-gal="' + esc(photos.join("|")) + '" data-i="' + i + '" aria-label="Agrandir la photo ' + (i + 1) + ' sur ' + n + '">' +
        '<img src="' + esc(u) + '" alt="' + esc(alt || "Photo du bord") + '" loading="lazy">' + more + '</button>';
    }).join("") + '</div>';
  }
  var MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  function postHtml(p, opts) {
    opts = opts || {};
    var d = p.d;
    var h = '<li class="post" id="post-' + slug((p.date || "") + "-" + (p.titre || "")) + '"><div class="when">';
    if (d) h += '<span class="day">' + d.getDate() + '</span><span class="mon">' + MOIS_L[d.getMonth()] + " " + d.getFullYear() + (d.getHours() || d.getMinutes() ? " · " + hm(d) : "") + '</span>';
    if (p.course && opts.tag !== false) h += p.courseSlug ? '<a class="tag" href="' + courseUrl({ slug: p.courseSlug }) + '">' + esc(p.course) + ' →</a>' : '<span class="tag">' + esc(p.course) + '</span>';
    h += '</div><div class="body">';
    if (p.titre) h += '<h3>' + esc(p.titre) + '</h3>';
    if (p.texte) h += '<div class="txt">' + rich(p.texte) + '</div>';
    h += galleryHtml(p.photos, p.titre);
    if (p.video) h += videoHtml(p.video);
    if (p.signe) h += '<p class="sig">Signé <b>' + esc(p.signe) + '</b></p>';
    return h + '</div></li>';
  }

  // Revue de presse (accueil et page Presse) : un article « à la une » en grand, puis les autres
  function pressHtml(list, max) {
    if (!list.length) return "";
    var une = list.filter(function (a) { return a.une; })[0] || list[0];
    var rest = list.filter(function (a) { return a !== une; }).slice(0, max ? max - 1 : 999);
    function when(a) { return a.d ? a.d.getDate() + " " + MOIS_L[a.d.getMonth()] + " " + a.d.getFullYear() : ""; }
    function open(a, cls) { return a.lien ? '<a class="' + cls + '" href="' + esc(a.lien) + '" target="_blank" rel="noopener">' : '<div class="' + cls + '">'; }
    function close(a) { return a.lien ? "</a>" : "</div>"; }
    var h = open(une, "feature") + '<div class="meta"><span class="src">' + esc([une.media, when(une)].filter(Boolean).join(" · ")) + '</span><h3>' + esc(une.titre) + '</h3>' +
      (une.note ? '<span class="date">' + esc(une.note) + '</span>' : '') + '</div>' + (une.lien ? '<span class="go">Lire l’article ↗</span>' : '') + close(une);
    if (rest.length) h += '<div class="grid">' + rest.map(function (a) {
      return open(a, "item") + '<span class="src">' + esc(a.media) + '</span><h3>' + esc(a.titre) + '</h3><span class="date">' +
        esc([when(a), a.note].filter(Boolean).join(" · ")) + (a.lien ? " ↗" : "") + '</span>' + close(a);
    }).join("") + '</div>';
    return h;
  }

  // Agrandissement des photos (galerie)
  function lightbox(list, i) {
    var box = document.createElement("div");
    box.className = "cb-lb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Photo agrandie");
    function show() {
      box.innerHTML = '<img src="' + esc(list[i]) + '" alt="">' +
        (list.length > 1 ? '<button type="button" class="cb-lb-p" aria-label="Photo précédente">‹</button><button type="button" class="cb-lb-n" aria-label="Photo suivante">›</button><span class="cb-lb-c">' + (i + 1) + ' / ' + list.length + '</span>' : '') +
        '<button type="button" class="cb-lb-x" aria-label="Fermer">×</button>';
    }
    function close() { box.remove(); document.removeEventListener("keydown", key); }
    function go(k) { i = (i + k + list.length) % list.length; show(); }
    function key(e) { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }
    box.addEventListener("click", function (e) {
      if (e.target.closest(".cb-lb-p")) return go(-1);
      if (e.target.closest(".cb-lb-n")) return go(1);
      if (e.target.tagName !== "IMG") close();
    });
    document.addEventListener("keydown", key);
    show(); document.body.appendChild(box);
    box.querySelector(".cb-lb-x").focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".cb-ph");
    if (b) lightbox(b.getAttribute("data-gal").split("|"), +b.getAttribute("data-i"));
  });
  (function css() {
    var st = document.createElement("style");
    st.textContent = ".cb-gal{display:grid;gap:8px;margin-top:6px;border-radius:6px;overflow:hidden}.cb-gal.n1{grid-template-columns:1fr}.cb-gal.n2{grid-template-columns:1fr 1fr}" +
      ".cb-gal.n3{grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr}.cb-gal.n3 .cb-ph:first-child{grid-row:span 2}.cb-gal.n4{grid-template-columns:1fr 1fr}" +
      ".cb-ph{position:relative;display:block;padding:0;border:0;background:#0E2442;cursor:zoom-in;overflow:hidden;border-radius:4px;min-height:0}" +
      ".cb-ph img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}.cb-gal.n1 .cb-ph img{height:auto;max-height:640px}" +
      ".cb-gal.n2 .cb-ph,.cb-gal.n4 .cb-ph{aspect-ratio:4/3}.cb-gal.n3 .cb-ph{aspect-ratio:4/3}.cb-gal.n3 .cb-ph:first-child{aspect-ratio:auto}" +
      ".cb-ph:hover img{transform:scale(1.03)}.cb-more{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,22,36,.6);color:#F2F4F3;font:600 34px Fraunces,Georgia,serif}" +
      ".cb-lb{position:fixed;inset:0;z-index:100;background:rgba(5,12,20,.95);display:grid;place-items:center;padding:24px}.cb-lb img{max-width:100%;max-height:88vh;border-radius:4px}" +
      ".cb-lb button{position:absolute;border:0;background:rgba(242,244,243,.14);color:#F2F4F3;font:400 34px/1 Arial,sans-serif;width:54px;height:54px;border-radius:50%;cursor:pointer}" +
      ".cb-lb button:hover{background:rgba(242,244,243,.3)}.cb-lb-x{top:16px;right:16px}.cb-lb-p{left:16px;top:50%}.cb-lb-n{right:16px;top:50%}" +
      ".cb-lb-c{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);color:#C9D4DE;font:600 14px 'Public Sans',Arial,sans-serif}" +
      ".cb-msgs{list-style:none;margin:0;padding:0;display:grid;gap:12px}.cb-msg{justify-self:start;max-width:min(560px,100%);background:#F2F4F3;color:#0E2442;border-radius:20px 20px 20px 6px;padding:14px 18px 10px;box-shadow:0 6px 18px rgba(0,0,0,.18)}" +
      ".cb-msg p{margin:0;font-size:19px;line-height:1.4}.cb-msg-meta{display:block;margin-top:6px;font-size:13px;color:#3E4A56}.cb-msg-meta a{color:#1F4E9C;font-weight:600}" +
      ".cb-msg:first-child{background:#4FB7A1}.cb-msg:first-child .cb-msg-meta{color:#0E2442}";
    (document.head || document.documentElement).appendChild(st);
  })();

  // Bandeau rouge « EN DIRECT » affiché sur toutes les pages pendant une course
  function banner(d) {
    var old = document.getElementById("cb-live-bar");
    if (!d.live || /\/course/.test(location.pathname)) { if (old) old.remove(); return; }
    try { if (sessionStorage.getItem("cb-bar-ferme") === d.live.slug) return; } catch (e) {}
    if (!document.getElementById("cb-live-css")) {
      var st = document.createElement("style"); st.id = "cb-live-css";
      st.textContent = "#cb-live-bar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:6px;max-width:calc(100% - 24px);background:#FF6B4A;color:#0A1624;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:700 14px/1.2 'Public Sans',Arial,sans-serif}" +
        "#cb-live-bar a{display:flex;align-items:center;gap:10px;padding:13px 6px 13px 20px;color:inherit;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
        "#cb-live-bar a b{letter-spacing:.14em}#cb-live-bar a span{overflow:hidden;text-overflow:ellipsis}" +
        "#cb-live-bar a i{width:9px;height:9px;border-radius:50%;background:#0A1624;flex:none;animation:cbp 1.6s infinite}" +
        "@keyframes cbp{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){#cb-live-bar a i{animation:none}}" +
        "#cb-live-bar button{border:0;background:transparent;color:inherit;font:inherit;font-size:18px;padding:8px 16px 8px 8px;cursor:pointer}";
      document.head.appendChild(st);
    }
    var bar = old || document.createElement("div");
    bar.id = "cb-live-bar"; bar.setAttribute("role", "status");
    bar.innerHTML = '<a href="' + courseUrl(d.live) + '"><i></i><b>EN DIRECT</b><span>' + esc(d.live.nom) + ' · suivre la course →</span></a><button type="button" aria-label="Masquer">×</button>';
    bar.querySelector("button").onclick = function () { bar.remove(); try { sessionStorage.setItem("cb-bar-ferme", d.live.slug); } catch (e) {} };
    if (!old) document.body.appendChild(bar);
  }

  window.Carnet = {
    load: load, withCache: withCache, esc: esc, rich: rich, excerpt: excerpt,
    fmtDate: fmtDate, videoHtml: videoHtml, countdown: countdown, slug: slug,
    banner: banner, courseUrl: courseUrl, timeAgo: timeAgo, messagesHtml: messagesHtml, postHtml: postHtml, galleryHtml: galleryHtml, imgUrl: imgUrl, pressHtml: pressHtml
  };
  // Sur les pages qui n'utilisent pas le carnet (ex. l'atelier), on affiche quand même le bandeau
  if (document.currentScript && document.currentScript.hasAttribute("data-bandeau")) {
    document.addEventListener("DOMContentLoaded", function () { load().then(banner).catch(function () {}); });
  }
})();
