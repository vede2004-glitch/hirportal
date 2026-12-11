// A build előtt fut: a VITE_ORSZAG szerinti ország beállítását és friss híreit
// a src/data/ mappába másolja, ahonnan a weboldal olvassa őket.
// Cloudflare-ben országonként egy projekt, mindegyiknél más VITE_ORSZAG (hu, ro, ...).
import { copyFileSync, existsSync } from "node:fs";

const kod = process.env.VITE_ORSZAG || "hu";
const beallitas = `orszagok/${kod}/beallitas.json`;
if (!existsSync(beallitas)) {
  console.error(`Ismeretlen ország: "${kod}" (nincs ${beallitas})`);
  process.exit(1);
}
copyFileSync(beallitas, "src/data/orszag.json");
const hirek = `adatok/${kod}/news.json`;
if (existsSync(hirek)) copyFileSync(hirek, "src/data/news.json");
console.log(`Ország: ${kod}`);
