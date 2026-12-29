// Génère les pages publiques (GitHub Pages, dossier docs/) à partir de la
// politique de confidentialité de l'app.
//
//   node scripts/build_pages.js ../motomastery/assets/legal
//
// À relancer après chaque modification de privacy_fr.md / privacy_en.md.
// Le style (site/style.css), la question d'essai (site/quiz.js) et les images
// (icône, captures réduites, badges des stores) sont dans docs/site/.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const legalDir = process.argv[2];
if (!legalDir) {
  console.error("Usage : node scripts/build_pages.js <dossier assets/legal de l'app>");
  process.exit(1);
}
const docs = path.join(__dirname, "..", "docs");
// Aide aux utilisateurs (problème dans l'app, achat, compte)
const contact = "support@motomastery.app";
// Page Facebook de l'appli (pied de page et sameAs des données structurées)
const facebookUrl = "https://www.facebook.com/motomasteryapp";
// Compte Instagram de l'appli (pied de page et sameAs)
const instagramUrl = "https://www.instagram.com/motomasteryapp/";
// Moto-écoles, partenariats, presse : adresse de l'éditeur (aussi celle du
// profil de développeur Google Play)
const partners = "contact@motomastery.app";
const siteUrl = "https://motomastery.app";
const year = new Date().getFullYear();

// Mesure d'audience sans cookies (Cloudflare Web Analytics) : jeton du site
// (tableau de bord Cloudflare > Web Analytics). Vide = aucune mesure.
const analyticsToken = "defbb723519a459c95484a610ee5dfc5";

// Vérification de propriété Bing Webmaster Tools (balise lue sur l'accueil) :
// à garder, sinon le site n'est plus vérifié chez Bing
const bingVerification = "33F917B9A60E22945D765C52AC88C103";

// Clé IndexNow (Bing, Yandex…) : publique par conception, servie à la racine
// dans <clé>.txt pour prouver que le site autorise les soumissions
// (scripts/indexnow.js). Ne pas la changer sans republier le fichier.
const indexNowKey = "87180ef20749d70fd709d3a8cbc19b39";

// Fiches des stores (#6) : passer à true le jour où la fiche est publique ;
// les badges deviennent alors des liens, avec la source de la visite
// (utm_* pour Google Play, ct pour l'App Store) pour mesurer les installations venues du site.
const stores = {
  play: { live: true, url: "https://play.google.com/store/apps/details?id=com.motomastery.app" },
  appStore: { live: true, url: "https://apps.apple.com/ca/app/id6838980916" },
};
// lang : langue de la page App Store (l=fr-CA), sinon celle du navigateur
const storeLink = (store, placement, lang) =>
  store === "play"
    ? `${stores.play.url}&referrer=${encodeURIComponent(`utm_source=motomastery.app&utm_medium=site&utm_campaign=${placement}`)}`
    : `${stores.appStore.url}?${lang ? `l=${lang}&` : ""}ct=site-${placement}`;

// Version des fichiers partagés (empreinte du contenu) : un navigateur ne
// garde pas l'ancien style en cache après une mise à jour du site
const version = (name) =>
  crypto.createHash("sha1").update(fs.readFileSync(path.join(docs, "site", name))).digest("hex").slice(0, 8);

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Markdown du texte légal : titres, listes, gras, italique, paragraphes
function inline(s) {
  return escape(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, (m) => `<a href="mailto:${m}">${m}</a>`);
}

function markdown(md) {
  const out = [];
  let list = false;
  let para = [];
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };
  const closeList = () => {
    if (list) out.push("</ul>");
    list = false;
  };
  for (const raw of md.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    let m;
    if (!line) {
      flush();
      closeList();
    } else if ((m = line.match(/^(#{1,3}) (.*)$/))) {
      flush();
      closeList();
      const level = m[1].length;
      out.push(`<h${level}>${inline(m[2])}</h${level}>`);
    } else if ((m = line.match(/^- (.*)$/))) {
      flush();
      if (!list) out.push("<ul>");
      list = true;
      out.push(`<li>${inline(m[1])}</li>`);
    } else {
      closeList();
      para.push(line);
    }
  }
  flush();
  closeList();
  return out.join("\n");
}

// Icônes (traits, couleur du texte courant)
const icon = (d) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const icons = {
  book: icon('<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>'),
  check: icon('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
  exam: icon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
  bookmark: icon('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  flame: icon('<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z"/>'),
  lock: icon('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  sound: icon('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  bike: icon('<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 9h5l4.5 7.5M14 9l-1.5-3H10"/>'),
  refresh: icon('<path d="M3 12a9 9 0 1 0 9-9"/><path d="M3 4v5h5"/>'),
  user: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  search: icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  cards: icon('<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>'),
  help: icon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3 2.5c-.5.2-.5.6-.5 1.5M12 17h.01"/>'),
};
// Le chronomètre de la question d'essai n'a pas de stroke-linejoin
const timer = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>`;

// Réseaux sociaux du pied de page (colonne « Suivez-nous ») : ajouter ici Instagram, TikTok… (icône SVG 24 × 24)
const socials = [
  { name: "Facebook", url: facebookUrl, path: "M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.03.28-1.73 1.76-1.73Z" },
  { name: "Instagram", url: instagramUrl, path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5.25-4a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" },
];
const socialIcons = () => socials.map((n) => `<a class="soc soc-${n.name.toLowerCase()}" href="${n.url}" target="_blank" rel="me noopener" aria-label="${n.name}" title="${n.name}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${n.path}"/></svg></a>`).join("");

const t = {
  fr: {
    privacy: "Confidentialité", del: "Supprimer mon compte", route: "Le parcours", tryIt: "Une question",
    signs: "Panneaux", premium: "Premium", faq: "Questions", cta: "Obtenir l'app", guidesH: "Guides",
    about: "Prépare l'examen théorique du permis moto au Québec : cours, panneaux et examens blancs.",
    legalH: "Légal", contactH: "Contact", privacyFull: "Politique de confidentialité", terms: "Conditions d'utilisation et de vente",
    helpLabel: "Aide :", partnersLabel: "Moto-écoles et partenariats :", followH: "Suivez-nous",
    disclaimer: "MotoMastery est une application indépendante, non affiliée à la Société de l'assurance automobile du Québec (SAAQ) ni à aucun organisme gouvernemental.",
  },
  en: {
    privacy: "Privacy", del: "Delete my account", route: "The route", tryIt: "Try a question",
    signs: "Road signs", premium: "Premium", faq: "Questions", cta: "Get the app", guidesH: "Guides",
    about: "Get ready for Quebec's motorcycle knowledge test: lessons, road signs and mock exams.",
    legalH: "Legal", contactH: "Contact", privacyFull: "Privacy policy", terms: "Terms of use and sale",
    helpLabel: "Help:", partnersLabel: "Riding schools and partnerships:", followH: "Follow us",
    disclaimer: "MotoMastery is an independent app, not affiliated with the Société de l'assurance automobile du Québec (SAAQ) or any government agency.",
  },
};

// Pages écrites (chemin de la version française), pour le sitemap
const pages = [];

// Données structurées de l'accueil (schema.org) : l'application, son éditeur
// et le prix de départ (gratuit, Premium en achat intégré)
// Éditeur : entreprise individuelle de Driss Bouksim (pas de nom
// d'entreprise tant qu'il n'y a pas de société incorporée)
const publisherNode = () => ({
  "@type": "Person",
  "@id": `${siteUrl}/#publisher`,
  name: "Driss Bouksim",
  url: `${siteUrl}/`,
  email: partners,
});
const ldScript = (data) => `<script type="application/ld+json">${JSON.stringify(data)}</script>
`;

function jsonLd(lang, title, description, canonical) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      publisherNode(),
      {
        "@type": "MobileApplication",
        name: "MotoMastery",
        url: `${siteUrl}/${canonical}`,
        description,
        inLanguage: "fr-CA",
        operatingSystem: "Android, iOS",
        applicationCategory: "EducationalApplication",
        image: `${siteUrl}/site/og.png`,
        publisher: { "@id": `${siteUrl}/#publisher` },
        sameAs: [facebookUrl, instagramUrl],
        offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" },
      },
    ],
  };
  return ldScript(data);
}

// Données structurées d'un guide : article (titre, dates, éditeur) et fil
// d'Ariane (accueil > guide), affiché par Google sous le titre du résultat
function guideLd(g) {
  const url = `${siteUrl}/guides/${g.slug}/`;
  return ldScript({
    "@context": "https://schema.org",
    "@graph": [
      publisherNode(),
      {
        "@type": "Article",
        headline: g.h1,
        description: g.description,
        inLanguage: "fr-CA",
        url,
        mainEntityOfPage: url,
        image: `${siteUrl}/site/og.png`,
        datePublished: g.published,
        dateModified: g.updated || g.published,
        author: { "@id": `${siteUrl}/#publisher` },
        publisher: { "@id": `${siteUrl}/#publisher` },
      },
      ...(g.faq ? [{
        "@type": "FAQPage",
        mainEntity: g.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      }] : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "MotoMastery", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: g.short, item: url },
        ],
      },
    ],
  });
}

