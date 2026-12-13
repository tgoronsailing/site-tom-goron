// Rassemble le contenu écrit dans l'admin (dossier content/) :
//  1. carnet-data.json, lu par le site (nouvelles, messages, lettres, courses, presse) ;
//  2. une vraie page par course (courses/<nom>/index.html) et le plan du site (sitemap.xml),
//     pour que Google trouve et comprenne chaque course.
// Lancé par Netlify à chaque mise en ligne, et par GitHub (Actions) à chaque publication.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const SITE = "https://tomgoron.com";

function readDir(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return Object.assign({ _file: f }, JSON.parse(fs.readFileSync(path.join(full, f), "utf8"))); }
      catch (e) { console.warn("Fichier ignoré (illisible) :", dir + "/" + f); return null; }
    })
    .filter(Boolean);
}
function readFile(file) {
  try { return JSON.parse(fs.readFileSync(path.join(root, file), "utf8")); } catch (e) { return {}; }
}
const byDateDesc = (k) => (a, b) => String(b[k] || "").localeCompare(String(a[k] || ""));

const posts = readDir("content/posts").filter((p) => p.publier !== false && (p.titre || p.texte)).sort(byDateDesc("date"));
const messages = readDir("content/messages").filter((m) => m.publier !== false && m.texte).sort(byDateDesc("date"));
const lettres = readDir("content/lettres").filter((l) => l.publier !== false && (l.titre || l.texte)).sort(byDateDesc("mois"));
const courses = readDir("content/courses")
  .map((c) => Object.assign({ slug: c._file.replace(/\.json$/, "") }, c))
  .filter((c) => c.nom)
  .sort(byDateDesc("depart"));
const presse = readDir("content/presse").filter((a) => a.publier !== false && a.titre).sort(byDateDesc("date"));
const kit = readFile("content/kit.json");

const out = { genere: new Date().toISOString(), posts, messages, lettres, courses, presse, kit };
fs.writeFileSync(path.join(root, "carnet-data.json"), JSON.stringify(out));
console.log(`carnet-data.json : ${posts.length} nouvelles, ${messages.length} messages, ${lettres.length} lettres, ${courses.length} courses, ${presse.length} articles`);

/* ---------- Pages de course et plan du site (pour Google) ---------- */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const plain = (s) => String(s || "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_#>`\\]/g, "").replace(/\s+/g, " ").trim();
const cut = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);
const abs = (u) => (!u ? "" : /^https?:/.test(u) ? u : SITE + (u.startsWith("/") ? u : "/" + u));
function md(txt) {
  return String(txt || "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => {
    const h = b.match(/^#{1,6}\s+(.*)$/);
    const inl = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
    return h ? "<h3>" + inl(h[1]) + "</h3>" : "<p>" + b.split("\n").map(inl).join("<br>") + "</p>";
  }).join("");
}
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function dateFr(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${+m[3]} ${MOIS[+m[2] - 1]} ${m[1]}` : "";
}

const tplPath = path.join(root, "course.html");
const urls = [
  { loc: "/", prio: "1.0" }, { loc: "/carnet", prio: "0.9" }, { loc: "/partenaires", prio: "0.9" },
  { loc: "/presse", prio: "0.7" }, { loc: "/atelier", prio: "0.6" }
];
if (fs.existsSync(tplPath)) {
  const tpl = fs.readFileSync(tplPath, "utf8");
  courses.forEach((c) => {
    const statut = /cours/i.test(c.statut || "") ? "En course" : /termin/i.test(c.statut || "") ? "Terminée" : "À venir";
    const desc = cut(
      [`${c.nom} : la course de Tom Goron, skipper en Figaro.`,
        c.resultat && statut === "Terminée" ? `Résultat : ${c.resultat}.` : "",
        c.depart ? `Départ le ${dateFr(c.depart)}.` : "",
        plain(c.resume)].filter(Boolean).join(" "), 158);
    const url = `${SITE}/courses/${c.slug}/`;
    const img = abs(c.photo) || SITE + "/img/etrave.jpg";
    const ld = {
      "@context": "https://schema.org", "@type": "SportsEvent", name: c.nom, url, description: desc,
      sport: "Voile – course au large", image: img,
      eventStatus: "https://schema.org/EventScheduled",
      ...(c.depart ? { startDate: c.depart } : {}),
      competitor: { "@type": "Person", name: "Tom Goron", url: SITE + "/" }
    };
    const seo = [
      `<title>${esc(c.nom)} – Tom Goron, skipper Figaro</title>`,
      `<meta name="description" content="${esc(desc)}">`,
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:title" content="${esc(c.nom)} – en course avec Tom Goron">`,
      `<meta property="og:description" content="${esc(desc)}">`,
      `<meta property="og:image" content="${esc(img)}">`,
      `<meta property="og:url" content="${url}">`,
      `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
      `<script>window.COURSE_SLUG = ${JSON.stringify(c.slug)};</script>`
    ].join("\n");
    const head = `<p class="kicker">${esc(statut)}</p><h1 class="cname">${esc(c.nom)}</h1>` +
      (c.depart ? `<p class="lead">Départ le ${esc(dateFr(c.depart))}</p>` : "");
    const body = (c.resume ? `<div class="resume">${md(c.resume)}</div>` : "") +
      (c.resultat && statut === "Terminée" ? `<p class="resume">Résultat de Tom Goron : ${esc(c.resultat)}</p>` : "");
    let html = tpl
      .replace(/<title>[\s\S]*?<\/title>/, "")
      .replace(/<meta name="description"[^>]*>\n?/, "")
      .replace(/<meta property="og:(title|description|image|url)"[^>]*>\n?/g, "")
      .replace("<!--SEO-->", seo)
      .replace(/<!--HEAD-->[\s\S]*?<!--\/HEAD-->/, head)
      .replace(/<!--BODY-->[\s\S]*?<!--\/BODY-->/, body);
    const dir = path.join(root, "courses", c.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
    urls.push({ loc: `/courses/${c.slug}/`, prio: statut === "En course" ? "0.9" : "0.7" });
  });
  console.log(`${courses.length} page(s) de course générée(s)`);
}
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(root, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.prio}</priority></url>`).join("\n") +
  "\n</urlset>\n");
console.log(`sitemap.xml : ${urls.length} adresses`);
