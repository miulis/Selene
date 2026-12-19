/** Renderiza el anillo lunar del ciclo */

function renderRing(lastStart, cycleDay, cycleLen, periodLen, hasData) {
  const svg = $("cycle-ring-svg");
  svg.replaceChildren();
  const cx = 132;
  const cy = 132;
  const add = (tag, a) => {
    const el = document.createElementNS(NS, tag);
    for (const k in a) el.setAttribute(k, a[k]);
    svg.appendChild(el);
    return el;
  };

  add("circle", { cx, cy, r: 130, fill: "#fff2cf", stroke: "#e4ad3c", "stroke-width": 3 });
  add("circle", { cx, cy, r: 125, fill: "#f2e4ff", stroke: "#cfa9ee", "stroke-width": 1.5 });
  add("circle", { cx, cy, r: 92, fill: "#fff8fc", stroke: "#e4ad3c", "stroke-width": 2.5 });
  add("circle", { cx, cy, r: 88, fill: "none", stroke: "#f3d9a0", "stroke-width": 1 });

  const today = new Date();
  const todayBase = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const rOut = 108;
  const mr = Math.min(10.5, (Math.PI * rOut / cycleLen) * 0.78);
  for (let i = 0; i < cycleLen; i++) {
    const ang = Math.PI / 2 + (i / cycleLen) * Math.PI * 2;
    const x = cx + rOut * Math.cos(ang);
    const y = cy + rOut * Math.sin(ang);
    const day = i + 1;
    const isToday = hasData && day === cycleDay;
    const isPeriod = hasData && day <= periodLen;
    const date = hasData && lastStart
      ? dateFromIso(addDaysIso(lastStart, i))
      : new Date(todayBase.getFullYear(), todayBase.getMonth(), todayBase.getDate() + i);
    const phase = moonPhaseForDate(date);
    const isNew = Math.abs(phase - 0.5) * 2 >= 0.94;
    if (isToday) {
      add("circle", { cx: x, cy: y, r: mr + 3.5, fill: "rgba(228,173,60,0.3)", stroke: "#e4ad3c", "stroke-width": 1.5 });
    }
    if (isPeriod) {
      const g = buildMoonIcon(x, y, mr, phase, "#ff5fa8", "#ffc4e0", "#e0307f");
      if (isNew) g.lastChild.setAttribute("stroke-width", 2.6);
      svg.appendChild(g);
    } else {
      svg.appendChild(buildMoonIcon(x, y, mr, phase, "#9a6cf0", "#f1e8ff", "#7b55c9"));
    }
  }
}

function renderCycleAndOrb() {
  const t = TXT[state.lang];
  const m = getLearnedMetrics();
  const todayIso = isoFromDate(new Date());

  let phaseKey = null;
  let dayInCycle = 0;
  let lastStart = null;
  if (m.starts.length) {
    lastStart = m.starts[m.starts.length - 1];
    const diff = diffDays(todayIso, lastStart);
    if (diff >= 0) {
      dayInCycle = (diff % m.learnedCycle) + 1;
      phaseKey = phaseForDay(dayInCycle, m.learnedCycle, m.learnedPeriod);
    }
  }
  const hasToday = dayInCycle > 0;

  let countdown = "";
  if (!m.starts.length) {
    countdown = t.orb_empty;
  } else if (state.periodDays.includes(todayIso)) {
    countdown = t.period_now;
  } else {
    const nextStart = getNextStartIso(m, todayIso);
    if (nextStart) countdown = t.period_in(diffDays(nextStart, todayIso));
  }
  const phaseName = phaseKey ? t["ph_" + phaseKey] : "✦";

  $("orb-kicker").textContent = t.orb_kicker;
  $("orb-day").textContent = hasToday ? `${dayInCycle} ${t.orb_of} ${m.learnedCycle}` : "—";
  $("orb-countdown").textContent = countdown;
  $("orb-phase").textContent = phaseName;

  $("tw-day").textContent = hasToday ? `${t.day_short} ${dayInCycle} ${t.orb_of} ${m.learnedCycle}` : "—";
  $("tw-phase").textContent = phaseKey ? phaseName : "";
  $("tw-next").textContent = countdown;

  renderRing(lastStart, dayInCycle, m.learnedCycle, m.learnedPeriod, hasToday);
}