// Tout le style est dans docs/site/style.css, partagé par les pages.
// root : chemin relatif vers docs/ ; switchTo : lien vers l'autre langue ;
// script : fichier de docs/site/ à charger en fin de page ; isHome : barre
// transparente sur le bandeau de l'accueil (le grand logo est dans la page)
// noindex : page hors index et hors sitemap (page 404)
function page({ lang, title, description, body, root, switchTo, canonical, script, isHome, ld, noindex }) {
  const L = t[lang];
  const p = lang === "fr" ? "" : "en/";
  const other = switchTo
    ? `<a class="lang" href="${switchTo}" hreflang="${lang === "fr" ? "en" : "fr"}">${lang === "fr" ? "EN" : "FR"}</a>`
    : "";
  // Paire FR/EN de la page : la version anglaise est toujours « <fr>/en/ » ;
  // une page sans switchTo (les guides) n'existe qu'en français
  const frPath = switchTo ? canonical.replace(/en\/$/, "") : canonical;
  const alternates = switchTo
    ? `<link rel="alternate" hreflang="fr-CA" href="${siteUrl}/${frPath}">
<link rel="alternate" hreflang="en-CA" href="${siteUrl}/${frPath}en/">
<link rel="alternate" hreflang="x-default" href="${siteUrl}/${frPath}">`
    : "";
  if (!noindex) pages.push({ fr: frPath, en: Boolean(switchTo) });
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#1f6fe8">
${isHome ? `<meta name="msvalidate.01" content="${bingVerification}">
` : ""}${noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${siteUrl}/${canonical}">`}
${alternates ? alternates + "\n" : ""}<link rel="icon" type="image/png" sizes="32x32" href="${root}site/favicon-32.png">
<link rel="apple-touch-icon" href="${root}site/apple-touch-icon.png">
<meta property="og:type" content="${canonical.startsWith("guides/") ? "article" : "website"}">
<meta property="og:site_name" content="MotoMastery">
<meta property="og:locale" content="${lang === "fr" ? "fr_CA" : "en_CA"}">
${switchTo ? `<meta property="og:locale:alternate" content="${lang === "fr" ? "en_CA" : "fr_CA"}">
` : ""}<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${siteUrl}/${canonical}">
<meta property="og:image" content="${siteUrl}/site/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${root}site/fonts/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}site/style.css?v=${version("style.css")}">
${isHome ? jsonLd(lang, title, description, canonical) : ld || ""}${analyticsToken ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${analyticsToken}"}'></script>
` : ""}</head>
<body>
<header class="nav${isHome ? " home" : ""}">
  <div class="wrap">
    <a class="brand-logo" href="${root}${p}"><img src="${root}site/logo-white.webp" alt="MotoMastery" width="334" height="154"></a>
    <nav class="links">
      <a class="hide-sm" href="${root}${p}#parcours">${L.route}</a>
      <a class="hide-sm" href="${root}${p}#panneaux">${L.signs}</a>
      <a class="hide-sm" href="${root}${p}#premium">${L.premium}</a>
      <a class="hide-sm" href="${root}${p}#faq">${L.faq}</a>
      <a class="cta" href="${root}${p}#telecharger">${L.cta}</a>
      ${other}
    </nav>
  </div>
</header>
${isHome ? `<main>
${body}
</main>` : body}
<footer class="site">
  <div class="wrap">
    <div>
      <a class="brand" href="${root}${p}"><img src="${root}site/icon-68.webp" alt="" width="34" height="34">MotoMastery</a>
      <p class="about">${L.about}</p>
    </div>
    <div>
      <p class="fh">${L.legalH}</p>
      <ul>
        <li><a href="${root}privacy/${p}">${L.privacyFull}</a></li>
        <li><a href="${root}terms/${p}">${L.terms}</a></li>
        <li><a href="${root}delete-account/${p}">${L.del}</a></li>
      </ul>
    </div>
    <div>
      <p class="fh">${L.guidesH}</p>
      <ul>
        ${guides.map((g) => `<li><a href="${root}guides/${g.slug}/">${g.short}${lang === "fr" ? "" : " (FR)"}</a></li>`).join("\n        ")}
      </ul>
    </div>
    <div>
      <p class="fh">${L.contactH}</p>
      <ul>
        <li>${L.helpLabel} <a href="mailto:${contact}">${contact}</a></li>
        <li>${L.partnersLabel} <a href="mailto:${partners}">${partners}</a></li>
      </ul>
    </div>
    <div>
      <p class="fh">${L.followH}</p>
      <div class="socials">${socialIcons()}</div>
    </div>
    <p class="legal">© ${year} Driss Bouksim · ${L.disclaimer}</p>
  </div>
</footer>
${script ? `<script src="${root}site/${script}?v=${version(script)}" defer></script>
` : ""}</body>
</html>
`;
}

// Page légale : bandeau titre + feuille blanche
// Le titre du texte importé (« # … » du Markdown) est retiré : le bandeau porte
// déjà le H1, une page n'en a qu'un
const legal = (kicker, h1, html) => `
<div class="doc-head"><div class="wrap"><div class="kicker">${kicker}</div><h1>${h1}</h1></div></div>
<main class="doc"><article class="paper">
${html.replace(/^\s*<h1>[\s\S]*?<\/h1>\s*/, "")}
</article></main>`;

// Date de dernière modification de chaque page pour le sitemap : on compare
// une empreinte du HTML (sans les « ?v= » des fichiers, qui changent à chaque
// build) et on ne change la date que si le contenu a vraiment changé
const lastmodFile = path.join(__dirname, "data", "lastmod.json");
const lastmod = fs.existsSync(lastmodFile) ? JSON.parse(fs.readFileSync(lastmodFile, "utf8")) : {};
const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
function write(rel, html) {
  if (rel.endsWith("index.html")) {
    const key = rel.replace(/\\/g, "/").replace(/index\.html$/, "");
    const hash = crypto.createHash("sha1").update(html.replace(/\?v=[0-9a-f]+/g, "")).digest("hex").slice(0, 16);
    if (!lastmod[key] || lastmod[key].hash !== hash) lastmod[key] = { hash, date: today };
  }
  const file = path.join(docs, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log("écrit", path.relative(path.join(__dirname, ".."), file));
}

const read = (name) => fs.readFileSync(path.join(legalDir, name), "utf8");

// Guides (#S5) : pages en français seulement, pour la recherche Google.
// Textes à nous (règle SAAQ : jamais de reprise des guides officiels) ; les
// faits viennent du module « Réglementation et examen SAAQ » de l'app et des
// pages de la SAAQ sur l'examen et le rendez-vous.
const cta = (root, h, p) => `
<div class="guide-cta">
  <h2>${h}</h2>
  <p>${p}</p>
  <a class="pill" href="${root}#telecharger">Obtenir l'app</a>
</div>
<p class="guide-note">MotoMastery est une application indépendante, non affiliée à la SAAQ. Pour les règles officielles et les démarches à jour, consulte <a href="https://saaq.gouv.qc.ca/" rel="noopener">saaq.gouv.qc.ca</a>.</p>`;

const essentials = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "essentials.json"), "utf8"));

// Questions fréquentes d'un guide : affichées en H3 + paragraphe (texte visible,
// lu par Google) et reprises en FAQPage dans les données structurées
const faqBlock = (faq) => `<h2>Questions fréquentes</h2>
${faq.map(([q, a]) => `<h3>${q}</h3>
<p>${a}</p>`).join("\n")}`;

// Faits : module « Réglementation et examen SAAQ » de l'app, pages SAAQ de
// l'examen (environ 1 h, reprise après 28 jours). Jamais le nombre de
// questions ni la note de passage (non vérifiés).
const examFaq = [
  ["À quel âge peut-on passer l'examen théorique moto ?",
    "Dès 16 ans. Le jour venu, tu passes d'abord un test visuel, puis l'examen théorique."],
  ["Faut-il déjà avoir un permis de voiture ?",
    "Non. Tu peux viser le permis moto sans permis de voiture : les étapes sont les mêmes. La différence vient à la fin : sans permis de classe 5, tu as ensuite 24 mois de permis probatoire (zéro alcool, zéro drogue, limite de 4 points d'inaptitude)."],
  ["Faut-il suivre le cours de conduite avant l'examen théorique ?",
    "Le permis d'apprenti 6R, obtenu en réussissant l'examen théorique, est nécessaire pour suivre le cours et passer les examens pratiques. Renseigne-toi auprès de ton école pour savoir à quel moment t'inscrire."],
  ["Combien de temps dure l'examen ?",
    "Compte environ une heure pour la partie théorique. Prévois un peu de marge pour le test visuel et l'accueil au centre de services."],
  ["Que se passe-t-il si j'échoue ?",
    "Tu peux le reprendre, mais seulement après un délai de 28 jours. D'où l'intérêt de t'entraîner avec des examens blancs jusqu'à les réussir avec de la marge."],
  ["Combien de temps faut-il pour se préparer ?",
    "Ça dépend de ton point de départ. Plutôt qu'une durée, fixe-toi un repère : quand tu réussis régulièrement des examens blancs différents à chaque fois, avec de la marge, tu es prêt à prendre rendez-vous. Des séances courtes et régulières valent mieux qu'une longue révision la veille."],
  ["Quelles sont les questions les plus difficiles ?",
    "Souvent celles sur les techniques propres à la moto (contre-braquage, freinage, adhérence) et sur les panneaux qui se ressemblent. Ce sont les thèmes à revoir en priorité si tes examens blancs coincent."],
  ["Combien coûte l'examen et que faut-il apporter ?",
    "Les frais et les pièces demandées sont fixés par la SAAQ et peuvent changer : vérifie-les sur saaq.gouv.qc.ca au moment de prendre rendez-vous."],
  ["MotoMastery remplace-t-elle le guide officiel ?",
    "Non. MotoMastery est une application indépendante, non affiliée à la SAAQ. Elle t'aide à apprendre et à t'entraîner ; pour les règles officielles, le guide de la SAAQ reste la référence."],
];

