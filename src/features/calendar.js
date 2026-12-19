/** - Dibuja la grilla mensual 
    - Marca: dias de periodo, proyecciones, "hoy", seleccionado
    - Coloca la gotita (periodo), corazón (intimidad), luna (proyección), estrella (hoy, si no hay icono) o puntito (cualquier nota registrada ese dia) */

function renderCalendar() {
  const grid = $("cal-grid");
  grid.replaceChildren();
  const y = calDate.getFullYear();
  const m = calDate.getMonth();
  $("cal-title").textContent = new Date(y, m, 1).toLocaleDateString(localeOf(), { month: "long", year: "numeric" });

  const dows = state.lang === "es"
    ? ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  dows.forEach((d) => {
    const el = document.createElement("div");
    el.className = "dow";
    el.textContent = d;
    grid.appendChild(el);
  });

  const firstOffset = (new Date(y, m, 1).getDay() + 6) % 7;
  const totalDays = new Date(y, m + 1, 0).getDate();
  const todayIso = isoFromDate(new Date());
  const bloodSet = new Set(state.periodDays);
  const intimacySet = getIntimacySet();
  const projSet = getProjectedDaysSet();
  const noteSet = getEntryDatesSet();

  for (let i = 0; i < firstOffset; i++) {
    const blank = document.createElement("div");
    blank.className = "day-cell empty";
    grid.appendChild(blank);
  }

  for (let d = 1; d <= totalDays; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const isBlood = bloodSet.has(iso);
    const isProvisional = isBlood && iso > todayIso;
    const isProj = !isBlood && projSet.has(iso);
    const isToday = iso === todayIso;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-cell";
    if (isBlood) btn.classList.add("actual");
    if (isProvisional) btn.classList.add("provisional");
    if (isProj) btn.classList.add("projected");
    if (isToday) btn.classList.add("today");
    if (iso === selectedDate) btn.classList.add("selected");

    const num = document.createElement("span");
    num.className = "dnum";
    num.textContent = String(d);

    const icons = document.createElement("span");
    icons.className = "day-icons";
    const parts = [];
    if (isBlood) parts.push(isProvisional ? `<span style="opacity:.5">${BLOOD_DROP_SVG}</span>` : BLOOD_DROP_SVG);
    if (intimacySet.has(iso)) parts.push("<span>♥</span>");
    if (isProj && !isBlood) parts.push(MOON_ICON);
    if (isToday && !parts.length) parts.push(STAR_ICON);
    icons.innerHTML = parts.join("");

    btn.appendChild(num);
    btn.appendChild(icons);
    if (noteSet.has(iso)) {
      const dot = document.createElement("span");
      dot.className = "symptom-dot";
      btn.appendChild(dot);
    }
    btn.addEventListener("click", () => openDayDialog(iso));
    grid.appendChild(btn);
  }
}
