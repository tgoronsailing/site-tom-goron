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
        photo: imgUrl(p.photo), video: p.video || "", course: (p.course || "").trim(), signe: p.signe || ""
      };
    }).sort(function (a, b) { return (b.d ? +b.d : 0) - (a.d ? +a.d : 0) || a.i - b.i; });
    var lettres = (raw.lettres || []).filter(function (l) { return l.publier !== false; }).map(function (l) {
      var photos = (l.photos || []).map(function (x) { return imgUrl(typeof x === "string" ? x : x && x.photo); }).filter(Boolean);
      return {
        id: "lettre-" + (slug(l.mois) || slug(l.titre) || "sans-titre"), cle: l.mois || "",
        mois: moisLabel(l.mois), titre: l.titre || "", chapo: l.chapo || "", texte: l.texte || "", une: imgUrl(l.une), photos: photos
      };
    }).sort(function (a, b) { return b.cle.localeCompare(a.cle); });
    var c = raw.course || {};
    var course = {
      live: !!c.en_course, nom: (c.nom || "").trim(), etape: c.etape || "", depart: parseDate(c.depart),
      tracker: /^https?:\/\//.test(c.tracker || "") ? c.tracker : "", carte: c.carte !== false
    };
    return { posts: posts, lettres: lettres, course: course };
  }

  // Le contenu est lu directement sur GitHub : publier un post ne redéploie pas le site
  // (aucun crédit Netlify consommé). Repli sur la copie du site si GitHub ne répond pas.
  var RAW = "https://raw.githubusercontent.com/tgoronsailing/site-tom-goron/main/";
  function getJSON(u) {
    return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function load() {
    if (window.CARNET_MOCK) return Promise.resolve(shape(window.CARNET_MOCK));
    var v = Math.floor(Date.now() / 60000);
    return getJSON(RAW + "carnet-data.json?v=" + v).catch(function () { return getJSON("/carnet-data.json"); }).then(shape);
  }

  function withCache(render, onError) {
    load().then(render).catch(function (e) { if (onError) onError(e); });
  }

  function countdown(d) {
    var ms = d - new Date();
    if (ms <= 0) return null;
    return { j: Math.floor(ms / 864e5), h: Math.floor(ms % 864e5 / 36e5), m: Math.floor(ms % 36e5 / 6e4) };
  }

  window.Carnet = {
    load: load, withCache: withCache, esc: esc, rich: rich, excerpt: excerpt,
    fmtDate: fmtDate, videoHtml: videoHtml, countdown: countdown, slug: slug
  };
})();