// Guide des panneaux : la page donne l'essentiel (forme et couleur, familles,
// noms des panneaux clés) ; la signification détaillée, le conseil « À moto »
// et les panneaux qui se ressemblent restent dans l'appli.
// Les badges passent par /app pour compter les visites venues du guide.
const signsAppLink = (root) => `${root}app/?src=site&c=guide-panneaux`;
const signsBadges = (root) => `<div class="app-badges">
  <a href="${signsAppLink(root)}"><img src="${root}site/google-play-fr.png" alt="Disponible sur Google Play" width="646" height="192"></a>
  <a href="${signsAppLink(root)}"><img src="${root}site/app-store-fr.svg" alt="Télécharger dans l'App Store" width="127" height="40"></a>
</div>`;
// Questions fréquentes du guide en accordéon, comme sur l'accueil
const signsFaqBlock = (faq) => `<h2>Questions fréquentes</h2>
<div class="sign-faq">
${faq.map(([q, a], i) => `  <details${i ? "" : " open"}><summary>${q}</summary><p>${a}</p></details>`).join("\n")}
</div>`;

// Mini-quiz : 5 panneaux, réponse dans data-answer (index du bon choix)
const signsQuizData = [
  ["D-310-2", ["Pont mobile plus loin", "Chaussée glissante pour les motos", "Accès interdit aux motos"], 1],
  ["P-140-1", ["Dépassement interdit", "Accès interdit aux autos", "Route à deux voies"], 0],
  ["T-10", ["Arrêt à l'intersection", "Signaleur routier", "Fin des travaux"], 1],
  ["D-270-14", ["Ferme plus loin", "Parc national", "Orignaux"], 2],
  ["D-260", ["Arrêt d'autobus scolaire plus loin", "Terminus d'autobus", "Voie réservée aux autobus"], 0],
];
const signsQuiz = (root) => `<div class="sign-quiz" data-total="${signsQuizData.length}">
  <div class="progress"><i></i></div>
${signsQuizData.map(([code, choices, answer], i) => `  <div class="sq-step" data-answer="${answer}"${i ? " hidden" : ""}>
    <p class="count">Panneau ${i + 1} sur ${signsQuizData.length}</p>
    <span class="sign-img"><img src="${root}site/signs/${code}.webp" alt="Panneau à reconnaître" width="120" height="120"${i ? ` loading="lazy"` : ""}></span>
    <div class="opts">${choices.map((c, k) => `<button type="button"><span class="k">${"ABC"[k]}</span>${c}</button>`).join("")}</div>
    <p class="next" hidden><span class="spin"></span>${i + 1 < signsQuizData.length ? "Panneau suivant…" : "Calcul de ton score…"}</p>
  </div>`).join("\n")}
  <div class="result" hidden>
    <p class="score">Ton score : <span>0</span> / ${signsQuizData.length}</p>
    <img class="logo" src="${root}site/logo-white.webp" alt="MotoMastery" width="334" height="154">
    <p class="h">Plus de quiz comme celui-ci<br>dans l'appli MotoMastery</p>
    <p class="sub">Cours, panneaux et examens blancs, 100 % moto</p>
    <p class="free">Gratuite à télécharger</p>
    ${signsBadges(root)}
    <button type="button" class="again">↻ Recommencer le test</button>
  </div>
</div>`;

const signShapes = [
  ["#f5c400", "Losange jaune", "danger", "un risque plus loin"],
  ["#ffffff", "Blanc, souvent cerclé ou barré de rouge", "prescription", "une obligation ou une interdiction"],
  ["#ff7a00", "Orange", "travaux", "un chantier et ses consignes temporaires"],
  ["#c6f000", "Jaune-vert fluo", "zone scolaire", "une école ou des écoliers"],
  ["#1f8f4e", "Vert ou bleu", "indication", "une direction, une distance ou un service"],
];
// Familles : texte à nous (règle SAAQ : jamais de reprise du guide officiel),
// exemples nommés et liste des noms (sans signification, gardée pour l'appli)
const signNames = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "sign-names.json"), "utf8")).families;
const signFamilies = [
  { id: "danger", name: "Danger", h: "Panneaux de danger", count: 75, short: "Virage, chaussée glissante, animaux : un danger plus loin.", codes: ["D-310-2", "D-360", "D-270-14"],
    text: [
      "On les reconnaît à leur <strong>losange jaune</strong> avec un pictogramme ou un texte noir. Ils sont posés <strong>avant</strong> la difficulté, pour te laisser le temps de ralentir et de te placer : une courbe serrée, une intersection, une chaussée qui change, des animaux qui traversent ou une météo qui réduit la visibilité.",
      "Un panneau de danger ne crée pas d'obligation à lui seul : il te demande d'adapter ta vitesse et ton attention. Il est souvent complété par un panonceau (vitesse conseillée, distance). Certains annoncent un autre panneau plus loin, comme « Arrêt plus loin » ou « Feux de circulation plus loin ».",
      "À moto, cette famille compte double : une chaussée glissante, cahoteuse ou un changement de revêtement touchent directement l'adhérence d'un deux-roues.",
    ],
    examples: ["Virage à droite", "Chaussée glissante pour les motos", "Passage à niveau plus loin", "Orignaux"] },
  { id: "prescription", name: "Prescription", h: "Panneaux de prescription", count: 66, short: "Arrêt, vitesse, sens interdit : ce qui est obligatoire ou interdit.", codes: ["P-10", "P-20-1", "P-70-2"],
    text: [
      "Ce sont les panneaux qui <strong>ont force de loi</strong> : ils disent ce qui est obligatoire ou interdit. La plupart sont des rectangles blancs à texte ou pictogramme noir ; deux ont une forme unique pour être reconnus même de dos ou sous la neige : l'<strong>octogone rouge</strong> de l'arrêt et le <strong>triangle pointe en bas</strong> du cédez le passage.",
      "Un <strong>cercle rouge barré</strong> signale une interdiction (virage, dépassement, accès), un <strong>cercle vert</strong> une obligation (direction à suivre). On y trouve aussi les limites de vitesse, les règles de stationnement, les voies réservées et les passages pour piétons.",
      "Ne pas respecter un panneau de prescription est une infraction au Code de la sécurité routière : amende et, selon le cas, points d'inaptitude.",
    ],
    examples: ["Arrêt", "Cédez le passage", "Limite de vitesse", "Dépassement interdit"] },
  { id: "travaux", name: "Travaux", h: "Panneaux de travaux", count: 32, short: "Un chantier et ses consignes temporaires.", codes: ["T-10", "T-50-1"],
    text: [
      "Reconnaissables à leur <strong>couleur orange</strong>, ils annoncent un chantier et ses consignes : voie fermée, déviation, limite de vitesse réduite, présence d'un signaleur. Ils sont <strong>temporaires</strong> et l'emportent sur la signalisation habituelle tant que les travaux durent.",
      "Dans une zone de travaux, ralentis, garde tes distances et suis les indications du <strong>signaleur routier</strong> : ses gestes et son panneau « Arrêt » ou « Lentement » ont priorité sur les feux et les panneaux.",
      "À moto, méfie-toi des surfaces de chantier : gravier, rainures, plaques d'acier et dénivellations entre deux voies.",
    ],
    examples: ["Signaleur routier", "Zone de travaux", "Détour", "Déviation de voie"] },
  { id: "scolaire", name: "Zone scolaire", h: "Panneaux de zone scolaire", count: 6, short: "Une école ou un arrêt d'autobus scolaire.", codes: ["D-265", "D-260"],
    text: [
      "Leur <strong>jaune-vert fluorescent</strong> se voit de loin. Ils annoncent une école, un corridor scolaire, un passage pour écoliers ou un arrêt d'autobus scolaire. La vitesse y est souvent réduite aux heures indiquées.",
      "Près d'un autobus scolaire dont les feux rouges clignotent, tu dois t'arrêter, peu importe ta direction, sauf si une séparation physique sépare les deux sens de circulation. Tu repars seulement quand les feux s'éteignent.",
    ],
    examples: ["Zone scolaire", "Passage pour écoliers", "Arrêt d'autobus scolaire plus loin"] },
  { id: "indication", name: "Indication", h: "Panneaux d'indication", count: 16, short: "Directions, distances et services.", codes: [],
    text: [
      "Ils <strong>informent</strong> sans obliger : directions, numéros d'autoroute, distances, services. Le <strong>vert</strong> sert surtout aux directions et aux autoroutes, le <strong>bleu</strong> aux services (hôpital, halte routière, aire de service).",
      "Ils t'aident à anticiper : une sortie, une voie de dépassement, un stationnement réservé aux motos ou la fin d'une autoroute.",
    ],
    examples: ["Entrée d'autoroute", "Hôpital", "Stationnement pour motos", "Voie de dépassement"] },
  { id: "panonceaux", name: "Panonceaux", h: "Panonceaux", count: 9, short: "Petits panneaux sous un autre, pour le préciser.", codes: [],
    text: [
      "Un panonceau est un <strong>petit panneau rectangulaire placé sous un autre</strong>. Il n'a pas de sens seul : il précise le panneau principal, par exemple à quelle distance commence le danger, à quelles heures s'applique une interdiction, dans quelle direction ou pour quels véhicules.",
      "Lis toujours le panonceau avant de conclure : un « Stationnement interdit » peut ne valoir que certains jours, et une exception comme « Sauf vélos » change qui doit respecter la règle.",
    ],
    examples: ["Distance", "Heures et jours", "Vitesse conseillée", "Sauf vélos"] },
];
const signFamilySection = (f, root) => `<h3 id="${f.id}">${f.h} (${f.count})</h3>
${f.text.map((p) => `<p>${p}</p>`).join("\n")}
<p><strong>Exemples :</strong> ${f.examples.join(", ")}.</p>
<details class="sign-names"><summary>Voir la liste des ${f.h.toLowerCase()}</summary>
<ul>${(signNames[f.id] || []).map((n) => `<li>${escape(n)}</li>`).join("")}</ul>
<p class="more">La signification et le conseil « À moto » de chaque panneau sont dans l'appli. <a href="${signsAppLink(root)}">Installer gratuitement →</a></p>
</details>`;
const signTop12 = ["P-10", "P-20-1", "P-70-2", "P-140-1", "P-40-1", "P-150-2", "D-310-2", "D-180-1", "D-270-14", "D-260", "T-10", "T-50-1"];

