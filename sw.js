/* Notificaciones y offline */
const VERSION = "selene-v2";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.ico",
  "./public/icons/icon-192.png",
  "./public/icons/icon-512.png",
  "./public/icons/maskable-192.png",
  "./public/icons/maskable-512.png",
  "./public/icons/apple-touch-icon.png",
  "./public/icons/favicon-32.png",
  "./public/images/wing.png",
  "./public/images/bunny.png",
  "./public/images/gear.png",
  "./styles/base.css",
  "./styles/windows.css",
  "./styles/orb.css",
  "./styles/calendar.css",
  "./styles/notes.css",
  "./styles/self-care.css",
  "./styles/statistics.css",
  "./styles/settings.css",
  "./styles/components.css",
  "./styles/taskbar.css",
  "./styles/desktop.css",
  "./styles/responsive.css",
  "./src/core/constants.js",
  "./src/core/dom.js",
  "./src/ui/sprites.js",
  "./src/data/categories.js",
  "./src/core/i18n.js",
  "./src/data/tips.js",
  "./src/core/dates.js",
  "./src/core/storage.js",
  "./src/core/session.js",
  "./src/core/moon.js",
  "./src/core/cycle.js",
  "./src/features/cycle-view.js",
  "./src/ui/dialogs.js",
  "./src/features/period-actions.js",
  "./src/features/calendar.js",
  "./src/features/notes.js",
  "./src/data/self-care.js",
  "./src/features/self-care.js",
  "./src/pwa/pwa.js",
  "./src/features/statistics.js",
  "./src/features/tips.js",
  "./src/ui/window-manager.js",
  "./src/ui/render.js",
  "./src/features/setup.js",
  "./src/ui/events.js",
  "./src/main.js"
];
const META_URL = new URL("__selene_meta", self.registration.scope).href;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("selene-v") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.href === META_URL) return;
  const sameOrigin = url.origin === self.location.origin;
  const cdn = ["unpkg.com", "fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname);
  if (!sameOrigin && !cdn) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put("./index.html", copy));
        return res;
      }).catch(() => caches.match("./index.html").then((r) => r || caches.match("./")))
    );
    return;
  }
   
  e.respondWith(
    caches.open(VERSION).then((c) =>
      c.match(req).then((hit) => {
        const net = fetch(req).then((res) => { if (res && (res.ok || res.type === "opaque")) c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      })
    )
  );
});

/* Notificaciones */
const MSG = {
  es: { week: (n) => (n === 7 ? "Tu período comenzará en una semana ~★" : `Tu período comenzará en ${n} días ~★`), tomorrow: "Tu período comenzará mañana ~★" },
  en: { week: (n) => (n === 7 ? "Your period starts in a week ~★" : `Your period starts in ${n} days ~★`), tomorrow: "Your period starts tomorrow ~★" }
};

function dayDiff(a, b) {
  const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
  return Math.round((Date.UTC(pa[0], pa[1] - 1, pa[2]) - Date.UTC(pb[0], pb[1] - 1, pb[2])) / 86400000);
}
function localIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
async function readMeta() {
  try {
    const c = await caches.open("selene-meta");
    const r = await c.match(META_URL);
    return r ? await r.json() : null;
  } catch { return null; }
}
async function writeMeta(meta) {
  const c = await caches.open("selene-meta");
  await c.put(META_URL, new Response(JSON.stringify(meta), { headers: { "Content-Type": "application/json" } }));
}

async function checkAndNotify() {
  const meta = await readMeta();
  if (!meta || !meta.on || !meta.next) return;
  if (self.Notification && Notification.permission !== "granted") return;
  const days = dayDiff(meta.next, localIso(new Date()));
  const notified = meta.notified || {};
  let key = null, text = null;
  const t = MSG[meta.lang === "en" ? "en" : "es"];
  if (days === 1 && !notified[meta.next + ":1"]) { key = meta.next + ":1"; text = t.tomorrow; }
  else if (days >= 2 && days <= 7 && !notified[meta.next + ":7"]) { key = meta.next + ":7"; text = t.week(days); }
  if (!key) return;
  notified[key] = true;
  meta.notified = notified;
  await writeMeta(meta);
  await self.registration.showNotification("Selene", {
    body: text, icon: "public/icons/icon-192.png", badge: "public/icons/favicon-32.png",
    tag: "selene-period", silent: true, data: { url: "./" }
  });
}

self.addEventListener("periodicsync", (e) => { if (e.tag === "selene-check") e.waitUntil(checkAndNotify()); });
self.addEventListener("message", (e) => { if (e.data === "selene-check") e.waitUntil(checkAndNotify()); });

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ("focus" in c) return c.focus(); }
      return self.clients.openWindow("./");
    })
  );
});
