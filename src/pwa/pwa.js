/** Maneja la instalación como PWA, el registro del service worker y las notificaciones */

const IS_WEB = location.protocol === "http:" || location.protocol === "https:";
const IS_STANDALONE = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const IS_IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let deferredInstall = null;
let swReg = null;

const NOTE_MSG = {
  es: { week: (n) => (n === 7 ? "Tu período comenzará en una semana ~★" : `Tu período comenzará en ${n} días ~★`), tomorrow: "Tu período comenzará mañana ~★" },
  en: { week: (n) => (n === 7 ? "Your period starts in a week ~★" : `Your period starts in ${n} days ~★`), tomorrow: "Your period starts tomorrow ~★" }
};

function metaUrl() { return new URL("__selene_meta", swReg ? swReg.scope : location.href).href; }

async function readSwMeta() {
  try {
    if (!window.caches) return null;
    const r = await (await caches.open("selene-meta")).match(metaUrl());
    return r ? await r.json() : null;
  } catch { return null; }
}
async function writeSwMeta() {
  try {
    if (!window.caches || !swReg) return;
    const m = getLearnedMetrics();
    const next = getNextStartIso(m, isoFromDate(new Date()));
    const body = JSON.stringify({ on: !!state.notifyOn, next, lang: state.lang, notified: state.notified });
    await (await caches.open("selene-meta")).put(metaUrl(), new Response(body, { headers: { "Content-Type": "application/json" } }));
  } catch { /* cache unavailable: background alerts are skipped */ }
}

async function showSystemNotice(text) {
  const opts = { body: text, icon: "public/icons/icon-192.png", badge: "public/icons/favicon-32.png", tag: "selene-period", silent: true, data: { url: "./" } };
  try {
    if (swReg) { await swReg.showNotification("Selene", opts); return; }
    new Notification("Selene", opts);
  } catch { /* notifications unsupported */ }
}

async function checkPeriodAlerts() {
  if (!state.notifyOn || !("Notification" in window) || Notification.permission !== "granted") return;
 
  const prev = await readSwMeta();
  if (prev && prev.notified) Object.keys(prev.notified).forEach((k) => { if (/^\d{4}-\d{2}-\d{2}:[17]$/.test(k)) state.notified[k] = true; });
  const m = getLearnedMetrics();
  const today = isoFromDate(new Date());
  const next = getNextStartIso(m, today);
  if (!next) { writeSwMeta(); return; }
  const days = diffDays(next, today);
  const T = NOTE_MSG[state.lang === "en" ? "en" : "es"];
  let key = null, text = null;
  if (days === 1 && !state.notified[next + ":1"]) { key = next + ":1"; text = T.tomorrow; }
  else if (days >= 2 && days <= 7 && !state.notified[next + ":7"]) { key = next + ":7"; text = T.week(days); }
  if (key) {
    state.notified[key] = true;
    persist();
    await showSystemNotice(text);
  }
  writeSwMeta();
}

async function registerBackgroundCheck() {
  try {
    if (swReg && "periodicSync" in swReg) {
      const st = await navigator.permissions.query({ name: "periodic-background-sync" });
      if (st.state === "granted") await swReg.periodicSync.register("selene-check", { minInterval: 12 * 60 * 60 * 1000 });
    }
  } catch { /* periodic sync unavailable */ }
}

function renderPwaUi() {
  const btn = $("btn-notify");
  if (!btn) return;
  const es = state.lang === "es";
  const T = (a, b) => (es ? a : b);
  const supported = "Notification" in window;
  btn.textContent = state.notifyOn && supported && Notification.permission === "granted"
    ? T("Avisos de período: ON ★", "Period alerts: ON ★")
    : T("Avisos de período: OFF", "Period alerts: OFF");
  const inst = $("btn-install");
  inst.hidden = !deferredInstall;
  inst.textContent = T("Instalar app", "Install app");
  let hint = "";
  if (!supported) {
    hint = IS_IOS && !IS_STANDALONE
      ? T("En iPhone: tocá Compartir → \"Agregar a inicio\" y activá los avisos desde la app instalada.", "On iPhone: tap Share → \"Add to Home Screen\" and enable alerts from the installed app.")
      : T("Este navegador no permite avisos.", "This browser does not support alerts.");
  } else if (Notification.permission === "denied") {
    hint = T("Los avisos están bloqueados en el navegador. Habilitalos desde los permisos del sitio.", "Alerts are blocked in your browser. Enable them in the site permissions.");
  } else if (state.notifyOn) {
    hint = T("Te aviso 1 semana antes y 1 día antes. Llegan en silencio, y se revisan cuando abrís Selene (en Android, también en segundo plano si está instalada).", "You'll get a heads-up 1 week and 1 day before. They arrive silently and are checked whenever you open Selene (on Android also in the background when installed).");
  } else if (IS_IOS && !IS_STANDALONE) {
    hint = T("Para avisos en iPhone, primero instalá Selene: Compartir → \"Agregar a inicio\".", "For alerts on iPhone, install Selene first: Share → \"Add to Home Screen\".");
  } else {
    hint = T("Activá un aviso discreto una semana antes y un día antes de tu período.", "Turn on a discreet alert one week and one day before your period.");
  }
  $("pwa-hint").textContent = hint;
}

async function toggleNotify() {
  const es = state.lang === "es";
  if (state.notifyOn) {
    state.notifyOn = false;
    persist();
    writeSwMeta();
    renderPwaUi();
    showToast(es ? "Avisos desactivados" : "Alerts turned off");
    return;
  }
  if (!("Notification" in window)) { renderPwaUi(); showToast(es ? "Este navegador no permite avisos" : "This browser does not support alerts"); return; }
  let perm = Notification.permission;
  if (perm === "default") perm = await Notification.requestPermission();
  if (perm !== "granted") { renderPwaUi(); showToast(es ? "No se activaron los avisos" : "Alerts were not enabled"); return; }
  state.notifyOn = true;
  persist();
  await registerBackgroundCheck();
  await writeSwMeta();
  await checkPeriodAlerts();
  renderPwaUi();
  showToast(es ? "Avisos activados ~★" : "Alerts on ~★");
}

function initPwa() {
  $("btn-notify").addEventListener("click", toggleNotify);
  $("btn-install").addEventListener("click", async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    try { await deferredInstall.userChoice; } catch { /* dismissed */ }
    deferredInstall = null;
    renderPwaUi();
  });
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; renderPwaUi(); });
  window.addEventListener("appinstalled", () => { deferredInstall = null; renderPwaUi(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkPeriodAlerts(); });
  setInterval(checkPeriodAlerts, 30 * 60 * 1000);
  if (IS_WEB && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then((reg) => {
      swReg = reg;
      writeSwMeta();
      checkPeriodAlerts();
      if (state.notifyOn) registerBackgroundCheck();
    }).catch(() => { /* the app works without a service worker */ });
  } else {
    checkPeriodAlerts();
  }
  renderPwaUi();
}