const signsFaq = [
  ["Que veut dire un panneau jaune en forme de losange ?",
    "C'est un panneau de danger : il annonce une difficulté plus loin (courbe, intersection, chaussée glissante, animaux). Il ne crée pas d'obligation à lui seul, mais te demande de ralentir et de redoubler d'attention."],
  ["Quelle est la différence entre un panneau orange et un panneau jaune ?",
    "Le jaune annonce un danger permanent de la route. L'orange signale des travaux : ses consignes sont temporaires et l'emportent sur la signalisation habituelle tant que le chantier dure."],
  ["Que faire devant un signaleur routier ?",
    "Suis ses indications : ses gestes et son panneau « Arrêt » ou « Lentement » ont priorité sur les feux et les panneaux. Face à « Arrêt », fais un arrêt complet ; face à « Lentement », avance prudemment."],
  ["Combien y a-t-il de panneaux de signalisation au Québec ?",
    "Il en existe plusieurs centaines. MotoMastery en couvre 204, les plus utiles pour l'examen et la route, répartis en 6 familles : danger, prescription, travaux, zone scolaire, indication et panonceaux."],
  ["Les panneaux font-ils partie de l'examen théorique moto ?",
    "Oui, la signalisation est l'un des grands thèmes de l'examen théorique, avec le Code de la sécurité routière et les techniques de conduite d'une moto (voir <a href=\"../examen-theorique-moto/\">l'examen théorique moto</a>)."],
  ["Comment apprendre les panneaux rapidement ?",
    "Commence par la forme et la couleur, qui donnent la famille. Puis répète en petites séances avec des cartes-éclair, en revenant surtout sur les panneaux ratés et sur ceux qui se ressemblent."],
];

const guides = [
  {
    slug: "permis-moto-quebec",
    short: "Les étapes du permis moto",
    h1: "Permis moto au Québec : les étapes, du 6R au 6A",
    teaser: "Examen théorique, cours, circuit fermé, route : l'ordre des étapes et les règles de l'apprentissage.",
    title: "Permis moto au Québec : les étapes, du 6R au 6A – MotoMastery",
    published: "2026-11-27",
    description: "Les étapes pour obtenir le permis moto au Québec : examen théorique, permis d'apprenti 6R, cours de 32 heures, examens pratiques et règles de l'apprentissage.",
    body: (root) => `
<p>Au Québec, conduire une moto demande le <strong>permis de classe 6A</strong>. Il existe aussi des classes plus restreintes (6B et 6C), mais c'est la 6A que vise la plupart des futurs motocyclistes. On l'obtient en plusieurs étapes, encadrées par la SAAQ.</p>
<h2>Les étapes, dans l'ordre</h2>
<ol class="steps">
  <li><strong>Dès 16 ans : test visuel et examen théorique.</strong> Une fois l'examen réussi, tu reçois le <strong>permis d'apprenti conducteur 6R</strong>. Il sert seulement à suivre le cours et à passer les examens : il ne permet jamais de rouler seul.</li>
  <li><strong>Le cours de conduite moto.</strong> 32 heures dans une école reconnue, en trois parties : en classe, en circuit fermé, puis sur la route.</li>
  <li><strong>L'examen pratique en circuit fermé</strong>, au moins 1 mois après l'obtention du 6R. Réussi, il donne le <strong>permis d'apprenti conducteur 6A</strong> et l'accès à la route.</li>
  <li><strong>L'examen pratique sur route</strong>, après au moins 11 mois d'apprentissage. C'est lui qui ouvre le permis de classe 6A (ou 6B, 6C).</li>
</ol>
<h2>Pendant l'apprentissage</h2>
<ul>
  <li><strong>Pas de moto entre minuit et 5 h</strong> avec le permis d'apprenti 6A.</li>
  <li><strong>Aucun passager.</strong></li>
  <li><strong>Zéro alcool et zéro drogue.</strong></li>
  <li><strong>4 points d'inaptitude</strong> suffisent pour perdre le permis.</li>
</ul>
<p>Si tu n'as pas déjà un permis de voiture (classe 5), tu passes ensuite <strong>24 mois avec un permis probatoire</strong> : toujours zéro alcool, zéro drogue et une limite de 4 points.</p>
<h2>Par où commencer ?</h2>
<p>Tout part de l'examen théorique : c'est lui qui donne le 6R et ouvre l'accès au cours. Notre guide <a href="../examen-theorique-moto/">Examen théorique moto : bien s'y préparer</a> explique ce qu'il couvre et comment le réussir.</p>
${cta(root, "Prépare ton examen théorique", "12 modules de cours pensés pour la moto, 204 panneaux et des examens blancs. Gratuit, sans pub, sans créer de compte pour commencer.")}`,
  },
  {
    slug: "examen-theorique-moto",
    short: "L'examen théorique moto",
    h1: "Examen théorique moto au Québec : bien s'y préparer",
    teaser: "Ce que couvre l'examen, comment il se déroule et une méthode en trois étapes pour le réussir.",
    title: "Examen théorique moto au Québec : se préparer – MotoMastery",
    published: "2026-11-27",
    updated: "2026-12-13",
    faq: examFaq,
    description: "Ce que couvre l'examen théorique moto au Québec, son déroulement, les pièges fréquents, une méthode en 3 étapes et les réponses aux questions fréquentes.",
    body: (root) => `
<p>L'examen théorique est la première étape du permis moto au Québec. Réussi, il te donne le <strong>permis d'apprenti conducteur 6R</strong>, qui ouvre l'accès au cours de conduite et aux examens pratiques (voir <a href="../permis-moto-quebec/">les étapes du permis moto</a>).</p>
<h2>Ce que couvre l'examen</h2>
<ul>
  <li><strong>Le Code de la sécurité routière</strong> : règles de circulation, priorités, alcool, drogues et points d'inaptitude, règles propres aux motocyclistes.</li>
  <li><strong>La signalisation</strong> : panneaux, feux de circulation et marquage de la chaussée (voir <a href="../panneaux-signalisation-quebec/">les panneaux à connaître</a>).</li>
  <li><strong>Les techniques de conduite d'une moto</strong> : équipement, maniement, freinage, trajectoires, conduite par mauvais temps et situations d'urgence.</li>
</ul>
<h2>Comment ça se passe</h2>
<ul>
  <li>L'examen se passe dans un centre de services de la SAAQ, <strong>sur rendez-vous</strong>, après un <strong>test visuel</strong>.</li>
  <li>Compte <strong>environ une heure</strong> pour la partie théorique.</li>
  <li>En cas d'échec, il faut attendre <strong>28 jours</strong> avant de le reprendre : mieux vaut arriver prêt du premier coup.</li>
</ul>
<p>Pour les frais, les pièces à apporter et la prise de rendez-vous, consulte le site de la SAAQ : ces détails peuvent changer.</p>
<h2>Une méthode en trois étapes</h2>
<ol class="steps">
  <li><strong>Apprendre.</strong> Lis la théorie thème par thème plutôt qu'en vrac : équipement, maniement, circulation, autoroute, règles et signalisation.</li>
  <li><strong>Vérifier.</strong> Après chaque thème, fais un quiz. Reviens sur tes erreurs jusqu'à les réussir deux fois de suite.</li>
  <li><strong>S'entraîner.</strong> Passe des examens blancs chronométrés, différents à chaque fois, jusqu'à les réussir régulièrement avec de la marge.</li>
</ol>
<h2>Les pièges fréquents</h2>
<ul>
  <li><strong>Apprendre des réponses par cœur</strong> sans comprendre : le jour de l'examen, les questions ne sont pas formulées comme dans tes exercices.</li>
  <li><strong>Confondre des panneaux qui se ressemblent</strong>, par exemple l'arrêt et le panneau du signaleur routier.</li>
  <li><strong>Oublier les règles de l'apprenti</strong> : aucun passager, zéro alcool, pas de moto la nuit.</li>
  <li><strong>Négliger les techniques propres à la moto</strong>, comme le contre-braquage : au-delà d'environ 25 km/h, pousser la poignée gauche incline la moto vers la gauche.</li>
</ul>
${faqBlock(examFaq)}
${cta(root, "Entraîne-toi comme à l'examen", "Des cours complets, une explication à chaque question et des examens blancs chronométrés. Commence gratuitement, sans créer de compte.")}`,
  },
  {
    slug: "panneaux-signalisation-quebec",
    short: "Les panneaux à connaître",
    h1: "Panneaux de signalisation du Québec : les reconnaître pour le permis moto",
    teaser: "Les 6 familles de panneaux du Québec, leurs formes et leurs couleurs, la liste des 204 panneaux et un test en 5 panneaux.",
    title: "Panneaux de signalisation du Québec : familles, formes et couleurs – MotoMastery",
    published: "2026-11-27",
    updated: "2026-12-29",
    description: "Les panneaux de signalisation du Québec expliqués famille par famille : danger, prescription, travaux, zone scolaire, indication et panonceaux. Formes, couleurs, liste des 204 panneaux et test en 5 panneaux.",
    script: "signs-quiz.js",
    faq: signsFaq,
    body: (root) => `
<p>Les panneaux de signalisation du Québec se classent en 6 familles : danger, prescription, travaux, zone scolaire, indication et panonceaux. La signalisation est l'un des grands thèmes de l'examen théorique moto, et bonne nouvelle : la forme et la couleur d'un panneau disent déjà à quelle famille il appartient, avant même de lire son contenu.</p>
<h2>Teste-toi : combien en reconnais-tu ?</h2>
<p>5 panneaux, 30 secondes. Touche la bonne réponse.</p>
${signsQuiz(root)}
<h2>Reconnaître un panneau à sa forme et sa couleur</h2>
<ul class="sign-shapes">
${signShapes.map(([color, shape, fam, what]) => `  <li><span class="swatch" style="background:${color}"></span><span><strong>${shape}</strong> : ${fam}, ${what}</span></li>`).join("\n")}
</ul>
<h2>Les 6 familles de panneaux</h2>
<p>MotoMastery couvre 204 panneaux, répartis en 6 familles.</p>
<div class="sign-families">
${signFamilies.map((f) => `  <a class="sign-family" href="#${f.id}">
    <div class="thumbs">${f.codes.map((c) => `<img src="${root}site/signs/${c}.webp" alt="Panneau ${escape(essentials.signs.find((x) => x.code === c)?.name || "")}" width="40" height="40" loading="lazy">`).join("")}</div>
    <h3>${f.name}</h3><p class="count">${f.count} panneaux</p><p>${f.short}</p>
  </a>`).join("\n")}
</div>
${signFamilies.map((f) => signFamilySection(f, root)).join("\n")}
<h2>12 panneaux à reconnaître absolument</h2>
<p>Parmi les plus fréquents à l'examen et sur la route.</p>
<div class="sign-grid">
${signTop12.map((code) => {
  const s = essentials.signs.find((x) => x.code === code);
  return `  <figure><span class="sign-img"><img src="${root}site/signs/${code}.webp" alt="Panneau ${essentials.families[s.family].toLowerCase() === "zone scolaire" ? "de zone scolaire" : "de " + essentials.families[s.family].toLowerCase()} : ${escape(s.name)}" width="${s.w}" height="${s.h}" loading="lazy"></span><figcaption>${escape(s.name)}</figcaption></figure>`;
}).join("\n")}
</div>
<p class="sign-lock">🔒 La signification de chaque panneau, le conseil « À moto » et les panneaux qui se ressemblent sont dans l'appli. <a href="${signsAppLink(root)}">Installer gratuitement →</a></p>
${signsFaqBlock(signsFaq)}
<p class="guide-note">MotoMastery est une application indépendante, non affiliée à la SAAQ. Pour les règles officielles, consulte <a href="https://saaq.gouv.qc.ca/" rel="noopener">saaq.gouv.qc.ca</a>.</p>`,
  },
];

