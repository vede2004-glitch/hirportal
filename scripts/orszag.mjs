// A build előtt fut: a VITE_ORSZAG szerinti ország és a VITE_NYELV szerinti nyelv
// beállítását, friss híreit és arculati fájljait odamásolja, ahonnan a weboldal olvassa.
// Cloudflare-ben nyelvenként egy projekt (pl. ro: hirx.ro magyarul, stirix.ro románul).
import { cpSync, copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const kod = process.env.VITE_ORSZAG || "hu";
const mappa = `orszagok/${kod}`;
if (!existsSync(`${mappa}/beallitas.json`)) {
  console.error(`Ismeretlen ország: "${kod}" (nincs ${mappa}/beallitas.json)`);
  process.exit(1);
}
const b = JSON.parse(readFileSync(`${mappa}/beallitas.json`, "utf8"));
const nyelv = process.env.VITE_NYELV || b.nyelvek[0];
if (!b.nyelvek.includes(nyelv)) {
  console.error(`A(z) "${kod}" országnak nincs "${nyelv}" nyelve (${b.nyelvek.join(", ")})`);
  process.exit(1);
}
// A nyelvenként eltérő mezők ({ "hu": ..., "ro": ... }) a választott nyelv értékét kapják.
const nyelvenkent = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : Object.fromEntries(b.nyelvek.map((l) => [l, v])));
const olvas = (f, alap) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : alap);
const rss = olvas(`${mappa}/rss.json`, {});
// A Forrásaink oldal listája: oldalanként egyszer, a csatornanév "- rovat" része nélkül.
// Az RSS-továbbítók (pl. rssamplifier.com) címe nem a hírportálé, azok kimaradnak.
const forrasok = [...new Map(Object.entries(rss)
  .map(([nev, url]) => [new URL(url).origin, nev.split(" - ")[0].trim()])
  .filter(([origin]) => !/rssamplifier|feedburner|rss\.app/.test(origin))
  .reverse()).entries()].reverse().map(([origin, nev]) => [nev, origin]);

writeFileSync("src/data/orszag.json", JSON.stringify({
  kod,
  nyelv,
  nyelvek: b.nyelvek,
  nev: nyelvenkent(b.nev)[nyelv],
  domain: nyelvenkent(b.domain)[nyelv],
  domainek: nyelvenkent(b.domain),
  idozona: b.idozona,
  repo: b.repo,
  kategoriak: b.kategoriak,
  // Felületi szövegek: a magyar szöveg a kulcs; ami hiányzik, magyarul marad.
  szovegek: olvas(`${mappa}/szovegek.json`, {})[nyelv] ?? {},
  forrasok,
}, null, 2) + "\n");

const hirek = `adatok/${kod}/news.json`;
if (existsSync(hirek)) copyFileSync(hirek, "src/data/news.json");
for (const p of [`${mappa}/public`, `${mappa}/public-${nyelv}`]) if (existsSync(p)) cpSync(p, "public", { recursive: true });
console.log(`Ország: ${kod}, nyelv: ${nyelv}`);
