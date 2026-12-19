/** Categorias de notas y su traducción */

const CATEGORIES = {
  emotions: [
    ["happy", "Feliz", "Happy"], ["calm", "Tranquila", "Calm"], ["energized", "Energética", "Energized"],
    ["cozy", "Acogedora", "Cozy"], ["sad", "Triste", "Sad"], ["down", "Decaída", "Down"],
    ["sensitive", "Sensible", "Sensitive"], ["anxious", "Ansiosa", "Anxious"],
    ["irritable", "Irritada", "Irritable"], ["nostalgic", "Nostálgica", "Nostalgic"]
  ],
  symptoms: [
    ["cramps_mild", "Cólicos leves", "Mild cramps"], ["cramps_strong", "Cólicos fuertes", "Strong cramps"],
    ["flow_light", "Flujo ligero", "Light flow"], ["flow_medium", "Flujo moderado", "Medium flow"],
    ["flow_heavy", "Flujo abundante", "Heavy flow"], ["headache", "Dolor de cabeza", "Headache"],
    ["breast", "Sensibilidad en senos", "Breast tenderness"], ["bloating", "Hinchazón", "Bloating"],
    ["fatigue", "Cansancio", "Fatigue"], ["insomnia", "Insomnio", "Insomnia"]
  ],
  intimacy: [
    ["protected", "Relaciones (protegidas)", "Intimacy (protected)"],
    ["unprotected", "Relaciones (sin protección)", "Intimacy (unprotected)"],
    ["solo", "En solitario", "Solo"], ["birth_control", "Anticonceptivo", "Birth control"],
    ["cuddling", "Cercanía / mimos", "Affection / cuddling"]
  ]
};
const INTIMACY_IDS = ["protected", "unprotected", "solo"];

const BUILTIN = Object.create(null);
const LEGACY_LABELS = Object.create(null);
Object.keys(CATEGORIES).forEach((cat) => {
  CATEGORIES[cat].forEach(([id, es, en]) => {
    BUILTIN[id] = { cat, es, en };
    LEGACY_LABELS[es.toLowerCase()] = id;
    LEGACY_LABELS[en.toLowerCase()] = id;
  });
});
LEGACY_LABELS["cólicos"] = "cramps_mild";
LEGACY_LABELS["cramps"] = "cramps_mild";
LEGACY_LABELS["en calma"] = "calm";

function normalizeTag(t) {
  if (typeof t !== "string") return null;
  t = t.trim();
  if (!t || t.length > 40) return null;
  if (BUILTIN[t]) return t;
  if (t.startsWith("custom:")) {
    const label = t.slice(7).trim().slice(0, 28);
    return label ? "custom:" + label : null;
  }
  const id = LEGACY_LABELS[t.toLowerCase()];
  return id || "custom:" + t.slice(0, 28);
}

function tagLabel(key, lang) {
  if (typeof key === "string" && key.startsWith("custom:")) return key.slice(7);
  return BUILTIN[key] ? BUILTIN[key][lang] : String(key);
}