// (pages des guides écrites avant l'accueil, plus bas)

// Politique de confidentialité
write("privacy/index.html", page({
  lang: "fr",
  title: "Politique de confidentialité – MotoMastery",
  description: "Quels renseignements MotoMastery recueille, pourquoi, et comment exercer vos droits.",
  body: legal("MotoMastery", "Politique de confidentialité", markdown(read("privacy_fr.md"))),
  root: "../",
  switchTo: "en/",
  canonical: "privacy/",
}));
write("privacy/en/index.html", page({
  lang: "en",
  title: "Privacy policy – MotoMastery",
  description: "What information MotoMastery collects, why, and how to exercise your rights.",
  body: legal("MotoMastery", "Privacy policy", markdown(read("privacy_en.md"))),
  root: "../../",
  switchTo: "../",
  canonical: "privacy/en/",
}));

// Conditions de vente du Premium (#14)
write("terms/index.html", page({
  lang: "fr",
  title: "Conditions d'utilisation et de vente – MotoMastery",
  description: "Conditions d'utilisation de MotoMastery et d'achat du Premium : achat unique, accès à vie, remboursement, utilisation permise.",
  body: legal("MotoMastery", "Conditions d'utilisation et de vente", markdown(read("terms_fr.md"))),
  root: "../",
  switchTo: "en/",
  canonical: "terms/",
}));
write("terms/en/index.html", page({
  lang: "en",
  title: "Terms of use and sale – MotoMastery",
  description: "Terms for using MotoMastery and buying Premium: one-time purchase, lifetime access, refunds, permitted use.",
  body: legal("MotoMastery", "Terms of use and sale", markdown(read("terms_en.md"))),
  root: "../../",
  switchTo: "../",
  canonical: "terms/en/",
}));

// Suppression du compte (exigée par Google Play et l'App Store)
const deleteFr = `
<p>Vous pouvez supprimer votre compte et toutes vos données à tout moment.</p>
<h2>Depuis l'application</h2>
<ol class="steps">
  <li>Ouvrez MotoMastery et connectez-vous.</li>
  <li>Allez dans l'onglet <strong>Paramètres</strong>.</li>
  <li>Touchez <strong>Supprimer mon compte</strong>.</li>
  <li>Confirmez votre identité (mot de passe, ou reconnexion Google ou Apple), puis touchez <strong>Supprimer définitivement</strong>.</li>
</ol>
<h2>Sans l'application</h2>
<p class="callout">Écrivez à <a href="mailto:${contact}?subject=Suppression%20de%20mon%20compte%20MotoMastery">${contact}</a> depuis l'adresse email de votre compte, avec pour objet « Suppression de mon compte ». Nous supprimons le compte dans un délai de 30 jours et vous le confirmons par email.</p>
<h2>Données supprimées</h2>
<ul>
  <li>Votre compte (adresse email, nom, mot de passe)</li>
  <li>Votre profil (pays, province)</li>
  <li>Toute votre progression : leçons, quiz, examens, séries, leçons « À revoir » et questions manquées</li>
  <li>Vos signalements de questions</li>
  <li>Votre dossier d'achats du Premium chez notre fournisseur de paiements intégrés (RevenueCat)</li>
  <li>L'historique des notifications et les données enregistrées sur votre appareil</li>
</ul>
<p>Seuls restent, sans lien avec votre compte ni votre nom, les rapports de plantage et les statistiques d'utilisation (si vous les aviez acceptées), effacés automatiquement après 90 jours et 2 mois. Les reçus d'achat restent chez Google Play ou l'App Store, selon leurs règles.</p>
<p class="warn"><strong>La suppression est définitive.</strong></p>
<p>Voir aussi la <a href="../privacy/">politique de confidentialité</a>.</p>
`;
const deleteEn = `
<p>You can delete your account and all your data at any time.</p>
<h2>From the app</h2>
<ol class="steps">
  <li>Open MotoMastery and sign in.</li>
  <li>Go to the <strong>Settings</strong> tab.</li>
  <li>Tap <strong>Delete my account</strong>.</li>
  <li>Confirm your identity (password, or sign in again with Google or Apple), then tap <strong>Delete permanently</strong>.</li>
</ol>
<h2>Without the app</h2>
<p class="callout">Write to <a href="mailto:${contact}?subject=Delete%20my%20MotoMastery%20account">${contact}</a> from your account's email address, with the subject "Delete my account". We delete the account within 30 days and confirm by email.</p>
<h2>Data deleted</h2>
<ul>
  <li>Your account (email address, name, password)</li>
  <li>Your profile (country, province)</li>
  <li>All your progress: lessons, quizzes, exams, streaks, "To review" lessons and missed questions</li>
  <li>Your question reports</li>
  <li>Your Premium purchase record at our in-app purchase provider (RevenueCat)</li>
  <li>Notification history and data stored on your device</li>
</ul>
<p>Only crash reports and usage statistics (if you had accepted them) remain, with no link to your account or name; they are erased automatically after 90 days and 2 months. Purchase receipts stay with Google Play or the App Store, under their own rules.</p>
<p class="warn"><strong>Deletion is permanent.</strong></p>
<p>See also the <a href="../../privacy/en/">privacy policy</a>.</p>
`;
write("delete-account/index.html", page({
  lang: "fr",
  title: "Supprimer votre compte – MotoMastery",
  description: "Comment supprimer votre compte MotoMastery et toutes vos données.",
  body: legal("MotoMastery", "Supprimer votre compte", deleteFr),
  root: "../",
  switchTo: "en/",
  canonical: "delete-account/",
}));
write("delete-account/en/index.html", page({
  lang: "en",
  title: "Delete your account – MotoMastery",
  description: "How to delete your MotoMastery account and all your data.",
  body: legal("MotoMastery", "Delete your account", deleteEn),
  root: "../../",
  switchTo: "../",
  canonical: "delete-account/en/",
}));

for (const g of guides) {
  write(`guides/${g.slug}/index.html`, page({
    lang: "fr",
    title: g.title,
    description: g.description,
    body: legal("Guide MotoMastery", g.h1, g.body("../../")),
    root: "../../",
    canonical: `guides/${g.slug}/`,
    ld: guideLd(g),
    script: g.script,
  }));
}

