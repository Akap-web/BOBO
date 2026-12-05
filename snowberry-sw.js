/* Snowberry : garde sur l'appareil les fichiers du jeu déjà téléchargés (images, voix, musiques, bruitages).
   Seuls les fichiers du dossier snowberry/ à adresse versionnée (« ?v=empreinte ») passent par ici ; une même adresse
   ne change jamais de contenu (une nouvelle version d'un fichier a une autre empreinte). La page snowberry.html, gate.js
   et tout le reste du site vont au réseau comme d'habitude. Deux demandes du même fichier en même temps = un seul
   téléchargement. */
var C = "snowberry-files", fly = {};
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var r = e.request, u = r.url;
  if (r.method !== "GET" || u.indexOf("/snowberry/") < 0 || u.indexOf("?v=") < 0 || r.headers.has("range")) return;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(u).then(function (hit) {
      if (hit) return hit;
      var p = fly[u];
      if (!p) p = fly[u] = fetch(u, { credentials: "same-origin" }).then(function (res) {
        delete fly[u];
        if (res && res.status === 200) c.put(u, res.clone())["catch"](function () {});
        return res;
      }, function (err) { delete fly[u]; throw err; });
      return p.then(function (res) { return res.clone(); });
    });
  })["catch"](function () { return fetch(r); }));
});
