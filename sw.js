// Service worker : permet d'utiliser l'appli hors ligne une fois installée.
// Stratégie « réseau d'abord » : toujours la dernière version quand on est en ligne, le cache sinon.
const CACHE = 'apprenti-solfege-v2';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'css/tower.css',
  'icons/icon.svg',
  'icons/icon-192.png',
  'js/main.js',
  'js/music.js',
  'js/audio.js', 'js/clock.js', 'js/screens/latency.js',
  'js/pitch.js',
  'js/midi.js',
  'js/storage.js',
  'js/adaptive.js',
  'js/avatars.js',
  'js/instruments.js',
  'js/ambience.js', 'js/ambientMusic.js',
  'js/rhythmLoop.js', 'js/rhythm.js',
  'js/melody.js', 'js/memory.js',
  'js/companion.js',
  'js/staff.js',
  'js/piano.js',
  'js/ui.js',
  'js/camera.js',
  'js/exercises/index.js',
  'js/exercises/runner.js',
  'js/exercises/common.js',
  'js/exercises/reading.js',
  'js/exercises/listening.js',
  'js/exercises/singing.js',
  'js/exercises/intervals.js',
  'js/exercises/chords.js',
  'js/exercises/chrono.js',
  'js/screens/profiles.js',
  'js/screens/profileEdit.js',
  'js/screens/home.js',
  'js/screens/settings.js',
  'js/screens/piano.js',
  'js/screens/progress.js',
  'js/screens/chrono.js',
  'js/screens/companion.js',
  'js/screens/adventure.js',
  'js/screens/memory.js', 'js/screens/rhythm.js',
  'js/adventures/index.js',
  'js/adventures/score.js',
  'js/adventures/challenges.js',
  'js/adventures/gaule.js',
  'js/adventures/egypte.js',
  'js/adventures/kit.js',
  'js/adventures/japon.js',
  'js/adventures/kits/japon.js', 'js/adventures/kits/japon-flutes.js', 'js/adventures/kits/japon-tsuzumi.js',
  'js/adventures/bibliotheque.js',
  'js/adventures/kits/bibliotheque.js',
  'js/adventures/squelettes.js',
  'js/adventures/kits/squelettes.js',
  'js/adventures/amerique.js',
  'js/adventures/kits/amerique.js',
  'js/adventures/grece.js',
  'js/adventures/kits/grece.js',
  'js/adventures/inde.js',
  'js/adventures/kits/inde.js',
  'js/adventures/cristal.js',
  'js/adventures/kits/cristal.js',
  'js/adventures/tibet.js',
  'js/adventures/kits/tibet.js',
  'js/adventures/afrique.js',
  'js/adventures/kits/afrique.js',
  'js/adventures/chine.js',
  'js/adventures/kits/chine.js',
  'js/adventures/pirates.js',
  'js/adventures/kits/pirates.js',
  'js/screens/tower.js',
  'js/tower/state.js', 'js/tower/index.js', 'js/tower/write.js', 'js/tower/kit.js', 'js/tower/figs.js', 'js/tower/roll.js', 'js/tower/toys.js',
  'js/tower/questions.js', 'js/tower/colima.js', 'js/tower/riddles.js', 'js/tower/extracts.js',
  'js/tower/floors/fondations.js', 'js/tower/floors/pierres.js', 'js/tower/floors/ateliers.js',
  'js/tower/floors/chemins.js', 'js/tower/floors/terrasses.js',
  'js/screens/library.js',
  'js/screens/score.js',
  'js/screens/midiplayer.js',
  'js/library/catalog.js',
  'js/library/abc.js',
  'js/library/mystore.js',
  'js/midifile.js',
  'vendor/abcjs-basic-min.js',
];

// Partitions de la Salle de concert (music/<id>.abc), préchargées pour s'ouvrir aussi hors ligne
// (environ 75 Ko en tout). dev/check-music.html signale un morceau du catalogue absent d'ici.
const MUSIC = [
  'bach-prelude-c', 'mozart-k545', 'mozart-marche-turque', 'mozart-petite-musique-de-nuit',
  'beethoven-lettre-a-elise', 'beethoven-clair-de-lune', 'chopin-nocturne-9-2', 'chopin-prelude-4',
  'chopin-prelude-7', 'liszt-reve-d-amour', 'debussy-clair-de-lune', 'debussy-arabesque-1',
  'satie-gymnopedie-1', 'beethoven-ode-joie', 'mozart-ah-vous-dirai-je', 'schumann-melodie',
  'petzold-menuet-sol', 'bach-musette-re', 'schumann-gai-laboureur', 'burgmuller-candeur',
  'clementi-sonatine-36-1', 'beethoven-sonatine-sol', 'tchaikovsky-vieille-chanson',
  'burgmuller-arabesque',
].map((id) => `music/${id}.abc`);

// Le son du piano échantillonné vient de paulrosen.github.io (police sonore FluidR3, utilisée par abcjs) :
// chaque note est mise en cache la première fois qu'elle est jouée (stratégie « réseau d'abord » ci-dessous).
const RUNTIME_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'paulrosen.github.io'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll([...CORE, ...MUSIC])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !RUNTIME_HOSTS.includes(url.hostname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    } catch {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});
