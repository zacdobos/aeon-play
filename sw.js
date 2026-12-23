// Offline play: every file of the built game is saved on the device at the first visit, so single-player
// opens with no connection. FILES and the version are stamped in by the build (vite.config.ts).
const FILES = ["assets/BitmapFont-C5NUoo_B.js","assets/BufferResource-BxI2x0tE.js","assets/CanvasRenderer-D59_TRPN.js","assets/Filter-DMojlqIu.js","assets/RenderTargetSystem-CdT4vNRO.js","assets/WebGLRenderer-LOqurqlY.js","assets/WebGPURenderer-CUXLVfJa.js","assets/browserAll-CShbB2oA.js","assets/index-CCZAM7_M.js","assets/webworkerAll-DesyypLO.js","assets/world_100-Bwh5VNq6.js","assets/world_1000-CK83WMT7.js","assets/world_1100-B9fc61lK.js","assets/world_1279-BtKQdkAe.js","assets/world_1400-_yrg-36n.js","assets/world_1500-Bqqa-x8y.js","assets/world_1600-2TiLMj-v.js","assets/world_1700-PtXiLufy.js","assets/world_1815-8mdct7q9.js","assets/world_1880-D7fG4GfU.js","assets/world_1900-nlPCIQ9y.js","assets/world_1920-2sWQRPjv.js","assets/world_1938-CpRGJz0c.js","assets/world_1994-YbmwdWSx.js","assets/world_400-B0Lj_gmK.js","assets/world_500-DqyCaIG8.js","assets/world_600-C-vmwgS0.js","assets/world_900-D__BSjqs.js","assets/world_bc1000-C3POvP87.js","assets/world_bc200-DQBr1pPg.js","assets/world_bc300-CrmCZCl7.js","assets/world_bc323-C92WOc24.js","./","manifest.webmanifest","textures/archer.png","textures/army0.png","textures/army1.png","textures/army2.png","textures/army3.png","textures/cavalry.png","textures/colonist.png","textures/compass.png","textures/court.jpg","textures/earth.jpg","textures/height.jpg","textures/hero.jpg","textures/icon-192.png","textures/icon-512.png","textures/parchment.jpg","textures/sea.jpg","textures/ship.png","textures/towns/ash.jpg","textures/towns/atlas.json","textures/towns/ground.jpg","textures/towns/mushroom.webp","textures/towns/ruins.webp","textures/towns/siege.webp","textures/towns/walls.webp","textures/towns/western_medieval.webp","textures/towns/western_modern.webp"];
const CACHE = 'aeon-' + "1a255b7db5";

// cache: 'reload' skips the browser's own HTTP cache, so a stale index.html can't be saved next to new assets
self.addEventListener('install', (e) => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // multiplayer, saves: untouched
  // the page itself: the newest one when online (a deploy shows at once), the saved one when not.
  // 4 s limit: wifi with no internet behind it (a plane) would otherwise hang instead of failing.
  if (req.mode === 'navigate') e.respondWith(fetch(req, { signal: AbortSignal.timeout(4000) }).catch(() => caches.match('./', { cacheName: CACHE, ignoreVary: true })));
  // hashed files never change: saved copy first. ignoreVary: servers send `Vary: Origin` / `Accept-Encoding`, and the
  // page's <script crossorigin> request carries headers the install fetch did not, which would miss the cache.
  else e.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || fetch(req)));
});