// Accueil (cours et examens en français ; interface en français et en anglais).
// Textes repris de la fiche Play Store (motomastery/store/play-listing.md).
const home = {
  fr: {
    title: "Permis moto au Québec : cours et examen théorique – MotoMastery",
    description: "Cours complets, 204 panneaux et examens blancs pour le test théorique du permis moto au Québec. Sans pub, sans abonnement.",
    hello: "100 % moto · Québec",
    h1: "Ton permis moto, bien préparé.",
    lead: "L'app pensée pour la moto, pas pour l'auto : cours complets, panneaux et examens blancs pour l'examen théorique du Québec.",
    promises: [["Sans pub", "noads", true], ["Premium 12,99 $ à vie", "card"], ["Essai sans compte", "user"]],
    // Badges officiels : à rendre cliquables (lien vers la fiche) une fois l'app publiée
    badges: [
      ["google-play-fr.png", "Disponible sur Google Play", 646, 192],
      ["app-store-fr.svg", "Télécharger dans l'App Store", 127, 40],
    ],
    appStoreLang: "fr-CA",
    soon: "Bientôt sur Google Play et l'App Store",
    soonIos: "Bientôt sur l'App Store",
    heroAlt: "Écran d'accueil de MotoMastery",
    stats: [["12", "modules"], ["109", "leçons illustrées"], ["204", "panneaux"], ["0", "publicité"]],
    motoLabel: "Pensée pour la moto",
    motoH: "Tout parle de moto",
    motoSub: "Équipement, maniement, trajectoires, freinage et adhérence, expliqués du point de vue du motocycliste.",
    moto: [
      ["bike", "", "Les règles du Québec", "Le Code de la route et la signalisation, pour le motocycliste."],
      ["refresh", "amber", "Révise ce qui compte", "Chaque jour, 10 questions choisies parmi tes erreurs."],
      ["user", "green", "Essaie sans compte", "Commence tout de suite ; crée ton compte plus tard pour garder ta progression."],
    ],
    compareLabel: "Pourquoi MotoMastery",
    compareH: "Pas une appli d'auto de plus",
    compareSub: "La plupart des applis de préparation à l'examen de la SAAQ visent le permis auto. MotoMastery est pensée pour la moto.",
    compareCols: ["MotoMastery", "Applis SAAQ généralistes"],
    compare: [
      ["Contenu pensé pour la moto", true, "Surtout l'auto"],
      ["Des cours, pas seulement des questions", "12 modules, 109 leçons", "Surtout des banques de questions"],
      ["Une explication à chaque question", true, "Variable"],
      ["Publicité", "Aucune", "Souvent"],
      ["Prix", "Gratuit, Premium 12,99 $ à vie", "Parfois un abonnement à la semaine ou au mois"],
    ],
    guidesLabel: "Guides gratuits",
    guidesH: "Tout savoir avant l'examen",
    guidesSub: "Les étapes du permis, l'examen théorique et les panneaux à connaître, expliqués simplement.",
    guidesMore: "Lire le guide",
    routeLabel: "Le parcours",
    routeH: "Trois étapes jusqu'à l'examen",
    routeSub: "Apprends, vérifie ce que tu sais, puis entraîne-toi dans les conditions de l'examen.",
    stage: "Étape",
    steps: [
      {
        h: "Apprendre", p: "12 modules et 109 leçons courtes et illustrées, de la première sortie à la conduite avancée.",
        rows: [
          ["book", "", "Des cours complets", "Équipement, mécanique, techniques de base, circulation, météo et urgences, autoroute, pilotage et réglementation."],
          ["sound", "amber", "À lire ou à écouter", "Chaque leçon peut être lue à voix haute, pour réviser autrement."],
        ],
        shot: "02-lecon", alt: "Une leçon illustrée dans l'application",
      },
      {
        h: "Vérifier", p: "Un quiz à la fin des leçons et des modules, et chaque jour une révision de tes erreurs.",
        rows: [
          ["check", "green", "Des quiz expliqués", "Tu sais tout de suite pourquoi une réponse est la bonne."],
          ["bookmark", "purple", "À revoir", "Une erreur disparaît quand tu la réussis deux fois de suite."],
        ],
        shot: "07-a-revoir", alt: "La révision du jour dans l'application",
      },
      {
        h: "S'entraîner", p: "9 examens par thème, illimités, et des examens blancs chronométrés, différents à chaque essai.",
        rows: [
          ["exam", "", "Tes points faibles", "Ton score par famille de questions, pour savoir quoi revoir."],
          ["flame", "amber", "Reste motivé", "Progression par module, série de jours d'étude et rappels que tu peux désactiver."],
        ],
        shot: "06-examens", alt: "Les examens dans l'application",
      },
    ],
    signsLabel: "Signalisation",
    signsH: "204 panneaux à connaître",
    signsGuide: "Le guide des panneaux de signalisation du Québec",
    signsSub: "Ce que chaque panneau du Québec signifie, et ce qu'il faut retenir à moto.",
    signsCardH: "Apprends-les par cœur",
    signsCardP: "Les panneaux ratés reviennent jusqu'à ce que tu les saches.",
    signsRows: [
      ["search", "", "Le répertoire", "204 panneaux, par famille, avec une recherche."],
      ["cards", "purple", "Des cartes-éclair", "Retourne la carte, dis si tu savais."],
      ["help", "green", "408 questions de panneaux", "Pour vérifier que tu les reconnais, et un panneau du jour sur l'accueil."],
    ],
    signsShots: [["03-panneaux", "Le répertoire des panneaux"], ["04-carte-eclair", "Une carte-éclair de panneau"]],
    plansLabel: "Gratuit ou Premium",
    plansH: "Premium, en un seul achat",
    plansSub: "Sans abonnement. Les cours, les examens par thème et le répertoire des panneaux restent gratuits.",
    free: {
      tag: "Gratuit", h: "Pour bien apprendre", sub: "Sans publicité, sans carte de crédit.",
      price: "0 $", per: "pour toujours",
      items: [
        "12 modules et 109 leçons, avec leurs quiz",
        "9 examens par thème, illimités",
        "Le répertoire des 204 panneaux et les cartes-éclair des incontournables",
        "Des examens blancs : 3 pour commencer, puis 1 par jour",
        "La révision de tes erreurs",
      ],
    },
    premium: {
      tag: "Premium", h: "Pour viser la réussite", sub: "Pour arriver prêt le jour de l'examen.",
      price: "12,99 $", per: "une seule fois, accès à vie",
      items: [
        "200 questions exclusives",
        "Des examens blancs illimités",
        "Trois examens de signalisation",
        "La révision ciblée de tes points faibles",
        "Les cartes-éclair de toutes les familles de panneaux",
      ],
    },
    plansNote: "Prix en dollars canadiens, taxes en sus. Les taxes applicables sont calculées par l'App Store ou Google Play au moment du paiement.",
    tryLabel: "Essaie",
    tryH: "Une question, tout de suite",
    trySub: "Tirée de nos examens blancs. Choisis ta réponse.",
    quiz: {
      exam: "Examen blanc", count: "Question 8 sur 30", tag: "Réponse unique",
      q: "À 60 km/h, pour amorcer un virage à gauche, vous poussez sur…",
      opts: ["La poignée droite", "La poignée gauche", "Les deux poignées en même temps"], answer: 1,
      ok: "Bonne réponse.", ko: "Mauvaise réponse.",
      why: "Au-delà d'environ 25 km/h, on contre-braque : pousser la poignée gauche incline la moto vers la gauche.",
    },
    dataH: "Sans publicité, tes données respectées",
    data: "Ta progression te suit sur tous tes appareils. Tu peux supprimer ton compte et toutes tes données à tout moment, depuis l'application.",
    more: "En savoir plus",
    faqLabel: "Questions",
    faqH: "Questions fréquentes",
    faq: [
      ["MotoMastery est-elle une application officielle ?", "Non. MotoMastery est une application indépendante, non affiliée à la SAAQ. Elle t'aide à te préparer à l'examen théorique du permis moto au Québec ; pour les règles officielles, consulte le guide de la SAAQ."],
      ["Qu'est-ce qui est gratuit ?", "Les 12 modules et leurs leçons, les 9 examens par thème, le répertoire des 204 panneaux et des examens blancs. Premium ajoute 200 questions exclusives, des examens blancs illimités et la révision ciblée, pour 12,99 $ une seule fois, sans abonnement."],
      ["Faut-il créer un compte ?", "Non pour commencer : tu peux essayer l'application sans compte. Un compte gratuit garde ta progression et la retrouve sur tous tes appareils."],
      ["Sur quels appareils ?", (stores.appStore.live ? "Sur Android avec Google Play et sur iPhone avec l'App Store." : stores.play.live ? "Sur Android avec Google Play dès maintenant, et bientôt sur iPhone avec l'App Store." : "Android bientôt sur Google Play, puis iPhone sur l'App Store.") + " Ta progression te suit d'un appareil à l'autre."],
      ["Que deviennent mes données ?", "Aucune publicité. Tu peux supprimer ton compte et toutes tes données à tout moment, directement depuis l'application."],
    ],
    finalH: "Prêt pour ton examen ?",
    finalP: "Commence par une leçon, gratuitement, sans créer de compte.",
    finalSoon: "Bientôt disponible",
  },
  en: {
    title: "Quebec motorcycle licence and knowledge test – MotoMastery",
    description: "Complete lessons, 204 road signs and mock exams for Quebec's motorcycle knowledge test. No ads, no subscription. Lessons and exams in French.",
    hello: "100% motorcycle · Quebec",
    h1: "Your motorcycle licence, well prepared.",
    lead: "The app made for motorcycles, not cars: complete lessons, road signs and mock exams for Quebec's knowledge test. Lessons and exams are in French.",
    promises: [["No ads", "noads", true], ["Premium $12.99 for life", "card"], ["Try without an account", "user"]],
    badges: [
      ["google-play-en.png", "Get it on Google Play", 564, 168],
      ["app-store-en.svg", "Download on the App Store", 120, 40],
    ],
    soon: "Coming soon to Google Play and the App Store",
    soonIos: "Coming soon to the App Store",
    heroAlt: "MotoMastery home screen",
    stats: [["12", "modules"], ["109", "illustrated lessons"], ["204", "road signs"], ["0", "ads"]],
    motoLabel: "Made for motorcycles",
    motoH: "Everything is about riding",
    motoSub: "Gear, handling, lines, braking and grip, explained from the rider's point of view.",
    moto: [
      ["bike", "", "Quebec's rules", "The Highway Safety Code and road signs, for motorcyclists."],
      ["refresh", "amber", "Review what matters", "Every day, 10 questions picked from your mistakes."],
      ["user", "green", "Try without an account", "Start right away; create your account later to keep your progress."],
    ],
    compareLabel: "Why MotoMastery",
    compareH: "Not just another car app",
    compareSub: "Most SAAQ exam prep apps target the car licence. MotoMastery is made for motorcycles.",
    compareCols: ["MotoMastery", "General SAAQ apps"],
    compare: [
      ["Content made for motorcycles", true, "Mostly cars"],
      ["Lessons, not just questions", "12 modules, 109 lessons", "Mostly question banks"],
      ["An explanation for every question", true, "Varies"],
      ["Ads", "None", "Often"],
      ["Price", "Free, Premium $12.99 for life", "Sometimes a weekly or monthly subscription"],
    ],
    guidesLabel: "Free guides",
    guidesH: "Know it all before the test",
    guidesSub: "The licence steps, the knowledge test and the road signs to know, explained simply (in French).",
    guidesMore: "Read the guide (French)",
    routeLabel: "The route",
    routeH: "Three stages to the test",
    routeSub: "Learn, check what you know, then practise in real exam conditions.",
    stage: "Stage",
    steps: [
      {
        h: "Learn", p: "12 modules and 109 short illustrated lessons, from your first ride to advanced riding.",
        rows: [
          ["book", "", "Complete lessons", "Gear, mechanics, basic techniques, traffic, weather and emergencies, highways, riding skills and regulations."],
          ["sound", "amber", "Read or listen", "Every lesson can be read aloud, for another way to review."],
        ],
        shot: "02-lecon", alt: "An illustrated lesson in the app",
      },
      {
        h: "Check", p: "A quiz at the end of lessons and modules, and a daily review of your mistakes.",
        rows: [
          ["check", "green", "Explained quizzes", "You know right away why an answer is the right one."],
          ["bookmark", "purple", "To review", "A mistake goes away once you get it right twice in a row."],
        ],
        shot: "07-a-revoir", alt: "The daily review in the app",
      },
      {
        h: "Practise", p: "9 unlimited topic exams and timed mock exams, with different questions each time.",
        rows: [
          ["exam", "", "Your weak spots", "Your score by question family, so you know what to review."],
          ["flame", "amber", "Stay motivated", "Progress by module, study streaks and reminders you can turn off."],
        ],
        shot: "06-examens", alt: "The exams in the app",
      },
    ],
    signsLabel: "Road signs",
    signsH: "204 road signs to know",
    signsGuide: "Guide to Quebec road signs (in French)",
    signsSub: "What every Quebec road sign means, and what to remember on a motorcycle.",
    signsCardH: "Learn them by heart",
    signsCardP: "Signs you miss come back until you know them.",
    signsRows: [
      ["search", "", "The directory", "204 signs, by family, with search."],
      ["cards", "purple", "Flashcards", "Flip the card, say whether you knew it."],
      ["help", "green", "408 sign questions", "To check that you recognise them, plus a sign of the day on the home screen."],
    ],
    signsShots: [["03-panneaux", "The road sign directory"], ["04-carte-eclair", "A road sign flashcard"]],
    plansLabel: "Free or Premium",
    plansH: "Premium, one purchase",
    plansSub: "No subscription. Lessons, topic exams and the road sign directory stay free.",
    free: {
      tag: "Free", h: "To learn well", sub: "No ads, no credit card.",
      price: "$0", per: "forever",
      items: [
        "12 modules and 109 lessons, with their quizzes",
        "9 unlimited topic exams",
        "The 204-sign directory and the must-know flashcards",
        "Mock exams: 3 to start, then 1 a day",
        "A review of your mistakes",
      ],
    },
    premium: {
      tag: "Premium", h: "To aim for success", sub: "To walk in ready on exam day.",
      price: "$12.99", per: "one time, lifetime access",
      items: [
        "200 exclusive questions",
        "Unlimited mock exams",
        "Three road sign exams",
        "A targeted review of your weak spots",
        "Flashcards for every road sign family",
      ],
    },
    plansNote: "Prices in Canadian dollars, plus applicable taxes. The exact price is shown in the app before purchase.",
    tryLabel: "Try it",
    tryH: "One question, right now",
    trySub: "Taken from our mock exams (in French in the app). Pick your answer.",
    quiz: {
      exam: "Mock exam", count: "Question 8 of 30", tag: "Single answer",
      q: "At 60 km/h, to start a left turn, you push on…",
      opts: ["The right handgrip", "The left handgrip", "Both handgrips at once"], answer: 1,
      ok: "Correct.", ko: "Wrong answer.",
      why: "Above about 25 km/h, you countersteer: pushing the left handgrip leans the motorcycle to the left.",
    },
    dataH: "No ads, your data respected",
    data: "Your progress follows you on all your devices. You can delete your account and all your data at any time, right from the app.",
    more: "Learn more",
    faqLabel: "Questions",
    faqH: "Frequently asked questions",
    faq: [
      ["Is MotoMastery an official app?", "No. MotoMastery is an independent app, not affiliated with the SAAQ. It helps you prepare for Quebec's motorcycle knowledge test; for the official rules, see the SAAQ guide."],
      ["Is the app in English?", "No. The app, its lessons and its exams are in French for now. An English version may come later."],
      ["What is free?", "The 12 modules and their lessons, the 9 topic exams, the 204-sign directory and mock exams. Premium adds 200 exclusive questions, unlimited mock exams and targeted review, for $12.99 one time, no subscription."],
      ["Do I need an account?", "Not to start: you can try the app without an account. A free account keeps your progress and brings it to all your devices."],
      ["What happens to my data?", "No ads. You can delete your account and all your data at any time, right from the app."],
    ],
    finalH: "Ready for your test?",
    finalP: "Start with a lesson, for free, without creating an account.",
    finalSoon: "Coming soon",
  },
};

