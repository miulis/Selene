/** Filtros, consejos, advertencias y señales de alarma */

let remSym = "all";
let remPhase = "any";

function renderRemedies() {
  const box = $("rem-list");
  if (!box) return;
  const es = state.lang === "es";
  const T = (a, b) => (es ? a : b);
  const syms = [["all", T("Ver todo", "See all")], ["cramps", T("Cólicos", "Cramps")], ["bloat", T("Hinchazón", "Bloating")], ["tired", T("Cansancio", "Fatigue")], ["head", T("Cefalea", "Headache")]];
  const phs = [["any", T("Cualquier fase", "Any phase")], ["m", T("Menstrual", "Period")], ["p", T("Premenstrual", "Premenstrual")]];
  let f = "";
  syms.forEach(([id, lb]) => { f += `<button type="button" class="rem-chip ${remSym === id ? "on" : ""}" data-rs="${id}">${lb}</button>`; });
  f += `<div class="row2">`;
  phs.forEach(([id, lb]) => { f += `<button type="button" class="rem-chip ph ${remPhase === id ? "on" : ""}" data-rp="${id}">${lb}</button>`; });
  f += `</div>`;
  const fb = $("rem-filters");
  fb.innerHTML = f;
  fb.querySelectorAll("[data-rs]").forEach((b) => b.addEventListener("click", () => { remSym = b.dataset.rs; renderRemedies(); }));
  fb.querySelectorAll("[data-rp]").forEach((b) => b.addEventListener("click", () => { remPhase = b.dataset.rp; renderRemedies(); }));

  const list = REMEDIES.filter((r) => (remSym === "all" || r.sym === remSym) && (remPhase === "any" || r.ph.includes(remPhase)));
  const phName = { m: T("período", "period"), p: T("premenstrual", "premenstrual") };
  box.innerHTML = list.length ? list.map((r) => {
    const c = es ? r.es : r.en;
    const w = r.warn ? (es ? r.warn[0] : r.warn[1]) : "";
    return `<div class="rem-card"><div class="rem-head"><span class="rem-title">${esc(c[0])}</span><span class="rem-pill ${r.kind === "tea" ? "inf" : "prac"}">${r.kind === "tea" ? "☕ " + T("Infusión suave", "Gentle tea") : "✿ " + T("Práctico", "Practical")}</span></div><p>${esc(c[1])}</p>${w ? `<div class="rem-warn">⚠ ${esc(w)}</div>` : ""}<div class="rem-ph">☾ ${r.ph.map((x) => phName[x]).join(" · ")}</div></div>`;
  }).join("") : `<div class="rem-card"><p>${T("No hay consejos para esa combinación todavía ✿ probá con \"Cualquier fase\".", "No tips for that combination yet ✿ try \"Any phase\".")}</p></div>`;

  $("rem-alert").innerHTML = `<b>⚠ ${T("Consultá con un/a profesional si...", "See a health professional if...")}</b><ul>` + (es ? [
    "El dolor es intenso o incapacitante, empeora, o los analgésicos no lo calman.",
    "Sangrado muy abundante: empapás una toalla o tampón cada hora durante varias horas, o salen coágulos grandes (más grandes que una moneda), o dura más de 7 días.",
    "Fiebre, mareos o desmayos, o te falta el aire.",
    "Cambios bruscos e inesperados: sangrado entre períodos, dolor en las relaciones o al ir al baño, ciclos muy distintos a los tuyos.",
    "Cólicos que arrancan de golpe pasados los 25, o que no mejoran tras 3 ciclos."
  ] : [
    "Pain is severe or disabling, getting worse, or painkillers don't calm it.",
    "Very heavy bleeding: soaking a pad or tampon every hour for several hours, passing large clots (bigger than a coin), or bleeding for more than 7 days.",
    "Fever, dizziness or fainting, or shortness of breath.",
    "Sudden unexpected changes: bleeding between periods, pain during sex or when going to the toilet, cycles very different from yours.",
    "Cramps that start suddenly after age 25, or don't improve after 3 cycles."
  ]).map((x) => `<li>${x}</li>`).join("") + `</ul>`;
  $("rem-src").textContent = T("Fuentes: NHS, Mayo Clinic, CDC, Cochrane y Queensland Health.", "Sources: NHS, Mayo Clinic, CDC, Cochrane and Queensland Health.");
  $("rem-status").textContent = T("Contenido informativo; no reemplaza la consulta médica.", "Informational content; does not replace medical advice.");
}
