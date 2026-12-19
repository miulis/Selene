/** Calcula y dibuja la calibración (3 ciclos min), resumen, ranking de sintomas e historial */

let statsTab = "sum";
const STATS_MIN_CYCLES = 3; // ciclos minimos necesarios para desbloquear las stats
const STATS_COLORS = ["#ff6fb0", "#b99af0", "#ecc15a", "#f48fc0", "#9a6cf0", "#f2a65a"];
const BUNNY_SRC = "public/images/bunny.png";

function renderStats() {
  const body = $("stats-body");
  if (!body) return;
  const es = state.lang === "es";
  const T = (a, b) => (es ? a : b);
  $("stats-title").textContent = "Stats.exe";
  const m = getLearnedMetrics();
  const starts = m.starts;
  const intervals = [];
  for (let i = 1; i < starts.length; i++) {
    const d = diffDays(starts[i], starts[i - 1]);
    if (d >= 15 && d <= 65) intervals.push({ start: starts[i - 1], len: d });
  }
  const done = intervals.length;

  if (done < STATS_MIN_CYCLES) {
    const missing = STATS_MIN_CYCLES - done;
    const total = 14;
    const sinceStart = starts.length ? Math.max(0, diffDays(isoFromDate(new Date()), starts[starts.length - 1])) : 0;
    const partial = starts.length ? Math.min(1, sinceStart / m.learnedCycle) : 0;
    const filled = Math.max(starts.length ? 1 : 0, Math.round(((done + partial) / STATS_MIN_CYCLES) * total));
    let bar = "";
    for (let i = 0; i < total; i++) {
      const hue = 335 - (i / (total - 1)) * 85;
      bar += i < filled ? `<i style="background:hsl(${hue},75%,72%)"></i>` : "<i></i>";
    }
    const msg = es
      ? `Calibrando el orbe... faltan ${missing} ${missing === 1 ? "ciclo" : "ciclos"} para desbloquear tus stats ꒰ঌ(˶ˆᗜˆ˵)໒꒱`
      : `Calibrating the orb... ${missing} more ${missing === 1 ? "cycle" : "cycles"} to unlock your stats ꒰ঌ(˶ˆᗜˆ˵)໒꒱`;
    body.innerHTML = `<div class="st-calib"><img src="${BUNNY_SRC}" alt="" draggable="false"><div class="st-bar" aria-hidden="true">${bar}</div><p>${msg}</p></div>`;
    return;
  }

  const lens = intervals.slice(-6).map((x) => x.len);
  const spread = Math.max(...lens) - Math.min(...lens);
  const reg = spread <= 2 ? T("muy regular", "very regular") : spread <= 5 ? T("bastante regular", "fairly regular") : T("variable", "variable");
  const regCls = spread <= 5 ? "" : "gd";

  let html = `<div class="st-tabs" role="tablist">`;
  [["sum", T("Resumen", "Summary")], ["sym", T("Síntomas", "Symptoms")], ["his", T("Historial", "History")]].forEach(([id, lb]) => {
    html += `<button type="button" role="tab" data-st="${id}" class="${statsTab === id ? "on" : ""}">${lb}</button>`;
  });
  html += `</div>`;

  if (statsTab === "sum") {
    const todayIso = isoFromDate(new Date());
    const next = getNextStartIso(m, todayIso);
    const nextTxt = next ? T(`en ${diffDays(next, todayIso)} días`, `in ${diffDays(next, todayIso)} days`) : "—";
    html += `<div class="st-grid">
      <div class="st-card"><div class="lbl">${T("Ciclo", "Cycle")}</div><div class="big">${m.learnedCycle}<small class="u">d</small></div><span class="st-badge">✦ ${reg}</span></div>
      <div class="st-card"><div class="lbl">${T("Período", "Period")}</div><div class="big">${m.learnedPeriod}<small class="u">d</small></div><span class="st-badge pk">♥ ${T("promedio", "average")}</span></div>
      <div class="st-card"><div class="lbl">${T("Próximo", "Next")}</div><div class="big" style="font-size:1.05rem;padding:9px 0">${nextTxt}</div><span class="st-badge gd">☾ ${T("estimado", "estimate")}</span></div>
      <div class="st-card"><div class="lbl">${T("Variación", "Variation")}</div><div class="big">±${Math.ceil(spread / 2)}<small class="u">d</small></div><span class="st-badge ${regCls}">${T(`${done} ciclos`, `${done} cycles`)}</span></div>
    </div>`;
  } else if (statsTab === "sym") {
    const cnt = Object.create(null);
    const emo = Object.create(null);
    state.entries.forEach((e) => e.tags.forEach((t) => {
      const b = BUILTIN[t];
      if (b && b.cat === "symptoms") cnt[t] = (cnt[t] || 0) + 1;
      else if (b && b.cat === "emotions") emo[t] = (emo[t] || 0) + 1;
    }));
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (!top.length) {
      html += `<div class="st-panel"><p class="st-hint" style="margin:0">${T("Todavía no anotaste síntomas. Sumalos en Notas y van a aparecer acá ✿", "No symptoms logged yet. Add them in Notes and they'll show up here ✿")}</p></div>`;
    } else {
      const max = top[0][1];
      html += `<div class="st-panel">`;
      top.forEach(([id, n], i) => {
        const segs = 12;
        const on = Math.max(1, Math.round((n / max) * segs));
        let bar = "";
        for (let k = 0; k < segs; k++) bar += `<span class="st-seg ${k < on ? "" : "off"}" ${k < on ? `style="background:${STATS_COLORS[i % STATS_COLORS.length]}"` : ""}></span>`;
        html += `<div class="st-row"><span class="nm">${esc(tagLabel(id, state.lang))}</span><span class="st-track">${bar}</span><span class="n">${n}</span></div>`;
      });
      html += `</div>`;
      const topEmo = Object.entries(emo).sort((a, b) => b[1] - a[1])[0];
      if (topEmo) html += `<p class="st-hint">${T("Ánimo más frecuente", "Most frequent mood")}: <b>${esc(tagLabel(topEmo[0], state.lang))}</b></p>`;
    }
  } else {
    const rows = intervals.slice(-6).reverse();
    const maxLen = Math.max(...rows.map((r) => r.len), 28);
    html += `<div class="st-panel">`;
    rows.forEach((r) => {
      const mo = dateFromIso(r.start).toLocaleDateString(localeOf(), { month: "short" }).replace(".", "").toUpperCase();
      const days = pastPeriodDays().filter((d) => d >= r.start && d < addDaysIso(r.start, r.len));
      const pl = Math.min(r.len, days.length ? diffDays(days[days.length - 1], r.start) + 1 : m.learnedPeriod);
      html += `<div class="st-hist-row"><span class="mo">☾ ${mo}</span><span class="st-hbar" style="width:${(r.len / maxLen) * 100}%;flex:none;max-width:calc(100% - 100px)"><span class="per" style="width:${(pl / r.len) * 100}%"></span><span class="rest" style="flex:1"></span></span><span class="len">${r.len} d</span></div>`;
    });
    html += `</div><p class="st-hint">${T("Rosa = días de período. Cada fila es un ciclo completo.", "Pink = period days. Each row is a full cycle.")}</p>`;
  }
  body.innerHTML = html;
  body.querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", () => { statsTab = b.dataset.st; renderStats(); }));
}