// Petites icônes des promesses (couleur du texte)
const smallIcon = (d) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const promiseIcons = {
  noads: smallIcon('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'),
  card: smallIcon('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.5h18M7 15h4"/>'),
  user: smallIcon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
};

// Barre de progression en segments : les `on` premiers sont remplis
const segments = (on, total) =>
  `<div class="segments" aria-hidden="true">${Array.from({ length: total }, (_, i) => (i < on ? '<i class="on"></i>' : "<i></i>")).join("")}</div>`;

const row = ([ic, color, h, d]) =>
  `<div class="row"><span class="tile${color ? " " + color : ""}">${icons[ic]}</span><div><strong>${h}</strong><span>${d}</span></div></div>`;

// Badge Google Play puis App Store : lien vers la fiche une fois publique
const badges = (H, root, placement) =>
  `<div class="badges">${H.badges.map(([f, alt, w, h], i) => {
    const store = i === 0 ? "play" : "appStore";
    const img = `<img src="${root}site/${f}" alt="${alt}" width="${w}" height="${h}">`;
    return stores[store].live ? `<a href="${storeLink(store, placement, H.appStoreLang)}" rel="noopener">${img}</a>` : img;
  }).join("")}</div>`;
// « Bientôt… » tant qu'une fiche n'est pas publique
const soonText = (H) =>
  stores.play.live && stores.appStore.live ? "" : stores.play.live ? H.soonIos : H.soon;

function step(H, s, i, root) {
  const n = H.steps.length;
  return `<article class="step">
      <div class="card">
        <div class="top"><span class="label">${H.stage} ${i + 1}</span><span>${i + 1} / ${n}</span></div>
        <h3>${s.h}</h3>
        <p>${s.p}</p>
        ${segments(i + 1, n)}
        ${s.rows.map(row).join("\n        ")}
      </div>
      <figure><img src="${root}site/${s.shot}.webp" alt="${s.alt}" width="540" height="1054" loading="lazy"></figure>
    </article>
`;
}

const plan = (P, cls) => `<div class="card plan${cls}">
        <span class="tag">${P.tag}</span>
        <h3>${P.h}</h3>
        <p class="price"><b>${P.price}</b><span>${P.per}</span></p>
        <p class="sub">${P.sub}</p>
        <ul>
          ${P.items.map((it) => `<li>${it}</li>`).join("\n          ")}
        </ul>
      </div>`;

