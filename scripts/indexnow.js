// Soumet les adresses du plan du site à IndexNow (Bing, Yandex, Seznam…).
// À lancer après la mise en ligne du site (le fichier de clé doit répondre) :
//   node scripts/indexnow.js            → toutes les adresses de docs/sitemap.xml
//   node scripts/indexnow.js /guides/…  → seulement ces chemins
const fs = require("fs");
const path = require("path");

const host = "motomastery.app";
const siteUrl = `https://${host}`;
const src = fs.readFileSync(path.join(__dirname, "build_pages.js"), "utf8");
const key = src.match(/const indexNowKey = "([0-9a-f]+)"/)[1];

const args = process.argv.slice(2);
const urlList = args.length
  ? args.map((p) => siteUrl + (p.startsWith("/") ? p : `/${p}`))
  : [...fs.readFileSync(path.join(__dirname, "..", "docs", "sitemap.xml"), "utf8")
      .matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

(async () => {
  const check = await fetch(`${siteUrl}/${key}.txt`);
  if (!check.ok || (await check.text()).trim() !== key) {
    console.error(`Fichier de clé absent en ligne (${check.status}) : pousser le site d'abord.`);
    process.exit(1);
  }
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation: `${siteUrl}/${key}.txt`, urlList }),
  });
  console.log(`${urlList.length} adresse(s) soumise(s) : HTTP ${res.status} ${res.statusText}`);
  urlList.forEach((u) => console.log(`  ${u}`));
  if (res.status !== 200 && res.status !== 202) {
    console.error(await res.text());
    process.exit(1);
  }
})();
