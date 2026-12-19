/**  Arma los datos iniciales, revisa que lo guardado o importado no venga roto, carga backups viejos si hace falta y guarda todo en el navegador.*/

function baseState() {
  return {
    onboarded: false,
    lang: "es",
    nickname: "Milu",
    cycleLength: 28,
    periodLength: 5,
    birthControl: "skip",
    periodDays: [],
    customCatOptions: { emotions: [], symptoms: [], intimacy: [] },
    entries: [],
    openWins: [...DEFAULT_OPEN],
    notifyOn: false,
    notified: {},
    positions: {}
  };
}

function clampInt(v, min, max, def) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : def;
}
function numOrNull(v, min, max) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

function sanitizeEntry(e) {
  if (!e || typeof e !== "object") return null;
  if (!validIso(e.isoDate)) return null;
  const tags = (Array.isArray(e.tags) ? e.tags : []).map(normalizeTag).filter(Boolean).slice(0, 40);
  const text = typeof e.text === "string" ? e.text.slice(0, 2000) : "";
  const energy = numOrNull(e.energy, 0, 100);
  const sleep = numOrNull(e.sleep, 0, 24);
  if (!tags.length && !text.trim() && energy === null && sleep === null) return null;
  const tsOk = typeof e.ts === "string" && Number.isFinite(Date.parse(e.ts));
  return {
    id: String(e.id ?? Math.random().toString(36).slice(2, 10)).slice(0, 40),
    isoDate: e.isoDate,
    ts: tsOk ? e.ts : null,
    legacyDate: !tsOk && typeof e.date === "string" ? e.date.slice(0, 40) : "",
    tags,
    text,
    energy,
    sleep
  };
}

function sanitizeState(raw) {
  const s = baseState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return s;
  s.onboarded = !!raw.onboarded;
  s.lang = raw.lang === "en" ? "en" : "es";
  s.nickname = typeof raw.nickname === "string" && raw.nickname.trim() ? raw.nickname.trim().slice(0, 24) : "Milu";
  s.cycleLength = clampInt(raw.cycleLength, 18, 60, 28);
  s.periodLength = clampInt(raw.periodLength, 1, 15, 5);
  s.birthControl = ["skip", "no", "pill", "other"].includes(raw.birthControl) ? raw.birthControl : "skip";
  s.periodDays = Array.isArray(raw.periodDays) ? [...new Set(raw.periodDays.filter(validIso))].sort() : [];

  const cco = raw.customCatOptions && typeof raw.customCatOptions === "object" ? raw.customCatOptions : {};
  Object.keys(CATEGORIES).forEach((cat) => {
    const arr = Array.isArray(cco[cat]) ? cco[cat] : [];
    s.customCatOptions[cat] = [...new Set(
      arr.filter((x) => typeof x === "string").map((x) => x.trim().slice(0, 28)).filter(Boolean)
    )].slice(0, 30);
  });

  s.entries = Array.isArray(raw.entries) ? raw.entries.map(sanitizeEntry).filter(Boolean).slice(-2000) : [];
  s.notifyOn = raw.notifyOn === true;
  s.notified = {};
  if (raw.notified && typeof raw.notified === "object") {
    Object.keys(raw.notified).slice(-40).forEach((k) => { if (/^\d{4}-\d{2}-\d{2}:[17]$/.test(k)) s.notified[k] = true; });
  }
  s.openWins = Array.isArray(raw.openWins) ? [...new Set(raw.openWins.filter((w) => WIN_IDS.includes(w)))] : [...DEFAULT_OPEN];

  const pos = {};
  if (raw.positions && typeof raw.positions === "object") {
    WIN_IDS.forEach((id) => {
      const p = raw.positions[id];
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) pos[id] = { x: p.x, y: p.y };
    });
  }
  s.positions = pos;
  return s;
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitizeState(JSON.parse(raw)) : baseState();
  } catch {
    return baseState();
  }
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable or full */ }
}