function homeBody(lang, root) {
  const H = home[lang];
  const Q = H.quiz;
  const p = lang === "fr" ? "" : "en/";
  return `
<section class="hero">
  <div class="wrap">
    <div class="copy">
      <img class="logo" src="${root}site/logo-white.webp" alt="MotoMastery" width="334" height="154">
      <p class="hello">${H.hello}</p>
      <h1>${H.h1}</h1>
      <p class="lead">${H.lead}</p>
      <ul class="promises">
        ${H.promises.map(([s, ic, gold]) => `<li${gold ? ' class="gold"' : ""}>${promiseIcons[ic]}${s}</li>`).join("")}
      </ul>
      <div class="stores">${badges(H, root, "hero")}
        ${soonText(H) ? `<p class="soon-line">${soonText(H)}</p>` : ""}</div>
    </div>
    <div class="visual">
      <div class="signs" aria-hidden="true">
        <div class="sign s1"><img src="${root}site/signs/P-70-2.webp" alt="" width="145" height="192"></div>
        <div class="sign s2"><img src="${root}site/signs/D-310-2.webp" alt="" width="192" height="192"></div>
        <div class="sign s3"><img src="${root}site/signs/P-10.webp" alt="" width="192" height="192"></div>
      </div>
      <div class="phone"><img src="${root}site/01-accueil.webp" alt="${H.heroAlt}" width="540" height="1054" fetchpriority="high"></div>
    </div>
  </div>
</section>

<div class="wrap">
  <div class="card stats">
    ${H.stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("\n    ")}
  </div>
</div>

<section>
  <div class="wrap">
    <div class="head first">
      <span class="label">${H.motoLabel}</span>
      <h2>${H.motoH}</h2>
      <p>${H.motoSub}</p>
    </div>
    <div class="moto">
      ${H.moto.map(([ic, color, h, d]) => `<div class="card"><span class="tile${color ? " " + color : ""}">${icons[ic]}</span><div><strong>${h}</strong><span class="t">${d}</span></div></div>`).join("\n      ")}
    </div>
  </div>
</section>

<section id="pourquoi">
  <div class="wrap">
    <div class="head">
      <span class="label">${H.compareLabel}</span>
      <h2>${H.compareH}</h2>
      <p>${H.compareSub}</p>
    </div>
    <div class="card compare-card">
      <table class="compare">
        <thead><tr><td></td><th scope="col" class="us">${H.compareCols[0]}</th><th scope="col">${H.compareCols[1]}</th></tr></thead>
        <tbody>
          ${H.compare.map(([label, us, them]) => `<tr><th scope="row">${label}</th><td class="us">${us === true ? `<span class="yes" role="img" aria-label="${lang === "fr" ? "Oui" : "Yes"}">${icons.check}</span>` : us}</td><td>${them}</td></tr>`).join("\n          ")}
        </tbody>
      </table>
    </div>
  </div>
</section>

<section id="parcours">
  <div class="wrap">
    <div class="head">
      <span class="label">${H.routeLabel}</span>
      <h2>${H.routeH}</h2>
      <p>${H.routeSub}</p>
    </div>

    ${H.steps.map((s, i) => step(H, s, i, root)).join("\n    ")}
  </div>
</section>

<section id="panneaux">
  <div class="wrap">
    <div class="head">
      <span class="label">${H.signsLabel}</span>
      <h2>${H.signsH}</h2>
      <p>${H.signsSub}</p>
    </div>
    <div class="signs-grid">
      <div class="card">
        <h3>${H.signsCardH}</h3>
        <p>${H.signsCardP}</p>
        ${H.signsRows.map(row).join("\n        ")}
        <p class="guide-link"><a href="${root}guides/panneaux-signalisation-quebec/">${H.signsGuide} →</a></p>
      </div>
      ${H.signsShots.map(([f, alt], i) => `<figure${i ? ' class="low"' : ""}><img src="${root}site/${f}.webp" alt="${alt}" width="540" height="1054" loading="lazy"></figure>`).join("\n      ")}
    </div>
  </div>
</section>

<section id="premium">
  <div class="wrap">
    <div class="head">
      <span class="label">${H.plansLabel}</span>
      <h2>${H.plansH}</h2>
      <p>${H.plansSub}</p>
    </div>
    <div class="plans">
      ${plan(H.free, "")}
      ${plan(H.premium, " premium")}
    </div>
    <p class="plans-note">${H.plansNote}</p>
  </div>
</section>

<section class="try" id="essai">
  <div class="wrap">
    <div class="head">
      <span class="label">${H.tryLabel}</span>
      <h2>${H.tryH}</h2>
      <p>${H.trySub}</p>
    </div>
    <div class="card quiz sheet" data-answer="${Q.answer}">
      <div class="bar-top"><span>${Q.exam}</span><span class="timer">${timer}20:48</span></div>
      ${segments(8, 15)}
      <p class="count">${Q.count}</p>
      <span class="tag">${Q.tag}</span>
      <p class="q">${Q.q}</p>
      <div class="opts">
        ${Q.opts.map((o) => `<button type="button">${o}</button>`).join("\n        ")}
      </div>
      <p class="why" hidden aria-live="polite"><strong data-ok="${Q.ok}" data-ko="${Q.ko}"></strong>${Q.why}</p>
    </div>
  </div>
</section>

<div class="wrap">
  <div class="card data">
    <span class="tile">${icons.lock}</span>
    <div><strong>${H.dataH}</strong><p>${H.data}</p></div>
    <a class="pill pill-outline" href="${root}privacy/${p}">${H.more}</a>
  </div>
</div>

<section id="guides">
  <div class="wrap">
    <div class="head">
      <span class="label">${H.guidesLabel}</span>
      <h2>${H.guidesH}</h2>
      <p>${H.guidesSub}</p>
    </div>
    <div class="guides">
      ${guides.map((g) => `<a class="card guide" href="${root}guides/${g.slug}/"><strong>${g.h1}</strong><span>${g.teaser}</span><em>${H.guidesMore} →</em></a>`).join("\n      ")}
    </div>
  </div>
</section>

<section id="faq">
  <div class="wrap">
    <div class="head">
      <span class="label">${H.faqLabel}</span>
      <h2>${H.faqH}</h2>
    </div>
    <div class="faq">
      ${H.faq.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${q}</summary><p>${a}</p></details>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="final" id="telecharger">
  <div class="wrap">
    <img class="final-logo" src="${root}site/logo-white.webp" alt="" width="334" height="154">
    <h2>${H.finalH}</h2>
    <p>${H.finalP}</p>
    ${badges(H, root, "final")}
    ${soonText(H) ? `<p class="soon-line">${stores.play.live ? H.soonIos : H.finalSoon}</p>` : ""}
  </div>
</section>
`;
}

write("index.html", page({
  lang: "fr",
  title: home.fr.title,
  description: home.fr.description,
  root: "./",
  switchTo: "en/",
  canonical: "",
  body: homeBody("fr", "./"),
  script: "quiz.js",
  isHome: true,
}));
write("en/index.html", page({
  lang: "en",
  title: home.en.title,
  description: home.en.description,
  root: "../",
  switchTo: "../",
  canonical: "en/",
  body: homeBody("en", "../"),
  script: "quiz.js",
  isHome: true,
}));

// Lien court vers l'appli (/app?src=facebook&c=reel-xxx) pour les réseaux
// sociaux : sur téléphone, app.js envoie directement vers Google Play ou
// l'App Store avec la source de la visite ; sur ordinateur, les deux badges.
// Hors index : ce n'est qu'une étape vers les stores.
const appBadges = home.fr.badges.map(([f, alt, w, h], i) =>
  `<a data-store="${i === 0 ? "play" : "appStore"}" href="${storeLink(i === 0 ? "play" : "appStore", "app", home.fr.appStoreLang)}" rel="noopener"><img src="/site/${f}" alt="${alt}" width="${w}" height="${h}"></a>`).join("");
write("app/index.html", page({
  lang: "fr",
  title: "Télécharger MotoMastery – Permis moto Québec",
  description: "Télécharge MotoMastery, gratuite sur Android et iPhone, pour préparer l'examen théorique moto au Québec.",
  body: legal("MotoMastery", "Télécharger l'appli", `
<p id="app-redirect" class="callout" hidden>Ouverture du store…</p>
<p>MotoMastery, gratuite sur Android et iPhone : cours, panneaux et examens blancs pour l'examen théorique moto au Québec.</p>
<div class="app-badges">${appBadges}</div>
<p>Pas sur ton téléphone ? Ouvre cette page sur ton téléphone, ou cherche « MotoMastery » dans Google Play ou l'App Store.</p>`),
  root: "/",
  canonical: "app/",
  script: "app.js",
  noindex: true,
}));

// Page 404 (servie par GitHub Pages pour toute adresse inconnue, à n'importe
// quelle profondeur : liens absolus depuis la racine)
write("404.html", page({
  lang: "fr",
  title: "Page introuvable – MotoMastery",
  description: "Cette page n'existe pas ou a été déplacée.",
  body: legal("Erreur 404", "Page introuvable", `
<p>Cette page n'existe pas ou a été déplacée. Voici où continuer :</p>
<ul>
  <li><a href="/">L'accueil de MotoMastery</a> : cours, panneaux et examens blancs pour le permis moto au Québec</li>
  ${guides.map((g) => `<li><a href="/guides/${g.slug}/">${g.h1}</a></li>`).join("\n  ")}
</ul>
<p lang="en"><em>Page not found.</em> <a href="/en/">Go to the English home page</a>.</p>`),
  root: "/",
  canonical: "404.html",
  noindex: true,
}));

// Plan du site (chaque page avec sa version anglaise) et robots.txt
const lastmodTag = (loc) => (lastmod[loc] ? `\n    <lastmod>${lastmod[loc].date}</lastmod>` : "");
const sitemapEntry = (loc, fr) => `  <url>
    <loc>${siteUrl}/${loc}</loc>${lastmodTag(loc)}
    <xhtml:link rel="alternate" hreflang="fr-CA" href="${siteUrl}/${fr}"/>
    <xhtml:link rel="alternate" hreflang="en-CA" href="${siteUrl}/${fr}en/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}/${fr}"/>
  </url>`;
const frPages = [...new Map(pages.map((x) => [x.fr, x])).values()];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${frPages.flatMap(({ fr, en }) => en
  ? [sitemapEntry(fr, fr), sitemapEntry(`${fr}en/`, fr)]
  : [`  <url>
    <loc>${siteUrl}/${fr}</loc>${lastmodTag(fr)}
  </url>`]).join("\n")}
</urlset>
`);
fs.writeFileSync(lastmodFile, JSON.stringify(lastmod, null, 1) + "\n");
write("robots.txt", `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`);
write(`${indexNowKey}.txt`, indexNowKey);

// Pas de traitement Jekyll : les fichiers sont servis tels quels
fs.writeFileSync(path.join(docs, ".nojekyll"), "");
