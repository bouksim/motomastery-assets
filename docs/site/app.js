// Page /app : envoie vers le bon store selon le téléphone, avec la source
// de la visite (?src=facebook&c=reel-contre-braquage) pour mesurer les
// installations : referrer utm_* pour Google Play, ct pour l'App Store.
// Sur ordinateur (ou si la redirection échoue), les deux badges restent.
(function () {
  var q = new URLSearchParams(location.search);
  // Valeurs courtes et sûres seulement (lettres, chiffres, tirets)
  var clean = function (v, d) {
    v = (v || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30);
    return v || d;
  };
  var src = clean(q.get("src"), "direct");
  var c = clean(q.get("c"), "app");
  var play = "https://play.google.com/store/apps/details?id=com.motomastery.app&referrer=" +
    encodeURIComponent("utm_source=" + src + "&utm_medium=app-link&utm_campaign=" + c);
  // ct : 40 caractères au plus pour l'App Store
  var apple = "https://apps.apple.com/ca/app/id6838980916?l=fr-CA&ct=" + (src + "-" + c).slice(0, 40);

  var links = document.querySelectorAll("[data-store]");
  for (var i = 0; i < links.length; i++) {
    links[i].href = links[i].getAttribute("data-store") === "play" ? play : apple;
  }

  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var target = ios ? apple : android ? play : null;
  if (!target) return;
  var note = document.getElementById("app-redirect");
  if (note) note.hidden = false;
  // Petit délai : la visite est comptée par les statistiques du site avant de partir
  setTimeout(function () { location.replace(target); }, 600);
})();
