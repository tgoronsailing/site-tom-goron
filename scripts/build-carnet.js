// Rassemble le contenu écrit dans l'admin (dossier content/) en un seul fichier
// carnet-data.json lu par le site. Lancé automatiquement par Netlify à chaque publication.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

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

const posts = readDir("content/posts")
  .filter((p) => p.publier !== false && (p.titre || p.texte))
  .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

const lettres = readDir("content/lettres")
  .filter((l) => l.publier !== false && (l.titre || l.texte))
  .sort((a, b) => String(b.mois || "").localeCompare(String(a.mois || "")));

const courses = readDir("content/courses")
  .map((c) => Object.assign({ slug: c._file.replace(/\.json$/, "") }, c))
  .sort((a, b) => String(b.depart || "").localeCompare(String(a.depart || "")));

const out = { genere: new Date().toISOString(), posts, lettres, courses };
fs.writeFileSync(path.join(root, "carnet-data.json"), JSON.stringify(out));
console.log(`carnet-data.json : ${posts.length} nouvelles, ${lettres.length} lettres, ${courses.length} courses`);
