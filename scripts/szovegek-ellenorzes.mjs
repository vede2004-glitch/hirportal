// Ellenőrzi, hogy az orszagok/<kód>/szovegek.json minden nem magyar nyelve lefordítja-e
// a weboldal összes felületi szövegét. Futtatás: node scripts/szovegek-ellenorzes.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const fajlok = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? fajlok(join(d, e.name)) : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [join(d, e.name)] : []));
const kulcsok = new Set();
for (const f of fajlok("src")) {
  const s = readFileSync(f, "utf8");
  // t("..."), a feltételes t(a ? "x" : "y") és meta("cím", "leírás"); a szövegben lehet zárójel
  for (const m of s.matchAll(/\b(?:t|meta)\(((?:[^()"]|"[^"]*")*)\)/g)) for (const k of m[1].matchAll(/"([^"]+)"/g)) kulcsok.add(k[1]);
}
for (const k of ["top", "latest"]) kulcsok.delete(k);
let hiba = 0;
for (const kod of readdirSync("orszagok")) {
  const b = JSON.parse(readFileSync(`orszagok/${kod}/beallitas.json`, "utf8"));
  const sz = existsSync(`orszagok/${kod}/szovegek.json`) ? JSON.parse(readFileSync(`orszagok/${kod}/szovegek.json`, "utf8")) : {};
  const kell = new Set([...kulcsok, ...b.kategoriak, "Összes hír"]);
  for (const l of b.nyelvek.filter((l) => l !== "hu")) {
    const hianyzik = [...kell].filter((k) => !(sz[l] ?? {})[k]);
    const folosleges = Object.keys(sz[l] ?? {}).filter((k) => !kell.has(k));
    if (hianyzik.length) { hiba++; console.log(`${kod}/${l} – hiányzó fordítás:\n  ${hianyzik.join("\n  ")}`); }
    if (folosleges.length) console.log(`${kod}/${l} – már nem használt:\n  ${folosleges.join("\n  ")}`);
  }
}
console.log(hiba ? "Van hiányzó fordítás." : `Minden fordítás megvan (${kulcsok.size} szöveg).`);
process.exit(hiba ? 1 : 0);
