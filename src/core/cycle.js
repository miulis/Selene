/** Modelo del ciclo: periodo, medias, proyecciones y fases */

function addPeriodRange(startIso, endIso) {
  if (!validIso(startIso)) return "invalid";
  let start = startIso;
  let end = validIso(endIso) ? endIso : addDaysIso(startIso, (state.periodLength || 5) - 1);
  if (end < start) { const tmp = start; start = end; end = tmp; }
  if (diffDays(end, start) > 19) return "long";
  const set = new Set(state.periodDays);
  let cur = start;
  while (cur <= end) {
    set.add(cur);
    cur = addDaysIso(cur, 1);
  }
  state.periodDays = [...set].sort();
  return "ok";
}

function pastPeriodDays() {
  const today = isoFromDate(new Date());
  return [...state.periodDays].sort().filter((d) => d <= today);
}

function getCycleStarts() {
  const sorted = pastPeriodDays();
  if (!sorted.length) return [];
  const starts = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    if (diffDays(sorted[i], sorted[i - 1]) > 10) starts.push(sorted[i]);
  }
  return starts;
}

function getLearnedMetrics() {
  const starts = getCycleStarts();
  const todayIso = isoFromDate(new Date());
  let learnedCycle = Number(state.cycleLength) || 28;
  if (starts.length >= 2) {
    const intervals = [];
    for (let i = 1; i < starts.length; i++) {
      const days = diffDays(starts[i], starts[i - 1]);
      if (days >= 15 && days <= 65) intervals.push(days);
    }
    if (intervals.length) learnedCycle = Math.round(median(intervals.slice(-6)));
  }

  let learnedPeriod = Number(state.periodLength) || 5;
  if (starts.length) {
    const sorted = pastPeriodDays();
    const lens = [];
    starts.forEach((st, i) => {
      const next = starts[i + 1];
      const days = sorted.filter((d) => d >= st && (!next || d < next));
      if (!days.length) return;
      const last = days[days.length - 1];
      const ongoing = !next && addDaysIso(last, 2) >= todayIso;
      lens.push({ len: diffDays(last, st) + 1, ongoing });
    });
    const usable = lens.filter((x) => !x.ongoing);
    if (usable.length) {
      learnedPeriod = Math.max(1, Math.min(14, Math.round(median(usable.slice(-6).map((x) => x.len)))));
    }
  }
  return { learnedCycle, learnedPeriod, starts };
}

function getProjectedDaysSet() {
  const { learnedCycle, learnedPeriod, starts } = getLearnedMetrics();
  const proj = new Set();
  if (!starts.length) return proj;
  const todayIso = isoFromDate(new Date());
  const lastStart = starts[starts.length - 1];
  const actualSet = new Set(state.periodDays);
  const since = Math.max(0, diffDays(todayIso, lastStart));
  const cmax = Math.min(240, Math.max(6, Math.ceil(since / learnedCycle) + 6));
  for (let c = 1; c <= cmax; c++) {
    const cStart = addDaysIso(lastStart, learnedCycle * c);
    for (let d = 0; d < learnedPeriod; d++) {
      const dayIso = addDaysIso(cStart, d);
      if (dayIso >= todayIso && !actualSet.has(dayIso)) proj.add(dayIso);
    }
  }
  return proj;
}

function getNextStartIso(m, todayIso) {
  if (!m.starts.length) return null;
  const last = m.starts[m.starts.length - 1];
  for (let c = 0; c <= 500; c++) {
    const s = addDaysIso(last, m.learnedCycle * c);
    if (s >= todayIso) return s;
  }
  return null;
}

function phaseForDay(day, cycleLen, periodLen) {
  const ovDay = Math.max(periodLen + 2, cycleLen - 14);
  if (day <= periodLen) return "menstrual";
  if (day < ovDay - 1) return "follicular";
  if (day <= ovDay + 1) return "ovulation";
  return "luteal";
}
