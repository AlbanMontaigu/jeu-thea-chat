/* Mode hors ligne : garde tous les fichiers du jeu en cache.
   VERSION suit le numéro de build : écrite par jeux-thea/tools/build.py, jamais à la main. */
const VERSION = 'chat-20261225-0112-f503f5';
const FILES = [
  './', './index.html', './style.css', './content.js', './game.js', './thea-kit.js',
  './vendor/gsap.min.js', './vendor/MotionPathPlugin.min.js',
  './vendor/howler.core.min.js', './vendor/confetti.browser.js',
  './art/cour/bg-l.webp', './art/cour/bg-p.webp', './art/cour/thumb.webp', './art/marche/bg-l.webp', './art/marche/bg-p.webp', './art/marche/thumb.webp',
  './art/plage/bg-l.webp', './art/plage/bg-p.webp', './art/plage/thumb.webp', './art/chambre/bg-l.webp', './art/chambre/bg-p.webp', './art/chambre/thumb.webp', './art/potager/bg-l.webp', './art/potager/bg-p.webp', './art/potager/thumb.webp',
  './art/port/bg-l.webp', './art/port/bg-p.webp', './art/port/thumb.webp', './art/camping/bg-l.webp', './art/camping/bg-p.webp', './art/camping/thumb.webp',
  './art/chats/argente.webp', './art/chats/blanc-boule.webp', './art/chats/blanc.webp', './art/chats/calico.webp', './art/chats/chartreux.webp',
  './art/chats/chaton-creme.webp', './art/chats/chaton-noir.webp', './art/chats/chaton-roux.webp', './art/chats/chaton-siamois.webp', './art/chats/chaton.webp',
  './art/chats/creme-marche.webp', './art/chats/creme.webp', './art/chats/ecaille-couche.webp', './art/chats/ecaille.webp', './art/chats/gris-blanc.webp',
  './art/chats/gris-marche.webp', './art/chats/gris.webp', './art/chats/noir-couche.webp', './art/chats/noir.webp', './art/chats/persan.webp',
  './art/chats/roux-angora.webp', './art/chats/roux-marche.webp', './art/chats/roux.webp', './art/chats/siamois.webp', './art/chats/tabby.webp',
  './art/chats/tachete.webp', './art/chats/tete-calico.webp', './art/chats/tete-gris.webp', './art/chats/tete-noir.webp', './art/chats/tete-roux.webp',
  './art/chats/tete-siamois.webp', './art/chats/tete-tuxedo.webp', './art/chats/tigre-blanc.webp', './art/chats/tigre-couche.webp', './art/chats/tuxedo-assis.webp',
  './art/chats/tuxedo.webp',
  './sounds/miaou1.wav', './sounds/miaou2.wav', './sounds/miaou3.wav', './sounds/pop.wav', './sounds/fete.wav',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // seulement les caches de CE jeu (« <jeu>-<build> ») : tous les jeux partagent l'origine thea.montaigu.org (14/12/2026)
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k.split('-')[0] === VERSION.split('-')[0]).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// D'abord le réseau (dernière version), sinon le cache (hors ligne). Seulement nos propres fichiers.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
