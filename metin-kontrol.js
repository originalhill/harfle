// Düzeltilmiş metinler.js'te bir şey bozulmuş mu diye bakar.
// Kullanım: node metin-kontrol.js eski-metinler.js yeni-metinler.js
const fs = require("fs");
const load = file => { const window = {}; new Function("window", fs.readFileSync(file, "utf8"))(window); return window.HARFLE_TEXT; };
const marks = s => (s.match(/\{\w+\}|<[^>]+>|🪙/g) || []).sort().join(" ");
const problems = [];
function compare(a, b, path) {
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return problems.push(`${path}: eksik ya da türü değişmiş`);
  if (typeof a === "string") {
    if (marks(a) !== marks(b)) problems.push(`${path}: {..}, etiket ya da 🪙 değişmiş\n    eski: ${a}\n    yeni: ${b}`);
    if (a.trim() && !b.trim()) problems.push(`${path}: boş bırakılmış`);
    return;
  }
  if (Array.isArray(a) && a.length !== b.length) problems.push(`${path}: satır sayısı ${a.length} → ${b.length}`);
  for (const key of Object.keys(a)) compare(a[key], b[key], path ? `${path}.${key}` : key);
  for (const key of Object.keys(b)) if (!(key in a)) problems.push(`${path}.${key}: yeni eklenmiş`);
}
const [before, after] = process.argv.slice(2);
compare(load(before), load(after), "");
console.log(problems.length ? problems.join("\n") : "Sorun yok.");
process.exit(problems.length ? 1 : 0);
